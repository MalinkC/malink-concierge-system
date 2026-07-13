# Environment Variables Example

Este archivo documenta nombres de variables y proposito. No incluir valores reales, tokens, contrasenas ni secretos.

## Panel Next.js

### `NEXT_PUBLIC_SUPABASE_URL`

URL publica del proyecto Supabase usada por el cliente y servidor Next.js.

### `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Anon key publica de Supabase. Debe usarse solo con RLS correctamente configurado.

### `NEXT_PUBLIC_SITE_URL`

URL base publica del panel o sitio donde se generan links de Malink Pass.

Nota: el link publico oficial del Malink Pass ahora debe ser `https://taxicaribetour.com/pass.html?t={secure_token}`. Esta variable queda para compatibilidad del panel y otros links internos.

## Supabase Edge Functions

### `SUPABASE_URL`

URL del proyecto Supabase usada dentro de Edge Functions.

### `SUPABASE_ANON_KEY`

Anon key cuando una funcion necesita operar con contexto limitado.

### `SUPABASE_SERVICE_ROLE_KEY`

Clave privada de servicio para operaciones privilegiadas dentro de Edge Functions. Nunca debe estar en frontend, `config.js`, HTML o JavaScript publico.

## Configuracion operativa publica

Actualmente parte de esta configuracion vive en `config.js` para la web estatica.

### `MALINK_WHATSAPP_NUMBER`

Numero de WhatsApp operativo para enviar solicitudes o fallback.

### `MALINK_EXCHANGE_RATE`

Tipo de cambio operativo usado por cotizadores publicos.

### `CREATE_BOOKING_FUNCTION_URL`

URL de la Edge Function publica que crea solicitudes/reservas.

## Recomendacion

Para produccion, mantener secretos reales en:

- Variables de entorno del hosting del panel.
- Secrets de Supabase Edge Functions.
- Nunca en repositorio ni archivos publicos.
