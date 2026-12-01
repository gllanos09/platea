# 01 · Platea — Idea y alcance

## Pitch (una línea)
**Platea** es una plataforma de venta de entradas donde, antes de pagar, tocas una butaca y **ves el escenario en 3D desde ese asiento exacto**, mientras el sistema garantiza que **nadie más pueda comprar esa misma butaca**.

## Problema
Al comprar entradas para un concierto, obra o conferencia, la persona elige un asiento en un mapa plano de puntos de colores y **no sabe cómo se verá el escenario** desde ahí (¿muy de costado?, ¿muy lejos?, ¿tapado?). Además, en ventas con mucha demanda, dos personas pueden intentar comprar la misma butaca al mismo tiempo.

## Solución
1. El **organizador** crea un evento eligiendo una plantilla de sala (Teatro o Auditorio) y define precios por zona.
2. El **comprador** abre la página pública del evento, ve el mapa de butacas y, al tocar una, **la cámara 3D se coloca en esa posición** y muestra la vista real hacia el escenario.
3. Al elegir butacas, se **reservan temporalmente 5 minutos** (nadie más puede tomarlas). Si no paga, se liberan solas.
4. Paga con una **pasarela simulada** y recibe su **entrada con código QR**.
5. El organizador ve en su **panel** las butacas vendidas y la recaudación en un gráfico.

## Diferenciador
- Ticketmaster solo tiene vista 3D en algunos estadios grandes y "A View From My Seat" depende de fotos de fans.
- En Platea la vista **se genera automáticamente** desde la geometría de la sala: cualquier organizador la obtiene sin fotos.

## Roles
| Rol | Puede |
|---|---|
| **ADMIN** | Ver usuarios, cambiar roles, ver métricas globales |
| **ORGANIZER** | Crear, editar, publicar eventos; ver ventas y recaudación de sus eventos; validar entradas |
| **BUYER** | Ver eventos, reservar butacas, pagar, ver sus entradas (QR) |

## Alcance MVP (entrega 5 dic 2026)
**Entra**
- Registro/login con JWT en cookie httpOnly y 3 roles.
- CRUD de eventos (organizador) con 2 plantillas de sala y zonas de precio.
- Página pública del evento con SEO (metadata dinámica, JSON-LD, sitemap, robots).
- Mapa de butacas + vista 3D (Three.js) + reserva temporal de 5 min con control de concurrencia.
- Actualización del mapa en vivo (polling cada 2 s).
- Checkout con pago simulado y entrada con QR.
- Panel del organizador con gráfico de ventas; panel de admin con usuarios.
- Despliegue: Vercel (Next) + Render (Express) + Supabase (PostgreSQL).

**Fuera de alcance**
- Editor libre de salas (drag & drop), varias funciones por evento, pago real, correos/PDF, reembolsos, app móvil, WebSockets (solo si sobra tiempo).

## Equipo
Proyecto individual (Angel). Todo el desarrollo, despliegue y exposición los realiza una sola persona, por eso el alcance está recortado al flujo principal.
