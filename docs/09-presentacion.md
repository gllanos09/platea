# 09 · Guion de la exposición (~10 min)

1. **Problema (1 min)** – "¿Alguna vez compraste una entrada y el escenario quedó tapado?" Foto de un mapa de butacas plano.
2. **Solución: Platea (1 min)** – Pitch de una línea + roles.
3. **Demo en vivo (4 min)**
   - QR en pantalla → el salón entra al evento demo.
   - Tocar butacas y ver la vista 3D desde el celular.
   - **Momento sorpresa**: pedir a dos compañeros que reserven la **misma** butaca a la vez → a uno le sale "Butaca ocupada" (409).
   - Comprar con tarjeta de prueba → entrada con QR.
   - Cambiar a cuenta de organizador → el gráfico de ventas ya muestra lo que compró el salón.
   - Validar un QR en la puerta (check-in) y mostrar que no se puede usar dos veces.
4. **Cómo funciona por dentro (2 min)**
   - Diagrama de arquitectura: Next (Vercel) → rewrites BFF → Express (Render) → PostgreSQL (Supabase).
   - Diagrama E-R y por qué SQL (transacciones + UNIQUE).
   - Seguridad: bcrypt, JWT en cookie httpOnly, roles, Zod, rate limit, helmet.
5. **Desafíos y soluciones (1.5 min)**
   - Doble venta → UPDATE atómico + transacción + UNIQUE en tickets.
   - Cookies entre Vercel y Render → BFF con rewrites (mismo origen).
   - Vista 3D sin fotos → coordenadas por butaca + cámara que mira al escenario.
   - Render dormido → endpoint `/api/health` y calentarlo antes.
6. **Cierre (30 s)** – Qué seguiría: editor de salas, WebSockets, pago real.

## Preguntas probables del profesor
- ¿Qué pasa si el usuario cierra la página con butacas reservadas? → Se liberan solas a los 5 min.
- ¿Por qué no localStorage para el token? → XSS; la cookie httpOnly no es accesible desde JS.
- ¿Cómo protege las rutas el frontend? → `middleware.ts` + el backend valida siempre (el front es solo UX).
- ¿Por qué no usaron Supabase Auth? → El curso pide autenticación en Express; Supabase solo aloja PostgreSQL, y así controlamos JWT, roles y cookies nosotros.
- ¿Qué es un 409? → Conflicto de estado del recurso: la butaca ya fue tomada.
