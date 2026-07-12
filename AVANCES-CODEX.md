# Checkpoint Malink web publica

Fecha: 2026-07-05

## Hecho

- `public-web.js` lee `catalog_services` desde Supabase por REST con `is_published=eq.true`.
- `public-web.js` lee `allies` desde Supabase por REST con `is_published=eq.true`.
- La home/catalogo filtra destacados con `is_featured=true`.
- Se agrego capa de compatibilidad para campos `snake_case` y `camelCase`.
- El detalle de servicio usa galeria, itinerario, pax y precios con fallback seguro.
- Aliados usa `description` como campo principal y conserva compatibilidad con `desc`.
- Aliados muestra servicios con precio `per_person` o `per_group`.
- Aliados calcula taxi privado como precio completo por grupo.
- Formulario de reserva intenta crear booking con `channel='web'` y `catalog_service_id`.
- Si Supabase/booking falla, la web mantiene fallback y abre WhatsApp.
- No se muestran campos internos: `taxi_cost`, `comm`, `internal_notes`, `agency_comm_pct`.

## Pendiente importante

- `config.js` tiene `supabaseAnonKey` vacia. Pegar ahi la anon key publica de Supabase para leer datos reales.
- Confirmar que RLS de `bookings` permite insert anonimo desde web, o configurar `createBookingFunctionUrl`.
- Probar contra Supabase real cuando la key este puesta.
- Siguiente mejora sugerida: modo claro/dia para descansar la vista.

## Verificacion local

- `node --check public-web.js` paso sin errores.
- Prueba en navegador local por HTTP:
  - `catalogo.html`: 5 tarjetas fallback, sin errores de consola.
  - `tour.html?slug=cenote-tacos-locales`: detalle y 3 imagenes de galeria, sin errores.
  - `aliados.html`: 3 tarjetas fallback y modal con desglose correcto de taxi, sin errores.
