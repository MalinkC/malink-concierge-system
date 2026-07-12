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
