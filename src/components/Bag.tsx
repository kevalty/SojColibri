'use client';

import Link from 'next/link';
import { money, priceOf, totals } from '@/lib/shop';
import { Art } from './Art';
import { Btn } from './Icons';
import { useStore } from './Store';

export function Summary({ withButton = false }) {
  const store = useStore();
  const t = totals(store.bag, store);
  return (
    <div className="summary">
      <h2>Order summary</h2>
      <p><span>{t.count} item{t.count === 1 ? '' : 's'}</span><span>{money(t.subtotal)}</span></p>
      <p><span>Delivery</span><span>{t.shipping ? money(t.shipping) : 'Free'}</span></p>
      <p className="total"><span>Total</span><span>{money(t.total)}</span></p>
      {withButton && <Btn href="/checkout">Checkout</Btn>}
    </div>
  );
}

export const EmptyBag = () => (
  <div className="empty">
    <h1>Your bag is empty</h1>
    <p>Add a candle and it will show up here.</p>
    <Btn href="/shop">Shop candles</Btn>
  </div>
);

export function BagView() {
  const { bag, products, sizes, change, ready } = useStore();
  if (!ready) return <div className="bag"><p>Loading your bag…</p></div>;
  if (!bag.length) return <div className="bag"><EmptyBag /></div>;
  return (
    <div className="bag">
      <div>
        <h1>Your bag</h1>
        {bag.map((l) => {
          const p = products.find((x) => x.slug === l.slug)!;
          const size = sizes.find((s) => s.id === l.size)!;
          return (
            <div className="line" key={`${l.slug}-${l.size}`}>
              <Link href={`/product/${p.slug}`}><Art p={p} /></Link>
              <div>
                <strong>{p.name}</strong>
                <p>{size.label}</p>
                <label>
                  Qty{' '}
                  <input
                    type="number"
                    min="1"
                    max="99"
                    value={l.qty}
                    // quitar es trabajo del botón Remove
                    onChange={(e) => change(l.slug, l.size, Math.max(1, Number(e.target.value) || 1))}
                  />
                </label>
              </div>
              <div className="line-end">
                <strong>{money(l.qty * priceOf(p, size))}</strong>
                <button className="remove" onClick={() => change(l.slug, l.size, 0)}>Remove</button>
              </div>
            </div>
          );
        })}
      </div>
      <Summary withButton />
    </div>
  );
}
