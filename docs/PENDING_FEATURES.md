# Pending Features

## Voucher y links seguros

- Creacion de enlaces seguros para compartir el voucher del cliente.
- Pagina publica del voucher completamente conectada al modelo final.
- Caducidad del enlace seguro.
- Revocacion manual del enlace.
- Auditoria de aperturas y escaneos.
- Soporte completo para multiples `booking_items` en la vista publica.

## Publicacion de servicios

- Flujo para crear publicaciones de servicios desde panel.
- Estados editoriales:
  - `draft`
  - `review`
  - `published`
  - `paused`
  - `archived`
- Vista previa antes de publicar.
- Separar claramente:
  - Traslados propios.
  - Tours todo incluido.
  - Actividades de aliados con taxi cotizado aparte.
  - Servicios in-house.

## Catalogo y vitrina publica de aliados

- Catalogo o vitrina publica de aliados completamente conectado a Supabase.
- Modelo definitivo para `allies`.
- Modelo definitivo para `catalog_services`.
- Filtros por ciudad.
- Filtros por categoria.
- Filtros por tipo de servicio.
- Cotizador por zona/hotel.
- Desglose de pago por proveedor: establecimiento, taxi, Malink, aliado.

## Imagenes y almacenamiento

- Carga y almacenamiento de imagenes desde panel.
- Banco de imagenes por servicio, aliado, tour y actividad.
- Orden de galeria.
- Imagen principal.
- Validacion de tamano/formato.
- Uso recomendado: Supabase Storage con URLs publicas o firmadas segun caso.

## WhatsApp

- Integracion futura con WhatsApp oficial o proveedor.
- Plantillas por cliente, chofer y aliado.
- Confirmacion automatica o semiautomatica.
- Logs en `message_logs`.
- Estados reales de envio.
- Webhook de respuesta o entrega.

## Operacion interna

- Permisos por rol.
- Confirmacion/rechazo con motivo.
- Panel para solicitudes publicas pendientes.
- Bandeja de asignacion a chofer/aliado.
- Control de comisiones por delegado/vendedor.
- Reportes por ciudad, aliado, servicio y fecha.

## Seguridad

- Proteger `/api/export-pass`.
- Definir expiracion/revocacion de `secure_token`.
- Revisar RLS de tablas publicas.
- Evitar cualquier secreto en archivos estaticos.
- Crear ambiente staging antes de cambios grandes.
