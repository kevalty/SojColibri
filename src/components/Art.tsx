// Dibujos de las velas. Si el producto tiene foto, se usa la foto.
import { BRAND } from '@/config/brand';
import type { Product } from '@/lib/shop';

const [first, ...restWords] = BRAND.split(' ');

function Flame({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cy="-26" r="52" fill="#ffb23e" opacity=".13" />
      <circle cy="-24" r="30" fill="#ffb23e" opacity=".18" />
      <path d="M0 0V-12" stroke="#222" strokeWidth="3" />
      <g className="flame">
        <path d="M0-56C13-38 15-28 12-20C9-10-9-10-12-20C-15-30-6-40 0-56Z" fill="#ff9d1c" />
        <path d="M0-36C7-27 7-22 5-17C3-12-3-12-5-17C-7-23-3-28 0-36Z" fill="#ffe58a" />
      </g>
    </g>
  );
}

function Label({ y, name }: { y: number; name: string }) {
  return (
    <>
      <rect x="144" y={y} width="112" height="76" fill="#fff" />
      <g textAnchor="middle" fill="#000">
        <g fontSize="21" fontWeight="800">
          <text x="200" y={y + 25}>{first}</text>
          <text x="200" y={y + 46}>{restWords.join(' ')}</text>
        </g>
        <text x="200" y={y + 64} fontSize="7.5" letterSpacing=".5">{name.toUpperCase()}</text>
      </g>
    </>
  );
}

function Candle({ p }: { p: Product }) {
  // texto blanco sobre cera oscura
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(p.wax.slice(i, i + 2), 16));
  const ink = 0.299 * r! + 0.587 * g! + 0.114 * b! < 110 ? '#fff' : '#111';
  return (
    <>
      <ellipse cx="200" cy="340" rx="118" ry="13" fill="#000" opacity=".13" />
      {p.style === 'jar' && (
        <>
          <rect x="122" y="150" width="156" height="188" rx="16" fill={p.wax} />
          <rect x="122" y="150" width="156" height="22" rx="11" fill="#fff" opacity=".45" />
          <rect x="134" y="180" width="10" height="140" rx="5" fill="#fff" opacity=".3" />
          <Label y={218} name={p.name} />
          <Flame x={200} y={162} />
        </>
      )}
      {p.style === 'tin' && (
        <>
          <rect x="104" y="206" width="192" height="132" rx="8" fill="#1d1d1f" />
          <ellipse cx="200" cy="208" rx="96" ry="16" fill={p.wax} stroke="#555" strokeWidth="3" />
          <rect x="104" y="232" width="192" height="88" fill={p.wax} />
          <g fill={ink} textAnchor="middle">
            <text x="200" y="276" fontSize="25" fontWeight="800">{BRAND}</text>
            <text x="200" y="300" fontSize="11" letterSpacing="2">{p.name.toUpperCase()}</text>
          </g>
          <Flame x={200} y={210} />
        </>
      )}
      {p.style === 'pillar' && (
        <>
          <rect x="140" y="112" width="120" height="226" rx="6" fill={p.wax} />
          <ellipse cx="200" cy="114" rx="60" ry="10" fill="#fff" opacity=".5" />
          <rect x="150" y="124" width="10" height="200" rx="5" fill="#fff" opacity=".25" />
          <Label y={212} name={p.name} />
          <Flame x={200} y={116} />
        </>
      )}
    </>
  );
}

export function Art({ p, zoom = false }: { p: Product; zoom?: boolean }) {
  if (p.image_url)
    // eslint-disable-next-line @next/next/no-img-element
    return <img className={zoom ? 'photo zoom' : 'photo'} src={p.image_url} alt={`${p.name} candle`} />;
  return (
    <svg viewBox={zoom ? '100 60 200 200' : '0 0 400 400'} role="img" aria-label={`${p.name} candle`} preserveAspectRatio="xMidYMid slice">
      <rect width="400" height="400" fill={p.bg} />
      <Candle p={p} />
    </svg>
  );
}

/** Dos recortes del mismo banner: completo, y de cerca para pantallas angostas. */
export function Scene({ products, bg }: { products: Product[]; bg: string }) {
  const [w, h, gap] = [1440, 640, 230];
  const mid = w * 0.68;
  const start = mid - ((products.length - 1) * gap) / 2 - 200;
  return (
    <>
      {[
        { cls: 'wide', box: `0 0 ${w} ${h}` },
        { cls: 'narrow', box: `${mid - 350} 0 700 ${h}` },
      ].map(({ cls, box }) => (
        <svg key={cls} className={cls} viewBox={box} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
          <rect width={w} height={h} fill={bg} />
          <rect y={h - 150} width={w} height="150" fill="#000" opacity=".18" />
          {products.map((p, i) => (
            <g key={p.slug} transform={`translate(${start + i * gap} ${h - 470 - (i % 2) * 40})`}>
              <Candle p={p} />
            </g>
          ))}
        </svg>
      ))}
    </>
  );
}
