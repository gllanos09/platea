'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/api';

export default function PublishToggle({ eventId, status, hasSales }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const published = status === 'PUBLISHED';
  if (published && hasSales) return null; // con ventas ya no se puede despublicar

  async function toggle() {
    setBusy(true);
    try {
      await api(`/events/${eventId}/${published ? 'unpublish' : 'publish'}`, { method: 'POST' });
      router.refresh();
    } catch (err) {
      alert(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button onClick={toggle} disabled={busy} className={`${published ? 'btn-ghost' : 'btn-primary'} !py-2`}>
      {busy ? '…' : published ? 'Despublicar' : 'Publicar'}
    </button>
  );
}
