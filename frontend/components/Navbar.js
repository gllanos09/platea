'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

const ROLE_LABEL = { ADMIN: 'Admin', ORGANIZER: 'Organizador', BUYER: 'Comprador' };

export default function Navbar({ user }) {
  const router = useRouter();

  async function logout() {
    await api('/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="font-display text-2xl font-semibold tracking-tight">
          Platea<span className="text-accent">.</span>
        </Link>

        <div className="flex items-center gap-1 text-sm sm:gap-3">
          <Link href="/eventos" className="rounded-full px-3 py-2 text-muted hover:text-foreground">
            Eventos
          </Link>
          {user && (
            <Link href="/mis-entradas" className="hidden rounded-full px-3 py-2 text-muted hover:text-foreground sm:block">
              Mis entradas
            </Link>
          )}
          {(user?.role === 'ORGANIZER' || user?.role === 'ADMIN') && (
            <Link href="/panel" className="rounded-full px-3 py-2 text-muted hover:text-foreground">
              Panel
            </Link>
          )}
          {user?.role === 'ADMIN' && (
            <Link href="/admin" className="rounded-full px-3 py-2 text-muted hover:text-foreground">
              Admin
            </Link>
          )}

          {user ? (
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
