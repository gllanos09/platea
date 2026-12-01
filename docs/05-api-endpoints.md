# 05 · API REST (Express)

Base: `/api`. Respuestas en JSON. Errores: `{ "error": "mensaje" }` (en 400 incluye `details` por campo; en 409 de butacas incluye `seatIds`).

## Auth
| Método | Ruta | Rol | Descripción | Códigos |
|---|---|---|---|---|
| POST | `/auth/register` | público | Crea cuenta BUYER u ORGANIZER y abre sesión | 201, 400, 409, 429 |
| POST | `/auth/login` | público | Valida credenciales, setea cookie httpOnly | 200, 400, 401, 429 |
| POST | `/auth/logout` | — | Borra cookie | 204 |
| GET | `/auth/me` | autenticado | Usuario actual | 200, 401 |
| GET | `/auth/session` | público | Usuario actual o `null` (para la barra de navegación, siempre 200) | 200 |

Rate limit: login 30 intentos **fallidos** / 15 min por IP; registro 120 / 15 min por IP (un aula comparte IP).

## Eventos
| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| GET | `/venue-templates` | público | Plantillas de sala (zonas y cantidad de butacas) |
| GET | `/events` | público | Eventos publicados próximos, con precio mínimo y disponibilidad |
| GET | `/events/:slug` | público (borradores solo dueño/admin) | Detalle con zonas, precios y disponibilidad |
| GET | `/events/:id/seats` | público | Butacas con estado, coordenadas 3D y `mine` si son mías |
| POST | `/events` | ORGANIZER/ADMIN | Crea evento + zonas + butacas (transacción) |
| PATCH | `/events/:id` | dueño | Edita datos; precios solo si no hay ventas |
| POST | `/events/:id/publish` | dueño | Publica |
| POST | `/events/:id/unpublish` | dueño | Vuelve a borrador (si no hay ventas) |
| DELETE | `/events/:id` | dueño | Elimina (si no hay ventas) |

## Reservas y compra
| Método | Ruta | Rol | Descripción | Códigos |
|---|---|---|---|---|
| POST | `/events/:id/holds` | autenticado | `{seatIds}` reserva 1–6 butacas por 5 min | 201, 400, 409 (ocupada), 429 |
| DELETE | `/events/:id/holds` | autenticado | `{seatIds?}` suelta mis reservas | 200 |
| POST | `/orders` | autenticado | `{eventId}` crea orden PENDING con mis reservas | 201, 400 |
| GET | `/orders/:id` | dueño | Resumen de la orden | 200, 404 |
| POST | `/orders/:id/pay` | dueño | Pago simulado → tickets (transacción ACID) | 200, 400, 402, 409, 410 |
| GET | `/me/tickets` | autenticado | Mis entradas con código | 200 |

Tarjetas de prueba: `4242 4242 4242 4242` aprueba · `4000 0000 0000 0002` rechaza (402) · número que no pasa Luhn → 400.

## Organizador
| Método | Ruta | Descripción |
|---|---|---|
| GET | `/organizer/events` | Mis eventos con disponibilidad y recaudación |
| GET | `/organizer/events/:id/stats` | Disponibilidad, recaudación, ventas por zona, ventas por hora, últimas compras |
| POST | `/organizer/tickets/:code/check-in` | Valida entrada en la puerta (409 si ya se usó) |

## Admin
| Método | Ruta | Descripción |
|---|---|---|
| GET | `/admin/users` | Lista usuarios |
| PATCH | `/admin/users/:id/role` | Cambia rol (no el propio) |
| GET | `/admin/stats` | Totales globales |

## Salud
`GET /health` → estado del servicio (health check de Render y para "despertar" el servidor antes de la demo).

## Pruebas
- `npm run test:smoke` — 19 verificaciones del flujo completo (reserva, conflicto, pago, tickets, check-in, permisos).
- `npm run test:concurrency -- http://localhost:3001 50` — 50 compradores piden la misma butaca a la vez: **1 obtiene 201, 49 reciben 409**.
