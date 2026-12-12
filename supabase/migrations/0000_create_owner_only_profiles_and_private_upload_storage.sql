do $$ begin
create table public.profiles (id uuid primary key references auth.users(id) on delete cascade, full_name text not null check(length(full_name) between 2 and 100), city text not null, verification_status text not null default 'unsubmitted' check(verification_status in ('unsubmitted','pending','verified','rejected')), id_type text, selfie_path text, identity_path text, created_at timestamptz not null default now());
revoke all on public.profiles from public, anon, authenticated;
grant select on public.profiles to authenticated;
grant select,insert,update,delete on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy own_profile on public.profiles for select to authenticated using ((select auth.uid())=id);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('private-identities','private-identities',false,8388608,array['image/jpeg','image/png','image/webp']),('private-receipts','private-receipts',false,8388608,array['image/jpeg','image/png','image/webp']);
create policy own_verification_upload on storage.objects for insert to authenticated with check (bucket_id='private-identities' and (storage.foldername(name))[1]=(select auth.uid())::text and exists(select 1 from public.profiles where id=(select auth.uid()) and verification_status in ('unsubmitted','rejected')));
end $$;