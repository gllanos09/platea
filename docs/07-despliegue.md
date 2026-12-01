# 07 · Despliegue

| Pieza | Servicio | Plan |
|---|---|---|
| Base de datos | **Supabase** (PostgreSQL administrado) | Gratis |
| Backend Express | **Render** Web Service (root `backend/`) | Gratis |
| Frontend Next | **Vercel** (root `frontend/`) | Hobby |
| Repo / CI | **GitHub** + GitHub Actions (lint + build) | Gratis |

## Variables de entorno
### backend/.env
```
DATABASE_URL=postgresql://postgres.<ref>:<pass>@aws-0-<region>.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1
DIRECT_URL=postgresql://postgres.<ref>:<pass>@aws-0-<region>.pooler.supabase.com:5432/postgres
JWT_SECRET=<cadena larga aleatoria>
FRONTEND_URL=http://localhost:3000
PORT=3001
NODE_ENV=development
```
### frontend/.env.local
```
API_URL=http://localhost:3001
JWT_SECRET=<el mismo del backend>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```
En producción: `FRONTEND_URL=https://platea.vercel.app`, `API_URL=https://platea-api.onrender.com`, `NODE_ENV=production`.

## Pasos
1. **Supabase**: New project (región São Paulo, la más cercana) → guardar la contraseña → Connect → ORMs → Prisma → copiar `DATABASE_URL` (pooler 6543) y `DIRECT_URL` (5432) → `npx prisma migrate deploy` → `npm run db:seed`.
2. **Render**: New Web Service → repo → Root `backend` → Build `npm install && npx prisma generate && npx prisma migrate deploy` → Start `npm start` → variables de entorno → Health check `/api/health`.
3. **Vercel**: Import repo → Root `frontend` → variables de entorno → Deploy.
4. Actualizar `FRONTEND_URL` en Render con el dominio final de Vercel.

## Nota sobre Supabase
- Solo se usa como **PostgreSQL administrado**. La autenticación la hace nuestro Express (JWT propio), no Supabase Auth, porque el curso evalúa auth en Express.
- Proyectos gratis se **pausan tras 7 días sin actividad**: no afecta la entrega, pero si se pausa se reactiva desde el dashboard.
- `DATABASE_URL` (pooler 6543, `pgbouncer=true`) evita agotar conexiones en Render; `DIRECT_URL` (5432) es para `prisma migrate`.

## Riesgo: cold start de Render
El plan gratis "duerme" tras 15 min sin tráfico y tarda ~50 s en despertar. **Antes de la exposición**, abrir `/api/health` 2–3 minutos antes.

## Checklist pre-demo
- [ ] Seed con 2 eventos publicados y usuarios demo (admin, organizador, comprador).
- [ ] QR grande con la URL del evento demo.
- [ ] Probar desde 2 celulares la misma butaca → uno recibe 409.
- [ ] Backend despierto.
- [ ] Plan B: video grabado de la demo.
