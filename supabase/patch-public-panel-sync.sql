-- Malink Concierge: sincronizacion Panel <-> Web Publica
-- Ejecutar manualmente en Supabase SQL Editor despues de revisar.
-- No reemplaza el schema base; agrega compatibilidad con el panel y la web publica.

create table if not exists public.catalog_services (
  id text primary key default gen_random_uuid()::text,
  type text not null default 'tour',
  name text not null,
  slug text,
  description text,
  tagline text,
  city text default 'Playa del Carmen',
  duration text,
  min_pax integer default 1,
  max_pax integer default 15,
  price_pp numeric(12,2) default 0,
  includes jsonb default '[]'::jsonb,
  not_includes jsonb default '[]'::jsonb,
  itinerary jsonb default '[]'::jsonb,
  policies jsonb default '[]'::jsonb,
  cover_image_url text,
  gallery_urls jsonb default '[]'::jsonb,
  is_published boolean default false,
  is_featured boolean default false,
  taxi_included boolean default false,
  taxi_cost numeric(12,2) default 0,
  segment text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.catalog_services enable row level security;

drop policy if exists catalog_public_read on public.catalog_services;
create policy catalog_public_read on public.catalog_services
  for select
  using (is_published = true);

drop policy if exists catalog_auth_write on public.catalog_services;
create policy catalog_auth_write on public.catalog_services
  for all
  using (auth.uid() is not null)
  with check (auth.uid() is not null);

create table if not exists public.allies (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  cat text,
  subcat text,
  ally_type text default 'activity',
  level text default '1',
  city text,
  loc text,
  phone text,
  hours text,
  description text,
  emoji text,
  national boolean default true,
  international boolean default true,
  langs text,
  comm numeric default 15,
  cover_image_url text,
  gallery_urls jsonb default '[]'::jsonb,
  services jsonb default '[]'::jsonb,
  taxi_private jsonb default '{"enabled":false}'::jsonb,
  inc jsonb default '[]'::jsonb,
  is_published boolean default false,
  is_public boolean default false,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.allies enable row level security;

drop policy if exists allies_public_read on public.allies;
create policy allies_public_read on public.allies
  for select
  using (is_published = true);

drop policy if exists allies_auth_write on public.allies;
create policy allies_auth_write on public.allies
  for all
  using (auth.uid() is not null)
  with check (auth.uid() is not null);

alter table public.bookings add column if not exists folio text unique;
alter table public.bookings add column if not exists channel text default 'web';
alter table public.bookings add column if not exists service_name text;
alter table public.bookings add column if not exists service_date date;
alter table public.bookings add column if not exists pickup_time time;
alter table public.bookings add column if not exists pickup_location text;
alter table public.bookings add column if not exists pax integer default 1;
alter table public.bookings add column if not exists price_per_person numeric(12,2) default 0;
alter table public.bookings add column if not exists taxi_fixed_price numeric(12,2) default 0;
alter table public.bookings add column if not exists city text;
alter table public.bookings add column if not exists type text;
alter table public.bookings add column if not exists catalog_service_id text;
alter table public.bookings add column if not exists client_snapshot jsonb default '{}'::jsonb;
alter table public.bookings add column if not exists client_id_panel text;
alter table public.bookings add column if not exists secure_token_panel text;

create index if not exists bookings_folio_idx on public.bookings(folio);
create index if not exists bookings_channel_idx on public.bookings(channel);
create index if not exists catalog_services_slug_idx on public.catalog_services(slug);
create index if not exists catalog_services_public_idx on public.catalog_services(is_published);
create index if not exists allies_public_idx on public.allies(is_published);

-- Importante: no crear una policy publica "USING (true)" sobre bookings.
-- La consulta publica de pass debe hacerse por RPC con campos filtrados.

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
    and (
      pass_token is null
      or b.secure_token = pass_token
      or b.secure_token_panel = pass_token
      or b.extra_data ->> 'secure_token' = pass_token
      or b.extra_data ->> 'secureToken' = pass_token
    )
    and b.status in ('draft', 'preconfirmed', 'pending_driver', 'pending_partner', 'confirmed', 'sent', 'in_progress', 'completed', 'incident', 'pass_issued')
  limit 1;

  if found_booking_id is null then
    return null;
  end if;

  insert into public.voucher_scans (booking_id, scan_context)
  values (found_booking_id, 'public_pass_open_by_folio');

  select jsonb_build_object(
    'id', b.id,
    'voucher_code', coalesce(b.voucher_code, b.folio),
    'secure_token', coalesce(b.secure_token, b.secure_token_panel, b.extra_data ->> 'secure_token', b.extra_data ->> 'secureToken'),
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
      'full_name', coalesce(c.full_name, b.client_snapshot ->> 'fullName', b.client_snapshot ->> 'full_name'),
      'phone', coalesce(c.phone, b.client_snapshot ->> 'phone'),
      'email', coalesce(c.email, b.client_snapshot ->> 'email'),
      'language', coalesce(c.language, b.client_snapshot ->> 'language', 'es'),
      'hotel_or_address', coalesce(c.hotel_or_address, b.pickup_location, b.client_snapshot ->> 'hotel_or_address', b.client_snapshot ->> 'hotelOrAddress'),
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
        'title', coalesce(bi.title, b.service_name),
        'category', coalesce(bi.category, b.type),
        'service_date', coalesce(bi.service_date, b.service_date),
        'pickup_time', coalesce(bi.pickup_time, b.pickup_time),
        'pickup_location', coalesce(bi.pickup_location, b.pickup_location),
        'dropoff_location', bi.dropoff_location,
        'pax', coalesce(bi.pax, b.pax),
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
