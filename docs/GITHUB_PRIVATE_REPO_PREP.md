# GitHub Private Repo Preparation

## Cambios realizados

- Se creo `.gitignore` adecuado para Next.js y operacion local.
- Se actualizaron instrucciones de instalacion/despliegue en `README.md`.
- No se modifico el diseno.
- No se modificaron funciones existentes.
- No se cambio la base de datos.
- No se ejecuto `supabase/reset-malink-pass.sql`.

## Verificacion de secretos

Se revisaron HTML, JavaScript publico, `config.js` y la carpeta `hostinger-public-beta1` buscando:

- `SUPABASE_SERVICE_ROLE_KEY`
- `service_role`
- `service-role`
- `sb_secret`

Resultado:

- No se encontro `SUPABASE_SERVICE_ROLE_KEY` ni claves service role en HTML, JavaScript publico o `config.js`.

Nota:

- `config.js` contiene configuracion publica de Supabase, incluida anon key. Eso no es una service role key, pero exige RLS correctamente configurado.

## Archivos/carpetas excluidos del repo

- `.env`
- `.env.*`
- `.env.local`
- `.env - copia.example`
- `node_modules/`
- `.next/`
- `.pnpm-store/`
- `exports/`
- `DIAGNOSTICO-TECNICO-MALINK/`
- `handoff-claude-vista-publica/`
- `hostinger-public-beta1-lite/`
- `MALINK PASS V3C/`
- `malink-pass-v3/`
- `Nueva carpeta/`
- `panel-preview/`
- `*.zip`
- logs, caches y archivos de sistema/editor.

## Archivos peligrosos o que requieren cuidado

- `supabase/reset-malink-pass.sql`: no ejecutar en produccion sin respaldo.
- `config.js`: contiene configuracion publica; revisar RLS antes de publicar.
- `hostinger-public-beta1/config.js`: misma precaucion que `config.js`.
- `.env.local`: contiene valores locales y queda excluido.
- ZIPs `malink-concierge-hostinger-beta1*.zip`: pesados y excluidos; se pueden regenerar desde carpeta.
- `exports/`: contiene salidas operativas y queda excluido.

## Lista de archivos/carpetas que deben subirse

Carpetas principales:

- `.gitignore`
- `README.md`
- `app/`
- `components/`
- `lib/`
- `public/`
- `supabase/`
- `docs/`
- `assets/`
- `hostinger-public-beta1/`

Archivos raiz relevantes:

- `package.json`
- `pnpm-lock.yaml`
- `pnpm-workspace.yaml`
- `tsconfig.json`
- `next.config.mjs`
- `next-env.d.ts`
- `middleware.ts`
- `.env.example`
- `web-publica.html`
- `index.html`
- `catalogo.html`
- `tour.html`
- `aliados.html`
- `ser-aliado.html`
- `pass.html`
- `pass-publico.html`
- `panel-public-status.html`
- `public-web.js`
- `public-web.css`
- `styles.css`
- `config.js`
- `favicon.ico`
- `malink-logo.png`
- `app.js`
- `hero.svg`
- `PUBLIC-TO-MALINK-PASS-FLOW.md`
- `CLAUDIO-BETA1-INSTRUCCIONES.md`
- `CLAUDE-HANDOFF-VISTA-PUBLICA-MALINK.md`
- `AVANCES-CODEX.md`
- `PROMPT-AUDITORIA-MALINK-PUBLICA-PASS.md`
- `PROMPT-CLAUDIO-CORRECCION-SAVE-ALLY.md`
- `PROMPT-CLAUDIO-PANEL-ALIADOS.md`

## Siguiente paso para subir a GitHub privado

Crear un repositorio privado en GitHub y subir estos archivos desde una maquina con Git instalado. Antes del primer push, revisar `git status` y confirmar que `.env.local`, `.next`, `node_modules`, ZIPs y `exports` no aparezcan como archivos a commitear.
