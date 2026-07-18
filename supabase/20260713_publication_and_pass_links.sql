-- Malink Concierge: publication and pass links
-- Non destructive migration. Review and run manually in Supabase SQL Editor.
-- Do not run reset files in production.

do $$
begin
  if not exists (select 1 from pg_type where typname = 'editorial_status') then
    create type public.editorial_status as enum ('draft', 'published', 'paused', 'archived');
  end if;
end $$;

create table if not exists public.catalog_services (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  type text not null default 'tour',
  name text not null,
  description text,
  city text,
  duration text,
  price_public numeric(12,2) default 0,
  price_per_person numeric(12,2) default 0,
  price_pp numeric(12,2) default 0,
  min_pax integer default 1,
  max_pax integer default 10,
  cover_image_url text,
  gallery_urls jsonb default '[]'::jsonb,
  includes jsonb default '[]'::jsonb,
  not_includes jsonb default '[]'::jsonb,
  itinerary jsonb default '[]'::jsonb,
  policies jsonb default '[]'::jsonb,
  vehicle_tiers jsonb default '[]'::jsonb,
  taxi_private jsonb default '{"enabled":false}'::jsonb,
  segment text,
  editorial_status public.editorial_status not null default 'draft',
  is_published boolean default false,
  is_featured boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.catalog_services add column if not exists price_public numeric(12,2) default 0;
alter table public.catalog_services add column if not exists price_per_person numeric(12,2) default 0;
alter table public.catalog_services add column if not exists vehicle_tiers jsonb default '[]'::jsonb;
alter table public.catalog_services add column if not exists taxi_private jsonb default '{"enabled":false}'::jsonb;
alter table public.catalog_services add column if not exists editorial_status public.editorial_status not null default 'draft';
alter table public.catalog_services add column if not exists is_published boolean default false;

update public.catalog_services
set editorial_status = 'published'
where is_published = true
  and editorial_status <> 'published';

alter table public.catalog_services enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'catalog_services' and policyname = 'catalog_services_public_published_read') then
    create policy catalog_services_public_published_read on public.catalog_services
      for select
      using (editorial_status = 'published');
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'catalog_services' and policyname = 'catalog_services_internal_manage') then
    create policy catalog_services_internal_manage on public.catalog_services
      for all
      using (public.is_internal_user())
      with check (public.is_internal_user());
  end if;
end $$;

create table if not exists public.allies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text,
  cat text,
  subcategory text,
  subcat text,
  ally_type text default 'activity',
  level text default '1',
  city text,
  location text,
  loc text,
  phone text,
  hours text,
  description text,
  contact_name text,
  cover_image_url text,
  gallery_urls jsonb default '[]'::jsonb,
  services jsonb default '[]'::jsonb,
  taxi_private jsonb default '{"enabled":false}'::jsonb,
  includes jsonb default '[]'::jsonb,
  inc jsonb default '[]'::jsonb,
  editorial_status public.editorial_status not null default 'draft',
  is_published boolean default false,
  status text default 'pending',
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.allies add column if not exists category text;
alter table public.allies add column if not exists subcategory text;
alter table public.allies add column if not exists location text;
alter table public.allies add column if not exists contact_name text;
alter table public.allies add column if not exists includes jsonb default '[]'::jsonb;
alter table public.allies add column if not exists inc jsonb default '[]'::jsonb;
alter table public.allies add column if not exists editorial_status public.editorial_status not null default 'draft';
alter table public.allies add column if not exists is_published boolean default false;
alter table public.allies add column if not exists status text default 'pending';
alter table public.allies add column if not exists national boolean default false;
alter table public.allies add column if not exists international boolean default false;

update public.allies
set editorial_status = 'published'
where is_published = true
  and editorial_status <> 'published';

alter table public.allies enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'allies' and policyname = 'allies_public_published_read') then
    create policy allies_public_published_read on public.allies
      for select
      using (editorial_status = 'published');
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'allies' and policyname = 'allies_internal_manage') then
    create policy allies_internal_manage on public.allies
      for all
      using (public.is_internal_user())
      with check (public.is_internal_user());
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'catalog_services' and policyname = 'catalog_services_public_is_published_read') then
    create policy catalog_services_public_is_published_read on public.catalog_services
      for select
      using (is_published = true);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'allies' and policyname = 'allies_public_is_published_read') then
    create policy allies_public_is_published_read on public.allies
      for select
      using (is_published = true);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'allies' and policyname = 'allies_public_pending_insert') then
    create policy allies_public_pending_insert on public.allies
      for insert
      with check (is_published = false and editorial_status = 'draft' and status = 'pending');
  end if;
end $$;

create index if not exists catalog_services_editorial_status_idx on public.catalog_services(editorial_status);
create index if not exists catalog_services_is_published_idx on public.catalog_services(is_published);
create index if not exists catalog_services_slug_idx on public.catalog_services(slug);
create index if not exists allies_editorial_status_idx on public.allies(editorial_status);
create index if not exists allies_is_published_idx on public.allies(is_published);

alter table public.bookings add column if not exists folio text;
create index if not exists bookings_folio_idx on public.bookings(folio);

create or replace function public.get_public_pass(pass_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  result jsonb;
  found_booking_id uuid;
begin
  select b.id
  into found_booking_id
  from public.bookings b
  where b.secure_token = pass_token
    and b.status in ('confirmed', 'sent', 'in_progress', 'completed', 'incident', 'pass_issued', 'preconfirmed')
  limit 1;

  if found_booking_id is null then
    return null;
  end if;

  insert into public.voucher_scans (booking_id, scan_context)
  values (found_booking_id, 'public_pass_open');

  select jsonb_build_object(
    'id', b.id,
    'voucher_code', b.voucher_code,
    'secure_token', b.secure_token,
    'status', b.status,
    'currency', b.currency,
    'deposit_amount', b.deposit_amount,
    'balance_due', b.balance_due,
    'payment_status', b.payment_status,
    'created_at', b.created_at,
    'updated_at', b.updated_at,
    'extra_data', b.extra_data,
    'client', jsonb_build_object(
      'id', c.id,
      'full_name', c.full_name,
      'language', c.language,
      'hotel_or_address', c.hotel_or_address,
      'room_number', c.extra_data ->> 'roomNumber',
      'visible_notes', c.extra_data ->> 'visibleNotes'
    ),
    'items', coalesce(items.items, '[]'::jsonb),
    'driver', jsonb_build_object(
      'name', d.name,
      'vehicle', d.vehicle,
      'plates', d.plates
    )
  )
  into result
  from public.bookings b
  left join public.clients c on c.id = b.client_id
  left join public.drivers d on d.id = b.driver_id
  left join lateral (
    select jsonb_agg(
      jsonb_build_object(
        'id', bi.id,
        'title', bi.title,
        'category', bi.category,
        'service_date', bi.service_date,
        'pickup_time', bi.pickup_time,
        'pickup_location', bi.pickup_location,
        'dropoff_location', bi.dropoff_location,
        'pax', bi.pax,
        'public_notes', bi.public_notes,
        'sale_price', bi.sale_price,
        'extra_data', bi.extra_data
      )
      order by bi.created_at asc
    ) as items
    from public.booking_items bi
    where bi.booking_id = b.id
  ) items on true
  where b.id = found_booking_id;

  return result;
end;
$$;

grant execute on function public.get_public_pass(text) to anon, authenticated;

create or replace function public.get_public_pass_by_folio(pass_folio text, pass_token text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  result jsonb;
  found_booking_id uuid;
begin
  select b.id
  into found_booking_id
  from public.bookings b
  where (b.folio = pass_folio or b.voucher_code = pass_folio)
    and (coalesce(pass_token, '') = '' or b.secure_token = pass_token)
    and b.status in ('draft', 'preconfirmed', 'confirmed', 'pass_issued', 'sent', 'in_progress', 'completed', 'incident')
  limit 1;

  if found_booking_id is null then
    return null;
  end if;

  insert into public.voucher_scans (booking_id, scan_context)
  values (found_booking_id, 'public_pass_open');

  select jsonb_build_object(
    'id', b.id,
    'folio', b.folio,
    'voucher_code', coalesce(b.voucher_code, b.folio),
    'secure_token', b.secure_token,
    'status', b.status,
    'currency', b.currency,
    'total_sale', b.total_sale,
    'deposit_amount', b.deposit_amount,
    'balance_due', b.balance_due,
    'payment_status', b.payment_status,
    'created_at', b.created_at,
    'updated_at', b.updated_at,
    'extra_data', b.extra_data,
    'client', jsonb_build_object(
      'id', c.id,
      'full_name', c.full_name,
      'phone', c.phone,
      'email', c.email,
      'language', c.language,
      'hotel_or_address', c.hotel_or_address,
      'room_number', c.extra_data ->> 'roomNumber',
      'visible_notes', c.extra_data ->> 'visibleNotes'
    ),
    'items', coalesce(items.items, '[]'::jsonb)
  )
  into result
  from public.bookings b
  left join public.clients c on c.id = b.client_id
  left join lateral (
    select jsonb_agg(
      jsonb_build_object(
        'id', bi.id,
        'title', bi.title,
        'category', bi.category,
        'service_date', bi.service_date,
        'pickup_time', bi.pickup_time,
        'pickup_location', bi.pickup_location,
        'dropoff_location', bi.dropoff_location,
        'pax', bi.pax,
        'public_notes', bi.public_notes,
        'partner_name', bi.partner_name,
        'sale_price', bi.sale_price,
        'extra_data', bi.extra_data
      )
      order by bi.created_at asc
    ) as items
    from public.booking_items bi
    where bi.booking_id = b.id
  ) items on true
  where b.id = found_booking_id;

  return result;
end;
$$;

grant execute on function public.get_public_pass_by_folio(text, text) to anon, authenticated;
