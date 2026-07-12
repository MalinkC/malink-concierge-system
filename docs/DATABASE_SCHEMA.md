# Database Schema

## Fuente revisada

- `supabase/schema.sql`
- `supabase/patch-beta-fields.sql`
- `supabase/patch-internal-users-user-id.sql`
- `supabase/reset-malink-pass.sql`
- Uso desde `lib/bookings-repository.ts`
- Uso desde `public-web.js`

## Tablas documentadas en `schema.sql`

### `internal_users`

Campos principales:

- `id` uuid, primary key.
- `email` text, unique, required.
- `full_name` text.
- `role` text, default `operator`.
- `active` boolean, default true.
- `created_at` timestamptz.

Uso:

- Controla quien puede entrar al panel interno.
- Consultada por RPC `is_internal_user()`.

### `clients`

Campos principales:

- `id` uuid, primary key.
- `full_name` text.
- `phone` text.
- `email` text.
- `language` text, default `es`.
- `hotel_or_address` text.
- `notes` text.
- `extra_data` jsonb.
- `created_at`, `updated_at`.

Uso:

- Datos del viajero/cliente.
- La Edge Function publica crea cliente si no existe.
- El panel interno actualiza/crea cliente desde `saveBooking`.

### `drivers`

Campos principales:

- `id` uuid, primary key.
- `name` text.
- `phone` text.
- `vehicle` text.
- `plates` text.
- `active` boolean.
- `notes` text.
- `extra_data` jsonb.
- `created_at`, `updated_at`.

Uso:

- Datos del chofer/taxi asignado.
- Relacion opcional desde `bookings.driver_id`.

### `bookings`

Campos principales:

- `id` uuid, primary key.
- `client_id` uuid, foreign key a `clients.id`.
- `driver_id` uuid, foreign key a `drivers.id`.
- `voucher_code` text, unique.
- `secure_token` text, unique.
- `status` `booking_status`.
- `currency` text.
- `total_sale` numeric.
- `total_cost` numeric.
- `deposit_amount` numeric.
- `balance_due` numeric.
- `payment_status` `payment_status`.
- `payment_method` text.
- `incident_notes` text.
- `private_notes` text.
- `extra_data` jsonb.
- `created_by` uuid, foreign key a `auth.users.id`.
- `created_at`, `updated_at`.

Relaciones:

- Una reserva pertenece a un cliente.
- Una reserva puede tener chofer.
- Una reserva tiene muchos `booking_items`.
- Una reserva puede tener comisiones, logs de mensaje y escaneos.

### `booking_items`

Campos principales:

- `id` uuid, primary key.
- `booking_id` uuid, foreign key a `bookings.id`, cascade delete.
- `title` text.
- `category` text.
- `service_date` date.
- `pickup_time` time.
- `pickup_location` text.
- `dropoff_location` text.
- `pax` integer.
- `public_notes` text.
- `internal_notes` text.
- `partner_name` text.
- `partner_phone` text.
- `partner_cost` numeric.
- `sale_price` numeric.
- `extra_data` jsonb.
- `created_at`, `updated_at`.

Uso:

- Desglose de servicios: taxi, tour, actividad, aliado o in-house.
- La Edge Function actualizada acepta `booking_items` como array.

### `voucher_scans`

Campos principales:

- `id` uuid, primary key.
- `booking_id` uuid, foreign key a `bookings.id`.
- `scanned_at` timestamptz.
- `scanned_by` text.
- `scan_context` text.
- `ip_address` inet.
- `user_agent` text.

Uso:

- Auditoria de consultas/escaneos del voucher.
- `get_public_pass` registra escaneo.

### `commissions`

Campos principales:

- `id` uuid, primary key.
- `booking_id` uuid, foreign key a `bookings.id`.
- `ally_name` text.
- `ally_type` text.
- `amount` numeric.
- `status` `commission_status`.
- `notes` text.
- `paid_at` timestamptz.
- `created_at`, `updated_at`.

Uso:

- Seguimiento de comisiones por aliados, vendedores o delegados.

### `message_logs`

Campos principales:

- `id` uuid, primary key.
- `booking_id` uuid, foreign key a `bookings.id`.
- `client_id` uuid, foreign key a `clients.id`.
- `channel` `message_channel`.
- `recipient` text.
- `template_name` text.
- `payload` jsonb.
- `provider_message_id` text.
- `status` `message_status`.
- `error_message` text.
- `sent_at` timestamptz.
- `created_at`.

Uso:

- Preparado para registrar mensajes por WhatsApp/email/SMS.

### `tour_templates`

Campos principales:

- `id` uuid, primary key.
- `title` text.
- `category` text.
- `description` text.
- `itinerary` text.
- `sale_price` numeric.
- `partner_cost` numeric.
- `currency` text.
- `capacity_min` integer.
- `capacity_max` integer.
- `whats_included` text.
- `whats_not_included` text.
- `images` jsonb.
- `duration` text.
- `meeting_point` text.
- `languages` text array.
- `active` boolean.
- `created_at`, `updated_at`.

Uso:

- Plantillas internas de tours y actividades.
- Deben alinearse con la publicacion publica.

## Tablas usadas pero no completas en el schema local

### `catalog_services`

Usada por:

- `public-web.js`
- Web publica para listar servicios publicados.

Campos esperados por la web:

- `id`
- `slug`
- `title`/`name`
- `description`
- `category`/`type`
- `price`
- `currency`
- `is_published`
- `image_url` o imagenes equivalentes
- Datos de aliado/proveedor, incluidos y cotizador.

Debe revisarse en Supabase porque no esta definida en `schema.sql`.

### `allies`

Usada por:

- `public-web.js`
- `aliados.html`

Campos esperados:

- `id`
- `name`
- `description`
- `city`
- `category`
- `image_url`
- `is_published`
- Datos de vitrina y contacto.

Riesgo detectado:

- Se observo previamente error por `allies?is_published=eq.true`, indicando que `is_published` podria no existir en esa tabla.

## Estados de reservaciones

Definidos en `booking_status`:

- `draft`
- `preconfirmed`
- `pending_driver`
- `pending_partner`
- `confirmed`
- `pass_issued`
- `sent`
- `in_progress`
- `completed`
- `cancelled`
- `incident`

Flujo objetivo indicado:

```text
draft -> preconfirmed -> confirmed -> pass_issued -> sent -> in_progress -> completed
```

## Estados de pago

Definidos en `payment_status`:

- `pending`
- `partial`
- `paid`
- `refunded`

## Estados de comision

Definidos en `commission_status`:

- `pending`
- `payable`
- `paid`
- `cancelled`

## Estados de mensajes

Canales:

- `whatsapp`
- `email`
- `sms`

Estados:

- `queued`
- `sent`
- `failed`

## Estados pendientes para publicaciones, aliados y vouchers

No estan consolidados como enum principal. El requerimiento pendiente pide:

- `draft`
- `review`
- `published`
- `paused`
- `archived`

Recomendacion:

- Crear un modelo unico de estado para `catalog_services`, `allies` y publicaciones.
- Evitar depender solo de booleanos `active` o `is_published` si se necesita revision operativa.

## Politicas de seguridad

El esquema habilita RLS en las tablas principales. La seguridad interna se basa en:

- `auth.uid()`
- RPC `is_internal_user()`
- Politicas para usuarios internos activos.

Puntos a verificar directamente en Supabase:

- Politicas reales aplicadas a `catalog_services` y `allies`.
- Si la anon key puede leer solo registros publicados.
- Si `get_public_pass` no expone telefono, costo interno, comisiones ni notas privadas.
- Si `create-booking-public` usa service role solo dentro de Edge Function y no en frontend.
