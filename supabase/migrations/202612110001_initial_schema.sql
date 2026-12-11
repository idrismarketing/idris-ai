-- iDris initial database schema
-- Run in Supabase SQL Editor. Designed for Supabase Auth + PostgreSQL.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  full_name text,
  avatar_url text,
  phone text,
  country_code text,
  city text,
  bio text,
  account_type text not null default 'personal'
    check (account_type in ('personal', 'business')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  slug text not null unique,
  description text,
  category_id uuid references public.categories(id) on delete set null,
  logo_url text,
  cover_url text,
  email text,
  phone text,
  website text,
  country_code text,
  city text,
  address text,
  verification_status text not null default 'unverified'
    check (verification_status in ('unverified', 'pending', 'verified', 'rejected')),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  business_id uuid references public.businesses(id) on delete set null,
  category_id uuid references public.categories(id) on delete set null,
  title text not null,
  slug text not null unique,
  description text,
  price numeric(14,2) check (price is null or price >= 0),
  currency text not null default 'USD',
  condition text check (condition is null or condition in ('new', 'used', 'refurbished', 'not_applicable')),
  listing_type text not null default 'product'
    check (listing_type in ('product', 'service', 'property', 'vehicle', 'agriculture', 'other')),
  country_code text,
  city text,
  image_urls text[] not null default '{}',
  status text not null default 'draft'
    check (status in ('draft', 'active', 'sold', 'archived', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.saved_listings (
  user_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid references public.listings(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.conversation_members (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  constraint message_body_not_empty check (length(trim(body)) > 0)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  link_url text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists businesses_owner_id_idx on public.businesses(owner_id);
create index if not exists businesses_category_id_idx on public.businesses(category_id);
create index if not exists listings_seller_id_idx on public.listings(seller_id);
create index if not exists listings_status_created_idx on public.listings(status, created_at desc);
create index if not exists listings_category_id_idx on public.listings(category_id);
create index if not exists saved_listings_user_id_idx on public.saved_listings(user_id);
create index if not exists conversation_members_user_id_idx on public.conversation_members(user_id);
create index if not exists messages_conversation_created_idx on public.messages(conversation_id, created_at);
create index if not exists notifications_user_created_idx on public.notifications(user_id, created_at desc);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists businesses_set_updated_at on public.businesses;
create trigger businesses_set_updated_at before update on public.businesses
for each row execute function public.set_updated_at();

drop trigger if exists listings_set_updated_at on public.listings;
create trigger listings_set_updated_at before update on public.listings
for each row execute function public.set_updated_at();

drop trigger if exists conversations_set_updated_at on public.conversations;
create trigger conversations_set_updated_at before update on public.conversations
for each row execute function public.set_updated_at();

-- Create a profile automatically when a new Supabase Auth user registers.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Security-definer checks avoid recursive RLS when checking conversation access.
create or replace function public.can_manage_conversation_members(target_conversation uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $
  select exists (
    select 1 from public.conversations c
    where c.id = target_conversation
      and (c.created_by = (select auth.uid()) or exists (
        select 1 from public.conversation_members cm
        where cm.conversation_id = c.id and cm.user_id = (select auth.uid())
      ))
  );
$;

create or replace function public.is_conversation_member(target_conversation uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.conversation_members cm
    where cm.conversation_id = target_conversation
      and cm.user_id = (select auth.uid())
  );
$$;

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.businesses enable row level security;
alter table public.listings enable row level security;
alter table public.saved_listings enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;

create policy "Profiles are visible to signed-in users"
on public.profiles for select to authenticated using (true);
create policy "Users can create their own profile"
on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "Users can update their own profile"
on public.profiles for update to authenticated
using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "Categories are publicly readable"
on public.categories for select to anon, authenticated using (true);

create policy "Published businesses are publicly readable"
on public.businesses for select to anon, authenticated
using (is_published = true or owner_id = (select auth.uid()));
create policy "Owners can create businesses"
on public.businesses for insert to authenticated
with check (owner_id = (select auth.uid()));
create policy "Owners can update businesses"
on public.businesses for update to authenticated
using (owner_id = (select auth.uid()))
with check (owner_id = (select auth.uid()));
create policy "Owners can delete businesses"
on public.businesses for delete to authenticated
using (owner_id = (select auth.uid()));

create policy "Active listings are publicly readable"
on public.listings for select to anon, authenticated
using (status = 'active' or seller_id = (select auth.uid()));
create policy "Sellers can create listings"
on public.listings for insert to authenticated
with check (seller_id = (select auth.uid()));
create policy "Sellers can update listings"
on public.listings for update to authenticated
using (seller_id = (select auth.uid()))
with check (seller_id = (select auth.uid()));
create policy "Sellers can delete listings"
on public.listings for delete to authenticated
using (seller_id = (select auth.uid()));

create policy "Users can view their saved listings"
on public.saved_listings for select to authenticated
using (user_id = (select auth.uid()));
create policy "Users can save listings"
on public.saved_listings for insert to authenticated
with check (user_id = (select auth.uid()));
create policy "Users can remove saved listings"
on public.saved_listings for delete to authenticated
using (user_id = (select auth.uid()));

create policy "Conversation members can view conversations"
on public.conversations for select to authenticated
using (public.is_conversation_member(id));
create policy "Authenticated users can start conversations"
on public.conversations for insert to authenticated
with check (created_by = (select auth.uid()));
create policy "Conversation members can view membership"
on public.conversation_members for select to authenticated
using (public.is_conversation_member(conversation_id));
create policy "Conversation participants can add members"
on public.conversation_members for insert to authenticated
with check (
  user_id = (select auth.uid())
  and public.can_manage_conversation_members(conversation_id)
);
create policy "Users can leave a conversation"
on public.conversation_members for delete to authenticated
using (user_id = (select auth.uid()));

create policy "Members can read conversation messages"
on public.messages for select to authenticated
using (public.is_conversation_member(conversation_id));
create policy "Members can send messages as themselves"
on public.messages for insert to authenticated
with check (
  sender_id = (select auth.uid())
  and public.is_conversation_member(conversation_id)
);
create policy "Senders can update their own messages"
on public.messages for update to authenticated
using (sender_id = (select auth.uid()))
with check (sender_id = (select auth.uid()));

create policy "Users can view their notifications"
on public.notifications for select to authenticated
using (user_id = (select auth.uid()));
create policy "Users can mark their notifications as read"
on public.notifications for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

-- Intentionally no client-side policies for creating categories or notifications.
-- Add privileged server-side workflows/admin policies when those modules are implemented.


-- Seller onboarding and listing media extensions (safe to re-run).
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
create policy "Public can view media for active listings" on public.listing_media
for select to anon, authenticated using (
  exists (select 1 from public.listings l where l.id = listing_id and (l.status = 'active' or l.seller_id = (select auth.uid())))
);
drop policy if exists "Sellers can add media to their listings" on public.listing_media;
create policy "Sellers can add media to their listings" on public.listing_media
for insert to authenticated with check (
  owner_id = (select auth.uid()) and exists (
    select 1 from public.listings l where l.id = listing_id and l.seller_id = (select auth.uid())
  )
);
drop policy if exists "Sellers can remove their listing media" on public.listing_media;
create policy "Sellers can remove their listing media" on public.listing_media
for delete to authenticated using (owner_id = (select auth.uid()));
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('listing-media','listing-media',true,52428800,array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "Public read listing media" on storage.objects;
create policy "Public read listing media" on storage.objects for select to anon, authenticated using (bucket_id = 'listing-media');
drop policy if exists "Owners upload listing media" on storage.objects;
create policy "Owners upload listing media" on storage.objects for insert to authenticated with check (
 bucket_id = 'listing-media' and (storage.foldername(name))[1] = (select auth.uid())::text
);
drop policy if exists "Owners update listing media" on storage.objects;
create policy "Owners update listing media" on storage.objects for update to authenticated using (
 bucket_id = 'listing-media' and (storage.foldername(name))[1] = (select auth.uid())::text
) with check (bucket_id = 'listing-media' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "Owners delete listing media" on storage.objects;
create policy "Owners delete listing media" on storage.objects for delete to authenticated using (
 bucket_id = 'listing-media' and (storage.foldername(name))[1] = (select auth.uid())::text
);
