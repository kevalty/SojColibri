import type { Metadata } from 'next';
import { ShopList } from '@/components/ShopList';

export const metadata: Metadata = { title: 'All candles' };

export default async function Shop({ searchParams }: PageProps<'/shop'>) {
  const params = await searchParams;
  const one = (v: string | string[] | undefined) => (typeof v === 'string' ? v : undefined);
  const family = one(params.family);
  const tag = one(params.tag);
  const q = one(params.q);
  const onlySaved = params.saved !== undefined;
  return <ShopList key={JSON.stringify(params)} family={family} tag={tag} q={q} onlySaved={onlySaved} />;
}
