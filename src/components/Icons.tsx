import Link from 'next/link';
import { BRAND } from '@/config/brand';

const PATHS = {
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM15.5 15.5 21 21',
  heart: 'M12 20 4 12.5C1 9.5 3 4.5 7.3 4.5c2 0 3.5 1 4.7 2.7 1.2-1.7 2.7-2.7 4.7-2.7C21 4.5 23 9.5 20 12.5Z',
  bag: 'M4 8h16v13H4zM8.5 11V6.5a3.5 3.5 0 0 1 7 0V11',
  menu: 'M3 6h18M3 12h18M3 18h18',
  user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 21c0-4 3.500-6 8-6s8 2 8 6',
};

export const Icon = ({ name }: { name: keyof typeof PATHS }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d={PATHS[name]} />
  </svg>
);

export const Logo = () => (
  <Link className="logo" href="/" aria-label={`${BRAND} home`}>
    <svg viewBox="0 0 24 32" aria-hidden="true">
      <path d="M13 0C16 9 24 12 24 21a12 11 0 0 1-24 0c0-5 3-9 6-11 0 4 1 6 3 7C8 10 9 5 13 0Z" />
    </svg>
    <span>{BRAND}</span>
  </Link>
);

export const Btn = ({ href, children, white }: { href: string; children: string; white?: boolean }) => (
  <Link className={white ? 'btn white' : 'btn'} href={href}>
    {children}
    <span aria-hidden="true">⟶</span>
  </Link>
);
