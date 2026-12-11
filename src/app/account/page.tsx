import type { Metadata } from 'next';
import Link from 'next/link';
import { signOut } from '@/app/actions';
import { Btn } from '@/components/Icons';
import { money, STATUS_LABEL } from '@/lib/shop';
import { formatDate, getMyOrders, requireUser } from '@/server/data';

export const metadata: Metadata = { title: 'Your account' };

export default async function Account() {
  const user = await requireUser('/account');
  const orders = await getMyOrders(user.id);
  return (
    <div className="panel wide">
      <h1>Hi, {user.name || user.email}</h1>
      <div className="row">
        {user.isAdmin && <Link className="link" href="/admin">Admin panel</Link>}
        <Link className="link" href="/account/password">Change password</Link>
        <form action={signOut}><button className="link">Sign out</button></form>
      </div>
      <h2>Your orders</h2>
      {!orders.length && (
        <>
          <p>You have no orders yet.</p>
          <p><Btn href="/shop">Shop candles</Btn></p>
        </>
      )}
      {orders.map((o) => (
        <article className="box" key={o.id}>
          <div className="row between">
            <strong>Order #{o.number}</strong>
            <span className={`badge ${o.status}`}>{STATUS_LABEL[o.status]}</span>
          </div>
          <p className="note">{formatDate(o.created_at)}</p>
          {o.order_items.map((i) => (
            <p key={i.id}>{i.qty} × {i.product_name} · {i.size_label}</p>
          ))}
          <p><strong>Total {money(o.total_cents)}</strong></p>
        </article>
      ))}
    </div>
  );
}
