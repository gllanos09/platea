import jwt from 'jsonwebtoken';
import { env, isProd } from '../config/env.js';
import { forbidden, unauthorized } from '../lib/httpError.js';

export const COOKIE_NAME = 'platea_token';
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role, name: user.name }, env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: '1d',
  });
}

export function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true, // JS del navegador no puede leerla (protege contra XSS)
    secure: isProd, // solo HTTPS en producción
    sameSite: 'lax', // mitiga CSRF
    maxAge: ONE_DAY_MS,
    path: '/',
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME, { path: '/' });
}

function readToken(req) {
  const fromCookie = req.cookies?.[COOKIE_NAME];
  if (fromCookie) return fromCookie;
  // Permite probar con Postman usando "Authorization: Bearer <token>"
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) return header.slice(7);
  return null;
}

function decode(token) {
  const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
  return { id: payload.sub, role: payload.role, name: payload.name };
}

export function requireAuth(req, _res, next) {
  const token = readToken(req);
  if (!token) return next(unauthorized());
  try {
    req.user = decode(token);
    next();
  } catch {
    next(unauthorized('Sesión inválida o expirada'));
  }
}

// Si hay sesión válida la adjunta, pero no la exige (rutas públicas que personalizan la respuesta).
export function optionalAuth(req, _res, next) {
  const token = readToken(req);
  if (token) {
    try {
      req.user = decode(token);
    } catch {
      /* sesión inválida: se trata como invitado */
    }
  }
  next();
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) return next(unauthorized());
    if (!roles.includes(req.user.role)) return next(forbidden());
    next();
  };
}

// Comprar es solo para compradores: organizadores y admins usan cuentas de gestión
// (así un organizador no puede acaparar butacas de su propio evento).
export function requireBuyer(req, _res, next) {
  if (!req.user) return next(unauthorized());
  if (req.user.role !== 'BUYER') return next(forbidden('Solo las cuentas de comprador pueden reservar y comprar entradas'));
  next();
}
