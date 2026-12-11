import Link from 'next/link';
import { money, type Status } from '@/lib/shop';
import { formatDate, getAllOrders } from '@/server/data';
import { ESTADO } from './labels';

export default async function Orders({ searchParams }: PageProps<'/admin'>) {
  const { status } = await searchParams;
  const filter = typeof status === 'string' && Object.hasOwn(ESTADO, status) ? (status as Status) : undefined;
  const orders = await getAllOrders(filter);
  return (
    <>
      <h1>Pedidos</h1>
      <div className="chips">
        <Link href="/admin" aria-current={!filter}>Todos</Link>
        {Object.entries(ESTADO).map(([key, label]) => (
          <Link key={key} href={`/admin?status=${key}`} aria-current={filter === key}>{label}</Link>
        ))}
      </div>
      {!orders.length ? (
        <p>{filter ? 'No hay pedidos con este estado.' : 'Aún no hay pedidos. Aparecerán aquí cuando alguien compre.'}</p>
      ) : (
        <div className="scroll">
          <table>
            <thead><tr><th>Pedido</th><th>Fecha</th><th>Cliente</th><th>Total</th><th>Estado</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><Link href={`/admin/orders/${o.id}`}>#{o.number}</Link></td>
                  <td>{formatDate(o.created_at)}</td>
                  <td>{o.name}</td>
                  <td>{money(o.total_cents)}</td>
                  <td><span className={`badge ${o.status}`}>{ESTADO[o.status]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
