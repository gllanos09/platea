import Link from 'next/link';
import TicketQR from '@/components/TicketQR';
import { capitalize, dateLong, money, time } from '@/lib/format';
import { serverApi } from '@/lib/server-api';

export const metadata = { title: 'Mis entradas', robots: { index: false } };

// SSR con la cookie del usuario (ruta protegida por middleware.js).
export default async function MyTicketsPage() {
  const data = await serverApi('/me/tickets', { auth: true }).catch(() => null);
  const orders = data?.orders ?? [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Mis entradas</h1>
      {orders.length === 0 ? (
        <div className="card mt-8 p-8 text-center">
          <p className="text-muted">Todavía no tienes entradas.</p>
          <Link href="/eventos" className="btn-primary mt-4">
            Explorar eventos
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {orders.map((o) => (
            <section key={o.id}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <Link href={`/eventos/${o.event.slug}`} className="text-2xl font-extrabold hover:text-primary">
                    {o.event.title}
                  </Link>
                  <p className="text-sm text-muted">
                    {capitalize(dateLong(o.event.startsAt))} · {time(o.event.startsAt)} · {o.event.venueName}
                  </p>
                </div>
                <p className="text-sm text-muted">Pagado {money(o.total)}</p>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {o.tickets.map((t) => (
                  <TicketQR key={t.id} ticket={t} event={o.event} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
