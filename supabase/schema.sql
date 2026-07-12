-- Instalacion limpia de Malink Pass.
-- En una instalacion inicial, esto evita errores si una ejecucion anterior quedo a medias.
-- Cuidado: al correr este archivo se borran las tablas existentes de Malink Pass.
drop function if exists public.get_public_pass(text) cascade;
drop function if exists public.generate_voucher_code() cascade;
drop function if exists public.is_internal_user() cascade;

drop table if exists public.message_logs cascade;
drop table if exists public.commissions cascade;
drop table if exists public.voucher_scans cascade;
drop table if exists public.booking_items cascade;
drop table if exists public.bookings cascade;
drop table if exists public.drivers cascade;
drop table if exists public.clients cascade;
drop table if exists public.internal_users cascade;

drop type if exists public.message_status cascade;
drop type if exists public.message_channel cascade;
drop type if exists public.commission_status cascade;
drop type if exists public.payment_status cascade;
drop type if exists public.booking_status cascade;

create extension if not exists pgcrypto;

create type booking_status as enum (
  'draft',
  'preconfirmed',
  'pending_driver',
  'pending_partner',
  'confirmed',
  'pass_issued',
  'sent',
  'in_progress',
  'completed',
  'cancelled',
  'incident'
);

create type payment_status as enum ('pending', 'partial', 'paid', 'refunded');
create type commission_status as enum ('pending', 'paid', 'cancelled');
create type message_channel as enum ('whatsapp', 'email', 'manual');
create type message_status as enum ('queued', 'sent', 'delivered', 'read', 'failed');

create table internal_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  full_name text,
  role text not null default 'operator',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table clients (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text,
  email text,
  language text not null default 'es',
  hotel_or_address text,
  notes text,
  extra_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table drivers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  vehicle text,
  plates text,
  active boolean not null default true,
  notes text,
  extra_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table bookings (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id) on delete set null,
  driver_id uuid references drivers(id) on delete set null,
  voucher_code text not null unique,
  secure_token text not null unique default encode(gen_random_bytes(24), 'hex'),
  status booking_status not null default 'draft',
  currency text not null default 'MXN',
  total_sale numeric(12,2) not null default 0,
  total_cost numeric(12,2) not null default 0,
  deposit_amount numeric(12,2) not null default 0,
  balance_due numeric(12,2) not null default 0,
  payment_status payment_status not null default 'pending',
  payment_method text,
  incident_notes text,
  private_notes text,
  extra_data jsonb not null default '{}'::jsonb,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table booking_items (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  title text not null,
  category text not null default 'transfer',
  service_date date,
  pickup_time time,
  pickup_location text,
  dropoff_location text,
  pax integer not null default 1,
  public_notes text,
  internal_notes text,
  partner_name text,
  partner_phone text,
  partner_cost numeric(12,2) not null default 0,
  sale_price numeric(12,2) not null default 0,
  extra_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table voucher_scans (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  scanned_at timestamptz not null default now(),
  scanned_by uuid references auth.users(id) on delete set null,
  scan_context text,
  ip_address inet,
  user_agent text
);

create table commissions (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  ally_name text not null,
  ally_type text,
  amount numeric(12,2) not null default 0,
  status commission_status not null default 'pending',
  notes text,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table message_logs (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references bookings(id) on delete set null,
  client_id uuid references clients(id) on delete set null,
  channel message_channel not null,
  recipient text not null,
  template_name text,
  payload jsonb not null default '{}'::jsonb,
  provider_message_id text,
  status message_status not null default 'queued',
  error_message text,
  sent_at timestamptz,
  created_at timestamptz not null default now()
);

create table tour_templates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'tour',
  description text,
  itinerary jsonb not null default '[]'::jsonb,
  sale_price numeric(12,2) not null default 0,
  partner_cost numeric(12,2) not null default 0,
  currency text not null default 'MXN',
  capacity_min integer not null default 1,
  capacity_max integer not null default 10,
  whats_included jsonb not null default '[]'::jsonb,
  whats_not_included jsonb not null default '[]'::jsonb,
  images jsonb not null default '[]'::jsonb,
  duration text,
  meeting_point text,
  languages jsonb not null default '["es"]'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index tour_templates_category_idx on tour_templates(category);
create index tour_templates_active_idx on tour_templates(active) where active;

create index bookings_secure_token_idx on bookings(secure_token);
create index bookings_status_idx on bookings(status);
create index booking_items_booking_id_idx on booking_items(booking_id);
create index voucher_scans_booking_id_idx on voucher_scans(booking_id);
create index commissions_booking_id_idx on commissions(booking_id);
create index message_logs_booking_id_idx on message_logs(booking_id);
create index internal_users_email_idx on internal_users(lower(email)) where active;

create or replace function is_internal_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from internal_users
    where active = true
      and lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

create or replace function generate_voucher_code()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  prefix text;
  next_sequence integer;
begin
  prefix := 'MLK-' || to_char(timezone('America/Cancun', now()), 'YYMMDD');

  select coalesce(max(split_part(voucher_code, '-', 3)::integer), 0) + 1
  into next_sequence
  from bookings
  where voucher_code like prefix || '-%';

  return prefix || '-' || lpad(next_sequence::text, 4, '0');
end;
$$;

create or replace function get_public_pass(pass_token text)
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
  from bookings b
  where b.secure_token = pass_token
    and b.status in ('preconfirmed', 'confirmed', 'pass_issued', 'in_progress', 'completed', 'incident')
  limit 1;

  if found_booking_id is null then
    return null;
  end if;

  insert into voucher_scans (booking_id, scan_context)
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
    'client', jsonb_build_object(
      'id', c.id,
      'full_name', c.full_name,
      'language', c.language,
      'hotel_or_address', c.hotel_or_address
    ),
    'item', jsonb_build_object(
      'id', i.id,
      'title', i.title,
      'category', i.category,
      'service_date', i.service_date,
      'pickup_time', i.pickup_time,
      'pickup_location', i.pickup_location,
      'dropoff_location', i.dropoff_location,
      'pax', i.pax,
      'public_notes', i.public_notes
    ),
    'driver', jsonb_build_object(
      'name', d.name,
      'vehicle', d.vehicle,
      'plates', d.plates
    )
  )
  into result
  from bookings b
  left join clients c on c.id = b.client_id
  left join drivers d on d.id = b.driver_id
  left join lateral (
    select *
    from booking_items bi
    where bi.booking_id = b.id
    order by bi.created_at asc
    limit 1
  ) i on true
  where b.id = found_booking_id;

  return result;
end;
$$;

alter table internal_users enable row level security;
alter table clients enable row level security;
alter table drivers enable row level security;
alter table bookings enable row level security;
alter table booking_items enable row level security;
alter table voucher_scans enable row level security;
alter table commissions enable row level security;
alter table message_logs enable row level security;
alter table tour_templates enable row level security;

create policy "Internal users can read allowlist" on internal_users
  for select to authenticated
  using (is_internal_user());

create policy "Internal users can read clients" on clients
  for select to authenticated
  using (is_internal_user());
create policy "Internal users can write clients" on clients
  for all to authenticated
  using (is_internal_user())
  with check (is_internal_user());

create policy "Internal users can read drivers" on drivers
  for select to authenticated
  using (is_internal_user());
create policy "Internal users can write drivers" on drivers
  for all to authenticated
  using (is_internal_user())
  with check (is_internal_user());

create policy "Internal users can read bookings" on bookings
  for select to authenticated
  using (is_internal_user());
create policy "Internal users can write bookings" on bookings
  for all to authenticated
  using (is_internal_user())
  with check (is_internal_user());

create policy "Internal users can read booking items" on booking_items
  for select to authenticated
  using (is_internal_user());
create policy "Internal users can write booking items" on booking_items
  for all to authenticated
  using (is_internal_user())
  with check (is_internal_user());

create policy "Internal users can read voucher scans" on voucher_scans
  for select to authenticated
  using (is_internal_user());
create policy "Internal users can write voucher scans" on voucher_scans
  for all to authenticated
  using (is_internal_user())
  with check (is_internal_user());

create policy "Internal users can read commissions" on commissions
  for select to authenticated
  using (is_internal_user());
create policy "Internal users can write commissions" on commissions
  for all to authenticated
  using (is_internal_user())
  with check (is_internal_user());

create policy "Internal users can read message logs" on message_logs
  for select to authenticated
  using (is_internal_user());
create policy "Internal users can write message logs" on message_logs
  for all to authenticated
  using (is_internal_user())
  with check (is_internal_user());

create policy "Anyone can read active tour templates" on tour_templates
  for select using (active = true);

create policy "Internal users can read all tour templates" on tour_templates
  for select to authenticated
  using (is_internal_user());

create policy "Internal users can write tour templates" on tour_templates
  for all to authenticated
  using (is_internal_user())
  with check (is_internal_user());

grant execute on function is_internal_user() to authenticated;
grant execute on function generate_voucher_code() to authenticated;
grant execute on function get_public_pass(text) to anon, authenticated;

-- After creating your Supabase Auth user, add it here:
-- insert into internal_users (email, full_name, role) values ('tu-email@dominio.com', 'Malink Admin', 'admin');
