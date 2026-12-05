import { ScanLine } from 'lucide-react';
import CheckInBox from '@/components/panel/CheckInBox';
import { getSessionUser } from '@/lib/server-api';

export const metadata = { title: 'Validar entradas', robots: { index: false } };

// Módulo de puerta: solo valida entradas. No muestra ventas ni ingresos,
// así el personal de puerta trabaja sin acceso al panel del organizador.
export default async function ValidarPage() {
  const user = await getSessionUser();
  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <span className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
        <ScanLine className="size-6" aria-hidden />
      </span>
      <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl">Puerta de ingreso</h1>
      <p className="mt-1 mb-6 text-muted">
        {user?.name ? `${user.name.split(' ')[0]}, cada` : 'Cada'} entrada solo puede usarse una vez. Escanea su QR con la cámara o escribe el código.
      </p>
      <CheckInBox />
    </div>
  );
}
