import 'server-only';
import { notFound, redirect } from 'next/navigation';
import { cache } from 'react';
import type { Catalog, Product, Status } from '@/lib/shop';
import { supabase } from '@/lib/supabase';

function must<T>({ data, error }: { data: T | null; error: { message: string } | null }): T {
  if (error) throw new Error(error.message);
  return data as T;
}

/** Catálogo público (solo productos activos, también para el admin). */
export const getCatalog = cache(async (): Promise<Catalog> => {
  const db = await supabase();
  const [products, sizes, settings] = await Promise.all([
    db.from('products').select('*').eq('active', true).order('sort').order('name'),
    db.from('sizes').select('id,label,factor_bps').order('sort'),
    db.from('settings').select('contact_email,payment_instructions,free_shipping_from,shipping_cost').single(),
  ]);
  return { products: must(products), sizes: must(sizes), settings: must(settings) };
});

export const getUser = cache(async () => {
  const db = await supabase();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return null;
  const { data } = await db.from('profiles').select('full_name,is_admin').eq('id', user.id).maybeSingle();
  return { id: user.id, email: user.email ?? '', name: data?.full_name ?? '', isAdmin: !!data?.is_admin };
});

export async function requireUser(next: string) {
  return (await getUser()) ?? redirect(`/login?next=${encodeURIComponent(next)}`);
}

export async function requireAdmin() {
  const user = await requireUser('/admin');
  if (!user.isAdmin) notFound();
  return user;
}

export type Order = {
  id: string;
  number: number;
  status: Status;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  zip: string;
  subtotal_cents: number;
  shipping_cents: number;
  total_cents: number;
  created_at: string;
  order_items: { id: number; product_name: string; size_label: string; unit_cents: number; qty: number }[];
};

export async function getMyOrders(userId: string): Promise<Order[]> {
  const db = await supabase();
  return must(
    await db.from('orders').select('*, order_items(*)').eq('user_id', userId).order('created_at', { ascending: false }),
  );
}

export async function getAllOrders(status?: Status): Promise<Order[]> {
  await requireAdmin();
  const db = await supabase();
  // shortcut: solo los últimos 200 pedidos, paginar cuando se llegue a ese volumen.
  let query = db.from('orders').select('*, order_items(*)').order('created_at', { ascending: false }).limit(200);
  if (status) query = query.eq('status', status);
  return must(await query);
}

export async function getOrder(id: string): Promise<Order> {
  await requireAdmin();
  const db = await supabase();
  const { data } = await db.from('orders').select('*, order_items(*)').eq('id', id).maybeSingle();
  return data ?? notFound();
}

export async function getAllProducts(): Promise<Product[]> {
  await requireAdmin();
  const db = await supabase();
  return must(await db.from('products').select('*').order('sort').order('name'));
}

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('es-EC', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Guayaquil' }).format(
    new Date(iso),
  );
