do $test$
declare u uuid:=gen_random_uuid(); other_user uuid:=gen_random_uuid(); b uuid; q jsonb; i integer; denied boolean; expected integer;
begin
 begin
  insert into auth.users(id,email,created_at) values (u,u::text||'@example.invalid',now()),(other_user,other_user::text||'@example.invalid',now());
  perform set_config('request.jwt.claim.sub',u::text,true);
  perform public.complete_profile('Test Account','lahore');
  denied:=false;
  begin
   perform public.request_booking('lahore','movies','Packages Mall','Emporium Mall',now()+interval '1 day',2,'');
  exception when raise_exception then denied:=true;
  end;
  if not denied then raise exception 'Unverified account could request a booking'; end if;
  update public.profiles set verification_status='verified' where id=u;
  for i in 1..3 loop
   b:=public.request_booking('lahore','movies','Packages Mall','Emporium Mall',now()+interval '1 day',2,'');
   update public.bookings set distance_km=8,status='quoted' where id=b;
   q:=public.prepare_checkout(b);
   expected:=case when i<3 then 2100 else 4200 end;
   if (q->'booking'->>'total')::int is distinct from expected or q->>'number' is null then raise exception 'Wrong total or missing checkout details'; end if;
   perform public.submit_booking_payment(b,(case when i=2 then 'full' else 'advance' end),gen_random_uuid()::text,null);
   if not exists(select 1 from public.bookings where id=b and status='payment_review' and amount_now=(case when i=1 then 1050 else 2100 end) and amount_at_meetup=(case when i=1 then 1050 when i=2 then 0 else 2100 end)) then raise exception 'Invalid checkout payment state or split'; end if;
  end loop;
  update public.bookings set status='quoted' where id=b;
  perform set_config('request.jwt.claim.sub',other_user::text,true);
  perform public.complete_profile('Second Account','islamabad');
  update public.profiles set verification_status='verified' where id=other_user;
  denied:=false;
  begin
   perform public.prepare_checkout(b);
  exception when raise_exception then denied:=true;
  end;
  if not denied then raise exception 'Non-owner accessed checkout'; end if;
  if has_function_privilege('anon','public.prepare_checkout(uuid)','execute') or has_table_privilege('authenticated','public.profiles','update') or has_table_privilege('authenticated','public.bookings','update') then raise exception 'Invalid authorization grants'; end if;
  raise exception using errcode='ZX001',message='Rollback test data';
 exception when sqlstate 'ZX001' then null;
 end;
end $test$;