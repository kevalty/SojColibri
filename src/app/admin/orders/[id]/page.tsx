import { notFound } from 'next/navigation';
import { z } from 'zod';
import { money, type Status } from '@/lib/shop';
import { formatDate, getOrder } from '@/server/data';
import { ESTADO } from '../../labels';
import { StatusButtons } from './StatusButtons';

const NEXT: Record<Status, Status[]> = {
  new: ['paid', 'cancelled'],
  paid: ['shipped', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
};

export default async function OrderPage({ params }: PageProps<'/admin/orders/[id]'>) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const o = await getOrder(id);
  return (
    <>
      <div className="row between">
        <h1>Pedido #{o.number}</h1>
        <span className={`badge ${o.status}`}>{ESTADO[o.status]}</span>
      </div>
      <p className="note">{formatDate(o.created_at)}</p>
      <div className="box">
        <h2>Cliente</h2>
        <p>{o.name}</p>
        <p><a href={`mailto:${o.email}`}>{o.email}</a> · <a href={`tel:${o.phone}`}>{o.phone}</a></p>
        <p>{o.address}, {o.city} {o.zip}</p>
      </div>
      <div className="box">
        <h2>Productos</h2>
        {o.order_items.map((i) => (
          <p className="row between" key={i.id}>
            <span>{i.qty} × {i.product_name} · {i.size_label}</span>
            <span>{money(i.qty * i.unit_cents)}</span>
          </p>
        ))}
        <p className="row between"><span>Envío</span><span>{money(o.shipping_cents)}</span></p>
        <p className="row between"><strong>Total</strong><strong>{money(o.total_cents)}</strong></p>
      </div>
      <StatusButtons id={o.id} options={NEXT[o.status]} />
    </>
  );
}
