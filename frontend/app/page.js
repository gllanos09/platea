import Link from 'next/link';

export default function HomePage() {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 -top-40 mx-auto h-[480px] max-w-3xl rounded-full bg-accent/15 blur-3xl" />
      <div className="relative mx-auto max-w-6xl px-4 py-24 sm:py-32">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-accent">Entradas con vista previa</p>
        <h1 className="mt-4 max-w-3xl font-display text-5xl font-semibold leading-[1.05] sm:text-7xl">
          Mira el escenario desde tu butaca <em className="text-accent">antes</em> de pagar.
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted">
          Toca cualquier asiento y Platea te muestra en 3D lo que vas a ver. Sin sorpresas, sin columnas tapando el show.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/eventos" className="btn-primary">
            Ver eventos
          </Link>
          <Link href="/registro" className="btn-ghost">
            Organizar un evento
          </Link>
        </div>
      </div>
    </section>
  );
}
