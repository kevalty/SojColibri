import type { Metadata } from 'next';
import { Barlow, Barlow_Condensed } from 'next/font/google';
import type { ReactNode } from 'react';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { StoreProvider } from '@/components/Store';
import { BRAND } from '@/config/brand';
import { getCatalog, getUser } from '@/server/data';
import './globals.css';

const barlow = Barlow({ subsets: ['latin'], weight: ['400', '500', '700', '800'], variable: '--barlow' });
const condensed = Barlow_Condensed({ subsets: ['latin'], weight: ['700', '800'], variable: '--barlow-condensed' });

export const metadata: Metadata = {
  title: { default: `${BRAND} | Hand-poured candles`, template: `%s | ${BRAND}` },
  description: `Hand-poured candles from ${BRAND}.`,
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [catalog, user] = await Promise.all([getCatalog(), getUser()]);
  return (
    <html lang="en" className={`${barlow.variable} ${condensed.variable}`}>
      <body>
        <StoreProvider catalog={catalog}>
          <Header isAdmin={!!user?.isAdmin} />
          <main id="main">{children}</main>
          <Footer />
        </StoreProvider>
      </body>
    </html>
  );
}
