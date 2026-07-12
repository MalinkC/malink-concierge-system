# Malink Concierge - Handoff vista publica para Claude/Claudio

## Objetivo
Poner al corriente a Claude/Claudio sobre la vista publica oficial de Malink Concierge Beta 1 y como debe funcionar de la mano con el panel operativo.

La vista publica ya esta definida como experiencia oficial para turistas:

- Home publico: `web-publica.html`
- Catalogo publico: `catalogo.html`
- Detalle de servicio/tour: `tour.html`
- Vitrina de aliados: `aliados.html`
- Alta de aliados: `ser-aliado.html`
- Diagnostico panel + web: `panel-public-status.html`

La prioridad ya no es crear una landing nueva. La prioridad es conectar esta vista con el panel, las plantillas, los aliados, el login y el voucher.

## Archivos principales

### `web-publica.html`
Home oficial de Malink Concierge.

Incluye:

- Hero con promesa concierge.
- Selector ES / EN.
- Buscador por servicio, tipo y zona.
- Cobertura actual.
- Aliado operativo Flywheel para taxis en Tulum.
- Explicacion del modelo: experiencia/actividad por un lado, taxi privado por otro.
- Galeria visual con fotos reales y asset IA.
- FAQ rapido.

### `catalogo.html`
Catalogo de servicios para turista.

Incluye:

- Filtros por tipo: tours, actividades, traslados, in-house.
- Filtro de ciudad/zona.
- Segmentos.
- En movil, los segmentos deben mostrarse como desplegable.

### `tour.html`
Detalle de servicio.

Renderizado desde `public-web.js`.

Debe recibir datos del panel:

- tour templates
- actividades
- traslados
- servicios in-house

Debe mostrar:

- fotos
- descripcion
- precio publico por persona o por capacidad
- total estimado
- total por persona
- incluye / no incluye
- itinerario
- politicas
- formulario/cotizador

### `aliados.html`
Vitrina de aliados.

Renderizado desde `public-web.js`.

Incluye:

- tarjetas de aliados
- modal de detalle
- servicios reservables del aliado
- cotizador con MXN / USD
- zona/hotel
- habitacion
- WhatsApp
- taxi privado opcional
- ida y vuelta / solo ida

### `ser-aliado.html`
Formulario entrevista para nuevos aliados.

Debe mandar por WhatsApp:

- contacto
- WhatsApp
- negocio
- zona
- tipo de aliado
- segmento
- servicios a publicar
- precio desde
- capacidad
- idiomas
- horario
- incluye / no incluye
- fotos disponibles
- notas operativas

### `public-web.js`
Logica principal de la vista publica.

Contiene:

- datos fallback de servicios
- datos fallback de aliados
- Flywheel como aliado operativo de taxis en Tulum
- segmentos por tipo
- calculos de cotizacion
- render del home, catalogo, tour y aliados
- lectura opcional de Supabase si `config.js` trae credenciales

Punto importante: hoy tiene fallback local. Claudio debe conectar esto a tablas reales del panel.

### `public-web.css`
Estilos de la vista publica tipo catalogo/travel.

Incluye:

- home
- catalogo
- tarjetas
- detalle
- aliados
- modal
- mobile responsive
- Flywheel card
- FAQ

### `config.js`
Configuracion publica.

Actualmente:

- `supabaseUrl`
- `supabaseAnonKey`
- `createBookingFunctionUrl`
- `whatsapp`
- `exchangeRate: 16.5`

El tipo de cambio debe poder editarse desde panel en el futuro.

### `panel-public-status.html`
Vista de diagnostico para revisar si la web publica ya habla con el panel/Supabase.

No crea reservas reales.

Valida:

- configuracion publica
- lectura de `catalog_services`
- lectura de `allies`
- existencia de `create-booking-public` via OPTIONS
- pendientes para voucher real

Esta vista debe usarse antes de subir Beta 1 a Hostinger.

### `CLAUDIO-BETA1-INSTRUCCIONES.md`
Documento tecnico ya preparado con requerimientos para adaptar el panel operativo.

Leer completo.

## Assets importantes

Logos:

- `assets/malink-logo-mark.png`
- `assets/malink-logo-clean.png`
- `assets/malink-logo-full.png`
- `assets/flywheel-logo-2022.jpg`

Nuevas imagenes reales agregadas:

- `assets/flywheel-tulum-taxi.jpg`
- `assets/riviera-snorkel-real.jpg`
- `assets/riviera-catamarans-real.jpg`
- `assets/playa-local-sign-real.jpg`
- `assets/cancun-lookout-real.jpg`
- `assets/riviera-night-palms-van.jpg`

Imagen IA de apoyo:

- `assets/malink-ai-riviera-concierge.png`

## Como debe conectarse con el panel

### 1. Publicacion de servicios
El panel debe publicar servicios hacia la vista publica con esta estructura base:

- `id`
- `slug`
- `type`
- `name`
- `tagline`
- `description`
- `city`
- `segment`
- `subcat`
- `duration`
- `min_pax`
- `max_pax`
- `price_pp`
- `cover_image_url`
- `gallery_urls`
- `includes`
- `not_includes`
- `itinerary`
- `policies`
- `is_published`
- `is_featured`

Tipos validos:

- `tour`
- `activity`
- `transfer`
- `inhouse`

### 2. Tours
Los tours vienen de las plantillas del panel.

Regla:

- precio por persona
- total estimado = precio por persona x pax
- total por persona = total / pax

Los tours deben tener:

- itinerario editable
- varias fotos
- incluye / no incluye
- politicas
- precio publico
- costo interno opcional

### 3. Actividades / establecimientos aliados
No deben competir directamente con tours privados.

La actividad debe ser:

- servicio puntual del aliado
- acceso / comida / actividad / paquete local
- taxi privado opcional
- tiempo extra opcional

Ejemplo:

- Entrada cenote: precio por persona
- Cenote + comida local: precio por persona
- Hora extra de estancia: precio por grupo
- Taxi ida o redondo: cotizado por zona

### 4. Traslados
Los traslados deben cotizarse por:

- origen
- destino
- capacidad del vehiculo
- solo ida / redondo
- zona

Ejemplo de tiers:

- 1-4 pax
- 5-8 pax
- 9+ pax

### 5. In-house
No tratarlos como tour normal.

Debe funcionar como book de servicios:

- chef privado
- masajes
- wellness
- mixologia
- yoga
- compras previas
- asistencia de villa

Ejemplo chef:

- cena mexicana familiar
- cocina vegetariana
- parrilla al aire libre
- extras
- menu
- capacidad
- condiciones

## Login y seguridad

La vista publica puede verse sin login.

Para cotizar/reservar se debe pedir Google login.

Datos minimos:

- nombre
- email
- WhatsApp
- idioma
- hotel
- habitacion
- zona donde se hospeda
- pax

Reglas:

- no crear voucher confirmado sin validacion operativa
- no confiar en totales calculados en frontend
- backend debe recalcular precios
- RLS activo
- service role solo en Edge Function
- cliente solo ve sus solicitudes
- panel interno solo usuarios autorizados

## Voucher / Malink Pass

Al confirmar una solicitud, el panel debe crear:

- cliente
- booking
- booking_items
- quote_snapshot
- voucher_code
- secure_token
- pass publico

El voucher debe mostrar:

- servicio
- fecha
- pax
- hotel
- habitacion
- WhatsApp
- actividad / aliado
- taxi si aplica
- pago al aliado
- pago a Malink / taxista
- total
- status

## Pendientes clave para Claudio

1. Alinear tablas reales del panel con la estructura que consume `public-web.js`.
2. Reemplazar fallback local por Supabase real.
3. Desplegar la Edge Function actualizada en `supabase/create-booking-public.ts`.
4. Implementar Google login para cotizar/reservar.
5. Crear matriz de tarifas por zonas.
6. Conectar plantillas de tours del panel a `tour.html`.
7. Permitir subir multiples fotos por servicio.
8. Permitir editar itinerario largo por item.
9. Guardar desglose de cotizacion en `booking_items`.
10. Generar Malink Pass automaticamente despues de validacion operativa.

## Estado actual

Beta 1 visual esta lista para Hostinger como vista publica estatica.

Para operar completo con panel falta conectar:

- datos reales
- login
- tarifas
- solicitudes
- voucher
