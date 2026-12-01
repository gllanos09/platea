import 'server-only';
import { serverApi } from './server-api';

// Si la API no responde (por ejemplo durante el build), la página igual se genera y se revalida luego.
export async function getPublishedEvents() {
  try {
    const data = await serverApi('/events', { revalidate: 30 });
    return data?.events ?? [];
  } catch {
    return [];
  }
}

export async function getEvent(slug, { auth = false } = {}) {
  const data = await serverApi(`/events/${encodeURIComponent(slug)}`, auth ? { auth: true } : { revalidate: 30 });
  return data?.event ?? null;
}

export async function getVenues() {
  try {
    const data = await serverApi('/venues', { revalidate: 300 });
    return data?.venues ?? [];
  } catch {
    return [];
  }
}
