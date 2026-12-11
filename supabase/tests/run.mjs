// Corre las migraciones en un Postgres embebido (sin Docker) y prueba permisos y pedidos.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const db = new PGlite();

// Lo mínimo de Supabase que las migraciones dan por hecho.
await db.exec(`
  create role anon; create role authenticated;
  create schema auth; create schema storage;
  create table auth.users (id uuid primary key, raw_user_meta_data jsonb default '{}');
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit int, allowed_mime_types text[]);
  create table storage.objects (id serial, bucket_id text);
  alter table storage.objects enable row level security;
  grant usage on schema public, auth to anon, authenticated;
  -- Supabase concede todo por defecto: así probamos que la migración lo revoca.
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant execute on functions to anon, authenticated;
`);
const dir = new URL('../migrations/', import.meta.url);
for (const f of readdirSync(dir).sort()) await db.exec(readFileSync(new URL(f, dir), 'utf8'));

const [ADMIN, ANA, EVA] = [1, 2, 3].map((n) => `00000000-0000-0000-0000-00000000000${n}`);
await db.exec(`insert into auth.users (id) values ('${ADMIN}'), ('${ANA}'), ('${EVA}');
  update public.profiles set is_admin = true where id = '${ADMIN}';
  update public.products set stock = 5 where slug = 'cedar-court';`);

async function as(role, uid, sql, params) {
  await db.exec(`set role ${role}; set test.uid = '${uid ?? ''}';`);
  try {
    return (await db.query(sql, params)).rows;
  } finally {
    await db.exec('reset role; reset test.uid;');
  }
}
const customer = { name: 'Ana Perez', email: 'ana@example.com', phone: '0991234567', address: 'Av. Siempre Viva 1', city: 'Riobamba' };
const order = (role, uid, items, who = customer) =>
  as(role, uid, 'select public.create_order($1, $2) as r', [JSON.stringify(who), JSON.stringify(items)]).then((r) => r[0].r);
const stock = async () => (await db.query(`select stock from public.products where slug = 'cedar-court'`)).rows[0].stock;

// precios, envío y stock los calcula la base
const first = await order('authenticated', ANA, [{ slug: 'cedar-court', size: 's', qty: 1, price: 1 }]);
assert.deepEqual(first, { number: 1001, total_cents: 1680 + 600 });
assert.equal(await stock(), 4);
const guest = await order('anon', null, [{ slug: 'vanilla-boost', size: 'l', qty: 2 }]);
assert.equal(guest.total_cents, 7040, 'envío gratis sobre $50');

// entradas malas
await assert.rejects(order('anon', null, []), /empty/);
await assert.rejects(order('anon', null, [{ slug: 'cedar-court', size: 'm', qty: -3 }]), /between 1 and 99/);
await assert.rejects(order('anon', null, [{ slug: 'cedar-court', size: 'm', qty: 5 }, { slug: 'cedar-court', size: 'm', qty: -2 }]), /between 1 and 99/);
await assert.rejects(order('anon', null, [{ slug: 'cedar-court', size: 'xx', qty: 1 }]), /size/);
await assert.rejects(order('anon', null, [{ slug: 'cedar-court', size: 'm', qty: 3 }, { slug: 'cedar-court', size: 'l', qty: 2 }]), /Only/);
await assert.rejects(order('anon', null, [{ slug: 'cedar-court', size: 'm', qty: 1 }], { ...customer, email: 'x' }), /details/);
assert.equal(await stock(), 4, 'un pedido rechazado no toca el stock');
assert.equal((await db.query('select count(*)::int as n from public.orders')).rows[0].n, 2);

// cada quien ve solo lo suyo
assert.equal((await as('authenticated', ANA, 'select * from public.orders')).length, 1);
assert.equal((await as('authenticated', EVA, 'select * from public.orders')).length, 0);
assert.equal((await as('authenticated', EVA, 'select * from public.order_items')).length, 0);
assert.equal((await as('authenticated', ADMIN, 'select * from public.orders')).length, 2);
await assert.rejects(as('anon', null, 'select * from public.orders'), /permission denied/);

// nadie se salta las reglas
await assert.rejects(as('authenticated', ANA, 'update public.profiles set is_admin = true'), /permission denied/);
await assert.rejects(as('authenticated', ANA, 'update public.orders set total_cents = 1'), /permission denied/);
await assert.rejects(as('anon', null, 'update public.products set price_cents = 1'), /permission denied/);
await as('authenticated', ANA, 'update public.products set price_cents = 1');
await as('authenticated', ANA, 'update public.settings set shipping_cost = 0');
assert.equal((await db.query(`select min(price_cents) as m from public.products`)).rows[0].m, 2200);
assert.equal((await db.query(`select shipping_cost from public.settings`)).rows[0].shipping_cost, 600);
await assert.rejects(as('authenticated', ANA, `insert into public.products (slug, name, family, price_cents) values ('x', 'x', 'Fresh', 1)`), /row-level security/);
await assert.rejects(as('authenticated', ANA, `insert into storage.objects (bucket_id) values ('product-images')`), /row-level security|permission denied/);

// productos ocultos
await as('authenticated', ADMIN, `update public.products set active = false where slug = 'rain-layer'`);
assert.equal((await as('anon', null, 'select * from public.products')).length, 11);
assert.equal((await as('authenticated', ADMIN, 'select * from public.products')).length, 12);
await assert.rejects(order('anon', null, [{ slug: 'rain-layer', size: 'm', qty: 1 }]), /no longer available/);

// estados del pedido
const { id } = (await db.query('select id from public.orders where number = 1001')).rows[0];
const move = (uid, status) => as('authenticated', uid, 'select public.set_order_status($1, $2)', [id, status]);
await assert.rejects(move(ANA, 'paid'), /No autorizado/);
await assert.rejects(move(ADMIN, 'delivered'), /No se puede/);
await move(ADMIN, 'paid');
await move(ADMIN, 'cancelled');
assert.equal(await stock(), 5, 'cancelar devuelve el stock');
await assert.rejects(move(ADMIN, 'cancelled'), /No se puede/);

// límite por correo
for (let i = 0; i < 3; i++) await order('anon', null, [{ slug: 'fig-flex', size: 'm', qty: 1 }]);
await assert.rejects(order('anon', null, [{ slug: 'fig-flex', size: 'm', qty: 1 }]), /Too many/);

console.log('base de datos: ok');
