'use client';

import { QRCodeSVG } from 'qrcode.react';
import { capitalize, dateLong, time } from '@/lib/format';

export default function TicketQR({ ticket, event }) {
  const used = Boolean(ticket.checkedInAt);
  return (
    <div className={`card flex gap-4 p-4 ${used ? 'opacity-60' : ''}`}>
      <div className="shrink-0 rounded-xl bg-white p-2">
        <QRCodeSVG value={ticket.code} size={104} level="M" />
      </div>
      <div className="min-w-0 text-sm">
        <p className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted">
          <span className="size-2 rounded-full" style={{ background: ticket.seat.color }} />
          {ticket.seat.zone}
        </p>
        <p className="mt-1 text-lg font-semibold">
          Fila {ticket.seat.row} · Butaca {ticket.seat.number}
        </p>
        {event && (
          <p className="mt-1 text-muted">
            {capitalize(dateLong(event.startsAt))} · {time(event.startsAt)}
          </p>
        )}
        <p className="mt-2 font-mono text-xs text-muted">{ticket.code}</p>
        {used && <p className="mt-1 text-xs text-success">✓ Usada {time(ticket.checkedInAt)}</p>}
      </div>
    </div>
  );
}
