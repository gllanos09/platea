import { redirect } from 'next/navigation';

// La validación de entradas se movió a su propio módulo.
export default function OldCheckInPage() {
  redirect('/validar');
}
