# Publication and Malink Pass QA

## Variables de entorno

Panel Next.js:

- `NEXT_PUBLIC_SUPABASE_URL`: URL publica del proyecto Supabase.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: anon key publica, protegida por RLS.
- `NEXT_PUBLIC_SITE_URL`: ya no se usa para el link oficial del pass publico. Se conserva para compatibilidad del panel.

Web publica estatica:

- `config.js` debe contener `supabaseUrl`, `supabaseAnonKey`, `createBookingFunctionUrl`, `whatsapp` y `exchangeRate`.

URL oficial del Malink Pass:

```text
https://taxicaribetour.com/pass.html?t={secure_token}
```

## Migracion SQL

Ejecutar manualmente:

```text
supabase/20260713_publication_and_pass_links.sql
```

No ejecutar:

```text
supabase/schema.sql
supabase/reset-malink-pass.sql
```

## Prueba manual: publicar servicio

1. Entrar al panel.
2. Abrir `/app/services`.
3. Crear servicio en `/app/services/new`.
4. Guardar como borrador.
5. Abrir el servicio y presionar `Publicar`.
6. Confirmar en Supabase que `editorial_status = published`.
7. Abrir `https://taxicaribetour.com/catalogo.html`.
8. Confirmar que el servicio aparece en el catalogo publico.

## Prueba manual: publicar aliado

1. Entrar al panel.
2. Abrir `/app/allies`.
3. Crear aliado en `/app/allies/new`.
4. Guardar como borrador.
5. Abrir el aliado y presionar `Publicar`.
6. Confirmar en Supabase que `editorial_status = published`.
7. Abrir `https://taxicaribetour.com/aliados.html`.
8. Confirmar que el aliado aparece en la vitrina publica.

## Prueba manual: abrir pass

1. Crear o abrir una reserva con `secure_token`.
2. Entrar al detalle `/app/bookings/{id}`.
3. Presionar `Abrir pass`.
4. Confirmar que abre:

```text
https://taxicaribetour.com/pass.html?t={secure_token}
```

5. Presionar `Copiar enlace`.
6. Presionar `WhatsApp cliente`.
7. Confirmar que el mensaje incluye el link del pass.

## Seguridad esperada

- El pass publico solo debe abrir con token seguro.
- La RPC `get_public_pass` devuelve `booking_items` publicos como array.
- No se exponen costos internos, comisiones, notas privadas ni telefonos internos.
- Cada apertura registra fila en `voucher_scans`.
