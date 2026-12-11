import type { Metadata } from 'next';
import { Checkout } from '@/components/Checkout';
import { getUser } from '@/server/data';

export const metadata: Metadata = { title: 'Checkout' };

export default async function CheckoutPage() {
  const user = await getUser();
  return <Checkout user={user && { name: user.name, email: user.email }} />;
}
