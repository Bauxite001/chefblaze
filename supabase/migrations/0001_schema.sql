-- Chef Blaze: tables, access rules and image storage.
-- Run once in the Supabase SQL editor.

create table public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- One row only: who he is and how to reach him.
create table public.profile (
  id smallint primary key default 1 check (id = 1),
  full_name text not null default 'Agbo Precious' check (char_length(btrim(full_name)) between 1 and 80),
  headline text not null default 'I cook with fire.' check (char_length(btrim(headline)) between 1 and 80),
  intro text not null default '' check (char_length(intro) <= 400),
  bio text not null default '' check (char_length(bio) <= 4000),
  portrait_path text,
  portrait_alt text not null default '' check (char_length(portrait_alt) <= 200),
  location text not null default '' check (char_length(location) <= 120),
  is_available boolean not null default true,
  whatsapp text not null default '' check (whatsapp ~ '^[0-9]{0,15}$'),
  email text not null default '' check (char_length(email) <= 200),
  instagram text not null default '' check (instagram ~ '^[A-Za-z0-9._]{0,30}$'),
  updated_at timestamptz not null default now()
);
insert into public.profile (id) values (1);

create table public.experiences (
  id uuid primary key default gen_random_uuid(),
  role text not null check (char_length(btrim(role)) between 1 and 100),
  place text not null check (char_length(btrim(place)) between 1 and 100),
  location text not null default '' check (char_length(location) <= 100),
  start_year integer not null check (start_year between 1950 and 2100),
  end_year integer check (end_year between 1950 and 2100),
  description text not null default '' check (char_length(description) <= 800),
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  check (end_year is null or end_year >= start_year)
);

create table public.dishes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 100),
  name text not null check (char_length(btrim(name)) between 1 and 80),
  cuisine text not null default '' check (char_length(cuisine) <= 40),
  story text not null default '' check (char_length(story) <= 1500),
  ingredients text[] not null default '{}' check (cardinality(ingredients) <= 20),
  occasion text not null default '' check (char_length(occasion) <= 120),
  cooked_year integer check (cooked_year between 1950 and 2100),
  image_path text,
  image_alt text not null default '' check (char_length(image_alt) <= 200),
  is_featured boolean not null default false,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 80),
  description text not null default '' check (char_length(description) <= 400),
  image_path text,
  image_alt text not null default '' check (char_length(image_alt) <= 200),
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  quote text not null check (char_length(btrim(quote)) between 1 and 600),
  author text not null check (char_length(btrim(author)) between 1 and 80),
  context text not null default '' check (char_length(context) <= 120),
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null check (char_length(btrim(question)) between 1 and 160),
  answer text not null check (char_length(btrim(answer)) between 1 and 1000),
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- Requests to hire him. Anyone may send one; only admins may read them.
create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 80),
  contact text not null check (char_length(btrim(contact)) between 5 and 120),
  kind text not null default '' check (char_length(kind) <= 80),
  event_date date,
  guests integer check (guests between 1 and 10000),
  message text not null check (char_length(btrim(message)) between 1 and 1500),
  is_handled boolean not null default false,
  created_at timestamptz not null default now()
);

create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
create trigger profile_touch before update on public.profile for each row execute function public.touch_updated_at();

-- A ceiling on enquiries, so the inbox can't be flooded by a script.
create function public.limit_enquiries() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.is_handled := false;
  new.created_at := now();
  if (select count(*) from public.enquiries where created_at > now() - interval '1 hour') >= 60 then
    raise exception 'too many enquiries' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
revoke all on function public.limit_enquiries() from public;
create trigger enquiries_limit before insert on public.enquiries for each row execute function public.limit_enquiries();

-- Being signed in is not enough: the account must also be on the admin list.
create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admin_users where user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

alter table public.admin_users enable row level security;
alter table public.profile enable row level security;
alter table public.experiences enable row level security;
alter table public.dishes enable row level security;
alter table public.services enable row level security;
alter table public.testimonials enable row level security;
alter table public.faqs enable row level security;
alter table public.enquiries enable row level security;

-- The admin list can't be read or changed through the website at all.
revoke all on public.admin_users from anon, authenticated;

-- The profile is a single row: it can be edited, never added to or deleted.
revoke all on public.profile from anon, authenticated;
grant select on public.profile to anon, authenticated;
grant update on public.profile to authenticated;
create policy "Anyone can read the profile" on public.profile for select using (true);
create policy "Admins change the profile" on public.profile for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

do $$
declare t text;
begin
  foreach t in array array['experiences', 'dishes', 'services', 'testimonials', 'faqs'] loop
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
    execute format('create policy "Anyone can read published rows" on public.%I for select using (is_published or (select public.is_admin()))', t);
    execute format('create policy "Admins add" on public.%I for insert to authenticated with check ((select public.is_admin()))', t);
    execute format('create policy "Admins change" on public.%I for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', t);
    execute format('create policy "Admins delete" on public.%I for delete to authenticated using ((select public.is_admin()))', t);
  end loop;
end $$;

revoke all on public.enquiries from anon, authenticated;
grant insert on public.enquiries to anon, authenticated;
grant select, update, delete on public.enquiries to authenticated;
create policy "Anyone can send an enquiry" on public.enquiries for insert with check (true);
create policy "Admins read enquiries" on public.enquiries for select to authenticated using ((select public.is_admin()));
create policy "Admins change enquiries" on public.enquiries for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins delete enquiries" on public.enquiries for delete to authenticated using ((select public.is_admin()));

-- Photographs: public to view by address; only admins can list, add, replace or remove.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 8388608, array['image/webp', 'image/jpeg', 'image/png', 'image/avif'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
create policy "Admins list media" on storage.objects for select to authenticated using (bucket_id = 'media' and (select public.is_admin()));
create policy "Admins add media" on storage.objects for insert to authenticated with check (bucket_id = 'media' and (select public.is_admin()));
create policy "Admins change media" on storage.objects for update to authenticated using (bucket_id = 'media' and (select public.is_admin())) with check (bucket_id = 'media' and (select public.is_admin()));
create policy "Admins remove media" on storage.objects for delete to authenticated using (bucket_id = 'media' and (select public.is_admin()));
