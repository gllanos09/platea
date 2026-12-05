import AdminCreateUser from '@/components/panel/AdminCreateUser';
import RoleSelect from '@/components/panel/RoleSelect';
import { dateShort, money } from '@/lib/format';
import { serverApi } from '@/lib/server-api';

export const metadata = { title: 'Administración', robots: { index: false } };

export default async function AdminPage() {
  const [stats, data, me] = await Promise.all([
    serverApi('/admin/stats', { auth: true }).catch(() => null),
    serverApi('/admin/users', { auth: true }).catch(() => null),
    serverApi('/auth/me', { auth: true }).catch(() => null),
  ]);
  const users = data?.users ?? [];
  const organizers = users.filter((u) => u.role === 'ORGANIZER').map(({ id, name }) => ({ id, name }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Administración</h1>

      {stats && (
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-5">
          {[
            ['Usuarios', stats.users],
            ['Eventos', stats.events],
            ['Publicados', stats.published],
            ['Entradas', stats.tickets],
            ['Recaudado', money(stats.revenue)],
          ].map(([label, value]) => (
            <div key={label} className="card p-4">
              <p className="text-xs uppercase tracking-wider text-muted">{label}</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8">
        <AdminCreateUser organizers={organizers} />
      </div>

      <div className="card mt-4 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="text-muted">
            <tr className="border-b border-border">
              <th className="px-4 py-3 font-medium">Nombre</th>
              <th className="px-4 py-3 font-medium">Correo</th>
              <th className="px-4 py-3 font-medium">Eventos</th>
              <th className="px-4 py-3 font-medium">Compras</th>
              <th className="px-4 py-3 font-medium">Alta</th>
              <th className="px-4 py-3 font-medium">Rol</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-border/50 last:border-0">
                <td className="px-4 py-3">{u.name}</td>
                <td className="px-4 py-3 text-muted">{u.email}</td>
                <td className="px-4 py-3">{u.events}</td>
                <td className="px-4 py-3">{u.purchases}</td>
                <td className="px-4 py-3 text-muted">{dateShort(u.createdAt)}</td>
                <td className="px-4 py-3">
                  <RoleSelect
                    userId={u.id}
                    userName={u.name}
                    role={u.role}
                    organizerName={u.organizer?.name}
                    organizers={organizers}
                    disabled={u.id === me?.user?.id}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
