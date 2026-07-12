# Audit Summary

## Que funciona

- La web publica estatica esta estructurada para Hostinger.
- El catalogo publico y la experiencia visual ya existen.
- `public-web.js` ya envia solicitudes a `create-booking-public` con headers de Supabase y fallback a WhatsApp.
- La solicitud publica ya contempla cliente, servicio, fecha, hora de pick-up, pax y `booking_items`.
- El panel Next.js tiene login con Supabase Auth.
- Las rutas internas `/app` estan protegidas por middleware.
- El panel tiene listado, creacion manual, detalle operativo y componentes de voucher.
- Existe vista publica de pass por token en Next.js.
- Existe `pass.html` como vista estatica para folio/token.
- El esquema base de Supabase cubre clientes, reservas, items, choferes, comisiones, mensajes, escaneos y plantillas.

## Que esta parcialmente implementado

- Publicacion de servicios y aliados desde panel hacia la web publica.
- Plantillas de tours/actividades.
- Vouchers publicos con multiples servicios.
- Mensajes a cliente, chofer y aliado.
- Control de comisiones.
- Exportacion de pass a archivos.
- Vitrina de aliados.
- Captura de solicitudes de aliados.

## Que falta

- Modelo final y RLS para `catalog_services` y `allies`.
- Flujo de crear, editar, revisar, publicar, pausar y archivar servicios.
- Carga de imagenes desde panel con storage.
- Cotizador por zonas/hotel.
- Confirmacion operativa completa desde panel.
- Envio automatico o semiautomatico de mensajes.
- Pagina publica de voucher final con link seguro, caducidad y revocacion.
- Roles granulares.
- Proteccion de `/api/export-pass`.
- Ambiente staging.

## Riesgos principales

- Las tablas usadas por la web publica no estan completamente reflejadas en el schema local.
- `allies.is_published` podria no existir en la base real.
- `/api/export-pass` no esta protegido por middleware.
- La vista publica de pass puede exponer datos si RPC/RLS no filtran correctamente.
- No hay caducidad o revocacion de links de voucher.
- Escribir archivos en `exports/` puede fallar o perderse en produccion.
- Los roles existen como dato, pero no como permisos reales.
- Publicar cambios en Hostinger sin respaldo puede romper la version estable.

## Deuda tecnica

- Unificar el modelo de servicio entre `tour_templates`, `catalog_services`, `booking_items` y aliados.
- Convertir estados editoriales en modelo formal.
- Separar claramente datos publicos, operativos y financieros.
- Centralizar cotizacion de precios para no duplicar formulas entre panel y web.
- Reemplazar storage local de exports por Supabase Storage.
- Corregir textos con caracteres mal codificados en algunos componentes.
- Completar rutas de crear/editar plantillas si se van a usar en produccion.

## Recomendacion del siguiente modulo

El siguiente modulo debe ser el flujo de publicacion operativa de servicios y aliados.

Prioridad recomendada:

1. Definir tablas finales `catalog_services`, `allies`, `service_images` y estados editoriales.
2. Crear/ajustar RLS para lectura publica solo de publicados.
3. Conectar el panel para crear, editar, revisar y publicar.
4. Conectar carga de imagenes con Supabase Storage.
5. Hacer que la web publica lea exactamente ese modelo.
6. Despues cerrar el modulo de Malink Pass publico con links seguros, expiracion y multiples `booking_items`.

Esta ruta reduce el riesgo porque primero ordena la fuente de verdad de lo que se vende. Luego el pass y los mensajes pueden trabajar con datos consistentes.
