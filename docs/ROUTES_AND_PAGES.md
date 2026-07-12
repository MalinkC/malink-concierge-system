# Routes and Pages

## Paginas publicas estaticas

| Archivo/ruta | Publica | Login | Rol | Funcion |
| --- | --- | --- | --- | --- |
| `web-publica.html` | Si | No | Visitante | Home publica principal de Malink Concierge. |
| `index.html` | Si | No | Visitante | Entrada estatica/alias segun paquete. |
| `catalogo.html` | Si | No | Visitante | Catalogo de traslados, tours, actividades y servicios. |
| `tour.html` | Si | No | Visitante | Detalle de servicio/tour/actividad. |
| `aliados.html` | Si | No | Visitante | Vitrina de aliados. |
| `ser-aliado.html` | Si | No | Visitante/Aliado | Presentacion y formulario para aliados. |
| `pass.html` | Si con folio/token | No | Cliente con link | Vista estatica publica del Malink Pass. |
| `pass-publico.html` | Si | No | Cliente/Prueba | Vista publica alternativa o beta del pass. |
| `panel-public-status.html` | Si | No | Operacion/Prueba | Pagina auxiliar de estado publico. |

## Rutas Next.js

| Ruta | Publica | Login | Rol | Funcion |
| --- | --- | --- | --- | --- |
| `/` | No directa | Depende | Interno | Redirige a `/app`. |
| `/login` | Si | No | Usuario interno | Login con Supabase Auth. Si ya esta autenticado y permitido, redirige a `/app`. |
| `/unauthorized` | Si | No | Usuario sin permiso | Pantalla de acceso no autorizado. |
| `/app` | No | Si | Usuario activo en `internal_users` | Dashboard/lista de reservas y passes. |
| `/app/new` | No | Si | Usuario activo en `internal_users` | Generador manual de nuevo Malink Pass. |
| `/app/bookings/[id]` | No | Si | Usuario activo en `internal_users` | Detalle operativo, edicion, acciones y voucher interno. |
| `/app/templates` | No | Si | Usuario activo en `internal_users` | Lista de plantillas de tours/actividades. |
| `/p/[token]` | Si con token | No | Cliente con link | Vista publica del pass consultando `get_public_pass`. |
| `/api/export-pass` | No protegido por middleware actual | No directo | Riesgo: deberia protegerse | Genera archivos HTML/JSON/txt de pass desde payload recibido. |

## Roles detectados

- `internal_users.role` existe como texto con valor por defecto `operator`.
- El middleware actual no diferencia permisos por `admin`, `operator`, `sales` u otros roles.
- La regla efectiva actual es: puede entrar a `/app` cualquier usuario autenticado cuyo email exista activo en `internal_users`.

## Rutas con riesgo de proteccion

- `/api/export-pass` no esta incluido en el matcher del middleware. Si se mantiene, debe validar sesion o firmar la accion.
- La web publica usa `config.js` con anon key; esto exige RLS correcta en Supabase.
