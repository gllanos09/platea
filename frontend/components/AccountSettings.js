'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { History, ShieldCheck, UserRound } from 'lucide-react';
import { Reveal } from '@/components/motion';
import { api } from '@/lib/api';
import ActivityList from '@/components/account/ActivityList';
import NextEventCard from '@/components/account/NextEventCard';
import ProfileForm from '@/components/account/ProfileForm';
import ProfileHero from '@/components/account/ProfileHero';
import SecurityForm from '@/components/account/SecurityForm';
import StatsGrid from '@/components/account/StatsGrid';
import { buildStats } from '@/components/account/stats';

const TABS = [
  { id: 'perfil', label: 'Perfil', icon: UserRound },
  { id: 'seguridad', label: 'Seguridad', icon: ShieldCheck },
  { id: 'actividad', label: 'Actividad', icon: History },
];

export default function AccountSettings() {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState(null);
  const [name, setName] = useState('');
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('perfil');

  useEffect(() => {
    // Solo los compradores tienen entradas: las demás cuentas no piden ni muestran compras.
    api('/auth/me')
      .then(async ({ user }) => {
        const { orders } = user.role === 'BUYER' ? await api('/me/tickets').catch(() => ({ orders: [] })) : { orders: [] };
        setUser(user);
        setName(user.name);
        setOrders(orders);
      })
      .catch((err) => setError(err.message));
  }, []);

  const stats = useMemo(() => buildStats(orders ?? []), [orders]);

  if (error) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <p className="font-semibold">No pudimos cargar tu cuenta</p>
        <p className="mt-1 text-sm text-muted">{error}</p>
        <button className="btn-primary mt-4" onClick={() => window.location.reload()}>Reintentar</button>
      </div>
    );
  }
  if (!user || !orders) return <AccountSkeleton />;
  const buyer = user.role === 'BUYER';

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:py-12">
      <Reveal y={16}>
        <ProfileHero user={user} displayName={name} totalTickets={stats.totalTickets} />
      </Reveal>

      {buyer && <StatsGrid stats={stats} />}

      {buyer && <NextEventCard event={stats.nextEvent} />}

      <div>
        <div role="tablist" aria-label="Secciones de la cuenta" className="no-scrollbar flex gap-1 overflow-x-auto rounded-full border border-border bg-surface p-1">
          {TABS.filter((t) => buyer || t.id !== 'actividad').map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                id={`tab-${id}`}
                role="tab"
                type="button"
                aria-selected={active}
                aria-controls={`panel-${id}`}
                onClick={() => setTab(id)}
                className={`relative flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                  active ? 'text-white' : 'text-muted hover:text-foreground'
                }`}
              >
                {active && (
                  <motion.span layoutId="account-tab" className="absolute inset-0 rounded-full bg-night" transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }} />
                )}
                <Icon className="relative size-4" aria-hidden />
                <span className="relative">{label}</span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            id={`panel-${tab}`}
            role="tabpanel"
            aria-labelledby={`tab-${tab}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="mt-5"
          >
            {tab === 'perfil' && (
              <ProfileForm
                user={user}
                name={name}
                onNameChange={setName}
                onSaved={(updated) => {
                  setUser(updated);
                  setName(updated.name);
                }}
              />
            )}
            {tab === 'seguridad' && <SecurityForm />}
            {tab === 'actividad' && <ActivityList orders={orders} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function AccountSkeleton() {
  return (
    <div className="mx-auto max-w-5xl animate-pulse space-y-6 px-4 py-8 sm:py-12" aria-busy="true" aria-label="Cargando tu cuenta">
      <div className="h-64 rounded-3xl bg-night/90 sm:h-48" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-32 rounded-2xl bg-surface-2" />
        ))}
      </div>
      <div className="h-44 rounded-3xl bg-surface-2" />
    </div>
  );
}
