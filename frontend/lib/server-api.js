import 'server-only';
import { cookies } from 'next/headers';

const API_URL = process.env.API_URL || 'http://localhost:3001';

// Para Server Components: llama a Express directamente (servidor a servidor) reenviando la cookie.
export async function serverApi(path, { revalidate, auth = false } = {}) {
  const headers = {};
  if (auth) {
    const token = (await cookies()).get('platea_token')?.value;
    if (token) headers.Cookie = `platea_token=${token}`;
  }
  const res = await fetch(`${API_URL}/api${path}`, {
    headers,
    ...(auth ? { cache: 'no-store' } : { next: { revalidate: revalidate ?? 60 } }),
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API ${res.status} en ${path}`);
  return res.json();
}

export async function getSessionUser() {
  try {
    const data = await serverApi('/auth/me', { auth: true });
    return data?.user ?? null;
  } catch {
    return null;
  }
}
