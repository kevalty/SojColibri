import { describe, expect, it } from 'vitest';
import { cleanBag, safePath, setQty, toCents, totals, type Catalog, type Product } from './shop';

const catalog: Catalog = {
  products: [{ slug: 'a', price_cents: 2400 } as Product],
  sizes: [
    { id: 's', label: 'Mini', factor_bps: 6000 },
    { id: 'm', label: 'Classic', factor_bps: 10000 },
  ],
  settings: { contact_email: '', payment_instructions: '', free_shipping_from: 5000, shipping_cost: 600 },
};

describe('bolsa', () => {
  it('suma y cobra envío bajo el mínimo', () => {
    const bag = setQty([], catalog, 'a', 'm', 2);
    expect(totals(bag, catalog)).toEqual({ count: 2, subtotal: 4800, shipping: 600, total: 5400 });
    expect(totals(setQty(bag, catalog, 'a', 's', 1), catalog).shipping).toBe(0);
  });
  it('limita cantidades y descarta basura', () => {
    expect(setQty([], catalog, 'a', 'm', 500)[0]?.qty).toBe(99);
    expect(setQty([{ slug: 'a', size: 'm', qty: 1 }], catalog, 'a', 'm', 0)).toEqual([]);
    expect(cleanBag([null, { slug: 'gone', size: 'm', qty: 1 }], catalog)).toEqual([]);
    expect(cleanBag('junk', catalog)).toEqual([]);
    expect(totals([], catalog).total).toBe(0);
  });
});

it('convierte dinero sin errores de decimales', () => {
  expect(toCents('19.99')).toBe(1999);
  expect(toCents('5,5')).toBe(550);
  expect(toCents('-1')).toBeNull();
  expect(toCents('abc')).toBeNull();
});

it('no redirige fuera del sitio', () => {
  expect(safePath('/admin?x=1')).toBe('/admin?x=1');
  for (const bad of ['https://evil.com', '//evil.com', '/\\evil.com', '/\t/evil.com', '/.//evil.com', null])
    expect(safePath(bad)).toBe('/account');
});
