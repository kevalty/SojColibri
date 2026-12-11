'use client';

import Form from 'next/form';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { FAMILIES } from '@/lib/shop';
import { money } from '@/lib/shop';
import { Art } from './Art';
import { Icon, Logo } from './Icons';
import { useStore } from './Store';

export function Header({ isAdmin }: { isAdmin: boolean }) {
  const { products, settings, bag } = useStore();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const route = `${usePathname()}?${useSearchParams()}`;

  // al cambiar de página se cierra todo
  useEffect(() => {
    setMenu(false);
    setSearch(false);
    (document.activeElement as HTMLElement | null)?.blur();
  }, [route]);

  const count = bag.reduce((n, l) => n + l.qty, 0);
  const nav = [
    { name: 'New in', href: '/shop?tag=new', list: products.filter((p) => p.tag === 'new') },
    { name: 'Best sellers', href: '/shop?tag=best', list: products.filter((p) => p.tag === 'best') },
    ...FAMILIES.map((f) => ({ name: f, href: `/shop?family=${f}`, list: products.filter((p) => p.family === f) })),
  ];

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <div className="promo">Free shipping on orders over {money(settings.free_shipping_from)}</div>
      <div className="utility">
        <Link href="/help#shipping">Shipping</Link>
        <Link href="/help#returns">Returns</Link>
        <Link href="/help#care">Candle care</Link>
        <Link href="/help#contact">Contact</Link>
        {isAdmin && <Link href="/admin">Admin</Link>}
      </div>
      <header className={menu ? 'header menu-open' : 'header'}>
        <button className="burger" aria-label="Menu" aria-expanded={menu} aria-controls="nav" onClick={() => setMenu(!menu)}>
          <Icon name="menu" />
        </button>
        <Logo />
        <nav id="nav" className="nav" aria-label="Main">
          <ul>
            {nav.map(({ name, href, list }, i) => (
              <li key={name}>
                <Link className={i < 2 ? 'strong' : ''} href={href}>{name}</Link>
                <div className="mega">
                  <div>
                    <h4>{name}</h4>
                    {list.map((p) => (
                      <Link key={p.slug} href={`/product/${p.slug}`}>{p.name}</Link>
                    ))}
                    <Link className="all" href={href}>Shop all {name.toLowerCase()}</Link>
                  </div>
                  {list.slice(0, 3).map((p) => (
                    <Link key={p.slug} className="mega-art" href={`/product/${p.slug}`} tabIndex={-1}>
                      <Art p={p} />
                      <span>{p.name}</span>
                    </Link>
                  ))}
                </div>
              </li>
            ))}
            {isAdmin && (
              <li className="phone-only"><Link href="/admin">Admin</Link></li>
            )}
            <li className="phone-only"><Link href="/help">Help</Link></li>
          </ul>
        </nav>
        <div className="tools">
          <Form className={search ? 'search open' : 'search'} action="/shop" role="search">
            <input ref={input} name="q" type="search" placeholder="Search" aria-label="Search candles" />
            <button
              aria-label="Search"
              onClick={(e) => {
                // en el celular el primer toque muestra la caja; el siguiente busca
                if (input.current?.offsetParent) return;
                e.preventDefault();
                setSearch(true);
                requestAnimationFrame(() => input.current?.focus());
              }}
            >
              <Icon name="search" />
            </button>
          </Form>
          <Link href="/account" aria-label="Your account"><Icon name="user" /></Link>
          <Link href="/shop?saved=1" aria-label="Saved candles"><Icon name="heart" /></Link>
          <Link className="bag-link" href="/bag" aria-label={`Shopping bag, ${count} items`}>
            <Icon name="bag" />
            {count > 0 && <span className="count">{count}</span>}
          </Link>
        </div>
      </header>
    </>
  );
}
