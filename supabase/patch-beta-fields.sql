alter table public.clients add column if not exists extra_data jsonb not null default '{}'::jsonb;
alter table public.drivers add column if not exists extra_data jsonb not null default '{}'::jsonb;
alter table public.bookings add column if not exists extra_data jsonb not null default '{}'::jsonb;
alter table public.booking_items add column if not exists extra_data jsonb not null default '{}'::jsonb;

alter type public.booking_status add value if not exists 'sent';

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
  from bookings b
  where b.secure_token = pass_token
    and b.status in ('confirmed', 'sent', 'in_progress', 'completed', 'incident', 'pass_issued', 'preconfirmed')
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
    'extra_data', b.extra_data,
    'client', jsonb_build_object(
      'id', c.id,
      'full_name', c.full_name,
      'language', c.language,
      'hotel_or_address', c.hotel_or_address,
      'room_number', c.extra_data ->> 'roomNumber',
      'visible_notes', c.extra_data ->> 'visibleNotes'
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

grant execute on function public.get_public_pass(text) to anon, authenticated;
