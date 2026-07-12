# Malink Concierge - Project Overview

## Descripcion general

Malink Concierge es un sistema para operar servicios turisticos en Riviera Maya: traslados, taxis privados, tours, actividades con aliados, experiencias in-house y generacion de Malink Pass/vouchers. El proyecto combina una vista publica para viajeros con un panel interno para crear, revisar, confirmar y compartir reservas.

La experiencia publica actual esta pensada para Hostinger como sitio estatico. El panel operativo esta construido con Next.js y Supabase, y gestiona reservas, clientes, plantillas y vouchers.

## Funciones que ya existen

- Pagina publica de Malink Concierge con secciones de concierge local, catalogo, aliados, cobertura, preguntas frecuentes y contacto por WhatsApp.
- Catalogo publico de servicios con filtros/segmentos y detalle de tours, actividades y traslados.
- Vitrina publica de aliados y formulario de solicitud para aliados.
- Integracion publica con Supabase para leer servicios publicados y enviar solicitudes.
- Envio de solicitud publica a la Edge Function `create-booking-public`.
- Fallback por WhatsApp si la creacion de reserva falla.
- Captura de datos del cliente: nombre, WhatsApp, hotel/pick-up, fecha, hora y numero de personas.
- Estructura `booking_items` para enviar desglose de servicios seleccionados.
- Login interno con Supabase Auth.
- Middleware para proteger rutas internas `/app`.
- Panel interno con listado de reservas y passes.
- Formulario interno para crear o editar Malink Pass.
- Vista operativa de voucher.
- Vista publica de pass por token en Next.js (`/p/[token]`).
- Vista estatica `pass.html` para consultar pass con `folio` y `token`.
- Generador/exportador de pass HTML y mensajes desde `/api/export-pass`.
- Plantillas de tours y actividades en el panel interno.
- Esquema SQL base para clientes, reservas, items, choferes, comisiones, mensajes, escaneos y plantillas.

## Funciones incompletas o parciales

- El flujo completo de publicacion de aliados/servicios desde panel hacia web publica no esta cerrado.
- La tabla `allies` no aparece en el esquema SQL principal, aunque la web publica intenta consultarla con `is_published`.
- La publicacion de servicios usa `catalog_services` en la web publica, pero esa tabla no esta documentada en `supabase/schema.sql`.
- La edicion de fichas en el panel fue reportada como no funcional.
- La pagina publica del voucher existe, pero depende de que RLS/RPC y campos `folio`, `voucher_code`, `secure_token` esten alineados.
- La caducidad, revocacion y auditoria de links publicos de voucher esta pendiente.
- La carga de imagenes desde panel y publicacion automatica no esta implementada de forma completa.
- La integracion automatica con WhatsApp/plantillas/proveedor de mensajeria esta pendiente; hoy se usan links de WhatsApp y logs preparados.
- El exportador `/api/export-pass` escribe archivos en disco local, lo cual puede fallar en hosting serverless o produccion si no hay almacenamiento persistente.
- Los roles existen como campo en `internal_users`, pero no hay permisos granulares por rol en las rutas actuales.

## Tecnologias utilizadas

- Frontend publico estatico: HTML, CSS y JavaScript.
- Panel interno: Next.js 14, React 18 y TypeScript.
- UI/iconos: CSS propio y `lucide-react`.
- Backend/base de datos: Supabase PostgreSQL, Supabase Auth, Supabase RPC y Edge Functions.
- Cliente Supabase: `@supabase/supabase-js` y `@supabase/ssr`.
- QR: `qrcode.react`.
- Hosting publico actual: Hostinger para archivos estaticos.
- Dominio publico: `taxicaribetour.com`.
- Panel: `panel1.taxicaribetour.com` segun operacion actual.

## Forma de ejecutar localmente

Para el panel Next.js:

```bash
pnpm install
pnpm dev
```

El panel requiere variables de Supabase en el entorno local. Ver `docs/ENVIRONMENT_VARIABLES.example.md`.

Para la vista publica estatica:

- Abrir `web-publica.html` o `catalogo.html` en el navegador.
- Para probar integracion real con Supabase, revisar primero `config.js`.
- Para Hostinger, subir los archivos del paquete `hostinger-public-beta1` o `hostinger-public-beta1-lite` a `public_html`.

## Notas operativas

- No se debe exponer la service role key en frontend.
- `config.js` contiene configuracion publica de Supabase y debe tratarse como archivo sensible aunque use anon key.
- La anon key de Supabase puede estar en frontend, pero siempre debe trabajar con RLS y funciones seguras.
