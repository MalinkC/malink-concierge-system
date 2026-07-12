# API and Functions

## Supabase Edge Functions

### `create-booking-public`

URL configurada por:

- `config.js` en la web publica.

Funcion:

- Recibe una solicitud desde la web publica.
- Crea o reutiliza cliente.
- Crea reserva.
- Crea `booking_items`.
- Valida minimo 2 horas de anticipacion.
- Marca `extra_data.source` como `public_web`.
- Devuelve folio y `client_id`.

Entrada esperada actual:

```json
{
  "channel": "public_web",
  "source": "public_web",
  "status": "draft",
  "pickup_time": "14:30",
  "service_date": "2026-07-12",
  "pickup_location": "Hotel / direccion",
  "client": {
    "full_name": "Cliente",
    "phone": "WhatsApp",
    "email": "",
    "hotel_or_address": "Hotel",
    "language": "es"
  },
  "service": {
    "id": "catalog service id",
    "slug": "servicio",
    "title": "Servicio",
    "type": "tour"
  },
  "pax": 2,
  "total_sale": 2500,
  "quote": {},
  "booking_items": []
}
```

Salida esperada:

```json
{
  "ok": true,
  "folio": "MLK-...",
  "client_id": "uuid"
}
```

Notas:

- `public-web.js` agrega headers `Content-Type`, `apikey` y `Authorization`.
- Si falla, la web abre WhatsApp con los datos principales sin folio.

## Next.js API Routes

### `POST /api/export-pass`

Archivo:

- `app/api/export-pass/route.ts`

Funcion:

- Recibe un objeto `booking`.
- Genera carpeta `exports/{voucherCode}`.
- Escribe `datos.json`, `mensajes.txt`, `pass-cliente.html` y `pass-operativo.html`.

Entrada:

```json
{
  "booking": {}
}
```

Salida:

```json
{
  "ok": true,
  "folder": "ruta local"
}
```

Riesgos:

- No esta protegido por middleware actual.
- Escribe en disco del servidor.
- En produccion deberia validar sesion y usar storage persistente.

## Supabase RPC

### `is_internal_user()`

Funcion:

- Valida si el usuario autenticado pertenece a `internal_users` y esta activo.
- Usada por `middleware.ts`.

Entrada:

- JWT de Supabase Auth.

Salida:

- Boolean.

### `generate_voucher_code()`

Funcion:

- Genera folio/voucher code para nueva reserva.

Uso:

- `createBookingSeed()` en `lib/bookings-repository.ts`.

Salida:

- Texto con codigo de voucher.

### `get_public_pass(pass_token)`

Funcion:

- Busca una reserva por `secure_token`.
- Limita la informacion publica.
- Registra consulta en `voucher_scans`.
- Devuelve datos publicos de reserva, cliente, item y chofer permitido.

Entrada:

```json
{
  "pass_token": "token seguro"
}
```

Salida esperada:

- Datos publicos de booking.
- Cliente filtrado.
- Item principal.
- Chofer filtrado.

Nota:

- La implementacion local historica devuelve un solo `item`. Si el nuevo flujo usa multiples `booking_items`, la RPC debe actualizarse para devolver array.

## Supabase REST usado por web publica

### `GET catalog_services?is_published=eq.true&select=*`

Funcion:

- Obtiene servicios publicados para catalogo publico.

Headers requeridos:

- `apikey`
- `Authorization: Bearer <anon key>`

Riesgo:

- La tabla no esta en `schema.sql`, debe auditarse en Supabase.

### `GET allies?is_published=eq.true&select=*`

Funcion:

- Obtiene aliados publicados para vitrina publica.

Headers requeridos:

- `apikey`
- `Authorization: Bearer <anon key>`

Riesgo:

- Se detecto previamente posible ausencia de columna `is_published`.

## Funciones del repositorio frontend

Archivo:

- `lib/bookings-repository.ts`

Funciones principales:

- `listBookings()`: lista reservas.
- `getBookingById(id)`: obtiene reserva interna.
- `getPublicBookingByToken(token)`: consulta pass publico por RPC.
- `createBookingSeed()`: genera base de una reserva.
- `saveBooking(booking)`: crea/actualiza cliente, chofer, booking, item y comision.

## Funciones relacionadas con vouchers y mensajes

Archivos:

- `lib/voucher.ts`
- `lib/pass-messages.ts`

Funciones:

- Generacion de codigo/token local.
- Construccion de mensajes para cliente, chofer y aliados.
- Generacion de URL publica de pass.
- Construccion de payload de validacion QR.

## Funciones que crean reservaciones, confirmaciones y vouchers

- Creacion publica: `create-booking-public`.
- Creacion/edicion interna: `saveBooking(booking)`.
- Codigo de voucher: `generate_voucher_code()` y helpers locales.
- Visualizacion publica: `/p/[token]`, `pass.html`, `get_public_pass`.
- Exportacion de voucher: `/api/export-pass`.

Confirmacion:

- El estado se guarda en `bookings.status`.
- La confirmacion manual/operativa existe en el panel, pero la automatizacion completa de mensajes a aliados todavia debe cerrarse.
