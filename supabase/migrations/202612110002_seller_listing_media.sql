-- iDris seller listing extensions. Safe to apply more than once.
alter table public.listings add column if not exists category_name text;
alter table public.listings add column if not exists quantity integer not null default 1 check (quantity >= 0);
alter table public.listings add column if not exists condition text;
create table if not exists public.listing_media (
 id uuid primary key default gen_random_uuid(),
 listing_id uuid not null references public.listings(id) on delete cascade,
 owner_id uuid not null references public.profiles(id) on delete cascade,
 storage_path text not null unique,
 media_url text not null,
 media_type text not null check (media_type in ('image','video')),
 created_at timestamptz not null default now()
);
create index if not exists listing_media_listing_id_idx on public.listing_media(listing_id);
alter table public.listing_media enable row level security;
drop policy if exists "Public can view media for active listings" on public.listing_media;
create policy "Public can view media for active listings" on public.listing_media for select to anon, authenticated using (
 exists (select 1 from public.listings l where l.id = listing_id and (l.status = 'active' or l.seller_id = (select auth.uid())))
);
drop policy if exists "Sellers can add media to their listings" on public.listing_media;
create policy "Sellers can add media to their listings" on public.listing_media for insert to authenticated with check (
 owner_id = (select auth.uid()) and exists (select 1 from public.listings l where l.id = listing_id and l.seller_id = (select auth.uid()))
);
drop policy if exists "Sellers can remove their listing media" on public.listing_media;
create policy "Sellers can remove their listing media" on public.listing_media for delete to authenticated using (owner_id = (select auth.uid()));
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('listing-media','listing-media',true,52428800,array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm'])
on conflict (id) do update set public=excluded.public,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "Public read listing media" on storage.objects;
create policy "Public read listing media" on storage.objects for select to anon, authenticated using (bucket_id='listing-media');
drop policy if exists "Owners upload listing media" on storage.objects;
create policy "Owners upload listing media" on storage.objects for insert to authenticated with check (bucket_id='listing-media' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "Owners update listing media" on storage.objects;
create policy "Owners update listing media" on storage.objects for update to authenticated using (bucket_id='listing-media' and (storage.foldername(name))[1]=(select auth.uid())::text) with check (bucket_id='listing-media' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "Owners delete listing media" on storage.objects;
create policy "Owners delete listing media" on storage.objects for delete to authenticated using (bucket_id='listing-media' and (storage.foldername(name))[1]=(select auth.uid())::text);
