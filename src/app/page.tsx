import Link from 'next/link';
import { Art, Scene } from '@/components/Art';
import { Rail } from '@/components/Cards';
import { Btn } from '@/components/Icons';
import { getCatalog } from '@/server/data';

const TILES = [
  ['sea-salt-sprint', 'Fresh', 'Bright scents for mornings.'],
  ['midnight-oud', 'Woody', 'Deep scents for evenings.'],
  ['fig-flex', 'Sweet', 'Warm scents for cosy nights.'],
  ['lavender-recovery', 'Floral', 'Soft scents for slowing down.'],
] as const;

export default async function Home() {
  const { products } = await getCatalog();
  const pick = (...slugs: string[]) => {
    const found = slugs.flatMap((s) => products.filter((p) => p.slug === s));
    return found.length ? found : products.slice(0, 3); // si el admin ocultó los del banner
  };
  return (
    <>
      <section className="hero">
        <Scene products={pick('cedar-court', 'vanilla-boost', 'rose-runner')} bg="#b9653c" />
        <div className="hero-copy">
          <h1>Light up your routine</h1>
          <p>Hand-poured candles for every room.</p>
          <Btn href="/shop" white>Shop all candles</Btn>
        </div>
      </section>
      <Rail title="New arrivals" products={products.filter((p) => p.tag)} />
      <section className="tiles">
        {TILES.map(([slug, family, text]) => {
          const p = products.find((x) => x.slug === slug) ?? products.find((x) => x.family === family);
          if (!p) return null;
          return (
            <div className="tile" key={family}>
              <div className="tile-art"><Art p={p} /></div>
              <h3>{family}</h3>
              <p>{text}</p>
              <Link className="link" href={`/shop?family=${family}`}>Shop now</Link>
            </div>
          );
        })}
      </section>
      <section className="hero second">
        <Scene products={pick('pine-trail', 'midnight-oud', 'cinnamon-club')} bg="#2f4038" />
        <div className="hero-copy">
          <h2>Built for long nights</h2>
          <p>Woody and spiced blends for the colder months.</p>
          <Btn href="/shop?family=Woody" white>Shop woody</Btn>
        </div>
      </section>
      <Rail title="Best sellers" products={products.filter((p) => p.tag === 'best')} />
      <section className="story">
        <h2>Candles made for every day</h2>
        <p>Pick a scent family, choose a size, and make any room feel like yours.</p>
      </section>
    </>
  );
}
