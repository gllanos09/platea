import { Check } from 'lucide-react';
import Image from 'next/image';
import { capitalize, dateLong, time } from '@/lib/format';

const STEPS = ['Butacas', 'Pago', 'Confirmación'];

// Encabezado del proceso de compra: resumen del evento + pasos (como en los cines).
export default function PurchaseSteps({ step, event, right }) {
  return (
    <div className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <div className="flex min-w-0 items-center gap-3">
          {event?.imageUrl && (
            <span className="relative hidden size-14 shrink-0 overflow-hidden rounded-xl sm:block">
              <Image src={event.imageUrl} alt="" fill sizes="56px" className="object-cover" />
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate font-display text-lg font-extrabold uppercase">{event?.title}</p>
            {event && (
              <p className="truncate text-sm text-muted">
                {capitalize(dateLong(event.startsAt))} · {time(event.startsAt)} · {event.venueName}
              </p>
            )}
          </div>
        </div>

        <ol className="flex items-center gap-2 text-sm" aria-label="Pasos de compra">
          {STEPS.map((label, i) => {
            const n = i + 1;
            const done = n < step;
            const current = n === step;
            return (
              <li key={label} className="flex items-center gap-2" aria-current={current ? 'step' : undefined}>
                <span
                  className={`grid size-7 place-items-center rounded-full text-xs font-bold ${
                    done ? 'bg-success text-white' : current ? 'bg-primary text-white' : 'bg-surface-2 text-muted'
                  }`}
                >
                  {done ? <Check className="size-4" /> : n}
                </span>
                <span className={`hidden font-semibold sm:inline ${current ? 'text-foreground' : 'text-muted'}`}>{label}</span>
                {n < STEPS.length && <span className={`h-px w-6 sm:w-10 ${done ? 'bg-success' : 'bg-border'}`} />}
              </li>
            );
          })}
        </ol>
        {right}
      </div>
    </div>
  );
}
