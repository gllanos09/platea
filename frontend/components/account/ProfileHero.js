'use client';

import { LayoutDashboard, ScanLine, ShieldCheck, Ticket } from 'lucide-react';
import { motion } from '@/components/motion';
import { initials, levelFor, monthYear } from './stats';

const ROLES = {
  BUYER: { label: 'Comprador', icon: Ticket, className: 'bg-white/10 text-white' },
  ORGANIZER: { label: 'Organizador', icon: LayoutDashboard, className: 'bg-accent/20 text-accent-strong' },
  ADMIN: { label: 'Administrador', icon: ShieldCheck, className: 'bg-primary/25 text-white' },
  STAFF: { label: 'Personal de puerta', icon: ScanLine, className: 'bg-emerald-400/20 text-emerald-200' },
};

export default function ProfileHero({ user, displayName, totalTickets }) {
  const role = ROLES[user.role] ?? ROLES.BUYER;
  const RoleIcon = role.icon;
  const level = levelFor(totalTickets);

  return (
    <section className="relative overflow-hidden rounded-3xl bg-night text-white shadow-xl shadow-night/20">
      {/* Escenario: reflectores, brillo dorado y una trama de butacas */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="spotlight-sweep absolute -top-32 left-[10%] h-96 w-56 origin-top rounded-full bg-gradient-to-b from-primary/60 to-transparent blur-2xl" />
        <div className="spotlight-sweep-alt absolute -top-32 right-[12%] h-96 w-48 origin-top rounded-full bg-gradient-to-b from-accent/40 to-transparent blur-2xl" />
        <div className="absolute -bottom-24 left-1/2 h-48 w-[120%] -translate-x-1/2 rounded-[100%] bg-night-2" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.07)_1px,transparent_0)] [background-size:20px_20px]" />
      </div>

      <div className="relative flex flex-col items-center gap-6 px-6 pb-8 pt-10 text-center sm:flex-row sm:items-center sm:px-10 sm:text-left">
        <Avatar name={displayName} />

        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">Mi cuenta</p>
          <motion.h1
            key={displayName}
            initial={{ opacity: 0.4, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-1 truncate text-3xl font-extrabold sm:text-4xl"
          >
            {displayName.trim() || 'Tu nombre'}
          </motion.h1>
          <p className="mt-1 truncate text-sm text-white/70">{user.email}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${role.className}`}>
              <RoleIcon className="size-3.5" aria-hidden /> {role.label}
            </span>
            <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/80">
              Miembro desde {monthYear(user.createdAt)}
            </span>
          </div>
        </div>

        {user.role === 'BUYER' && <LevelCard level={level} />}
      </div>
    </section>
  );
}

function Avatar({ name }) {
  return (
    <div className="relative shrink-0">
      <div
        aria-hidden
        className="absolute -inset-1.5 rounded-full bg-[conic-gradient(var(--primary),var(--accent),#a855f7,var(--primary))] blur-[2px] motion-safe:animate-[spin_9s_linear_infinite]"
      />
      <div className="relative grid size-24 place-items-center rounded-full border-4 border-night bg-gradient-to-br from-primary via-primary-strong to-night-2 font-display text-3xl font-extrabold tracking-tight sm:size-28 sm:text-4xl">
        {initials(name)}
      </div>
    </div>
  );
}

function LevelCard({ level }) {
  const Icon = level.icon;
  return (
    <div className="w-full max-w-xs rounded-2xl border border-white/10 bg-white/[0.07] p-4 text-left backdrop-blur-sm sm:w-64">
      <div className="flex items-center gap-3">
        <span className={`grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${level.tone} text-night`}>
          <Icon className="size-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-widest text-white/60">Nivel {level.index + 1}</p>
          <p className="truncate font-display text-base font-bold">{level.name}</p>
        </div>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={Math.round(level.progress * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Progreso al siguiente nivel">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-accent to-primary"
          initial={{ width: 0 }}
          animate={{ width: `${Math.max(level.progress * 100, 4)}%` }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
        />
      </div>
      <p className="mt-2 text-xs text-white/70">
        {level.next
          ? `Te ${level.remaining === 1 ? 'falta 1 entrada' : `faltan ${level.remaining} entradas`} para «${level.next.name}»`
          : '¡Llegaste al nivel máximo! 🎭'}
      </p>
    </div>
  );
}
