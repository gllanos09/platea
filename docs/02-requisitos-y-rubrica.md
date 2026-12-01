# 02 · Requisitos del profesor → cómo los cumple Platea

Fuente: Notion "Presentación Semana 16 – Despliegue y Presentación de Proyecto". Entrega: **5 de diciembre de 2026** (cuenta como Lab N.º 16).

## Requisitos técnicos base
| Requisito | Cómo se cumple |
|---|---|
| Backend en Express | `backend/` – API REST Express 5 (puerto 3001) |
| Frontend en Next.js | `frontend/` – Next.js App Router (puerto 3000) |
| Base de datos SQL o NoSQL | PostgreSQL (Supabase) con Prisma ORM |

## A. Producto funcional
| Criterio | Implementación |
|---|---|
| Despliegue en la nube | Next en **Vercel**, Express en **Render**, PostgreSQL en **Supabase** |
| Autenticación y seguridad (usuarios y roles) | JWT firmado en **cookie httpOnly**, contraseñas con **bcrypt**, middleware `requireAuth` y `requireRole(...)` en Express, `middleware.ts` en Next para proteger rutas, **helmet**, **CORS** restringido, **rate limiting** en login y reservas, validación con **Zod** |
| Variables de entorno y buenas prácticas | `.env` por proyecto + `.env.example` versionado, nunca secretos en el repo, logs con **morgan**, manejo centralizado de errores, estructura por capas (routes → controllers → services) |

## B. Diseño técnico
| Criterio | Documento |
|---|---|
| Modelo E-R | `04-modelo-datos.md` |
| Diagrama de arquitectura | `03-arquitectura.md` |
| Justificación relacional vs no relacional | `04-modelo-datos.md` (sección "¿Por qué SQL?") |

## C. Presentación
| Criterio | Plan |
|---|---|
| Demo en vivo del flujo principal | El salón escanea un QR, elige butacas, ve la vista 3D y compra; dos personas pelean por la misma butaca y solo una la obtiene |
| Explicar flujo cliente-servidor Next ↔ Express | Diagrama de secuencia en `03-arquitectura.md` |
| Desafíos y soluciones | Concurrencia de butacas, cookies entre dominios (BFF con rewrites), cálculo de la cámara 3D, cold start de Render |

## Opcionales
| Opcional | ¿Se hace? |
|---|---|
| Pasarela de pago simulada | ✅ Checkout con tarjeta de prueba |
| Gráficos simples | ✅ Ventas por zona y recaudación en el panel del organizador |

## Temas del curso que se demuestran
| Semana | Tema | Dónde aparece |
|---|---|---|
| S02 | Métodos HTTP y códigos de estado | API REST (201, 400, 401, 403, 404, 409 conflicto de butaca) |
| S04 | Express Router y middlewares | `routes/`, `middlewares/` |
| S05 | REST, CRUD, JWT, CORS | Toda la API |
| S06 | SQL vs NoSQL, ORM, env vars | Prisma + PostgreSQL |
| S07 | Auth/authz, cookies httpOnly | Login y roles |
| S08 | Despliegue, logs, CI/CD | Render, morgan, GitHub Actions |
| S10 | App Router, rutas dinámicas, revalidate | `/eventos/[slug]`, ISR |
| S11 | Componentes, Tailwind | UI |
| S12 | Route Handlers | `/api/health` y rewrites como BFF |
| S13 | Middleware de protección de rutas | `middleware.ts` |
| S14 | next/image, metadata dinámica, JSON-LD, sitemap, robots | Página de evento |
| S15 | Integración Next+Express, Zod, rate limiting, BFF | Todo el flujo |
| S16 | Despliegue en Vercel | Producción |
