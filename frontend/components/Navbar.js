'use client';

import { ChevronDown, LayoutDashboard, LogOut, MapPin, ScanLine, Search, Settings, ShieldCheck, Ticket, Users, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';
import Logo from '@/components/Logo';
import { api } from '@/lib/api';
import { CATEGORIES } from '@/lib/categories';

const ROLE_LABEL = { ADMIN: 'Administrador', ORGANIZER: 'Organizador', BUYER: 'Comprador', STAFF: 'Personal de puerta' };

const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

export default function Navbar() {
  return (
    <Suspense fallback={<header className="h-[124px] border-b border-border bg-surface" />}>
      <NavbarInner />
    </Suspense>
  );
}

function NavbarInner() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [user, setUser] = useState(undefined); // undefined = cargando
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState(params.get('q') ?? '');
  const menuRef = useRef(null);

  // En la compra (butacas / pago) la cabecera se simplifica, como en los cines.
  const focusMode = pathname.includes('/butacas') || pathname.startsWith('/checkout');
  const activeCat = pathname === '/eventos' ? params.get('categoria') : null;

  useEffect(() => {
    let active = true;
    setOpen(false);
    setSearchOpen(false);
    api('/auth/session')
      .then((d) => active && setUser(d.user))
      .catch(() => active && setUser(null));
    return () => {
      active = false;
    };
  }, [pathname]);

  // El perfil avisa cuando cambia el nombre para que el avatar del menú se actualice al instante.
  useEffect(() => {
    const onUserUpdated = (e) => setUser(e.detail);
    window.addEventListener('platea:user-updated', onUserUpdated);
    return () => window.removeEventListener('platea:user-updated', onUserUpdated);
  }, []);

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

  function search(e) {
    e.preventDefault();
    router.push(q.trim() ? `/eventos?q=${encodeURIComponent(q.trim())}` : '/eventos');
  }

  async function logout() {
    setOpen(false);
    await api('/auth/logout', { method: 'POST' });
    setUser(null);
    router.push('/');
    router.refresh();
  }

  const isOrganizer = user?.role === 'ORGANIZER' || user?.role === 'ADMIN';
  // El personal de puerta solo valida: sin búsqueda, categorías ni cartelera.
  const staff = user?.role === 'STAFF';

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur-lg">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-4 px-4">
        <Link href={staff ? '/validar' : '/'} aria-label="Platea, inicio">
          <Logo />
        </Link>

        <form onSubmit={search} className={`relative mx-auto hidden max-w-xl flex-1 md:block ${staff ? 'md:invisible' : ''}`} role="search" aria-hidden={staff || undefined}>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Busca eventos, artistas o recintos"
            className="h-12 w-full rounded-full border border-border bg-surface-2/60 pl-5 pr-14 text-sm outline-none transition focus:border-primary focus:bg-surface focus:ring-4 focus:ring-primary/10"
            aria-label="Buscar"
          />
          <button className="absolute right-1.5 top-1.5 grid size-9 place-items-center rounded-full bg-primary text-white transition hover:bg-primary-strong" aria-label="Buscar">
            <Search className="size-4" strokeWidth={2.5} />
          </button>
        </form>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-expanded={searchOpen}
            aria-controls="mobile-search"
            aria-label={searchOpen ? 'Cerrar búsqueda' : 'Buscar eventos'}
            className={`size-11 place-items-center rounded-full transition-colors duration-150 hover:bg-surface-2 md:hidden ${staff ? 'hidden' : 'grid'}`}
          >
            {searchOpen ? <X className="size-5" /> : <Search className="size-5" />}
          </button>
          <span className={`hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-muted ${staff ? '' : 'lg:flex'}`}>
            <MapPin className="size-4 text-primary" /> Lima
          </span>
          {/* Acceso directo según el rol: el comprador ve sus entradas; el personal, la puerta. */}
          {user?.role === 'BUYER' && (
            <Link href="/mis-entradas" aria-label="Mis entradas" className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold transition hover:bg-surface-2">
              <Ticket className="size-4" /> <span className="hidden sm:inline">Mis entradas</span>
            </Link>
          )}
          {user && user.role !== 'BUYER' && (
            <Link href="/validar" aria-label="Validar entradas" className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold transition hover:bg-surface-2">
              <ScanLine className="size-4" /> <span className="hidden sm:inline">Validar entradas</span>
            </Link>
          )}

          {user === undefined ? (
            <span className="h-10 w-28 animate-pulse rounded-full bg-surface-2" aria-hidden />
          ) : user ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setOpen((o) => !o)}
                aria-haspopup="menu"
                aria-expanded={open}
                className="flex items-center gap-2 rounded-full border border-border bg-surface py-1 pl-1 pr-3 text-sm font-semibold transition hover:border-foreground/30"
              >
                <span className="grid size-8 place-items-center rounded-full bg-night text-xs font-bold text-white">{initials(user.name)}</span>
                <span className="hidden max-w-28 truncate sm:block">{user.name.split(' ')[0]}</span>
                <ChevronDown className={`size-4 text-muted transition ${open ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {open && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 z-50 mt-2 w-72 max-w-[calc(100vw-3rem)] origin-top-right overflow-hidden rounded-2xl border border-border bg-surface p-2 shadow-[0_24px_48px_-12px_rgb(22_18_29/0.25)]"
                  >
                    <div className="flex items-center gap-3 rounded-xl bg-surface-2 p-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-night text-sm font-bold text-white">{initials(user.name)}</span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{user.name}</p>
                        <p className="truncate text-xs text-muted">{user.email}</p>
                        <p className="text-xs font-semibold uppercase tracking-wide text-primary">{ROLE_LABEL[user.role]}</p>
                      </div>
                    </div>
                    <div className="mt-1 space-y-0.5">
                      {isOrganizer && (
                        <MenuLink href="/panel" Icon={LayoutDashboard}>
                          Panel del organizador
                        </MenuLink>
                      )}
                      {isOrganizer && (
                        <MenuLink href="/panel/equipo" Icon={Users}>
                          Personal de puerta
                        </MenuLink>
                      )}
                      {user.role === 'ADMIN' && (
                        <MenuLink href="/admin" Icon={ShieldCheck}>
                          Administración
                        </MenuLink>
                      )}
                      <MenuLink href="/cuenta" Icon={Settings}>
                        Ajustes de cuenta
                      </MenuLink>
                    </div>
                    <div className="my-1.5 h-px bg-border" />
                    <button
                      role="menuitem"
                      onClick={logout}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-danger transition hover:bg-danger/5"
                    >
                      <LogOut className="size-4" /> Cerrar sesión
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <>
              <Link href="/registro" className="hidden rounded-full px-4 py-2.5 text-sm font-semibold transition hover:bg-surface-2 sm:block">
                Registrarse
              </Link>
              <Link href="/login" className="btn-dark">
                Iniciar sesión
              </Link>
            </>
          )}
        </div>
      </div>

      {searchOpen && (
        <form id="mobile-search" onSubmit={search} className="relative px-4 pb-3 md:hidden" role="search">
          <input
            autoFocus
            type="search"
            enterKeyHint="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Busca eventos, artistas o recintos"
            className="h-12 w-full rounded-full border border-border bg-surface-2/60 pl-5 pr-14 text-base outline-none transition focus:border-primary focus:bg-surface focus:ring-4 focus:ring-primary/10"
            aria-label="Buscar"
          />
          <button className="absolute right-5 top-1.5 grid size-9 place-items-center rounded-full bg-primary text-white transition hover:bg-primary-strong" aria-label="Buscar">
            <Search className="size-4" strokeWidth={2.5} />
          </button>
        </form>
      )}

      {!focusMode && !staff && (
        <nav className="hidden border-t border-border/70 md:block" aria-label="Categorías">
          <div className="no-scrollbar mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4">
            <CatLink href="/eventos" active={pathname === '/eventos' && !activeCat}>
              Todos los eventos
            </CatLink>
            {Object.entries(CATEGORIES).map(([key, c]) => (
              <CatLink key={key} href={`/eventos?categoria=${key}`} active={activeCat === key} Icon={c.Icon}>
                {c.label}
              </CatLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}

function CatLink({ href, active, Icon, children }) {
  return (
    <Link
      href={href}
      className={`relative flex h-12 shrink-0 items-center gap-2 px-3 text-sm font-semibold transition ${active ? 'text-primary' : 'text-muted hover:text-foreground'}`}
    >
      {Icon && <Icon className="size-4" />}
      {children}
      {active && <motion.span layoutId="cat-underline" className="absolute inset-x-3 bottom-0 h-[3px] rounded-full bg-primary" />}
    </Link>
  );
}

function MenuLink({ href, Icon, children }) {
  return (
    <Link href={href} role="menuitem" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition hover:bg-surface-2">
      <Icon className="size-4 text-muted" />
      {children}
    </Link>
  );
}
