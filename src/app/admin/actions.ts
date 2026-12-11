'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import type { FormState } from '@/app/actions';
import { FAMILIES, STYLES, toCents } from '@/lib/shop';
import { supabase } from '@/lib/supabase';
import { requireAdmin } from '@/server/data';

export async function setOrderStatus(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const input = z
    .object({ id: z.uuid(), status: z.enum(['paid', 'shipped', 'delivered', 'cancelled']) })
    .safeParse(Object.fromEntries(form));
  if (!input.success) return { error: 'Datos no válidos.' };
  const db = await supabase();
  const { error } = await db.rpc('set_order_status', { p_order: input.data.id, p_status: input.data.status });
  if (error) return { error: 'No se pudo cambiar el estado. Recarga la página.' };
  revalidatePath('/admin', 'layout');
  return { ok: 'Estado actualizado.' };
}

const money = z.string().transform((v, ctx) => {
  const cents = toCents(v);
  if (cents === null) {
    ctx.addIssue({ code: 'custom', message: 'Escribe un monto como 12.50' });
    return z.NEVER;
  }
  return cents;
});
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Color no válido.');

const productSchema = z.object({
  slug: z.string().max(60).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'La dirección solo admite minúsculas, números y guiones.'),
  name: z.string().trim().min(1, 'Falta el nombre.').max(60),
  family: z.enum(FAMILIES),
  price: money.refine((c) => c > 0, 'El precio debe ser mayor a cero.'),
  wax: color,
  bg: color,
  style: z.enum(STYLES),
  tag: z.enum(['', 'new', 'best']),
  notes: z.string().trim().max(200),
  about: z.string().trim().max(600),
  stock: z.string().regex(/^\d{0,6}$/, 'El stock debe ser un número entero.'),
  sort: z.coerce.number().int().min(0).max(9999),
});

// Se mira el contenido, no la extensión.
function imageType(bytes: Uint8Array) {
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return { ext: 'jpg', mime: 'image/jpeg' };
  if (bytes[0] === 0x89 && bytes[1] === 0x50) return { ext: 'png', mime: 'image/png' };
  const text = String.fromCharCode(...bytes.slice(0, 12));
  if (text.startsWith('RIFF') && text.endsWith('WEBP')) return { ext: 'webp', mime: 'image/webp' };
  return null;
}

export async function saveProduct(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const input = productSchema.safeParse(Object.fromEntries(form));
  if (!input.success) return { error: input.error.issues[0]?.message };
  const { price, stock, slug, ...rest } = input.data;
  const isNew = form.get('is_new') === '1';
  const db = await supabase();

  const row: Record<string, unknown> = { ...rest, price_cents: price, active: form.get('active') === 'on' };
  // Si el admin no tocó el stock, no se pisa lo que vendieron los pedidos mientras editaba.
  if (isNew || stock !== form.get('stock_before')) row.stock = stock === '' ? null : Number(stock);
  if (form.get('remove_photo') === 'on') row.image_url = null;

  const photo = form.get('photo');
  if (photo instanceof File && photo.size > 0) {
    if (photo.size > 2 * 1024 * 1024) return { error: 'La foto pesa más de 2 MB.' };
    const bytes = new Uint8Array(await photo.arrayBuffer());
    const type = imageType(bytes);
    if (!type) return { error: 'La foto debe ser JPG, PNG o WebP.' };
    const path = `${slug}-${crypto.randomUUID()}.${type.ext}`;
    const { error } = await db.storage.from('product-images').upload(path, bytes, { contentType: type.mime });
    if (error) return { error: 'No se pudo subir la foto.' };
    row.image_url = db.storage.from('product-images').getPublicUrl(path).data.publicUrl;
  }

  const { error } = isNew
    ? await db.from('products').insert({ ...row, slug })
    : await db.from('products').update(row).eq('slug', slug);
  if (error) return { error: error.code === '23505' ? 'Ya existe un producto con esa dirección.' : 'No se pudo guardar.' };
  revalidatePath('/', 'layout');
  if (isNew) redirect('/admin/products');
  return { ok: 'Producto guardado.' };
}

export async function saveSettings(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const input = z
    .object({
      contact_email: z.union([z.literal(''), z.email('Correo no válido.')]),
      payment_instructions: z.string().trim().max(1000),
      free_shipping_from: money,
      shipping_cost: money,
    })
    .safeParse(Object.fromEntries(form));
  if (!input.success) return { error: input.error.issues[0]?.message };
  const db = await supabase();
  const { error } = await db.from('settings').update(input.data).eq('id', true);
  if (error) return { error: 'No se pudo guardar.' };
  revalidatePath('/', 'layout');
  return { ok: 'Ajustes guardados.' };
}
