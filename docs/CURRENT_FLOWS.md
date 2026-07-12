# Current Flows

## Flujo de solicitud publica

Pantallas/archivos:

- `web-publica.html`
- `catalogo.html`
- `tour.html`
- `public-web.js`
- `config.js`

Flujo:

1. El viajero entra a la web publica.
2. La web carga servicios publicados desde Supabase.
3. El viajero abre un servicio o tour.
4. Completa datos:
   - Nombre.
   - WhatsApp.
   - Hotel/pick-up.
   - Fecha.
   - Hora de pick-up.
   - Personas.
5. `public-web.js` arma `bookingData`.
6. Se envia `bookingData` a `create-booking-public`.
7. Si la funcion responde bien, se toma el folio.
8. Se abre WhatsApp con resumen y folio.
9. Si la funcion falla, se abre WhatsApp con resumen sin folio.

Tablas esperadas:

- `clients`
- `bookings`
- `booking_items`
- `catalog_services`

Funciones:

- Edge Function `create-booking-public`.

## Flujo de reservacion

Pantallas/archivos:

- `/app`
- `/app/new`
- `/app/bookings/[id]`
- `components/BookingForm.tsx`
- `lib/bookings-repository.ts`

Flujo:

1. Operador inicia sesion.
2. Accede a `/app`.
3. Revisa listado de reservas.
4. Puede crear una reserva manual desde `/app/new`.
5. Puede abrir detalle `/app/bookings/[id]`.
6. El formulario guarda cliente, chofer, booking, item y comision.

Tablas:

- `clients`
- `drivers`
- `bookings`
- `booking_items`
- `commissions`

Funciones:

- `saveBooking(booking)`
- `listBookings()`
- `getBookingById(id)`

## Flujo de confirmacion

Estado actual:

- La confirmacion se representa mediante `bookings.status`.
- El flujo objetivo es:

```text
draft -> preconfirmed -> confirmed -> pass_issued -> sent -> in_progress -> completed
```

Pantallas:

- `/app`
- `/app/bookings/[id]`
- `OperationalVoucher`
- `PassActions`

Pendiente:

- Automatizar mensajes a aliados/chofer/cliente.
- Registrar automaticamente cada mensaje en `message_logs`.
- Definir permisos por rol para confirmar o rechazar.

## Flujo de mensajes

Archivos:

- `lib/pass-messages.ts`
- `components/PassActions.tsx`
- `public-web.js`

Flujo actual:

1. Se construyen textos para cliente, chofer y aliados.
2. Se puede abrir WhatsApp con mensaje prellenado.
3. La web publica tambien abre WhatsApp despues de solicitar.

Tablas preparadas:

- `message_logs`

Pendiente:

- Integracion con API oficial de WhatsApp o proveedor.
- Webhooks de entrega.
- Reintentos y estados reales `queued`, `sent`, `failed`.

## Flujo de generacion y consulta de voucher

### Desde panel Next.js

Pantallas:

- `/app/bookings/[id]`
- `/p/[token]`

Archivos:

- `components/ClientVoucher.tsx`
- `components/OperationalVoucher.tsx`
- `lib/voucher.ts`
- `lib/bookings-repository.ts`

Flujo:

1. La reserva tiene `voucher_code` y `secure_token`.
2. El panel muestra voucher operativo.
3. La vista publica `/p/[token]` consulta `get_public_pass`.
4. Se muestra voucher publico filtrado.

Tablas:

- `bookings`
- `clients`
- `booking_items`
- `drivers`
- `voucher_scans`

RPC:

- `get_public_pass(pass_token)`

### Desde web estatica

Pantalla:

- `pass.html`

Flujo:

1. Cliente abre `pass.html?folio=X&token=Y`.
2. La pagina intenta consultar Supabase por folio/token.
3. Si no puede, intenta RPC.
4. Renderiza pass publico.

Riesgo:

- Debe alinearse la consulta con RLS y con el nombre real de folio (`voucher_code` o `folio`).
- Para multiples items, la consulta/RPC debe devolver array completo.

## Flujo de plantillas

Pantalla:

- `/app/templates`

Tabla:

- `tour_templates`

Funciones:

- `listTemplates`
- `saveTemplate`
- `deleteTemplate`

Pendiente:

- Confirmar rutas de crear/editar plantilla.
- Conectar plantillas con publicaciones publicas de `catalog_services`.
