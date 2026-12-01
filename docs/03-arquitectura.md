# 03 · Arquitectura

## Diagrama general
```mermaid
flowchart LR
  U[Navegador / celular] -->|HTTPS| V[Next.js en Vercel<br/>páginas SSR/ISR + Three.js]
  V -->|rewrites /api/* (BFF)| R[Express en Render<br/>API REST :3001]
  R -->|Prisma| N[(PostgreSQL en Supabase)]
  V -.->|middleware.ts verifica JWT de la cookie| V
```

## Repositorio (monorepo)
```
platea/
├─ backend/            Express + Prisma
│  ├─ prisma/          schema.prisma, seed.js
│  └─ src/
│     ├─ config/       env.js (valida variables con Zod)
│     ├─ middlewares/  auth.js, error.js, validate.js, rateLimit.js
│     ├─ routes/       auth, events, seats, orders, tickets, organizer, admin
│     ├─ controllers/
│     ├─ services/     lógica (reservas con concurrencia, pagos simulados)
│     ├─ lib/          prisma.js, venueTemplates.js
│     └─ app.js, server.js
├─ frontend/           Next.js (App Router, Tailwind)
│  ├─ app/             páginas
│  ├─ components/      SeatMap, SeatView3D, HoldTimer, ...
│  ├─ lib/             api.js, auth.js
│  └─ middleware.ts
└─ docs/               estos documentos
```

## ¿Por qué BFF con rewrites?
El frontend vive en `platea.vercel.app` y la API en `platea-api.onrender.com`. Si el navegador llamara directo a Render, la cookie de sesión sería de **otro dominio** (cookie de terceros) y Safari/Chrome la bloquean.
Solución: Next reescribe `/api/*` hacia Express. Para el navegador todo es **el mismo dominio**, la cookie httpOnly es de primera parte y no hay problemas de CORS. (Patrón BFF visto en S15.)

## Flujo principal (secuencia)
```mermaid
sequenceDiagram
  participant C as Comprador (Next)
  participant E as Express
  participant D as PostgreSQL
  C->>E: GET /api/events/:id/seats (cada 2 s)
  E->>D: SELECT butacas
  D-->>E: estados
  E-->>C: 200 [AVAILABLE/HELD/SOLD]
  C->>C: toca butaca → cámara 3D en (x,y,z) mira al escenario
  C->>E: POST /api/events/:id/holds {seatIds}
  E->>D: UPDATE ... WHERE status libre (atómico, en transacción)
  alt alguien la tomó antes
    E-->>C: 409 Conflict "Butaca ocupada"
  else libre
    E-->>C: 201 reserva hasta now()+5min
  end
  C->>E: POST /api/orders → POST /api/orders/:id/pay
  E->>D: transacción: butacas HELD→SOLD, crea tickets, orden PAID
  E-->>C: 200 tickets con código QR
```

## Seguridad
- Contraseñas: bcrypt (10 rondas).
- Sesión: JWT (HS256, 1 día) en cookie `platea_token` httpOnly, `secure` en producción, `sameSite=lax`.
- Autorización: `requireAuth` + `requireRole('ORGANIZER','ADMIN')`; además, el organizador solo puede tocar **sus** eventos (chequeo de propiedad).
- Validación de entrada con Zod en cada endpoint.
- helmet, CORS solo al dominio del frontend, rate limit en `/auth/*` y `/holds`.
- Variables secretas solo en `.env` / panel de Render y Vercel.
