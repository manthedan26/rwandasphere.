-- RwandaSphere initial database schema.
-- Run in Supabase SQL Editor. Review the RLS policies before public launch.

create extension if not exists pgcrypto;

create type public.account_role as enum ('user','institution','admin');
create type public.institution_status as enum ('pending','approved','rejected','suspended');
create type public.review_status as enum ('pending','published','rejected','removed');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'RwandaSphere user',
  avatar_url text,
  role public.account_role not null default 'user',
  created_at timestamptz not null default now()
);

create table public.institutions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category text not null,
  description text,
  address text,
  district text,
  province text,
  phone text,
  email text,
  website text,
  logo_url text,
  status public.institution_status not null default 'pending',
  claimed boolean not null default false,
  average_rating numeric(3,2) not null default 0,
  review_count integer not null default 0,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint institution_rating_range check (average_rating between 0 and 5),
  constraint institution_review_count_nonnegative check (review_count >= 0)
);

create table public.institution_members (
  institution_id uuid not null references public.institutions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  member_role text not null default 'manager' check (member_role in ('owner','manager')),
  approved boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (institution_id,user_id)
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  title text,
  body text not null check (char_length(body) between 10 and 4000),
  status public.review_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(institution_id,user_id)
);

create table public.institution_responses (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null unique references public.reviews(id) on delete cascade,
  institution_id uuid not null references public.institutions(id) on delete cascade,
  responder_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 2 and 2000),
  created_at timestamptz not null default now()
);

create table public.review_reports (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.reviews(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null,
  details text,
  status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')),
  created_at timestamptz not null default now(),
  unique(review_id,reporter_id)
);

-- Automatically create a standard user profile after email signup.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name','RwandaSphere user'),
    'user'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Keep institution rating summaries synchronized with published reviews.
create or replace function public.refresh_institution_rating()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare target_id uuid;
begin
  target_id := coalesce(new.institution_id, old.institution_id);
  update public.institutions i
  set average_rating = coalesce((select round(avg(r.rating)::numeric,2)
      from public.reviews r where r.institution_id=target_id and r.status='published'),0),
      review_count = (select count(*) from public.reviews r
      where r.institution_id=target_id and r.status='published'),
      updated_at = now()
  where i.id=target_id;
  return coalesce(new,old);
end;
$$;

create trigger reviews_rating_refresh
after insert or update or delete on public.reviews
for each row execute procedure public.refresh_institution_rating();

alter table public.profiles enable row level security;
alter table public.institutions enable row level security;
alter table public.institution_members enable row level security;
alter table public.reviews enable row level security;
alter table public.institution_responses enable row level security;
alter table public.review_reports enable row level security;

-- Profiles: public display names are visible; users can update only their own display fields.
create policy "Profiles are viewable" on public.profiles for select using (true);
create policy "Users update own profile" on public.profiles for update
using (auth.uid() = id) with check (auth.uid() = id and role = (select p.role from public.profiles p where p.id=auth.uid()));

-- Institutions: approved profiles are public. Owners/admins can see their own pending submissions.
create policy "Approved institutions are public" on public.institutions for select
using (status='approved' or created_by=auth.uid() or exists (
  select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'
));
create policy "Signed in users can submit institution" on public.institutions for insert
to authenticated with check (created_by=auth.uid() and status='pending' and claimed=false);
create policy "Institution managers update own institution" on public.institutions for update
to authenticated using (exists(select 1 from public.institution_members m
  where m.institution_id=id and m.user_id=auth.uid() and m.approved=true))
with check (exists(select 1 from public.institution_members m
  where m.institution_id=id and m.user_id=auth.uid() and m.approved=true));
-- Admin policies should be added through a hardened admin function/edge function, not client-side role claims.

create policy "Users see their membership" on public.institution_members for select
to authenticated using (user_id=auth.uid());
create policy "Users request institution access" on public.institution_members for insert
to authenticated with check (user_id=auth.uid() and approved=false);
-- Only server/admin workflow should approve membership.

create policy "Published reviews public; authors see own" on public.reviews for select
using (status='published' or user_id=auth.uid() or exists(
  select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'
));
create policy "Users submit own pending review" on public.reviews for insert
to authenticated with check (user_id=auth.uid() and status='pending');
create policy "Authors edit own pending reviews" on public.reviews for update
to authenticated using (user_id=auth.uid() and status='pending')
with check (user_id=auth.uid() and status='pending');

create policy "Institution responses are public" on public.institution_responses for select using (true);
create policy "Approved institution managers respond" on public.institution_responses for insert
to authenticated with check (responder_id=auth.uid() and exists(
  select 1 from public.institution_members m
  where m.institution_id=institution_id and m.user_id=auth.uid() and m.approved=true
));

create policy "Reporters and admins view reports" on public.review_reports for select
to authenticated using (reporter_id=auth.uid() or exists(
  select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'
));
create policy "Users report reviews" on public.review_reports for insert
to authenticated with check (reporter_id=auth.uid());

-- IMPORTANT:
-- Do not promote users to admin from the browser. Assign the first admin manually
-- in Supabase SQL Editor after creating your account:
-- update public.profiles set role='admin' where id='YOUR_AUTH_USER_UUID';
-- Protect this SQL Editor access and never expose the Supabase service_role key.
