# Auth and Roles

## Como funciona el login

- La pagina `/login` renderiza `LoginForm`.
- El login usa Supabase Auth.
- Al autenticarse, Supabase guarda sesion/cookies.
- `middleware.ts` revisa la sesion antes de permitir rutas `/app`.
- Si no hay sesion, redirige a `/login?next=/app...`.
- Si hay sesion pero no esta autorizado, redirige a `/unauthorized`.
- Si el usuario ya esta autenticado y autorizado, `/login` redirige a `/app`.

## Autorizacion interna

La autorizacion se resuelve con RPC:

```text
is_internal_user()
```

Esa funcion compara el email del usuario autenticado con la tabla `internal_users` y verifica que `active = true`.

## Roles existentes

Tabla:

- `internal_users`

Campo:

- `role`

Valor por defecto:

- `operator`

Roles potenciales observados/esperados:

- `operator`
- `admin`
- `sales`
- Otros roles futuros segun operacion.

## Permisos actuales por rol

En el codigo actual no se detectan permisos diferentes por rol. El permiso efectivo es:

```text
Usuario autenticado + email activo en internal_users = acceso al panel interno
```

No hay separacion tecnica visible entre:

- Administrador.
- Concierge.
- Operador.
- Vendedor/delegado.
- Aliado.

## Proteccion de rutas

Protegidas por middleware:

- `/app`
- `/app/*`
- `/login` solo para redirigir si ya hay sesion.

No protegidas por middleware actual:

- `/p/[token]` porque debe ser publica con token.
- `/api/export-pass`.
- Paginas publicas estaticas.

## Riesgos de seguridad encontrados

- `/api/export-pass` deberia validar sesion, porque puede generar archivos desde un payload externo.
- El sistema depende de RLS correcta para que la anon key no exponga datos.
- `config.js` contiene configuracion publica; no debe incluir secretos privados ni service role.
- `get_public_pass` debe filtrar datos sensibles: telefono interno, costos internos, comisiones y notas privadas.
- Los links publicos de voucher no tienen caducidad ni revocacion documentada.
- No hay permisos granulares por rol.
- El panel de plantillas muestra links a rutas de edicion/creacion que no aparecen completas en el arbol actual (`/app/templates/new`, `/app/templates/[id]`), por lo que debe validarse antes de usar en produccion.
- La tabla `allies` y `catalog_services` deben tener RLS especifica para lectura publica solo de registros publicados.
