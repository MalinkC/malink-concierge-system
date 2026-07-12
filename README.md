# Malink Concierge

Sistema de vista publica, panel operativo y Malink Pass para gestionar traslados, tours, actividades, aliados locales, solicitudes de reservacion y vouchers digitales.

Este repositorio debe mantenerse privado. No subir archivos `.env`, credenciales, claves privadas, exports operativos ni paquetes ZIP generados.

## Modulos principales

- Web publica estatica para Hostinger: home, catalogo, detalle de servicio, aliados, formulario de aliado y vista publica beta de pass.
- Panel interno Next.js: login, dashboard, generador de Malink Pass, detalle operativo, plantillas y vouchers.
- Supabase: autenticacion, base de datos, RLS, RPC y Edge Function publica para crear solicitudes.
- Documentacion tecnica: carpeta `docs/`.

## Estructura relevante

```text
app/                         Rutas Next.js del panel y pass publico
components/                  Componentes React del panel y vouchers
lib/                         Repositorios, tipos, mensajes y helpers
public/                      Assets servidos por Next.js
supabase/                    Schema, patches y Edge Function de referencia
docs/                        Auditoria y documentacion tecnica
hostinger-public-beta1/      Paquete estatico actual para Hostinger
assets/                      Assets usados por la web publica estatica
config.js                    Configuracion publica de la web estatica
public-web.js                Logica de catalogo, solicitud y WhatsApp
public-web.css               Estilos de web publica
```

## Requisitos locales

- Node.js 20 o superior.
- pnpm recomendado por el `pnpm-lock.yaml`.
- Proyecto Supabase configurado.

## Instalacion del panel

```bash
pnpm install
pnpm dev
```

Abrir:

```text
http://localhost:3000/login
```

Tambien puede ejecutarse con npm si no se usa pnpm:

```bash
npm install
npm run dev
```

## Variables de entorno

Crear `.env.local` a partir de `.env.example`.

No copiar valores reales al repositorio. Los nombres y proposito estan documentados en:

```text
docs/ENVIRONMENT_VARIABLES.example.md
```

Variables principales:

- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Variables privadas de servidor o integraciones futuras, solo en entorno seguro.

## Configuracion de Supabase

El esquema base esta en:

```text
supabase/schema.sql
```

Notas importantes:

- No ejecutar `supabase/reset-malink-pass.sql` en produccion sin respaldo.
- Revisar los patches antes de aplicarlos.
- Confirmar RLS antes de usar la anon key desde web publica.
- La Edge Function `create-booking-public` debe estar desplegada en Supabase y recibir headers `apikey` y `Authorization`.

## Web publica en Hostinger

La carpeta que se debe conservar para despliegue estatico es:

```text
hostinger-public-beta1/
```

Pasos generales:

1. Respaldar `public_html`.
2. Subir el contenido de `hostinger-public-beta1/`.
3. Verificar que `config.js` apunte al proyecto Supabase correcto.
4. Probar home, catalogo, detalle, solicitud y WhatsApp.

## Build de produccion del panel

```bash
pnpm build
pnpm start
```

El panel debe desplegarse en un entorno compatible con Next.js. La web publica estatica puede vivir separada en Hostinger.

## Documentacion

La auditoria tecnica completa esta en:

```text
docs/
```

Archivos clave:

- `docs/AUDIT_SUMMARY.md`
- `docs/PROJECT_OVERVIEW.md`
- `docs/ARCHITECTURE.md`
- `docs/DATABASE_SCHEMA.md`
- `docs/API_AND_FUNCTIONS.md`
- `docs/CURRENT_FLOWS.md`
- `docs/PENDING_FEATURES.md`

## Seguridad antes de publicar

- No subir `.env.local`.
- No subir claves privadas ni service role keys.
- No subir exports generados.
- No subir ZIPs pesados de despliegue.
- No publicar credenciales de acceso en documentos.
- Verificar que HTML, JavaScript publico y `config.js` no contengan claves privadas.
