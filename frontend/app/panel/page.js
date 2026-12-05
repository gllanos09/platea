import Link from 'next/link';
import PublishToggle from '@/components/panel/PublishToggle';
import { capitalize, dateLong, money, time } from '@/lib/format';
import { serverApi } from '@/lib/server-api';

export const metadata = { title: 'Panel del organizador', robots: { index: false } };

const TEMPLATE_LABEL = { THEATER: 'Teatro', AUDITORIUM: 'Auditorio', STADIUM: 'Estadio' };

export default async function PanelPage() {
  const data = await serverApi('/organizer/events', { auth: true }).catch(() => null);
  const events = data?.events ?? [];
  const totalRevenue = events.reduce((s, e) => s + e.revenue, 0);
  const totalSold = events.reduce((s, e) => s + e.availability.sold, 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold sm:text-4xl">Mis eventos</h1>
          <p className="mt-1 text-muted">
            {totalSold} entradas vendidas · {money(totalRevenue)} recaudados
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/panel/equipo" className="btn-ghost">
            Personal de puerta
          </Link>
          <Link href="/validar" className="btn-ghost">
            Validar entradas
          </Link>
          <Link href="/panel/eventos/nuevo" className="btn-primary">
            + Nuevo evento
          </Link>
        </div>
      </div>

      {events.length === 0 ? (
        <div className="card mt-8 p-8 text-center text-muted">Crea tu primer evento para empezar a vender.</div>
      ) : (
        <div className="mt-8 grid gap-4">
          {events.map((e) => {
            const pct = Math.round((e.availability.sold / e.availability.total) * 100);
            return (
              <article key={e.id} className="card grid gap-4 p-5 md:grid-cols-[1fr_auto] md:items-center">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        e.status === 'PUBLISHED' ? 'bg-success/15 text-success' : 'bg-surface-2 text-muted'
                      }`}
                    >
                      {e.status === 'PUBLISHED' ? 'Publicado' : 'Borrador'}
                    </span>
                    <span className="text-xs text-muted">
                      {TEMPLATE_LABEL[e.venueTemplate]} · {e.availability.total} butacas
                    </span>
                  </div>
                  <h2 className="mt-2 truncate text-xl font-extrabold">{e.title}</h2>
                  <p className="text-sm text-muted">
                    {capitalize(dateLong(e.startsAt))} · {time(e.startsAt)} · {e.venueName}
                  </p>
                  <div className="mt-3 flex items-center gap-3 text-sm">
                    <div className="h-1.5 w-40 overflow-hidden rounded-full bg-surface-2" aria-hidden>
                      <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-muted">
                      {e.availability.sold}/{e.availability.total} vendidas ({pct}%) · {money(e.revenue)}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link href={`/panel/eventos/${e.id}`} className="btn-primary !py-2">
                    Estadísticas
                  </Link>
                  <Link href={`/eventos/${e.slug}`} className="btn-ghost !py-2">
                    Ver página
                  </Link>
                  <PublishToggle eventId={e.id} status={e.status} hasSales={e.availability.sold > 0} />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
