do $migration$ begin
create schema if not exists private;
create table private.booking_settings (singleton boolean primary key default true check(singleton), account_title text not null, easypaisa_number text not null);
alter table private.booking_settings enable row level security;
revoke all on private.booking_settings from public,anon,authenticated;
insert into private.booking_settings(account_title,easypaisa_number) values ('Bilawal Nadeem Malik','+92 308 8880083');
create table public.bookings (id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete cascade, city text not null, occasion text not null, pickup text not null check(length(pickup) between 3 and 300), destination text not null check(length(destination) between 3 and 300), meetup_at timestamptz not null, hours integer not null check(hours between 1 and 8), requirements text not null default '' check(length(requirements)<=1000), status text not null default 'awaiting_quote' check(status in ('awaiting_quote','quoted','payment_review','confirmed','cancelled')), distance_km integer check(distance_km between 0 and 250), subtotal integer, discount integer, total integer, promo_slot integer check(promo_slot between 1 and 2), payment_option text check(payment_option in ('advance','full')), amount_now integer, amount_at_meetup integer, transaction_id text, receipt_path text, created_at timestamptz not null default now());
create index booking_owner_recent on public.bookings(user_id,created_at desc);
create unique index booking_active_promo_slot on public.bookings(user_id,promo_slot) where status<>'cancelled' and promo_slot is not null;
create unique index booking_transfer_reference on public.bookings(lower(transaction_id)) where status in ('payment_review','confirmed') and transaction_id is not null;
alter table public.bookings enable row level security;
revoke all on public.bookings from public,anon,authenticated;
grant select on public.bookings to authenticated;
grant select,insert,update,delete on public.bookings to service_role;
create policy own_bookings on public.bookings for select to authenticated using (user_id=(select auth.uid()));
create function public.request_booking(p_city text,p_occasion text,p_pickup text,p_destination text,p_meetup timestamptz,p_hours integer,p_requirements text) returns uuid language plpgsql security definer set search_path='' as $f$
declare v_id uuid;
begin
 perform 1 from public.profiles where id=auth.uid() and verification_status='verified' for update;
 if not found then raise exception 'Identity verification is required.'; end if;
 if p_city is null or p_city not in ('lahore','islamabad','karachi','rawalpindi','faisalabad','multan','peshawar','sialkot','gujranwala','bahawalpur','quetta','hyderabad') or p_occasion is null or p_occasion not in ('wedding-plus-one','coffee','dinner','movies','shopping','city-tour','public-events','concert','airport','fitness','culture','gaming','corporate') or p_meetup is null or p_meetup<=now() or p_meetup>now()+interval '1 year' or lower(btrim(p_pickup))=lower(btrim(p_destination)) then raise exception 'Check the city, occasion, locations, and future meetup time.'; end if;
 if (select count(*) from public.bookings where user_id=auth.uid() and status in ('awaiting_quote','quoted') and meetup_at>now())>=8 then raise exception 'You have too many open requests.'; end if;
 insert into public.bookings(user_id,city,occasion,pickup,destination,meetup_at,hours,requirements) values(auth.uid(),p_city,p_occasion,btrim(p_pickup),btrim(p_destination),p_meetup,p_hours,coalesce(btrim(p_requirements),'')) returning id into v_id;
 return v_id;
end $f$;
create function public.prepare_checkout(p_booking uuid) returns jsonb language plpgsql security definer set search_path='' as $f$
declare v public.bookings; v_started timestamptz; v_sub integer; v_slot integer; v_title text; v_number text;
begin
 perform 1 from public.profiles where id=auth.uid() and verification_status='verified' for update;
 if not found then raise exception 'Identity verification is required.'; end if;
 select * into v from public.bookings where id=p_booking and user_id=auth.uid() and status='quoted' and distance_km is not null and meetup_at>now() for update;
 if not found then raise exception 'This booking does not have an active quote.'; end if;
 if v.total is null then
  select created_at into v_started from auth.users where id=auth.uid();
  if now()<v_started+interval '30 days' then
   select n into v_slot from generate_series(1,2) n where not exists(select 1 from public.bookings b where b.user_id=auth.uid() and b.promo_slot=n and b.status<>'cancelled') order by n limit 1;
  end if;
  v_sub:=v.hours*2000+v.distance_km*25;
  update public.bookings set subtotal=v_sub,discount=case when v_slot is null then 0 else (v_sub+1)/2 end,total=case when v_slot is null then v_sub else v_sub/2 end,promo_slot=v_slot where id=v.id returning * into v;
 end if;
 select account_title,easypaisa_number into strict v_title,v_number from private.booking_settings where singleton;
 return jsonb_build_object('booking',to_jsonb(v),'account_title',v_title,'number',v_number);
end $f$;
create policy upload_receipt_for_checkout on storage.objects for insert to authenticated with check (bucket_id='private-receipts' and (storage.foldername(name))[1]=(select auth.uid())::text and exists(select 1 from public.bookings b where b.id::text=(storage.foldername(name))[2] and b.user_id=(select auth.uid()) and b.status='quoted' and b.total is not null));
create function public.submit_booking_payment(p_booking uuid,p_option text,p_transaction text,p_receipt text) returns void language plpgsql security definer set search_path='' as $f$
declare v public.bookings; v_now integer;
begin
 select * into v from public.bookings where id=p_booking and user_id=auth.uid() and status='quoted' and total is not null for update;
 if not found then raise exception 'This booking is not awaiting payment.'; end if;
 p_transaction:=nullif(btrim(p_transaction),'');
 if p_option is null or p_option not in ('advance','full') or (p_transaction is not null and length(p_transaction) not between 4 and 100) or (p_transaction is null and p_receipt is null) then raise exception 'Select a payment option and provide a valid transfer reference or receipt.'; end if;
 if p_receipt is not null and not exists(select 1 from storage.objects where bucket_id='private-receipts' and name=p_receipt and split_part(name,'/',1)=auth.uid()::text and split_part(name,'/',2)=v.id::text) then raise exception 'The receipt has not been uploaded.'; end if;
 v_now:=case when p_option='full' then v.total else (v.total+1)/2 end;
 update public.bookings set status='payment_review',payment_option=p_option,amount_now=v_now,amount_at_meetup=v.total-v_now,transaction_id=p_transaction,receipt_path=p_receipt where id=v.id;
exception when unique_violation then raise exception 'This transaction reference has already been submitted.';
end $f$;
revoke all on function public.request_booking(text,text,text,text,timestamptz,integer,text),public.prepare_checkout(uuid),public.submit_booking_payment(uuid,text,text,text) from public,anon;
grant execute on function public.request_booking(text,text,text,text,timestamptz,integer,text),public.prepare_checkout(uuid),public.submit_booking_payment(uuid,text,text,text) to authenticated;
end $migration$;