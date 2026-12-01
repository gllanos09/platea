'use client';

import { CheckCircle2, ChevronLeft, CreditCard, Lock, Timer } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import Countdown from '@/components/Countdown';
import PurchaseSteps from '@/components/PurchaseSteps';
import TicketQR from '@/components/TicketQR';
import { api } from '@/lib/api';
import { money } from '@/lib/format';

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
    e?.preventDefault();
    setPaying(true);
    setError(null);
    setFieldErrors({});
    try {
      setResult(await api(`/orders/${orderId}/pay`, { method: 'POST', body: card }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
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
      <>
        <PurchaseSteps step={4} event={order.event} />
        <div className="mx-auto max-w-4xl px-4 py-10">
          <div className="card flex flex-col items-center p-8 text-center">
            <span className="grid size-16 place-items-center rounded-full bg-success/10 text-success">
              <CheckCircle2 className="size-9" />
            </span>
            <h1 className="mt-4 text-3xl font-extrabold">¡Compra confirmada!</h1>
            <p className="mt-2 max-w-lg text-muted">
              Pagaste <b className="text-foreground">{money(result.order.total)}</b> con la tarjeta terminada en {result.order.cardLast4}. Presenta el código QR de cada
              entrada en la puerta.
            </p>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {result.tickets.map((t) => (
              <TicketQR key={t.id} ticket={t} event={order.event} />
            ))}
          </div>
          <div className="mt-8 flex justify-center gap-3">
            <Link href="/mis-entradas" className="btn-primary !px-6 !py-3">
              Ver mis entradas
            </Link>
            <Link href="/eventos" className="btn-ghost !px-6 !py-3">
              Seguir explorando
            </Link>
          </div>
        </div>
      </>
    );
  }

  const set = (k, fmt = (v) => v) => (e) => setCard((c) => ({ ...c, [k]: fmt(e.target.value) }));
  const brand = /^4/.test(card.cardNumber) ? 'VISA' : /^5[1-5]/.test(card.cardNumber) ? 'MASTERCARD' : null;

  return (
    <>
      <PurchaseSteps
        step={2}
        event={order.event}
        right={
          !expired && (
            <span className="flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">
              <Timer className="size-4" /> <Countdown until={order.expiresAt} onExpire={() => setExpired(true)} />
            </span>
          )
        }
      />
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[1fr_400px]">
        <form onSubmit={pay} className="space-y-5" noValidate>
          <div>
            <Link href={`/eventos/${order.event.slug}/butacas`} className="flex items-center gap-1 text-sm font-medium text-muted hover:text-foreground">
              <ChevronLeft className="size-4" /> Cambiar butacas
            </Link>
            <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">Método de pago</h1>
          </div>

          {expired ? (
            <div className="card space-y-3 p-6">
              <p className="font-bold text-danger">Tu reserva venció</p>
              <p className="text-sm text-muted">Las butacas se liberaron para otras personas. Puedes volver a elegirlas si siguen libres.</p>
              <Link href={`/eventos/${order.event.slug}/butacas`} className="btn-primary">
                Volver a elegir butacas
              </Link>
            </div>
          ) : (
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-border bg-surface-2/60 px-6 py-4">
                <p className="flex items-center gap-2 font-bold">
                  <CreditCard className="size-5 text-primary" /> Tarjeta de crédito o débito
                </p>
                <span className="flex gap-1.5 text-[10px] font-extrabold">
                  <span className={`rounded border px-1.5 py-0.5 ${brand === 'VISA' ? 'border-[#1a1f71] text-[#1a1f71]' : 'border-border text-muted'}`}>VISA</span>
                  <span className={`rounded border px-1.5 py-0.5 ${brand === 'MASTERCARD' ? 'border-[#eb001b] text-[#eb001b]' : 'border-border text-muted'}`}>MASTERCARD</span>
                </span>
              </div>
              <div className="space-y-4 p-6">
                <div className="rounded-xl border border-dashed border-primary/30 bg-primary/5 p-3 text-xs text-muted">
                  <p className="font-bold text-primary">Modo prueba · pasarela simulada</p>
                  Aprobada: <code className="text-foreground">4242 4242 4242 4242</code> · Rechazada: <code className="text-foreground">4000 0000 0000 0002</code> ·
                  cualquier fecha futura y CVC.
                </div>
                <Field label="Número de tarjeta" error={fieldErrors.cardNumber}>
                  <input className="input font-mono" inputMode="numeric" autoComplete="cc-number" placeholder="0000 0000 0000 0000" value={card.cardNumber} onChange={set('cardNumber', formatCard)} />
                </Field>
                <Field label="Nombre del titular" error={fieldErrors.cardName}>
                  <input className="input" autoComplete="cc-name" placeholder="Como aparece en la tarjeta" value={card.cardName} onChange={set('cardName')} />
                </Field>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Vencimiento" error={fieldErrors.expiry}>
                    <input className="input font-mono" inputMode="numeric" autoComplete="cc-exp" placeholder="MM/AA" value={card.expiry} onChange={set('expiry', formatExpiry)} />
                  </Field>
                  <Field label="CVC" error={fieldErrors.cvc}>
                    <input
                      className="input font-mono"
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      placeholder="123"
                      maxLength={4}
                      value={card.cvc}
                      onChange={set('cvc', (v) => v.replace(/\D/g, ''))}
                    />
                  </Field>
                </div>
                {error && <p className="rounded-xl bg-danger/10 px-4 py-2.5 text-sm text-danger">{error}</p>}
                <p className="flex items-center gap-2 text-xs text-muted">
                  <Lock className="size-3.5" /> No guardamos tu tarjeta: solo conservamos los últimos 4 dígitos.
                </p>
                <button className="btn-primary w-full !py-4 text-base lg:hidden" disabled={paying}>
                  <Lock className="size-4" /> {paying ? 'Procesando pago…' : `Pagar ${money(order.total)}`}
                </button>
              </div>
            </div>
          )}
        </form>

        <aside className="h-fit space-y-4 lg:sticky lg:top-24">
          <div className="card overflow-hidden">
            <div className="border-b border-border p-5">
              <h2 className="text-lg font-extrabold">Resumen de compra</h2>
            </div>
            <ul className="divide-y divide-border px-5 text-sm">
              {order.seats.map((s) => (
                <li key={`${s.row}${s.number}`} className="flex items-center justify-between gap-3 py-3">
                  <span className="flex items-center gap-2.5">
                    <span className="h-8 w-1.5 rounded-full" style={{ background: s.color }} />
                    <span>
                      <span className="block font-semibold">{s.zone}</span>
                      <span className="text-muted">
                        Fila {s.row} · Butaca {s.number}
                      </span>
                    </span>
                  </span>
                  <span className="font-semibold">{money(s.price)}</span>
                </li>
              ))}
            </ul>
            <div className="space-y-1.5 border-t border-border bg-surface-2/60 p-5 text-sm">
              <div className="flex justify-between text-muted">
                <span>
                  Subtotal ({order.seats.length} entrada{order.seats.length > 1 ? 's' : ''})
                </span>
                <span>{money(order.total)}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Cargo por servicio</span>
                <span>{money(0)}</span>
              </div>
              <div className="flex justify-between pt-2 text-lg font-extrabold">
                <span>Total</span>
                <span>{money(order.total)}</span>
              </div>
            </div>
          </div>
          {!expired && (
            <button onClick={pay} className="btn-primary hidden w-full !py-4 text-base lg:flex" disabled={paying}>
              <Lock className="size-4" /> {paying ? 'Procesando pago…' : `Pagar ${money(order.total)}`}
            </button>
          )}
        </aside>
      </div>
    </>
  );
}

function Centered({ children }) {
  return <div className="grid min-h-[50vh] place-items-center px-4 text-muted">{children}</div>;
}

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-muted">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-danger">{error}</span>}
    </label>
  );
}
