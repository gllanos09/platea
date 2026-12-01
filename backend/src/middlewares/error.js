import { Prisma } from '@prisma/client';
import { isProd } from '../config/env.js';

export function notFoundHandler(req, res) {
  res.status(404).json({ error: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  if (err.status) return res.status(err.status).json({ error: err.message, ...(err.seatIds && { seatIds: err.seatIds }) });

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') return res.status(409).json({ error: 'El registro ya existe' });
    if (err.code === 'P2025') return res.status(404).json({ error: 'No encontrado' });
  }

  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor', ...(isProd ? {} : { detail: err.message }) });
}
