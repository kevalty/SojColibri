'use client';

import Link from 'next/link';
import { useState } from 'react';
import { FAMILIES } from '@/lib/shop';
import { Card } from './Cards';
import { Btn } from './Icons';
import { useStore } from './Store';

type Props = { family?: string; tag?: string; q?: string; onlySaved: boolean };

export function ShopList({ family: initial, tag, q: rawQuery, onlySaved }: Props) {
  const { products, saved, ready } = useStore();
  const [family, setFamily] = useState(initial ?? 'All');
  const [sort, setSort] = useState('');
  const q = (rawQuery ?? '').trim().toLowerCase();

  const items = products.filter(
    (p) =>
      (family === 'All' || p.family === family) &&
      (!tag || p.tag === tag) &&
      (!onlySaved || saved.includes(p.slug)) &&
      (!q || `${p.name} ${p.family} ${p.notes}`.toLowerCase().includes(q)),
  );
  if (sort === 'low') items.sort((a, b) => a.price_cents - b.price_cents);
  if (sort === 'high') items.sort((a, b) => b.price_cents - a.price_cents);
  if (sort === 'name') items.sort((a, b) => a.name.localeCompare(b.name));

  const title = onlySaved ? 'Saved candles'
    : q ? `Results for “${q}”`
    : tag === 'new' ? 'New in'
    : tag === 'best' ? 'Best sellers'
    : family === 'All' ? 'All candles' : `${family} candles`;

  return (
    <>
      <div className="list-head">
        <p className="crumbs"><Link href="/">Home</Link> / Candles</p>
        <h1>{title} <small>[{items.length}]</small></h1>
      </div>
      <div className="filters">
        <div className="chips" role="group" aria-label="Scent family">
          {['All', ...FAMILIES].map((f) => (
            <button key={f} aria-pressed={f === family} onClick={() => setFamily(f)}>{f}</button>
          ))}
        </div>
        <label>
          Sort{' '}
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="">Featured</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
            <option value="name">Name</option>
          </select>
        </label>
      </div>
      <div className="grid-products">
        {items.map((p) => (
          <Card key={p.slug} p={p} />
        ))}
      </div>
      {!items.length && (ready || !onlySaved) && (
        <div className="empty">
          <p>No candles match.</p>
          <Btn href="/shop">See all candles</Btn>
        </div>
      )}
    </>
  );
}
