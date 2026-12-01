import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="mt-24 bg-night text-white/70">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="flex items-center gap-2 font-display text-2xl font-semibold text-white">
            <span className="grid size-8 place-items-center rounded-xl bg-primary text-base">P</span>
            Platea
          </p>
          <p className="mt-3 max-w-sm text-sm">Mira el escenario desde tu butaca antes de comprar. Conciertos, teatro, stand-up, danza y conferencias en Lima.</p>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-white">Explorar</p>
          <ul className="mt-3 space-y-2">
            <li><Link href="/eventos" className="hover:text-white">Eventos</Link></li>
            <li><Link href="/mis-entradas" className="hover:text-white">Mis entradas</Link></li>
            <li><Link href="/registro" className="hover:text-white">Organiza tu evento</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-white">Proyecto académico</p>
          <p className="mt-3">
            Desarrollo de Aplicaciones Web Avanzado · Tecsup 2026. Los eventos son ficticios y no se venden entradas reales; los pagos son simulados.
          </p>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs">Recintos reales de Lima con distribución de butacas referencial.</div>
    </footer>
  );
}
