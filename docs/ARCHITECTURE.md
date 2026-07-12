# Architecture

## Arquitectura del frontend

El proyecto tiene dos frontends:

1. Web publica estatica
   - Archivos principales: `web-publica.html`, `catalogo.html`, `tour.html`, `aliados.html`, `ser-aliado.html`, `pass.html`, `public-web.js`, `public-web.css`, `styles.css`.
   - Pensada para subir a Hostinger como archivos estaticos.
   - Consume Supabase REST para catalogo y aliados.
   - Consume la Edge Function `create-booking-public` para solicitudes.
   - Abre WhatsApp como canal de confirmacion/fallback.

2. Panel interno Next.js
   - Rutas bajo `app/`.
   - Componentes principales bajo `components/`.
   - Repositorios de datos bajo `lib/`.
   - Usa Supabase Auth y Supabase Database.
   - Incluye dashboard, generador manual de pass, detalle operativo, vista publica por token y plantillas.

## Arquitectura del backend

El backend se reparte entre:

- Supabase PostgreSQL para datos persistentes.
- Supabase Auth para login.
- Supabase RLS para seguridad de tablas.
- Supabase RPC para funciones como `is_internal_user`, `generate_voucher_code` y `get_public_pass`.
- Supabase Edge Function `create-booking-public` para crear solicitudes desde la web publica.
- Next.js API route `/api/export-pass` para exportar vouchers/mensajes a archivos locales.

## Base de datos utilizada

La base principal es Supabase PostgreSQL. El esquema versionado local esta en:

- `supabase/schema.sql`
- `supabase/patch-beta-fields.sql`
- `supabase/patch-internal-users-user-id.sql`
- `supabase/reset-malink-pass.sql`

Tablas principales documentadas:

- `internal_users`
- `clients`
- `drivers`
- `bookings`
- `booking_items`
- `voucher_scans`
- `commissions`
- `message_logs`
- `tour_templates`

La web publica tambien consulta `catalog_services` y `allies`, pero esas tablas no aparecen completas en `supabase/schema.sql`. Deben auditarse directamente en Supabase antes de cerrar el flujo de publicacion.

## Sistema de autenticacion

- Login con Supabase Auth.
- Middleware `middleware.ts` protege `/app`.
- El acceso interno se valida con RPC `is_internal_user()`.
- `is_internal_user()` revisa que el email del usuario autenticado exista y este activo en `internal_users`.
- Si el usuario no tiene permiso, se redirige a `/unauthorized`.

## Sistema de almacenamiento de archivos

Estado actual:

- Imagenes publicas locales en `assets/` y `public/assets/`.
- No se detecta integracion completa con Supabase Storage para subida de imagenes desde panel.
- `/api/export-pass` escribe archivos en la carpeta local `exports/`.

Riesgo:

- En produccion, escribir en disco puede no ser persistente. Para vouchers generados o imagenes subidas se recomienda usar Supabase Storage u otro bucket.

## Servicios externos

- Supabase Database.
- Supabase Auth.
- Supabase Edge Functions.
- WhatsApp mediante links `wa.me`.
- Hostinger para hosting estatico publico.
- Dominio `taxicaribetour.com`.

## Diagrama textual del flujo entre componentes

```text
Viajero
  -> Web publica Hostinger
    -> public-web.js
      -> Supabase REST: catalog_services / allies
      -> Formulario de solicitud
      -> Edge Function create-booking-public
        -> clients
        -> bookings
        -> booking_items
        -> devuelve folio y client_id
      -> WhatsApp con resumen y folio

Operador interno
  -> panel1 / Next.js
    -> Supabase Auth
    -> middleware.ts
      -> RPC is_internal_user
    -> /app
      -> bookings-repository.ts
        -> bookings, clients, drivers, booking_items, commissions
    -> confirma / edita / genera pass
    -> PassActions / mensajes WhatsApp
    -> ClientVoucher / OperationalVoucher

Cliente con link de pass
  -> /p/[token] en Next.js o pass.html?folio=X&token=Y
    -> RPC get_public_pass o consulta controlada
    -> muestra voucher publico
```
