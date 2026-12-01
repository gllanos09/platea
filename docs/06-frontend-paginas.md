# 06 · Frontend (Next.js App Router)

| Ruta | Tipo de render | Protección | Contenido |
|---|---|---|---|
| `/` | ISR (revalidate 60) | pública | Hero, eventos destacados |
| `/eventos` | ISR (revalidate 60) | pública | Lista de eventos publicados |
| `/eventos/[slug]` | ISR + `generateMetadata` + JSON-LD `Event` | pública | Detalle, zonas y precios, botón "Elegir butacas" |
| `/eventos/[slug]/butacas` | Cliente | BUYER | **Mapa de butacas + vista 3D + temporizador de reserva** |
| `/checkout/[orderId]` | Cliente | BUYER | Resumen y formulario de pago simulado |
| `/mis-entradas` | SSR | autenticado | Entradas con QR |
| `/login`, `/registro` | Cliente | solo invitados | Formularios con validación |
| `/panel` | SSR | ORGANIZER | Mis eventos |
| `/panel/eventos/nuevo` | Cliente | ORGANIZER | Formulario: datos, plantilla de sala, precios por zona |
| `/panel/eventos/[id]` | Cliente | ORGANIZER | Estadísticas + gráfico (Recharts) + validar entradas |
| `/admin` | SSR | ADMIN | Usuarios y roles |
| `sitemap.ts`, `robots.ts` | — | — | SEO (S14) |

## Componentes clave
- **SeatMap**: SVG 2D de la sala; colores por zona; gris = vendida, ámbar = reservada por otro, verde = mía. Polling cada 2 s.
- **SeatView3D**: `@react-three/fiber` + `drei`. Escena: escenario (caja + telón + luces), butacas como cubos instanciados. Al seleccionar una butaca: `camera.position = (x, y + 1.1, z)` (altura de los ojos) y `lookAt(centro del escenario)`. Botón para alternar "vista desde mi butaca / vista general".
- **HoldTimer**: cuenta regresiva de 5 min; al llegar a 0 libera y avisa.
- **Navbar** según rol.

## Protección (middleware.ts)
Lee la cookie `platea_token`, la verifica con `jose` usando el mismo `JWT_SECRET` y redirige:
- sin sesión → `/login?next=...`
- rol incorrecto → `/`

## Comunicación con Express
`next.config.js` → `rewrites: /api/:path* → ${API_URL}/api/:path*`. Desde el cliente se llama a `/api/...` (mismo origen). Desde Server Components se llama a `${API_URL}` directamente reenviando la cookie.
