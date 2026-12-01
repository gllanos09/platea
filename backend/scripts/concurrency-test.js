// Demostración de concurrencia: N compradores intentan reservar LA MISMA butaca al mismo tiempo.
// Resultado esperado: exactamente 1 obtiene 201 y el resto 409.
// Uso: node scripts/concurrency-test.js [http://localhost:3001] [compradores=50]
const BASE = (process.argv[2] || 'http://localhost:3001') + '/api';
const N = Number(process.argv[3] || 50);
const PASSWORD = 'Carga2026!';

async function register(i) {
  const email = `carga${i}@platea.dev`;
  let res = await fetch(`${BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: `Comprador ${i}`, email, password: PASSWORD }),
  });
  if (res.status === 409) {
    // Ya existe de una corrida anterior: inicia sesión.
    res = await fetch(`${BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: PASSWORD }),
    });
  }
  const cookie = res.headers.get('set-cookie');
  if (!cookie) throw new Error(`No se pudo crear la sesión de ${email} (HTTP ${res.status})`);
  return cookie.split(';')[0];
}

console.log(`Preparando ${N} compradores...`);
const cookies = [];
for (let i = 0; i < N; i += 10) {
  cookies.push(...(await Promise.all(Array.from({ length: Math.min(10, N - i) }, (_, k) => register(i + k)))));
}

const { events } = await (await fetch(`${BASE}/events`)).json();
const event = events[0];
const { seats } = await (await fetch(`${BASE}/events/${event.id}/seats`)).json();
const target = seats.find((s) => s.status === 'AVAILABLE');
console.log(`🎯 Todos van por: ${event.title} · Fila ${target.row} · Butaca ${target.number}\n`);

const start = performance.now();
const results = await Promise.all(
  cookies.map((cookie) =>
    fetch(`${BASE}/events/${event.id}/holds`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({ seatIds: [target.id] }),
    }).then((r) => r.status)
  )
);
const ms = Math.round(performance.now() - start);

const count = (code) => results.filter((s) => s === code).length;
console.log(`⏱️  ${N} solicitudes simultáneas en ${ms} ms`);
console.log(`✅ 201 (la consiguió): ${count(201)}`);
console.log(`⛔ 409 (ya estaba tomada): ${count(409)}`);
const other = results.filter((s) => s !== 201 && s !== 409);
if (other.length) console.log(`⚠️  otros códigos: ${other.join(', ')}`);
console.log(count(201) === 1 ? '\n🎉 Sin doble venta: solo una persona obtuvo la butaca.' : '\n❌ Algo falló');

// Libera la butaca para poder repetir la demo.
const winner = cookies[results.indexOf(201)];
if (winner) await fetch(`${BASE}/events/${event.id}/holds`, { method: 'DELETE', headers: { 'Content-Type': 'application/json', Cookie: winner }, body: '{}' });
