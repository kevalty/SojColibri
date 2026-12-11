import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Art } from '@/components/Art';
import { BuyBox } from '@/components/BuyBox';
import { Rail } from '@/components/Cards';
import { money } from '@/lib/shop';
import { getCatalog } from '@/server/data';

export async function generateMetadata({ params }: PageProps<'/product/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const p = (await getCatalog()).products.find((x) => x.slug === slug);
  return { title: p ? `${p.name} candle` : 'Not found', description: p?.about };
}

export default async function ProductPage({ params }: PageProps<'/product/[slug]'>) {
  const { slug } = await params;
  const { products, settings } = await getCatalog();
  const p = products.find((x) => x.slug === slug);
  if (!p) notFound();
  const related = products
    .filter((x) => x.slug !== p.slug)
    .sort((a, b) => Number(b.family === p.family) - Number(a.family === p.family))
    .slice(0, 6);
  return (
    <>
      <div className="product">
        <div className="gallery">
          <Art p={p} />
          <Art p={p} zoom />
        </div>
        <div className="buy">
          <p className="crumbs">
            <Link href="/shop">Candles</Link> / <Link href={`/shop?family=${p.family}`}>{p.family}</Link>
          </p>
          <h1>{p.name}</h1>
          <BuyBox key={p.slug} p={p} />
          <p>{p.about}</p>
          <details open><summary>Scent notes</summary><p>{p.notes}</p></details>
          <details><summary>Candle care</summary><p>Trim the wick before each use and never leave a flame unattended.</p></details>
          <details>
            <summary>Shipping and returns</summary>
            <p>Free shipping over {money(settings.free_shipping_from)}, otherwise {money(settings.shipping_cost)}. <Link href="/help#returns">Returns</Link></p>
          </details>
        </div>
      </div>
      <Rail title="You may also like" products={related} />
    </>
  );
}
