# Flujo oficial: Web publica -> Malink Pass

Este es el flujo Beta 1 para conectar la vista publica de Malink Concierge con el generador/panel de Malink Pass.

## Objetivo

Cuando un turista cotiza o solicita un servicio desde la web publica, la solicitud debe crear automaticamente un registro en Supabase:

- `clients`: datos del turista.
- `bookings`: pase/solicitud principal con folio `MLK-...`.
- `booking_items`: desglose por servicio, taxi, aliado o linea de precio.

La solicitud queda visible en el panel operativo para que el equipo confirme disponibilidad, ajuste datos y envie el Malink Pass al cliente.

## Flujo de estados

- `draft`: nueva solicitud desde la web publica. Aun no se promete disponibilidad.
- `preconfirmed`: operador reviso datos y la solicitud esta en confirmacion.
- `pending_driver`: falta confirmar taxi, chofer, unidad o tarifa.
- `pending_partner`: falta confirmar aliado, establecimiento, tour o actividad.
- `confirmed`: positivo. Servicio confirmado internamente.
- `pass_issued`: pass generado y listo para enviar.
- `sent`: pass enviado al cliente por WhatsApp.
- `in_progress`: servicio activo o en ruta.
- `completed`: servicio terminado.
- `cancelled`: rechazado o cancelado.
- `incident`: servicio con problema operativo.

## Regla de anticipacion

Todos los servicios solicitados desde la web publica requieren minimo 2 horas de anticipacion.

La Edge Function `create-booking-public` valida:

- nombre del cliente
- WhatsApp
- fecha
- hora de pickup
- hotel o punto de pickup
- cantidad de personas

Si la fecha/hora solicitada esta a menos de 2 horas, responde error y la web mantiene WhatsApp como canal urgente.

## Archivos tocados

- `public-web.js`: agrega hora de pickup al formulario y la envia a Supabase/WhatsApp.
- `supabase/create-booking-public.ts`: crea cliente, booking e items en Supabase; valida minimo 2 horas.
- `lib/types.ts`: agrega todos los estados reales del flujo.
- `components/StatusBadge.tsx`: muestra etiquetas operativas para esos estados.

## Pendiente para Claudio

1. Desplegar `supabase/create-booking-public.ts` como Edge Function `create-booking-public`.
2. Confirmar variables de entorno en Supabase Functions:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
3. Verificar que la web publica use en `config.js`:
   - `supabaseUrl`
   - `supabaseAnonKey`
   - `createBookingFunctionUrl`
4. En el panel, mostrar las solicitudes `draft` con origen `booking.extra_data.source = public_web`.
5. Permitir cambiar estado desde detalle del booking:
   - `draft` -> `preconfirmed`
   - `preconfirmed` -> `pending_driver` / `pending_partner`
   - `pending_driver` / `pending_partner` -> `confirmed`
   - `confirmed` -> `pass_issued`
   - `pass_issued` -> `sent`
6. Cuando el estado cambie a `confirmed` o `pass_issued`, preparar mensaje de WhatsApp para:
   - cliente
   - taxi/chofer
   - aliado o establecimiento, si aplica

## Mensajes automaticos recomendados

Cliente:
`Hola {nombre}, tu solicitud {folio} fue confirmada. Aqui tienes tu Malink Pass: {link_publico}`

Taxi:
`Nuevo servicio Malink {folio}: {fecha} {hora}, pickup {hotel}, pax {pax}, servicio {servicio}. Confirmar recibido.`

Aliado:
`Reserva Malink {folio}: {servicio}, {fecha} {hora}, pax {pax}. Cliente: {nombre}. Confirmar disponibilidad.`

## Nota operativa

La web publica puede seguir abriendo WhatsApp despues de crear el folio. Eso ayuda al turista a sentir respuesta inmediata, pero el registro oficial debe ser el booking creado en Supabase.
