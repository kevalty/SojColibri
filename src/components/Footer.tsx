import Link from 'next/link';
import { BRAND } from '@/config/brand';
import { FAMILIES } from '@/lib/shop';
import { Btn } from './Icons';

const COLUMNS: [string, [string, string][]][] = [
  ['Candles', [['All candles', '/shop'], ['New in', '/shop?tag=new'], ['Best sellers', '/shop?tag=best']]],
  ['Scents', FAMILIES.map((f) => [f, `/shop?family=${f}`])],
  ['Support', [['Shipping', '/help#shipping'], ['Returns', '/help#returns'], ['Candle care', '/help#care'], ['Contact', '/help#contact']]],
  ['Your shop', [['Bag', '/bag'], ['Saved candles', '/shop?saved=1'], ['Your account', '/account']]],
];

export function Footer() {
  return (
    <>
      <aside className="club">
        <strong>Find your next favourite scent</strong>
        <Btn href="/shop?tag=best">Shop best sellers</Btn>
      </aside>
      <footer className="footer">
        <div className="footer-cols">
          {COLUMNS.map(([title, links]) => (
            <div key={title}>
              <h4>{title}</h4>
              {links.map(([text, href]) => (
                <Link key={href} href={href}>{text}</Link>
              ))}
            </div>
          ))}
        </div>
        <p className="legal">© {new Date().getFullYear()} {BRAND}</p>
      </footer>
    </>
  );
}
