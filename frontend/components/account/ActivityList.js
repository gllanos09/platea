'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, History } from 'lucide-react';
import { Stagger, StaggerItem } from '@/components/motion';
import { capitalize, dateLong, dateShort, money, time } from '@/lib/format';

export default function ActivityList({ orders }) {
  if (!orders.length) {
    return (
      <div className="card flex flex-col items-center gap-3 p-10 text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-surface-2 text-muted">
          <History className="size-7" aria-hidden />
        </span>
        <h2 className="text-lg font-bold">Todavía no hay compras</h2>
        <p className="max-w-sm text-sm text-muted">Cuando compres tu primera entrada, aquí verás el historial con tus butacas y lo que pagaste.</p>
        <Link href="/eventos" className="btn-primary mt-2">
          Ver eventos <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    );
  }

  const now = Date.now();

  return (
    <div className="card p-6 sm:p-8">
      <h2 className="text-lg font-bold">Historial de compras</h2>
      <p className="text-sm text-muted">{orders.length} {orders.length === 1 ? 'compra' : 'compras'}, de la más reciente a la más antigua.</p>

      <Stagger className="relative mt-6 space-y-5 before:absolute before:bottom-2 before:left-[19px] before:top-2 before:w-px before:bg-border" step={0.06}>
        {orders.map((o) => {
          const past = new Date(o.event.startsAt).getTime() < now;
          const checkedIn = o.tickets.filter((t) => t.checkedInAt).length;
          return (
            <StaggerItem key={o.id} className="relative flex gap-4">
              <span className={`relative z-10 mt-1 grid size-10 shrink-0 place-items-center overflow-hidden rounded-full border-4 border-surface ${past ? 'bg-surface-2' : 'bg-primary'}`}>
                {o.event.imageUrl ? (
                  <Image src={o.event.imageUrl} alt="" width={40} height={40} className="size-full object-cover" />
                ) : null}
              </span>
              <div className="min-w-0 flex-1 rounded-2xl border border-border p-4 transition hover:border-primary/40 hover:shadow-md hover:shadow-night/5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link href={`/eventos/${o.event.slug}`} className="font-display font-bold hover:text-primary">
                      {o.event.title}
                    </Link>
                    <p className="text-xs text-muted">
                      {capitalize(dateLong(o.event.startsAt))} · {time(o.event.startsAt)} · {o.event.venueName}
                    </p>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${past ? 'bg-surface-2 text-muted' : 'bg-success/10 text-success'}`}>
                    {past ? 'Finalizado' : 'Próximo'}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {o.tickets.map((t) => (
                    <span key={t.id} className="chip">
                      <span className="size-2 rounded-full" style={{ backgroundColor: t.seat.color }} aria-hidden />
                      Fila {t.seat.row} · {t.seat.number}
                    </span>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted">
                  <span>
                    Comprado el {dateShort(o.paidAt)} · {o.tickets.length} {o.tickets.length === 1 ? 'entrada' : 'entradas'}
                    {checkedIn > 0 && (
                      <span className="ml-2 inline-flex items-center gap-1 font-semibold text-success">
                        <CheckCircle2 className="size-3.5" aria-hidden /> Ingresaste
                      </span>
                    )}
                  </span>
                  <span className="font-display text-sm font-bold text-foreground">{money(o.total)}</span>
                </div>
              </div>
            </StaggerItem>
          );
        })}
      </Stagger>
    </div>
  );
}
