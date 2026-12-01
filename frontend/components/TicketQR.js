'use client';

import { CheckCircle2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { capitalize, dateLong, time } from '@/lib/format';

// Entrada con forma de ticket físico: datos a la izquierda, QR a la derecha, separados por línea perforada.
export default function TicketQR({ ticket, event }) {
  const used = Boolean(ticket.checkedInAt);
  return (
    <div className={`ticket-stub flex overflow-hidden rounded-2xl bg-surface shadow-[0_12px_32px_-16px_rgb(22_18_29/0.35)] ${used ? 'opacity-60' : ''}`}>
      <div className="min-w-0 flex-1 p-5">
        <span className="h-1.5 w-10 rounded-full" style={{ background: ticket.seat.color, display: 'block' }} />
        <p className="mt-3 text-xs font-bold uppercase tracking-wider text-muted">{ticket.seat.zone}</p>
        <p className="mt-1 text-xl font-extrabold">
          Fila {ticket.seat.row} · Butaca {ticket.seat.number}
        </p>
        {event && (
          <>
            <p className="mt-2 truncate text-sm font-semibold uppercase">{event.title}</p>
            <p className="text-sm text-muted">
              {capitalize(dateLong(event.startsAt))} · {time(event.startsAt)}
            </p>
          </>
        )}
        <p className="mt-3 font-mono text-xs text-muted">{ticket.code}</p>
        {used && (
          <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-success">
            <CheckCircle2 className="size-3.5" /> Usada a las {time(ticket.checkedInAt)}
          </p>
        )}
      </div>
      <div className="grid place-items-center border-l-2 border-dashed border-border p-5">
        <QRCodeSVG value={ticket.code} size={96} level="M" />
      </div>
    </div>
  );
}
