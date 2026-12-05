'use client';

import { CalendarClock, CalendarHeart, Ticket, Wallet } from 'lucide-react';
import { Stagger, StaggerItem } from '@/components/motion';
import { money } from '@/lib/format';
import { useCountUp } from './useCountUp';

export default function StatsGrid({ stats }) {
  const items = [
    {
      label: 'Entradas compradas',
      value: stats.totalTickets,
      icon: Ticket,
      tone: 'bg-primary/10 text-primary',
      hint: stats.favoriteZone ? `Zona favorita: ${stats.favoriteZone}` : 'Tu primera entrada te espera',
    },
    {
      label: 'Eventos',
      value: stats.eventsCount,
      icon: CalendarHeart,
      tone: 'bg-[#a855f7]/10 text-[#9333ea]',
      hint: stats.attended ? `${stats.attended} con ingreso registrado` : 'Funciones a las que compraste',
    },
    {
      label: 'Invertido en cultura',
      value: stats.spent,
      icon: Wallet,
      tone: 'bg-accent/15 text-[#b7791f]',
      hint: 'Total pagado en Platea',
      format: money,
    },
    {
      label: 'Funciones próximas',
      value: stats.upcoming.length,
      icon: CalendarClock,
      tone: 'bg-success/10 text-success',
      hint: stats.nextEvent ? 'Mira la cuenta regresiva abajo' : 'Nada en agenda por ahora',
    },
  ];

  return (
    <Stagger className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" step={0.07}>
      {items.map((item) => (
        <StaggerItem key={item.label}>
          <StatCard {...item} />
        </StaggerItem>
      ))}
    </Stagger>
  );
}

function StatCard({ label, value, icon: Icon, tone, hint, format }) {
  const animated = useCountUp(value);
  const shown = format ? format(animated) : Math.round(animated);
  return (
    <div className="card group h-full p-4 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-night/5 sm:p-5">
      <span className={`grid size-10 place-items-center rounded-xl ${tone}`}>
        <Icon className="size-5" aria-hidden />
      </span>
      <p className="mt-3 font-display text-2xl font-extrabold tabular-nums sm:text-3xl" aria-label={`${label}: ${format ? format(value) : value}`}>
        {shown}
      </p>
      <p className="text-sm font-semibold">{label}</p>
      <p className="mt-0.5 text-xs text-muted">{hint}</p>
    </div>
  );
}
