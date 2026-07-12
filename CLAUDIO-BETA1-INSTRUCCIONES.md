# Malink Concierge Beta 1 - Instrucciones para panel operativo

## Objetivo
Conectar el panel operativo con la vista oficial publica de Malink Concierge:

- Home: `web-publica.html`
- Catalogo turista: `catalogo.html`
- Detalle/reserva: `tour.html`
- Aliados: `aliados.html`
- Ser aliado: `ser-aliado.html`

La vista publica ya esta preparada para leer servicios publicados, aliados, precios, fotos, itinerario, desglose y cotizacion.

## Login requerido
El catalogo puede verse sin cuenta. Para cotizar, solicitar o reservar debe pedirse cuenta con Google.

Datos minimos del perfil turista:

- `full_name`
- `email`
- `whatsapp`
- `language`
- `hotel_or_address`
- `room_number`
- `origin_zone`
- `default_pax`

## Servicios y plantillas
Las plantillas del panel deben publicar hacia la vista turista con estos campos base:

- `id`
- `slug`
- `type`: `tour`, `activity`, `transfer`, `inhouse`
- `name`
- `tagline`
- `description`
- `city`
- `segment`
- `subcat`
- `duration`
- `min_pax`
- `max_pax`
- `price_pp` o precio base
- `cover_image_url`
- `gallery_urls`
- `includes`
- `not_includes`
- `itinerary`
- `policies`
- `is_published`
- `is_featured`

### Tours
Precio por persona. Debe mostrar:

- precio publico por persona
- numero de personas
- total estimado del grupo
- total por persona
- itinerario amplio
- incluye / no incluye

### Actividades / aliados fisicos
Debe permitir reservar:

- servicio del aliado por persona o por grupo
- taxi privado opcional
- viaje sencillo o redondo
- desglose de pago:
  - paga al aliado / establecimiento
  - paga a Malink / taxista
  - total estimado

### Traslados
Precio por capacidad de vehiculo:

- 1-4 pax
- 5-8 pax
- 9+ pax

El precio final debe venir de matriz de zonas, no de texto libre.

### In-house
Usar formato de book de servicios, no una sola tarjeta generica.

Ejemplo chef:

- Cena mexicana familiar
- Cocina vegetariana
- Parrilla al aire libre
- Extras
- capacidad
- menu
- duracion
- condiciones

## Tarifas de taxi por zonas
Crear matriz editable desde panel:

- `origin_zone`
- `destination_zone`
- `vehicle_tier`
- `one_way_price`
- `roundtrip_price`
- `currency`
- `active`

Zonas actuales:

- Isla Mujeres
- Cancun
- Playa del Carmen
- Puerto Morelos
- Puerto Aventuras
- Cozumel
- Akumal
- Tulum
- Bacalar
- Mahahual
- Chetumal

## Voucher / Malink Pass
Cuando el turista confirma, crear:

- `clients`
- `bookings`
- `booking_items`
- `commissions` si aplica
- `message_logs`

El voucher debe mostrar desglose:

- actividad/tour/servicio
- taxi si aplica
- proveedor responsable
- monto por proveedor
- total
- fecha
- pax
- hotel
- habitacion
- WhatsApp
- status
- QR / `secure_token`

## Seguridad minima

- Google login obligatorio para cotizar/reservar.
- RLS activo en Supabase.
- El cliente solo puede leer sus propias solicitudes.
- El panel operativo solo para usuarios internos.
- `service_role_key` solo en Edge Functions, nunca en frontend.
- Validar `type`, `price`, `pax`, `zone`, `date` en servidor.
- No confiar en totales enviados desde frontend; recalcular en backend.
- Rate limit por usuario/IP en solicitudes publicas.
- Guardar auditoria de cambios de precio, reservas y voucher.
- Sanitizar campos de texto antes de guardarlos o mostrarlos.
- No emitir voucher confirmado sin validacion operativa.

## Nota de marca
Flywheel aparece como aliado operativo para gestion de taxis en Tulum.
Texto publico actual: `Malink By Flywheel`.

