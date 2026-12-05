import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose/jwt/verify';

const COOKIE_NAME = 'platea_token';

// Qué roles pueden entrar a cada sección. El backend vuelve a validar siempre:
// esto solo mejora la experiencia (redirige antes de cargar la página).
const RULES = [
  { prefix: '/admin', roles: ['ADMIN'] },
  { prefix: '/panel', roles: ['ORGANIZER', 'ADMIN'] },
  { prefix: '/validar', roles: ['STAFF', 'ORGANIZER', 'ADMIN'] },
  { prefix: '/mis-entradas', roles: ['BUYER'] },
  { prefix: '/checkout', roles: ['BUYER'] },
  { prefix: '/cuenta', roles: ['BUYER', 'ORGANIZER', 'ADMIN', 'STAFF'] },
];
const GUEST_ONLY = ['/login', '/registro'];

async function readUser(req) {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  if (!token || !process.env.JWT_SECRET) return null;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(process.env.JWT_SECRET), {
      algorithms: ['HS256'],
    });
    return { id: payload.sub, role: payload.role };
  } catch {
    return null;
  }
}

export async function middleware(req) {
  const { pathname, search } = req.nextUrl;
  const user = await readUser(req);

  if (GUEST_ONLY.some((p) => pathname.startsWith(p))) {
    return user ? NextResponse.redirect(new URL('/', req.url)) : NextResponse.next();
  }

  const isSeatPicker = /^\/eventos\/[^/]+\/butacas/.test(pathname);
  const rule = RULES.find((r) => pathname.startsWith(r.prefix));
  if (!rule && !isSeatPicker) return NextResponse.next();

  if (!user) {
    const url = new URL('/login', req.url);
    url.searchParams.set('next', pathname + search);
    return NextResponse.redirect(url);
  }
  if (rule && !rule.roles.includes(user.role)) {
    return NextResponse.redirect(new URL('/', req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/validar/:path*', '/cuenta/:path*', '/admin/:path*', '/panel/:path*', '/mis-entradas/:path*', '/checkout/:path*', '/eventos/:slug/butacas', '/login', '/registro'],
};
