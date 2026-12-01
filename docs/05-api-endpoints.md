# 05 · API REST (Express)

Base: `/api`. Respuestas en JSON. Errores: `{ "error": "mensaje" }`.

## Auth
| Método | Ruta | Rol | Descripción | Códigos |
|---|---|---|---|---|
| POST | `/auth/register` | público | Crea cuenta BUYER (o ORGANIZER si lo elige) y abre sesión | 201, 400, 409 |
| POST | `/auth/login` | público | Valida credenciales, setea cookie httpOnly | 200, 400, 401, 429 |
| POST | `/auth/logout` | autenticado | Borra cookie | 204 |
| GET | `/auth/me` | autenticado | Usuario actual | 200, 401 |

## Eventos
| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| GET | `/events` | público | Eventos publicados (próximos) |
| GET | `/events/:slug` | público | Detalle con zonas y precios |
| GET | `/events/:id/seats` | público | Butacas con estado y coordenadas |
| POST | `/events` | ORGANIZER | Crea evento (genera butacas desde plantilla) |
| PATCH | `/events/:id` | ORGANIZER dueño | Edita datos |
| POST | `/events/:id/publish` | ORGANIZER dueño | Publica |
| DELETE | `/events/:id` | ORGANIZER dueño | Elimina si no tiene ventas |

## Reservas y compra
| Método | Ruta | Rol | Descripción | Códigos |
|---|---|---|---|---|
| POST | `/events/:id/holds` | BUYER | Reserva 1–6 butacas por 5 min | 201, 409 (ocupada), 429 |
| DELETE | `/events/:id/holds` | BUYER | Suelta mis reservas | 204 |
| POST | `/orders` | BUYER | Crea orden PENDING con mis butacas reservadas | 201, 400 |
| POST | `/orders/:id/pay` | BUYER dueño | Pago simulado (tarjeta de prueba) → tickets | 200, 402 (rechazada), 410 (expirada) |
| GET | `/me/tickets` | autenticado | Mis entradas con código QR | 200 |

Tarjetas de prueba: `4242 4242 4242 4242` aprueba; `4000 0000 0000 0002` rechaza (402).

## Organizador
| Método | Ruta | Descripción |
|---|---|---|
| GET | `/organizer/events` | Mis eventos |
| GET | `/organizer/events/:id/stats` | Vendidas/reservadas/libres, recaudación, ventas por zona |
| POST | `/tickets/:code/check-in` | Valida entrada en la puerta (409 si ya se usó) |

## Admin
| Método | Ruta | Descripción |
|---|---|---|
| GET | `/admin/users` | Lista usuarios |
| PATCH | `/admin/users/:id/role` | Cambia rol |
| GET | `/admin/stats` | Totales globales |

## Salud
| GET | `/health` | Estado del servicio (para Render y para "despertar" el servidor antes de la demo) |
|---|---|---|
