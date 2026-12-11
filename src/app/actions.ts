'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { safePath } from '@/lib/shop';
import { supabase } from '@/lib/supabase';

export type FormState = { error?: string; ok?: string };

const email = z.email('Enter a valid email.').max(120);
const password = z.string().min(8, 'Use at least 8 characters.').max(72, 'Password is too long.');
const appUrl = () => process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
const bad = (e: z.ZodError): FormState => ({ error: e.issues[0]?.message ?? 'Check your details.' });

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const input = z.object({ email, password: z.string().min(1, 'Enter your password.') }).safeParse(Object.fromEntries(form));
  if (!input.success) return bad(input.error);
  const db = await supabase();
  const { error } = await db.auth.signInWithPassword(input.data);
  if (error) return { error: 'Wrong email or password, or the email is not confirmed yet.' };
  revalidatePath('/', 'layout');
  redirect(safePath(form.get('next')));
}

export async function signUp(_: FormState, form: FormData): Promise<FormState> {
  const input = z
    .object({ name: z.string().trim().min(2, 'Enter your name.').max(80), email, password })
    .safeParse(Object.fromEntries(form));
  if (!input.success) return bad(input.error);
  const db = await supabase();
  const { data, error } = await db.auth.signUp({
    email: input.data.email,
    password: input.data.password,
    options: { data: { full_name: input.data.name }, emailRedirectTo: `${appUrl()}/auth/confirm` },
  });
  if (error) return { error: 'We could not create the account. Try signing in instead.' };
  if (!data.session) return { ok: 'Check your email to confirm your account.' };
  revalidatePath('/', 'layout');
  redirect(safePath(form.get('next')));
}

export async function requestReset(_: FormState, form: FormData): Promise<FormState> {
  const input = email.safeParse(form.get('email'));
  if (!input.success) return bad(input.error);
  const db = await supabase();
  await db.auth.resetPasswordForEmail(input.data, { redirectTo: `${appUrl()}/auth/confirm?next=/account/password` });
  // Misma respuesta exista o no la cuenta.
  return { ok: 'If that account exists, we sent a link to reset the password.' };
}

export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const input = password.safeParse(form.get('password'));
  if (!input.success) return bad(input.error);
  const db = await supabase();
  const { error } = await db.auth.updateUser({ password: input.data });
  return error ? { error: 'Could not change the password. Sign in again and retry.' } : { ok: 'Password changed.' };
}

export async function signOut() {
  const db = await supabase();
  await db.auth.signOut();
  revalidatePath('/', 'layout');
  redirect('/');
}

const orderSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(2, 'Enter your full name.').max(80),
    email,
    phone: z.string().trim().min(7, 'Enter a phone number.').max(20),
    address: z.string().trim().min(4, 'Enter your street address.').max(160),
    city: z.string().trim().min(2, 'Enter your city.').max(60),
    zip: z.string().trim().max(12),
  }),
  items: z
    .array(z.object({ slug: z.string().max(60), size: z.string().max(5), qty: z.int().min(1).max(99) }))
    .min(1, 'Your bag is empty.')
    .max(50),
});

export type OrderState = { error?: string; order?: { number: number; total_cents: number } };

export async function placeOrder(customer: unknown, items: unknown): Promise<OrderState> {
  const input = orderSchema.safeParse({ customer, items });
  if (!input.success) return { error: input.error.issues[0]?.message ?? 'Check your details.' };
  const db = await supabase();
  const { data, error } = await db.rpc('create_order', { p_customer: input.data.customer, p_items: input.data.items });
  if (error) {
    // P0001 = mensaje escrito por nosotros en la función; lo demás no se muestra.
    if (error.code === 'P0001') return { error: error.message };
    console.error('create_order', error.code);
    return { error: 'We could not save your order. Please try again.' };
  }
  revalidatePath('/', 'layout'); // el stock cambió
  return { order: data };
}
