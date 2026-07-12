# Prompt para Claudio — Panel operativo de aliados Malink

## Contexto
La web publica de Malink ya tiene una vitrina travel para aliados en `aliados.html`.
El frontend consume aliados desde Supabase (`allies`) si `config.js` tiene `supabaseAnonKey`; si no, usa datos fallback en `public-web.js`.

Necesitamos que el panel operativo permita crear/editar aliados con suficiente informacion para que la vitrina publica muestre:
- Fotos del establecimiento.
- Menu de servicios reservables por la agencia.
- Opcion de taxi privado con anfitrion local.
- Desglose para el cliente: servicio por persona o por grupo, taxi completo por grupo, total estimado y total por persona.

## Campos que debe gestionar el panel

Tabla recomendada: `allies`

Campos existentes utiles:
- `id`
- `name`
- `cat`
- `subcat`
- `city`
- `loc`
- `phone`
- `hours`
- `desc`
- `emoji`
- `level` (`1|2|3`)
- `national`
- `international`
- `langs`
- `inc`
- `is_published`

Campos nuevos o a confirmar:
- `cover_image_url` text
- `gallery_urls` text[] o jsonb array de URLs, minimo 3 fotos recomendado
- `services` jsonb
- `taxi_private` jsonb

## Estructura esperada de `services`

```json
[
  {
    "id": "cenote-entry",
    "name": "Entrada al cenote",
    "price": 350,
    "pricing": "per_person",
    "duration": "2 horas",
    "desc": "Acceso al cenote y tiempo libre para nadar."
  },
  {
    "id": "private-group",
    "name": "Experiencia privada para grupo",
    "price": 2600,
    "pricing": "per_group",
    "duration": "2 horas",
    "desc": "Bloque coordinado para grupo privado."
  }
]
```

Reglas:
- `price` siempre numerico en MXN.
- `pricing` solo puede ser `per_person` o `per_group`.
- Si `pricing = per_person`, la web calcula `price * pax`.
- Si `pricing = per_group`, la web calcula `price` fijo para el grupo.

## Estructura esperada de `taxi_private`

```json
{
  "enabled": true,
  "label": "Taxi privado con anfitrion local",
  "price_group": 1400,
  "capacity": 4,
  "note": "Incluye pickup, espera coordinada y regreso al hotel."
}
```

Reglas:
- `price_group` siempre numerico en MXN.
- El taxi se cobra completo por grupo.
- La web divide el total general entre pax solo para mostrar "total por persona".
- `capacity` es informativo para advertir hasta cuantos pasajeros sugeridos aplica.

## Requisitos del panel
1. Crear/editar aliados.
2. Subir o pegar minimo 3 fotos por aliado:
   - Foto principal (`cover_image_url`)
   - Galeria (`gallery_urls`)
3. Crear/editar servicios del aliado:
   - Nombre
   - Descripcion
   - Duracion
   - Precio MXN
   - Tipo de cobro: por persona o por grupo
4. Crear/editar taxi opcional:
   - Activado/desactivado
   - Precio por grupo
   - Capacidad sugerida
   - Nota visible para el cliente
5. Publicar/despublicar aliado con `is_published`.
6. No mostrar ni guardar en campos publicos:
   - costos internos
   - margenes
   - comisiones
   - notas operativas privadas

## Coordinacion con frontend
La vitrina publica ya lee:
- `cover_image_url`
- `gallery_urls`
- `services`
- `taxi_private`
- `inc`

Archivo frontend relacionado:
- `public-web.js`, funcion `renderAllies()`
- `aliados.html`
- `public-web.css`

Si el panel usa nombres distintos, actualizar el frontend o crear una vista/transformacion en Supabase para conservar este contrato.
