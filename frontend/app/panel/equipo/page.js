import Link from 'next/link';
import StaffManager from '@/components/panel/StaffManager';

export const metadata = { title: 'Personal de puerta', robots: { index: false } };

export default function EquipoPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <Link href="/panel" className="text-sm text-muted hover:text-foreground">
        ← Mis eventos
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Personal de puerta</h1>
      <p className="mt-1 text-muted">
        Crea cuentas para quienes validan entradas en tus eventos. Solo podrán usar el módulo <b>Validar entradas</b>: no ven tus ventas, ingresos ni
        estadísticas.
      </p>
      <StaffManager />
    </div>
  );
}
