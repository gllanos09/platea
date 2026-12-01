# Platea 🎭

Venta de entradas donde, antes de pagar, tocas una butaca y **ves el escenario en 3D desde ese asiento**. Las butacas se reservan 5 minutos con control de concurrencia: dos personas nunca compran la misma.

Proyecto final — Desarrollo de Aplicaciones Web Avanzado (Tecsup).

## Stack
- **backend/** — Express 5, Prisma, PostgreSQL (Supabase), JWT en cookie httpOnly, Zod, helmet, rate limiting
- **frontend/** — Next.js 15 (App Router), Tailwind CSS v4, Three.js (react-three-fiber), Recharts
- **docs/** — planificación, arquitectura, modelo E-R, API, despliegue

## Desarrollo local
```bash
# Backend (puerto 3001)
cd backend
cp .env.example .env      # completa DATABASE_URL, DIRECT_URL (Supabase) y JWT_SECRET
npm install
npm run db:migrate
npm run dev

# Frontend (puerto 3000)
cd frontend
cp .env.example .env.local   # mismo JWT_SECRET que el backend
npm install
npm run dev
```
