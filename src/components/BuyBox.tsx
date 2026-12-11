'use client';

import { useRef, useState } from 'react';
import { money, priceOf, type Product } from '@/lib/shop';
import { Art } from './Art';
import { Btn, Icon } from './Icons';
import { useStore } from './Store';

export function BuyBox({ p }: { p: Product }) {
  const { sizes, saved, toggleSaved, add, ready } = useStore();
  const [sizeId, setSizeId] = useState('m');
  const dialog = useRef<HTMLDialogElement>(null);
  const size = sizes.find((s) => s.id === sizeId) ?? sizes[0]!;
  const soldOut = p.stock === 0;

  return (
    <>
      <p className="big-price">{money(priceOf(p, size))}</p>
      <fieldset className="sizes">
        <legend>Size</legend>
        {sizes.map((s) => (
          <label key={s.id}>
            <input type="radio" name="size" checked={s.id === size.id} onChange={() => setSizeId(s.id)} />
            <span>{s.label}</span>
          </label>
        ))}
      </fieldset>
      {p.stock !== null && p.stock > 0 && p.stock <= 5 && <p className="note">Only {p.stock} left.</p>}
      <div className="actions">
        <button
          className="btn"
          disabled={soldOut || !ready}
          onClick={() => {
            add(p.slug, size.id);
            dialog.current?.showModal();
          }}
        >
          {soldOut ? 'Sold out' : 'Add to bag'}
          <span aria-hidden="true">⟶</span>
        </button>
        <button className="save-big" aria-pressed={saved.includes(p.slug)} aria-label={`Save ${p.name}`} onClick={() => toggleSaved(p.slug)}>
          <Icon name="heart" />
        </button>
      </div>
      <dialog className="added" ref={dialog} aria-label="Added to bag">
        <form method="dialog">
          <button className="close" aria-label="Close">×</button>
        </form>
        <h2>✓ Added to bag</h2>
        <div className="line">
          <Art p={p} />
          <div>
            <strong>{p.name}</strong>
            <p>{size.label}</p>
            <p>{money(priceOf(p, size))}</p>
          </div>
        </div>
        <Btn href="/bag">View bag</Btn>
        <Btn href="/checkout" white>Checkout</Btn>
      </dialog>
    </>
  );
}
