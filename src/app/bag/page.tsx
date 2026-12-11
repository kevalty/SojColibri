import type { Metadata } from 'next';
import { BagView } from '@/components/Bag';

export const metadata: Metadata = { title: 'Your bag' };

export default function BagPage() {
  return <BagView />;
}
