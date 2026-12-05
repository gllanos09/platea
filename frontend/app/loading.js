import { Armchair } from 'lucide-react';

// Se muestra mientras carga cualquier página que pide datos al servidor.
export default function Loading() {
  return (
    <div className="grid min-h-[60vh] place-items-center px-4" role="status" aria-label="Cargando">
      <div className="flex flex-col items-center gap-4">
        <span className="relative grid size-14 place-items-center">
          <span className="absolute inset-0 animate-ping rounded-2xl bg-primary/30" />
          <span className="relative grid size-14 place-items-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/30">
            <Armchair className="size-7" aria-hidden />
          </span>
        </span>
        <p className="text-sm font-medium text-muted">Cargando…</p>
      </div>
    </div>
  );
}
