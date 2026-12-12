do $migration$ begin
create function public.complete_profile(p_name text,p_city text) returns void language plpgsql security definer set search_path='' as $f$
begin
 if auth.uid() is null or p_city is null or p_city not in ('lahore','islamabad','karachi','rawalpindi','faisalabad','multan','peshawar','sialkot','gujranwala','bahawalpur','quetta','hyderabad') then raise exception 'Choose a supported city.'; end if;
 insert into public.profiles(id,full_name,city) values(auth.uid(),btrim(p_name),p_city) on conflict(id) do nothing;
end $f$;
create function public.submit_identity(p_type text,p_selfie text,p_identity text) returns void language plpgsql security definer set search_path='' as $f$
begin
 if auth.uid() is null or p_type is null or p_type not in ('CNIC','Passport','Driving License') or p_selfie=p_identity or not exists(select 1 from storage.objects where bucket_id='private-identities' and name=p_selfie and split_part(name,'/',1)=auth.uid()::text) or not exists(select 1 from storage.objects where bucket_id='private-identities' and name=p_identity and split_part(name,'/',1)=auth.uid()::text) then raise exception 'Select both photos before submitting.'; end if;
 update public.profiles set id_type=p_type,selfie_path=p_selfie,identity_path=p_identity,verification_status='pending' where id=auth.uid() and verification_status in ('unsubmitted','rejected');
 if not found then raise exception 'A review is already in progress or your account is verified.'; end if;
end $f$;
revoke all on function public.complete_profile(text,text),public.submit_identity(text,text,text) from public,anon;
grant execute on function public.complete_profile(text,text),public.submit_identity(text,text,text) to authenticated;
create policy remove_unused_identity on storage.objects for delete to authenticated using (bucket_id='private-identities' and (storage.foldername(name))[1]=(select auth.uid())::text and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.verification_status in ('unsubmitted','rejected') and name is distinct from p.selfie_path and name is distinct from p.identity_path));
create policy read_unused_identity_metadata on storage.objects for select to authenticated using (bucket_id='private-identities' and (storage.foldername(name))[1]=(select auth.uid())::text and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.verification_status in ('unsubmitted','rejected') and name is distinct from p.selfie_path and name is distinct from p.identity_path));
end $migration$;