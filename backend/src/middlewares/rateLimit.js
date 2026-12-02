import rateLimit, { ipKeyGenerator } from 'express-rate-limit';

const message = { error: 'Demasiadas solicitudes, intenta en un momento' };
const FIFTEEN_MIN = 15 * 60 * 1000;

// Login: frena ataques de fuerza bruta. Solo cuenta intentos FALLIDOS y por IP + correo, porque en un
// aula muchas personas comparten la misma IP pública (y en producción las peticiones llegan a través
// del proxy de Vercel): así los errores de una persona no bloquean a las demás.
export const loginLimiter = rateLimit({
  windowMs: FIFTEEN_MIN,
  limit: 10,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `${ipKeyGenerator(req.ip)}|${String(req.body?.email ?? '').trim().toLowerCase()}`,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message,
});

// Registro: evita creación masiva de cuentas, con margen para un salón completo detrás de una IP.
export const registerLimiter = rateLimit({
  windowMs: FIFTEEN_MIN,
  limit: 120,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message,
});

// Reservas: evita que un bot acapare butacas. Se limita por usuario cuando hay sesión.
export const holdLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  keyGenerator: (req) => req.user?.id ?? ipKeyGenerator(req.ip),
  message,
});
