# Deployment

## Servicio donde esta desplegado

Segun el estado operativo reportado:

- Web publica estatica: Hostinger.
- Dominio publico: `taxicaribetour.com`.
- Panel operativo: `panel1.taxicaribetour.com`.
- Backend y base de datos: Supabase.

## Paquetes de despliegue existentes

- `hostinger-public-beta1/`
- `hostinger-public-beta1-lite/`
- `malink-concierge-hostinger-beta1.zip`
- `malink-concierge-hostinger-beta1-lite.zip`

## Pasos actuales de despliegue publico en Hostinger

1. Entrar a Hostinger.
2. Abrir el administrador de archivos del dominio.
3. Ir a `public_html`.
4. Hacer respaldo de los archivos actuales antes de reemplazar.
5. Subir el contenido del paquete beta validado.
6. Verificar que estos archivos queden en la raiz de `public_html`:
   - `index.html`
   - `web-publica.html`
   - `catalogo.html`
   - `tour.html`
   - `aliados.html`
   - `ser-aliado.html`
   - `pass.html`
   - `public-web.js`
   - `public-web.css`
   - `styles.css`
   - `config.js`
   - `assets/`
   - `favicon.ico`
   - `malink-logo.png`
7. Probar en navegador:
   - Home.
   - Catalogo.
   - Detalle.
   - Solicitud con fecha/hora.
   - Fallback WhatsApp.

## Despliegue del panel Next.js

El panel requiere un hosting compatible con Next.js:

- Node.js server.
- Vercel.
- Hostinger con soporte Node/Next.
- Otro proveedor compatible.

Comandos:

```bash
pnpm install
pnpm build
pnpm start
```

Debe configurar variables de entorno segun `docs/ENVIRONMENT_VARIABLES.example.md`.

## Supabase

Componentes a desplegar/verificar:

- Tablas y RLS.
- RPC `is_internal_user`.
- RPC `generate_voucher_code`.
- RPC `get_public_pass`.
- Edge Function `create-booking-public`.
- Secrets de Edge Functions.

No ejecutar archivos `reset` en produccion sin respaldo.

## Como desplegar una rama de prueba

Recomendacion:

1. Crear subdominio de pruebas, por ejemplo `beta.taxicaribetour.com`.
2. Crear carpeta independiente en Hostinger o configurar subdominio apuntando a otra carpeta.
3. Subir ahi el paquete beta.
4. Usar el mismo Supabase solo si RLS y datos de prueba estan controlados.
5. Idealmente usar un proyecto Supabase staging.

## Como volver a una version anterior

1. Antes de subir una version nueva, descargar respaldo de `public_html`.
2. Guardar el ZIP con fecha y version.
3. Si falla la version nueva:
   - Borrar o mover los archivos nuevos.
   - Restaurar el ZIP anterior.
   - Verificar `config.js`.
   - Limpiar cache del navegador/CDN si aplica.

## Riesgos de despliegue

- Subir una version sin `assets/` rompe imagenes.
- Subir un `config.js` incorrecto rompe Supabase y reservas.
- Publicar service role o secretos en archivos estaticos seria critico.
- Cambiar nombres de campos sin actualizar Edge Function y panel rompe el flujo de Malink Pass.
