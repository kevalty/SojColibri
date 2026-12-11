// Tipos y cuentas de la tienda. Puro: lo usan el servidor y el navegador.
// El total que manda es el de la base (create_order); esto es solo lo que se muestra.

export const FAMILIES = ['Fresh', 'Woody', 'Sweet', 'Floral'] as const;
export const STYLES = ['jar', 'tin', 'pillar'] as const;

export type Product = {
  slug: string;
  name: string;
  family: (typeof FAMILIES)[number];
  price_cents: number;
  wax: string;
  bg: string;
  style: (typeof STYLES)[number];
  tag: '' | 'new' | 'best';
  notes: string;
  about: string;
  image_url: string | null;
  stock: number | null;
  active: boolean;
  sort: number;
};
export type Size = { id: string; label: string; factor_bps: number };
export type Settings = {
  contact_email: string;
  payment_instructions: string;
  free_shipping_from: number;
  shipping_cost: number;
};
export type Catalog = { products: Product[]; sizes: Size[]; settings: Settings };
export type Line = { slug: string; size: string; qty: number };

export const money = (cents: number) => '$' + (cents / 100).toFixed(2).replace(/\.00$/, '');
export const priceOf = (product: Product, size: Size) =>
  Math.round((product.price_cents * size.factor_bps) / 10000);

const clamp = (q: unknown) => Math.min(99, Math.max(0, Math.floor(Number(q)) || 0));

// Lo guardado en el navegador puede estar viejo o editado a mano: solo quedan líneas válidas.
export function cleanBag(raw: unknown, { products, sizes }: Catalog): Line[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (l) =>
        l &&
        products.some((p) => p.slug === l.slug) &&
        sizes.some((s) => s.id === l.size) &&
        clamp(l.qty),
    )
    .map((l) => ({ slug: l.slug, size: l.size, qty: clamp(l.qty) }));
}

export function setQty(bag: Line[], catalog: Catalog, slug: string, size: string, qty: number) {
  const same = (l: Line) => l.slug === slug && l.size === size;
  const next = bag.some(same)
    ? bag.map((l) => (same(l) ? { ...l, qty } : l))
    : [...bag, { slug, size, qty }];
  return cleanBag(next, catalog);
}

export function totals(bag: Line[], { products, sizes, settings }: Catalog) {
  let count = 0;
  let subtotal = 0;
  for (const line of bag) {
    const product = products.find((p) => p.slug === line.slug);
    const size = sizes.find((s) => s.id === line.size);
    if (!product || !size) continue;
    count += line.qty;
    subtotal += line.qty * priceOf(product, size);
  }
  const shipping = !count || subtotal >= settings.free_shipping_from ? 0 : settings.shipping_cost;
  return { count, subtotal, shipping, total: subtotal + shipping };
}

/** "12.50" → 1250. Devuelve null si no es un monto válido. */
export function toCents(text: string): number | null {
  const m = /^(\d{1,6})(?:[.,](\d{1,2}))?$/.exec(text.trim());
  return m ? Number(m[1]) * 100 + Number((m[2] ?? '').padEnd(2, '0')) : null;
}

/** Solo rutas internas: evita que ?next= mande a otro sitio. */
export function safePath(next: unknown, fallback = '/account'): string {
  if (typeof next !== 'string' || !next.startsWith('/')) return fallback;
  const url = new URL(next, 'http://local');
  if (url.origin !== 'http://local' || url.pathname.startsWith('//')) return fallback;
  return url.pathname + url.search;
}

export const STATUS_LABEL = {
  new: 'Received',
  paid: 'Paid',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
} as const;
export type Status = keyof typeof STATUS_LABEL;
