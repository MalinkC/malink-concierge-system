# Prompt para Claudio — Correccion urgente `saveAlly()`

Revisando tu actualizacion del panel, la UI de aliados ya incluye campos para:
- `a-cover-url`
- `a-gallery-cnt`
- `a-taxi-enabled`
- `a-taxi-label`
- `a-taxi-price`
- `a-taxi-cap`
- `a-taxi-note`
- `a-published`

Pero en `saveAlly()` esos campos no se estan guardando dentro del objeto `a`.

## Problema actual
La funcion `openAlly()` intenta leer:

```js
a.coverUrl
a.galleryUrls
a.taxiPrivate
a.isPublished
```

Pero `saveAlly()` solo guarda:

```js
id, name, cat, subcat, allyType, level, city, loc, phone,
contact, hours, comm, desc, emoji, national, international,
langs, notes, services, inc, createdAt
```

Por eso las fotos, taxi opcional y publicacion se pierden al guardar.

## Correccion requerida en `saveAlly()`

Antes de construir `var a = { ... }`, recolecta galeria:

```js
const galleryUrls = [];
document.querySelectorAll('#a-gallery-cnt input').forEach(function(inp){
  if (inp.value.trim()) galleryUrls.push(inp.value.trim());
});

const taxiPrivate = {
  enabled: document.getElementById('a-taxi-enabled')?.checked || false,
  label: gv('a-taxi-label') || 'Taxi privado con anfitrion local',
  price_group: Number(gv('a-taxi-price')) || 0,
  capacity: Number(gv('a-taxi-cap')) || 4,
  note: gv('a-taxi-note') || ''
};
```

Y dentro de `var a = { ... }` agrega:

```js
coverUrl: gv('a-cover-url'),
galleryUrls: galleryUrls,
taxiPrivate: taxiPrivate,
isPublished: document.getElementById('a-published')?.checked || false,
```

## Recomendacion adicional para servicios
Actualmente `addAllyService()` solo guarda:

```js
{ name, price, desc }
```

Para que la web publica calcule correctamente, agrega:

```js
pricing: 'per_person' // o 'per_group'
duration: '2 horas'
```

Campo necesario en UI:
- Select: `per_person` / `per_group`
- Input: duracion

La web publica ya acepta estos campos. Si no existen, asume `per_person`.

## Compatibilidad con la web publica
La web publica ya fue ajustada para aceptar:
- `coverUrl` o `cover_image_url`
- `galleryUrls` o `gallery_urls`
- `taxiPrivate` o `taxi_private`
- `isPublished` o `is_published`

Archivos frontend relacionados:
- `public-web.js`
- `aliados.html`
- `public-web.css`
