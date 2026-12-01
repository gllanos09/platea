import rateLimit, { ipKeyGenerator } from 'express-rate-limit';

const message = { error: 'Demasiadas solicitudes, intenta en un momento' };

// Login/registro: frena ataques de fuerza bruta.
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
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
