import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { badRequest, conflict, notFound, unauthorized } from '../lib/httpError.js';
import { clearAuthCookie, setAuthCookie, signToken } from '../middlewares/auth.js';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Nombre muy corto').max(80),
  email: z.string().trim().toLowerCase().email('Correo inválido'),
  password: z.string().min(8, 'Mínimo 8 caracteres').max(72),
  // Un usuario puede registrarse como comprador u organizador; ADMIN solo lo asigna otro admin.
  role: z.enum(['BUYER', 'ORGANIZER']).default('BUYER'),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Correo inválido'),
  password: z.string().min(1, 'Contraseña requerida'),
});

const publicUser = ({ id, name, email, role, createdAt }) => ({ id, name, email, role, createdAt });

export async function register(req, res) {
  const { name, email, password, role } = req.body;
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) throw conflict('Ya existe una cuenta con ese correo');

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { name, email, passwordHash, role } });

  setAuthCookie(res, signToken(user));
  res.status(201).json({ user: publicUser(user) });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  // Mismo mensaje en ambos casos para no revelar qué correos existen.
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) throw unauthorized('Correo o contraseña incorrectos');

  setAuthCookie(res, signToken(user));
  res.json({ user: publicUser(user) });
}

export function logout(_req, res) {
  clearAuthCookie(res);
  res.status(204).end();
}

export async function me(req, res) {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) throw notFound('Usuario no encontrado');
  res.json({ user: publicUser(user) });
}

// Para la barra de navegación: responde 200 siempre ({ user: null } si no hay sesión).
export async function session(req, res) {
  if (!req.user) return res.json({ user: null });
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  res.json({ user: user ? publicUser(user) : null });
}

export const profileSchema = z.object({ name: z.string().trim().min(2, 'Nombre muy corto').max(80) });
export const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Ingresa tu contraseña actual'),
  newPassword: z.string().min(8, 'Mínimo 8 caracteres').max(72),
});

export async function updateProfile(req, res) {
  const user = await prisma.user.update({ where: { id: req.user.id }, data: { name: req.body.name } });
  setAuthCookie(res, signToken(user)); // el nombre viaja en el JWT
  res.json({ user: publicUser(user) });
}

export async function changePassword(req, res) {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user || !(await bcrypt.compare(req.body.currentPassword, user.passwordHash))) {
    throw badRequest('La contraseña actual no es correcta');
  }
  const passwordHash = await bcrypt.hash(req.body.newPassword, 10);
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
  res.json({ ok: true });
}
