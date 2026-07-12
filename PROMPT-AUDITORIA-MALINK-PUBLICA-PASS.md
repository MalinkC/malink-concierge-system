# Prompt de auditoria: Malink Concierge Web Publica + Malink Pass

Necesitamos una auditoria tecnica, operativa y de producto del proyecto Malink Concierge / Malink Pass para confirmar que la pagina publica, Supabase y el panel operativo pueden funcionar juntos para publicar servicios, captar solicitudes reales, generar vouchers y administrar el flujo completo.

## 1. Contexto del proyecto

Malink Concierge es una plataforma publica para viajeros en la Riviera Maya. La propuesta es ofrecer en una sola experiencia:

- traslados privados y taxis
- tours
- actividades de aliados locales
- servicios in-house
- cotizacion con desglose entre proveedor/aliado y transporte
- solicitud por WhatsApp
- creacion de solicitud/voucher en Malink Pass

El objetivo es que el turista pueda encontrar un servicio, cotizarlo, mandar sus datos, abrir WhatsApp y que internamente el equipo pueda ver la solicitud en el panel Malink Pass para confirmar, editar, generar voucher y dar seguimiento.

## 2. URLs actuales

Web publica:

```txt
https://taxicaribetour.com/web-publica.html
https://taxicaribetour.com/catalogo.html
https://taxicaribetour.com/tour.html
https://taxicaribetour.com/aliados.html
https://taxicaribetour.com/ser-aliado.html
```

Panel operativo:

```txt
https://panel1.taxicaribetour.com/
```

Supabase:

```txt
https://lnjzquqlmigviftywuqg.supabase.co
```

Edge Function publica:

```txt
https://lnjzquqlmigviftywuqg.supabase.co/functions/v1/create-booking-public
```

## 3. Archivos principales de la web publica

Archivos fuente principales:

```txt
web-publica.html
catalogo.html
tour.html
aliados.html
ser-aliado.html
public-web.js
public-web.css
config.js
assets/
```

Paquetes generados para Hostinger:

```txt
malink-concierge-hostinger-beta1.zip
malink-concierge-hostinger-beta1-lite.zip
```

Archivos auxiliares creados para evitar errores 404:

```txt
malink-logo.png
favicon.ico
```

## 4. Configuracion publica

El archivo `config.js` contiene:

```js
window.MALINK_CONFIG = {
  supabaseUrl: 'https://lnjzquqlmigviftywuqg.supabase.co',
  supabaseAnonKey: 'ANON_KEY_PUBLICA',
  createBookingFunctionUrl: 'https://lnjzquqlmigviftywuqg.supabase.co/functions/v1/create-booking-public',
  whatsapp: '529841536885',
  exchangeRate: 16.5
};
```

La anon key se usa en frontend. No debe usarse `service_role` en frontend.

## 5. Estado de la web publica

La web publica ya incluye:

- home bilingue ES/EN
- catalogo de servicios
- detalle de tour/servicio
- pagina de aliados
- pagina de red local / posibles aliados
- CTA a WhatsApp
- desglose visual de precios
- campo de fecha
- campo de horario deseado de pickup
- zona/hotel
- numero de personas
- envio de solicitud a Edge Function
- fallback a WhatsApp si falla la funcion

El home fue ajustado para un tono:

- local
- turistico
- amigable
- profesional
- local-premium sin verse excluyente

Incluye:

- fotos mas llamativas de la Riviera Maya
- bloque discreto de Flywheel
- seccion "quienes somos"
- explicacion breve de concierge
- preguntas rapidas
- formulario ligero de concierge que abre WhatsApp

## 6. Flywheel

Flywheel se presenta como socio operativo local para movilidad/taxis en Tulum, sin darle prioridad excesiva frente a Malink.

Texto conceptual:

```txt
Flywheel nos acompaña como socio operativo local para solicitudes de taxi en Tulum. Malink coordina la atencion, el seguimiento y la experiencia concierge del viajero.
```

Se usa:

```txt
Malink By Flywheel
```

con logo discreto.

## 7. Flujo publico de solicitud

En `tour.html`, el usuario selecciona o visualiza un servicio y llena:

- nombre completo
- WhatsApp
- idioma
- fecha del servicio
- horario deseado de pickup
- zona donde se hospeda
- hotel o punto de pickup
- habitacion opcional
- notas
- cantidad de personas

El sistema calcula/desglosa:

- precio del servicio
- precio de taxi si aplica
- total estimado
- total por persona
- quien cobra cada linea

Al enviar, la funcion `createPublicBooking()` en `public-web.js` llama a:

```js
fetch(config.createBookingFunctionUrl, {
  method: 'POST',
  headers: {
    'apikey': config.supabaseAnonKey || '',
    'Authorization': `Bearer ${config.supabaseAnonKey || ''}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(...)
})
```

Si la funcion responde bien, toma:

```txt
data.folio
data.voucher_code
```

Si no hay folio, usa:

```txt
MLK-PENDIENTE
```

Si el fetch falla, no bloquea al turista. Abre WhatsApp con los datos del formulario.

## 8. Payload enviado a create-booking-public

La web manda un objeto con:

```txt
channel: web
folio
status: draft
source: public_web
pickup_time
service_date
pickup_location
client
service
catalog_service_id
service_slug
pax
total_sale
quote
booking_items
form
```

El objeto `client` incluye:

```txt
full_name
phone
language
hotel_or_address
room
origin_zone
notes
```

Cada item en `booking_items` incluye:

```txt
title
category
service_date
pickup_time
pickup_location
dropoff_location
pax
public_notes
internal_notes
partner_name
partner_phone
partner_cost
sale_price
extra_data.source = public_web
```

## 9. Edge Function create-booking-public

La Edge Function fue actualizada para:

- aceptar `booking_items` como array
- crear automaticamente cliente en `clients` si no existe
- validar minimo 2 horas de anticipacion
- crear booking/voucher
- devolver `folio`
- devolver `client_id`
- usar `extra_data.source = public_web`

Debe revisarse:

- si `verify_jwt` esta correctamente configurado
- si acepta `apikey` y `Authorization`
- si responde correctamente a `POST`
- si registra errores en logs
- si crea registros en `clients`, `bookings` y `booking_items`

## 10. Flujo de estados de Malink Pass

Flujo objetivo:

```txt
draft → preconfirmed → confirmed → pass_issued → sent → in_progress → completed
```

Significado:

```txt
draft: nueva solicitud publica
preconfirmed: operador reviso y esta confirmando disponibilidad
confirmed: servicio positivo / confirmado
pass_issued: voucher generado
sent: voucher enviado al cliente
in_progress: servicio activo
completed: servicio terminado
```

Opcionalmente el sistema puede manejar:

```txt
cancelled
incident
pending_driver
pending_partner
```

pero el flujo principal actual solicitado es:

```txt
draft → preconfirmed → confirmed → pass_issued → sent → in_progress → completed
```

## 11. Tablas esperadas en Supabase

Tablas principales:

```txt
clients
bookings
booking_items
catalog_services
allies
```

Para `catalog_services`, se espera que la web pueda leer:

```txt
catalog_services?is_published=eq.true&select=*
```

Para `allies`, se espera que la web pueda leer:

```txt
allies?is_published=eq.true&select=*
```

Problema detectado anteriormente:

```txt
La tabla allies no tenia columna is_published.
```

Recomendacion SQL:

```sql
alter table public.allies
add column if not exists is_published boolean not null default false;
```

## 12. Publicacion de tours y servicios

Los tours/servicios deben poder crearse y editarse desde panel, sin depender obligatoriamente de IA.

Tabla:

```txt
catalog_services
```

Campos recomendados:

```txt
id
slug
type
name
city
description
duration
price_per_person
price_public
min_pax
max_pax
cover_image_url
gallery_urls
includes
not_includes
itinerary
policies
vehicle_tiers
taxi_private
segment
is_featured
is_published
created_at
updated_at
```

Tipos:

```txt
transfer
tour
activity
inhouse
```

Reglas:

- Si `is_published = true`, aparece en web publica.
- Si `is_published = false`, queda como borrador.
- Debe existir boton `Guardar borrador`.
- Debe existir boton `Publicar`.
- Debe existir boton `Despublicar`.

## 13. Publicacion de aliados

Aliados deben crearse y editarse desde panel, sin depender obligatoriamente de IA.

Tabla:

```txt
allies
```

Campos recomendados:

```txt
id
name
cat
subcat
city
loc
phone
hours
desc
emoji
level
langs
cover_image_url
gallery_urls
taxi_private
services
inc
is_published
created_at
updated_at
```

`services` debe ser array JSON con objetos tipo:

```json
[
  {
    "id": "cenote-entry",
    "name": "Entrada general",
    "price": 350,
    "pricing": "per_person",
    "duration": "2 horas",
    "desc": "Acceso al cenote"
  }
]
```

Reglas:

- Aliado puede estar como borrador.
- Aliado solo aparece si `is_published = true`.
- Las fotos deben verse completas o al menos con buen encuadre en vitrina.
- Debe poder agregarse galeria.

## 14. Red local / solicitud de aliado

La pagina `ser-aliado.html` fue suavizada y renombrada conceptualmente como:

```txt
Red local
```

El formulario de aliado quedo oculto dentro de un desplegable:

```txt
Quiero registrar mi servicio
```

Actualmente envia por WhatsApp.

Recomendacion para panel:

- Crear tabla `partner_applications` o similar.
- Conectar el formulario publico para guardar automaticamente solicitudes.
- Permitir revisar solicitudes desde panel.
- Convertir una solicitud en aliado publicado o borrador.

Campos recomendados para solicitudes de aliado:

```txt
contact_name
whatsapp
business_name
zone
partner_type
segment
services_list
price_from
capacity
languages
hours
includes
photos_status
operational_notes
status
created_at
```

Estados sugeridos:

```txt
new
reviewing
approved
rejected
converted_to_ally
```

## 15. Banco de imagenes recomendado

Necesitamos que el panel permita subir o registrar imagenes para:

- tours
- servicios
- aliados
- actividades
- transfers
- in-house

Recomendacion tecnica:

Usar Supabase Storage con buckets:

```txt
public-assets
catalog-services
allies
partner-applications
```

Requisitos:

- subir imagen desde panel
- guardar URL publica en `cover_image_url`
- guardar array de URLs en `gallery_urls`
- poder reordenar galeria
- poder elegir portada
- validar peso y formato
- optimizar imagenes para web

Formatos recomendados:

```txt
WebP / JPG
max 1600px lado largo
portada horizontal 16:9 o 4:3
galeria 4:3 o 1:1 segun uso
```

## 16. Problemas conocidos / puntos a auditar

Revisar especialmente:

1. La web publica crea realmente registros en:

```txt
clients
bookings
booking_items
```

2. La Edge Function responde correctamente con:

```txt
folio
voucher_code
client_id
booking_id
```

3. Si la funcion falla, WhatsApp se abre de todos modos.

4. La tabla `allies` debe tener `is_published`.

5. El panel debe permitir editar fichas de:

```txt
catalog_services
allies
```

6. El panel debe permitir revisar solicitudes publicas:

```txt
bookings where extra_data.source = public_web
```

7. El panel debe permitir cambiar estados:

```txt
draft
preconfirmed
confirmed
pass_issued
sent
in_progress
completed
```

8. El panel debe poder generar/ver Malink Pass publico.

9. El panel debe poder enviar o preparar mensajes WhatsApp para:

```txt
cliente
taxista
aliado / establecimiento
```

10. Revisar seguridad:

- anon key en frontend OK
- service_role nunca en frontend
- RLS correcta
- Edge Function con service role del lado servidor
- inserts publicos solo por Edge Function
- no exponer tablas sensibles directamente

## 17. Pruebas de aceptacion necesarias

Prueba A: crear tour desde panel

1. Crear servicio en `catalog_services`.
2. Guardar como borrador.
3. Publicar.
4. Verlo en `catalogo.html`.
5. Abrir detalle en `tour.html?slug=...`.

Prueba B: crear aliado desde panel

1. Crear aliado en `allies`.
2. Agregar servicios JSON.
3. Agregar portada y galeria.
4. Publicar.
5. Verlo en `aliados.html`.

Prueba C: solicitud publica de tour

1. Abrir `tour.html?slug=cenote-tacos-locales`.
2. Llenar formulario.
3. Enviar.
4. Confirmar que abre WhatsApp.
5. Confirmar que se creo booking.
6. Confirmar que se crearon booking_items.
7. Confirmar que el booking aparece en panel como `draft`.

Prueba D: flujo de voucher

1. Abrir solicitud en panel.
2. Cambiar `draft` a `preconfirmed`.
3. Cambiar a `confirmed`.
4. Generar pass.
5. Cambiar a `pass_issued`.
6. Enviar por WhatsApp.
7. Cambiar a `sent`.
8. Cambiar a `in_progress`.
9. Cambiar a `completed`.

Prueba E: fallback

1. Simular falla de Edge Function.
2. Confirmar que WhatsApp abre igual.
3. Confirmar que el turista no queda bloqueado.

## 18. Preguntas para la auditoria

Solicitamos que el auditor responda:

1. Que falta para que la web publica pueda operar con publico real?
2. Que falta para que el panel pueda publicar tours y aliados sin IA?
3. Que falta para que el panel pueda editar fichas existentes?
4. Que tablas o columnas faltan?
5. Hay problemas de seguridad en Supabase/RLS/Edge Function?
6. El flujo `draft → completed` esta bien modelado?
7. Que mejoras recomienda para manejar pagos, comisiones y proveedores?
8. Que recomienda para banco de imagenes y publicacion automatica?
9. Que pruebas deben hacerse antes de anunciarlo?
10. Que partes se pueden automatizar y cuales deben quedar manuales al inicio?

## 19. Resultado esperado de la auditoria

Queremos recibir:

- lista de errores bloqueantes
- lista de errores no bloqueantes
- cambios urgentes antes de operar
- recomendaciones de arquitectura
- recomendaciones de base de datos
- recomendaciones de seguridad
- recomendaciones de UX para turista
- recomendaciones de UX para panel
- pasos concretos para llegar a version operativa

## 20. Nota final

El proyecto esta en etapa Beta 1. La prioridad no es perfeccion total, sino confirmar que:

1. la web publica muestra servicios reales;
2. el turista puede solicitar sin friccion;
3. la solicitud llega al panel;
4. el equipo puede confirmar y emitir Malink Pass;
5. tours y aliados pueden publicarse sin tocar codigo.

