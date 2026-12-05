// Prueba de punta a punta del flujo de compra contra la API.
// Uso: node scripts/smoke-test.js [http://localhost:3001]   (requiere haber corrido el seed)
const BASE = (process.argv[2] || 'http://localhost:3001') + '/api';
const PASSWORD = 'Platea2026!';
let failures = 0;

async function session(email) {
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: PASSWORD }),
  });
  const cookie = res.headers.get('set-cookie')?.split(';')[0];
  const call = async (path, { method = 'GET', body } = {}) => {
    const r = await fetch(BASE + path, {
      method,
      headers: { Cookie: cookie, ...(body && { 'Content-Type': 'application/json' }) },
      body: body && JSON.stringify(body),
    });
    return { status: r.status, data: r.status === 204 ? null : await r.json() };
  };
  return call;
}

const anon = async (path, opts = {}) => {
  const r = await fetch(BASE + path, { ...opts, headers: { 'Content-Type': 'application/json' } });
  return { status: r.status, data: await r.json() };
};

function check(label, actual, expected, extra = '') {
  const ok = actual === expected;
  if (!ok) failures++;
  console.log(`${ok ? '✅' : '❌'} ${label} → ${actual}${ok ? '' : ` (esperado ${expected})`} ${extra}`);
}

const buyer = await session('comprador@platea.dev');
const buyer2 = await session('comprador2@platea.dev');
const org = await session('organizador@platea.dev');
const admin = await session('admin@platea.dev');

const { data: list } = await anon('/events');
const ev = list.events.find((e) => e.title.startsWith('Sinfon'));
const { data: detail } = await anon(`/events/${ev.slug}`);
const eventId = detail.event.id;
const { data: map } = await anon(`/events/${eventId}/seats`);
const free = map.seats.filter((s) => s.status === 'AVAILABLE');
const sold = map.seats.find((s) => s.status === 'SOLD');
const [s1, s2] = free.filter((s) => s.row === 'F');

check('Mapa de butacas', map.seats.length, 342);
check('Organizador no puede reservar', (await org(`/events/${eventId}/holds`, { method: 'POST', body: { seatIds: [s1.id] } })).status, 403);
check('Hold sin sesión', (await anon(`/events/${eventId}/holds`, { method: 'POST', body: JSON.stringify({ seatIds: [s1.id] }) })).status, 401);

let r = await buyer(`/events/${eventId}/holds`, { method: 'POST', body: { seatIds: [s1.id, s2.id] } });
check(`Comprador 1 reserva F${s1.number} y F${s2.number}`, r.status, 201);
r = await buyer2(`/events/${eventId}/holds`, { method: 'POST', body: { seatIds: [s1.id] } });
check('Comprador 2 intenta la misma butaca', r.status, 409, `"${r.data.error}"`);
r = await buyer2(`/events/${eventId}/holds`, { method: 'POST', body: { seatIds: [sold.id] } });
check('Comprador 2 intenta una vendida', r.status, 409);
r = await buyer2(`/events/${eventId}/holds`, { method: 'POST', body: { seatIds: free.slice(10, 17).map((s) => s.id) } });
check('Más de 6 butacas', r.status, 400);

r = await buyer(`/events/${eventId}/seats`);
check('Mapa marca mis butacas', r.data.seats.filter((s) => s.mine).length, 2);

r = await buyer('/orders', { method: 'POST', body: { eventId } });
check('Crear orden', r.status, 201, `total S/ ${r.data.order?.total}`);
const orderId = r.data.order.id;
check('Otro usuario ve mi orden', (await buyer2(`/orders/${orderId}`)).status, 404);

const card = (n) => ({ cardNumber: n, cardName: 'Camila Rojas', expiry: '12/28', cvc: '123' });
check('Tarjeta rechazada', (await buyer(`/orders/${orderId}/pay`, { method: 'POST', body: card('4000 0000 0000 0002') })).status, 402);
check('Tarjeta inválida', (await buyer(`/orders/${orderId}/pay`, { method: 'POST', body: card('1234 5678 9012 3456') })).status, 400);
r = await buyer(`/orders/${orderId}/pay`, { method: 'POST', body: card('4242 4242 4242 4242') });
check('Pago aprobado', r.status, 200, r.data.tickets?.map((t) => t.code).join(', '));
const code = r.data.tickets[0].code;
const code2 = r.data.tickets[1].code;
check('Pagar dos veces', (await buyer(`/orders/${orderId}/pay`, { method: 'POST', body: card('4242 4242 4242 4242') })).status, 409);

r = await anon(`/events/${eventId}/seats`);
check('Butacas pasan a SOLD', r.data.seats.filter((s) => s.id === s1.id || s.id === s2.id).every((s) => s.status === 'SOLD'), true);

check('Comprador no puede validar entradas', (await buyer(`/checkin/${code}`, { method: 'POST' })).status, 403);
check('Check-in en la puerta', (await org(`/checkin/${code}`, { method: 'POST' })).status, 200);
r = await org(`/checkin/${code}`, { method: 'POST' });
check('Entrada usada dos veces', r.status, 409, `"${r.data.error}"`);

// Personal de puerta: valida entradas, pero no ve ventas ni ingresos.
const staffEmail = `puerta-prueba-${Date.now()}@platea.dev`;
r = await org('/organizer/staff', { method: 'POST', body: { name: 'Puerta Prueba', email: staffEmail, password: PASSWORD } });
check('Organizador crea personal de puerta', r.status, 201);
const staffId = r.data.staff?.id;
const staff = await session(staffEmail);
check('Personal valida una entrada', (await staff(`/checkin/${code2}`, { method: 'POST' })).status, 200);
check('Personal no ve el panel de ventas', (await staff('/organizer/events')).status, 403);
check('Personal no puede comprar', (await staff(`/events/${eventId}/holds`, { method: 'POST', body: { seatIds: [free[40].id] } })).status, 403);
check('Organizador quita al personal', (await org(`/organizer/staff/${staffId}`, { method: 'DELETE' })).status, 204);

// Alta manual desde Administración (solo se prueban rechazos: no deja cuentas de prueba).
const nuevo = { name: 'Nueva Cuenta', email: 'comprador@platea.dev', password: PASSWORD, role: 'ORGANIZER' };
check('Comprador no puede crear usuarios', (await buyer('/admin/users', { method: 'POST', body: nuevo })).status, 403);
check('Admin: correo repetido', (await admin('/admin/users', { method: 'POST', body: nuevo })).status, 409);
check('Admin: personal sin organizador', (await admin('/admin/users', { method: 'POST', body: { ...nuevo, email: 'x@platea.dev', role: 'STAFF' } })).status, 400);

r = await buyer2(`/events/${eventId}/holds`, { method: 'POST', body: { seatIds: [free[30].id] } });
check('Comprador 2 reserva otra', r.status, 201);
r = await buyer2(`/events/${eventId}/holds`, { method: 'DELETE', body: {} });
check('Soltar reservas', r.data.released, 1);

console.log(failures ? `\n❌ ${failures} pruebas fallaron` : '\n🎉 Todas las pruebas pasaron');
process.exit(failures ? 1 : 0);
