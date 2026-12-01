'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import Countdown from '@/components/Countdown';
import TicketQR from '@/components/TicketQR';
import { api } from '@/lib/api';
import { capitalize, dateLong, money, time } from '@/lib/format';

const formatCard = (v) =>
  v
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, '$1 ');
const formatExpiry = (v) => {
  const d = v.replace(/\D/g, '').slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

export default function Checkout({ orderId }) {
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);
  const [expired, setExpired] = useState(false);
  const [card, setCard] = useState({ cardNumber: '', cardName: '', expiry: '', cvc: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [paying, setPaying] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    api(`/orders/${orderId}`)
      .then(({ order }) => {
        setOrder(order);
        if (order.status !== 'PENDING' || new Date(order.expiresAt) < new Date()) setExpired(order.status !== 'PAID');
      })
      .catch((e) => setError(e.message));
  }, [orderId]);

  async function pay(e) {
    e.preventDefault();
    setPaying(true);
    setError(null);
    setFieldErrors({});
    try {
      setResult(await api(`/orders/${orderId}/pay`, { method: 'POST', body: card }));
    } catch (err) {
      if (err.status === 410) setExpired(true);
      setError(err.message);
      if (err.details) setFieldErrors(Object.fromEntries(err.details.map((d) => [d.field, d.message])));
    } finally {
      setPaying(false);
    }
  }

  if (error && !order) return <Centered>{error}</Centered>;
  if (!order) return <Centered>Cargando tu orden…</Centered>;
  if (order.status === 'PAID' && !result) {
    return (
      <Centered>
        <div className="text-center">
          <p>Esta orden ya fue pagada.</p>
          <Link href="/mis-entradas" className="btn-primary mt-4">
            Ver mis entradas
          </Link>
        </div>
      </Centered>
    );
  }

  if (result) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <p className="text-5xl">🎉</p>
        <h1 className="mt-4 font-display text-4xl font-semibold">¡Listo! Tus entradas están confirmadas</h1>
        <p className="mt-2 text-muted">
          Pagaste {money(result.order.total)} con la tarjeta terminada en {result.order.cardLast4}. Muestra el código QR en la puerta.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {result.tickets.map((t) => (
            <TicketQR key={t.id} ticket={t} event={order.event} />
          ))}
        </div>
        <Link href="/mis-entradas" className="btn-primary mt-8">
          Ver todas mis entradas
        </Link>
      </div>
    );
  }

  const set = (k, fmt = (v) => v) => (e) => setCard((c) => ({ ...c, [k]: fmt(e.target.value) }));

  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 lg:grid-cols-[1fr_380px]">
      <form onSubmit={pay} className="space-y-5" noValidate>
        <div>
          <h1 className="font-display text-3xl font-semibold">Pago</h1>
          {!expired && (
            <p className="mt-1 text-muted">
              Tus butacas están reservadas por <Countdown until={order.expiresAt} onExpire={() => setExpired(true)} />
            </p>
          )}
        </div>

        {expired ? (
          <div className="card space-y-3 p-6">
            <p className="font-semibold text-danger">Tu reserva venció</p>
            <p className="text-sm text-muted">Las butacas se liberaron para otras personas. Puedes volver a elegirlas si siguen libres.</p>
            <Link href={`/eventos/${order.event.slug}/butacas`} className="btn-primary">
              Volver a elegir butacas
            </Link>
          </div>
        ) : (
          <div className="card space-y-4 p-6">
            <div className="rounded-xl border border-dashed border-primary/30 bg-primary/5 p-3 text-xs text-muted">
              <p className="font-semibold text-primary">Pasarela simulada (modo prueba)</p>
              Aprobada: <code className="text-foreground">4242 4242 4242 4242</code> · Rechazada:{' '}
              <code className="text-foreground">4000 0000 0000 0002</code> · Cualquier fecha futura y CVC.
            </div>
            <Field label="Número de tarjeta" error={fieldErrors.cardNumber}>
              <input className="input font-mono" inputMode="numeric" autoComplete="cc-number" placeholder="4242 4242 4242 4242" value={card.cardNumber} onChange={set('cardNumber', formatCard)} />
            </Field>
            <Field label="Titular" error={fieldErrors.cardName}>
              <input className="input" autoComplete="cc-name" placeholder="Como aparece en la tarjeta" value={card.cardName} onChange={set('cardName')} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Vence (MM/AA)" error={fieldErrors.expiry}>
                <input className="input font-mono" inputMode="numeric" autoComplete="cc-exp" placeholder="12/28" value={card.expiry} onChange={set('expiry', formatExpiry)} />
              </Field>
              <Field label="CVC" error={fieldErrors.cvc}>
                <input className="input font-mono" inputMode="numeric" autoComplete="cc-csc" placeholder="123" maxLength={4} value={card.cvc} onChange={set('cvc', (v) => v.replace(/\D/g, ''))} />
              </Field>
            </div>
            {error && <p className="rounded-xl bg-danger/10 px-4 py-2.5 text-sm text-danger">{error}</p>}
            <button className="btn-primary w-full" disabled={paying}>
              {paying ? 'Procesando pago…' : `Pagar ${money(order.total)}`}
            </button>
          </div>
        )}
      </form>

      <aside className="card h-fit p-6">
        <h2 className="font-display text-xl font-semibold">{order.event.title}</h2>
        <p className="mt-1 text-sm text-muted">
          {capitalize(dateLong(order.event.startsAt))} · {time(order.event.startsAt)}
          <br />
          {order.event.venueName}
        </p>
        <ul className="mt-4 divide-y divide-border text-sm">
          {order.seats.map((s) => (
            <li key={`${s.row}${s.number}`} className="flex justify-between py-2">
              <span className="flex items-center gap-2">
                <span className="size-2.5 rounded-full" style={{ background: s.color }} />
                {s.zone} · Fila {s.row} · Butaca {s.number}
              </span>
              <span>{money(s.price)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between border-t border-border pt-3 text-lg font-semibold">
          <span>Total</span>
          <span>{money(order.total)}</span>
        </div>
      </aside>
    </div>
  );
}

function Centered({ children }) {
  return <div className="grid min-h-[50vh] place-items-center px-4 text-muted">{children}</div>;
}

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm text-muted">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-danger">{error}</span>}
    </label>
  );
}
