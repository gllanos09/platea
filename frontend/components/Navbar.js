'use client';

import { AnimatePresence, motion, useScroll, useMotionValueEvent } from 'motion/react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api';

const ROLE_LABEL = { ADMIN: 'Administrador', ORGANIZER: 'Organizador', BUYER: 'Comprador' };

const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(undefined); // undefined = cargando
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef(null);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 8));

  // Se vuelve a consultar al cambiar de página (por ejemplo, después de iniciar sesión).
  useEffect(() => {
    let active = true;
    setOpen(false);
    api('/auth/session')
      .then((d) => active && setUser(d.user))
      .catch(() => active && setUser(null));
    return () => {
      active = false;
    };
  }, [pathname]);

  // Cierra el menú al hacer clic fuera o con Escape.
  useEffect(() => {
    if (!open) return;
    const onClick = (e) => !menuRef.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  async function logout() {
    setOpen(false);
    await api('/auth/logout', { method: 'POST' });
    setUser(null);
    router.push('/');
    router.refresh();
  }

  const navLink = (href, label, extra = '') => {
    const active = pathname === href || pathname.startsWith(href + '/');
    return (
      <Link href={href} className={`relative rounded-full px-3.5 py-2 text-sm font-medium transition hover:text-foreground ${active ? 'text-foreground' : 'text-muted'} ${extra}`}>
        {active && (
          <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-surface-2" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
        )}
        {label}
      </Link>
    );
  };

  const isOrganizer = user?.role === 'ORGANIZER' || user?.role === 'ADMIN';

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled ? 'border-b border-border bg-background/85 shadow-[0_6px_24px_-16px_rgb(26_20_35/0.35)] backdrop-blur-lg' : 'border-b border-transparent bg-background'
      }`}
    >
      <nav className={`mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 transition-all duration-300 ${scrolled ? 'h-14' : 'h-18'}`}>
        <div className="flex items-center gap-6">
          <Link href="/" className="group flex items-center gap-2 font-display text-2xl font-semibold tracking-tight">
            <span className="grid size-8 place-items-center rounded-xl bg-primary text-base text-white transition group-hover:rotate-[-8deg]">P</span>
            Platea
          </Link>
          <div className="hidden items-center gap-1 sm:flex">
            {navLink('/eventos', 'Eventos')}
            {user && navLink('/mis-entradas', 'Mis entradas')}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="sm:hidden">{navLink('/eventos', 'Eventos')}</span>
          {user === undefined ? (
            <span className="h-10 w-28 animate-pulse rounded-full bg-surface-2" aria-hidden />
          ) : user ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setOpen((o) => !o)}
                aria-haspopup="menu"
                aria-expanded={open}
                className="flex items-center gap-2 rounded-full border border-border bg-surface py-1 pl-1 pr-3 text-sm font-medium transition hover:border-foreground/30"
              >
                <span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-primary to-accent text-xs font-bold text-white">
                  {initials(user.name)}
                </span>
                <span className="hidden max-w-32 truncate sm:block">{user.name.split(' ')[0]}</span>
                <motion.svg animate={{ rotate: open ? 180 : 0 }} width="12" height="12" viewBox="0 0 12 12" className="text-muted" aria-hidden>
                  <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" />
                </motion.svg>
              </button>

              <AnimatePresence>
                {open && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.97 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="card absolute right-0 mt-2 w-64 origin-top-right overflow-hidden p-1.5"
                  >
                    <div className="px-3 py-2.5">
                      <p className="truncate font-semibold">{user.name}</p>
                      <p className="truncate text-xs text-muted">{user.email}</p>
                      <span className="mt-1.5 inline-block rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-muted">
                        {ROLE_LABEL[user.role]}
                      </span>
                    </div>
                    <div className="my-1 h-px bg-border" />
                    <MenuLink href="/cuenta" icon="⚙️">
                      Mi cuenta
                    </MenuLink>
                    <MenuLink href="/mis-entradas" icon="🎟️">
                      Mis entradas
                    </MenuLink>
                    {isOrganizer && (
                      <MenuLink href="/panel" icon="📊">
                        Panel del organizador
                      </MenuLink>
                    )}
                    {user.role === 'ADMIN' && (
                      <MenuLink href="/admin" icon="🛡️">
                        Administración
                      </MenuLink>
                    )}
                    <div className="my-1 h-px bg-border" />
                    <button role="menuitem" onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-danger transition hover:bg-danger/5">
                      <span aria-hidden>↩</span> Cerrar sesión
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <>
              <Link href="/login" className="hidden rounded-full px-3.5 py-2 text-sm font-medium text-muted hover:text-foreground sm:block">
                Ingresar
              </Link>
              <Link href="/registro" className="btn-primary !py-2">
                Crear cuenta
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

function MenuLink({ href, icon, children }) {
  return (
    <Link href={href} role="menuitem" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition hover:bg-surface-2">
      <span aria-hidden className="w-5 text-center">
        {icon}
      </span>
      {children}
    </Link>
  );
}
