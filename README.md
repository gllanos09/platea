# Platea 🎭

Venta de entradas para teatros, conciertos y eventos en Lima donde, antes de pagar, tocas una butaca y **ves el escenario en 3D desde ese asiento**. Las butacas se reservan 5 minutos con control de concurrencia: dos personas nunca compran la misma.

Proyecto final — Desarrollo de Aplicaciones Web Avanzado (Tecsup).

## 🌐 Demo en producción

| | URL |
|---|---|
| **Sitio** | https://platea-ashen.vercel.app |
| API | https://platea-api.onrender.com/api/health |

<img src="docs/img/qr-platea.png" alt="QR al sitio de Platea" width="180" />

> La API usa el plan gratuito de Render: si estuvo inactiva, la primera petición puede tardar ~50 s. Un workflow de GitHub Actions la consulta cada 10 minutos para mantenerla activa.

### Cuentas de prueba
Contraseña de todas: `Platea2026!`

| Rol | Correo | Qué puede hacer |
|---|---|---|
| Administrador | `admin@platea.dev` | Todo, más gestión de usuarios/roles y estadísticas globales |
| Organizador | `organizador@platea.dev` | Crear, publicar y editar sus eventos; ventas por zona; check-in con QR |
| Comprador | `comprador@platea.dev`, `comprador2@platea.dev` | Elegir butacas con vista 3D, pagar y ver sus entradas |

**Tarjetas de prueba (pago simulado):** `4242 4242 4242 4242` se aprueba · `4000 0000 0000 0002` se rechaza (402). Cualquier fecha futura y CVV de 3 dígitos.

## Funcionalidades
- **Vista 3D desde la butaca**: sala con gradas, balcón y palcos; público sentado en butacas vendidas; artistas animados según el tipo de evento; reflectores y el video del evento en la pantalla del escenario. La calidad baja sola en equipos lentos.
- **Reserva con concurrencia**: un `UPDATE … WHERE status = 'AVAILABLE' RETURNING` atómico dentro de una transacción. Si otra persona tomó la butaca primero, la API responde **409**. Las reservas vencen a los 5 minutos y un job las libera.
- **Compra por pasos**: butacas → pago simulado (validación Luhn) → entradas con código QR.
- **Panel del organizador**: formulario de evento con recintos reales de Lima, gráficos de ventas (Recharts) y check-in en la puerta (una entrada no se puede usar dos veces).
- **Administración**: usuarios, cambio de roles y métricas globales.
- **Seguridad**: JWT en cookie `httpOnly` + `SameSite=Lax`, contraseñas con bcrypt, roles validados en la API (403) y en el middleware de Next, validación con Zod, helmet y límites de intentos.
- **SEO**: páginas estáticas con revalidación (ISR), metadatos por evento, JSON-LD, sitemap y robots.

## Arquitectura

```
Navegador ──► Vercel (Next.js 15)
                 │  /api/*  (rewrite, mismo dominio → cookie de primera parte)
                 ▼
              Render (Express 5 + Prisma)  ──►  Supabase (PostgreSQL)
```

El frontend actúa como **BFF**: el navegador nunca llama directamente a Render, así la cookie de sesión es del mismo dominio y no hay problemas de CORS ni de cookies de terceros. Detalle en [docs/03-arquitectura.md](docs/03-arquitectura.md).

**¿Por qué SQL y no NoSQL?** Butacas, órdenes y entradas son datos fuertemente relacionados que exigen transacciones ACID y restricciones únicas (una butaca → una entrada) para evitar la doble venta. Ver [docs/04-modelo-datos.md](docs/04-modelo-datos.md).

## Stack
- **backend/** — Express 5, Prisma 6, PostgreSQL (Supabase), JWT, Zod, helmet, express-rate-limit
- **frontend/** — Next.js 15 (App Router), Tailwind CSS v4, Three.js (react-three-fiber, drei, postprocessing), Motion, Recharts
- **docs/** — planificación, arquitectura, modelo E-R, API, despliegue, presentación

## API (resumen)

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/api/auth/register` · `/api/auth/login` · `/api/auth/logout` | Público |
| GET / PATCH | `/api/auth/me` · POST `/api/auth/password` | Con sesión |
| GET | `/api/events` · `/api/events/:slug` · `/api/events/:id/seats` | Público |
| POST / DELETE | `/api/events/:id/holds` | Con sesión |
| POST / GET | `/api/orders` · `/api/orders/:id` · POST `/api/orders/:id/pay` | Con sesión (dueño) |
| GET | `/api/me/tickets` | Con sesión |
| POST / PATCH / DELETE | `/api/events` · `/api/events/:id` · `…/publish` · `…/unpublish` | Organizador, Admin |
| GET / POST | `/api/organizer/events` · `…/:id/stats` · `/api/organizer/tickets/:code/check-in` | Organizador, Admin |
| GET / PATCH | `/api/admin/users` · `/api/admin/users/:id/role` · `/api/admin/stats` | Admin |

Detalle completo en [docs/05-api-endpoints.md](docs/05-api-endpoints.md).

## Desarrollo local
```bash
# Backend (puerto 3001)
cd backend
cp .env.example .env      # completa DATABASE_URL, DIRECT_URL (Supabase) y JWT_SECRET
npm install
npm run db:migrate
npm run db:seed           # recintos, eventos y cuentas de prueba
npm run dev

# Frontend (puerto 3000)
cd frontend
cp .env.example .env.local   # mismo JWT_SECRET que el backend
npm install
npm run dev
```

### Pruebas
```bash
cd backend
npm run test:smoke                                    # 19 verificaciones del flujo completo
npm run test:concurrency                              # 50 compradores van por la misma butaca → solo 1 la obtiene
npm run test:smoke -- https://platea-ashen.vercel.app # también contra producción
```

## Despliegue
| Pieza | Servicio | Configuración |
|---|---|---|
| Base de datos | Supabase (aws us-east-1) | `DATABASE_URL` por pooler (6543, `?pgbouncer=true`), `DIRECT_URL` (5432) para migraciones |
| API | Render (Virginia) | Blueprint [`render.yaml`](render.yaml): build `npm ci && npx prisma migrate deploy`, health `/api/health` |
| Frontend | Vercel | Root `frontend`; variables `API_URL`, `JWT_SECRET`, `NEXT_PUBLIC_SITE_URL` |

Pasos detallados en [docs/07-despliegue.md](docs/07-despliegue.md).

---
Los eventos son ficticios y se presentan en recintos reales de Lima solo con fines académicos. Imágenes de Unsplash y videos de Mixkit.
