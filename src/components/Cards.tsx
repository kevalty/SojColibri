'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { money, type Product } from '@/lib/shop';
import { Art } from './Art';
import { useStore } from './Store';

export function Card({ p }: { p: Product }) {
  const { saved, toggleSaved } = useStore();
  return (
    <article className="card">
      <button className="heart" aria-pressed={saved.includes(p.slug)} aria-label={`Save ${p.name}`} onClick={() => toggleSaved(p.slug)}>
        <svg viewBox="0 0 24 24">
          <path d="M12 20 4 12.5C1 9.5 3 4.5 7.3 4.5c2 0 3.5 1 4.7 2.7 1.2-1.7 2.7-2.7 4.7-2.7C21 4.5 23 9.5 20 12.5Z" />
        </svg>
      </button>
      <Link href={`/product/${p.slug}`}>
        <div className="card-art">
          <Art p={p} />
          <span className="price">{money(p.price_cents)}</span>
        </div>
        <div className="card-text">
          <h3>{p.name}</h3>
          <p>{p.family} candle</p>
          {p.stock === 0 ? <p className="tag">Sold out</p> : p.tag && <p className="tag">{p.tag === 'new' ? 'New' : 'Best seller'}</p>}
        </div>
      </Link>
    </article>
  );
}

export function Rail({ title, products }: { title: string; products: Product[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) =>
    rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.8, behavior: 'smooth' });
  if (!products.length) return null;
  return (
    <section className="rail-wrap">
      <div className="rail-head">
        <h2>{title}</h2>
        <div className="arrows">
          <button aria-label="Previous" onClick={() => scroll(-1)}>←</button>
          <button aria-label="Next" onClick={() => scroll(1)}>→</button>
        </div>
      </div>
      <div className="rail" ref={rail}>
        {products.map((p) => (
          <Card key={p.slug} p={p} />
        ))}
      </div>
    </section>
  );
}
