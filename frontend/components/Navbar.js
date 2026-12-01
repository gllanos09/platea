'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

const ROLE_LABEL = { ADMIN: 'Admin', ORGANIZER: 'Organizador', BUYER: 'Comprador' };

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(undefined); // undefined = cargando

  // Se vuelve a consultar al cambiar de página (por ejemplo, después de iniciar sesión).
  useEffect(() => {
    let active = true;
    api('/auth/session')
      .then((d) => active && setUser(d.user))
      .catch(() => active && setUser(null));
    return () => {
      active = false;
    };
  }, [pathname]);

  async function logout() {
    await api('/auth/logout', { method: 'POST' });
    setUser(null);
    router.push('/');
    router.refresh();
  }

  const link = (href, label, extra = '') => (
    <Link
      href={href}
      className={`rounded-full px-3 py-2 transition hover:text-foreground ${pathname.startsWith(href) ? 'text-foreground' : 'text-muted'} ${extra}`}
    >
      {label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4">
        <Link href="/" className="font-display text-2xl font-semibold tracking-tight">
          Platea<span className="text-accent">.</span>
        </Link>

        <div className="flex items-center gap-0.5 text-sm sm:gap-2">
          {link('/eventos', 'Eventos')}
          {user && link('/mis-entradas', 'Mis entradas', 'hidden sm:block')}
          {(user?.role === 'ORGANIZER' || user?.role === 'ADMIN') && link('/panel', 'Panel')}
          {user?.role === 'ADMIN' && link('/admin', 'Admin')}

          {user === undefined ? (
            <span className="h-9 w-20 animate-pulse rounded-full bg-surface-2" aria-hidden />
          ) : user ? (
            <div className="flex items-center gap-2">
              <span className="hidden text-right leading-tight md:block">
                <span className="block text-foreground">{user.name}</span>
                <span className="block text-xs text-muted">{ROLE_LABEL[user.role]}</span>
              </span>
              <button onClick={logout} className="btn-ghost !px-4 !py-2">
                Salir
              </button>
            </div>
          ) : (
            <Link href="/login" className="btn-primary !px-4 !py-2">
              Ingresar
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
