-- SOJ COLIBRI · tablas, permisos (RLS) y funciones.
-- Todo el dinero va en centavos enteros.

create table public.settings (
  id boolean primary key default true check (id), -- una sola fila
  contact_email text not null default '',
  payment_instructions text not null default 'We reply to your order with how to pay.'
    check (length(payment_instructions) <= 1000),
  free_shipping_from int not null default 5000 check (free_shipping_from >= 0),
  shipping_cost int not null default 600 check (shipping_cost >= 0)
);

create table public.sizes (
  id text primary key,
  label text not null,
  factor_bps int not null check (factor_bps > 0), -- 10000 = precio base
  sort int not null default 0
);

create table public.products (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 60),
  name text not null check (length(name) between 1 and 60),
  family text not null check (family in ('Fresh', 'Woody', 'Sweet', 'Floral')),
  price_cents int not null check (price_cents between 1 and 10000000),
  wax text not null default '#f3e2b8' check (wax ~ '^#[0-9a-fA-F]{6}$'),
  bg text not null default '#f0ece4' check (bg ~ '^#[0-9a-fA-F]{6}$'),
  style text not null default 'jar' check (style in ('jar', 'tin', 'pillar')),
  tag text not null default '' check (tag in ('', 'new', 'best')),
  notes text not null default '' check (length(notes) <= 200),
  about text not null default '' check (length(about) <= 600),
  image_url text check (image_url is null or image_url ~ '^https?://'),
  stock int check (stock >= 0), -- null = sin control de stock
  active boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity (start with 1001) unique,
  user_id uuid references auth.users (id) on delete set null,
  status text not null default 'new'
    check (status in ('new', 'paid', 'shipped', 'delivered', 'cancelled')),
  name text not null,
  email text not null,
  phone text not null,
  address text not null,
  city text not null,
  zip text not null default '',
  subtotal_cents int not null check (subtotal_cents >= 0),
  shipping_cents int not null check (shipping_cents >= 0),
  total_cents int not null check (total_cents >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_user_idx on public.orders (user_id);
create index orders_status_idx on public.orders (status, created_at desc);
create index orders_email_idx on public.orders (email, created_at);

create table public.order_items (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  product_slug text not null references public.products (slug) on update cascade,
  product_name text not null, -- copia: el pedido no cambia si cambia el catálogo
  size_id text not null,
  size_label text not null,
  unit_cents int not null check (unit_cents >= 0),
  qty int not null check (qty between 1 and 99),
  stock_taken boolean not null default false -- para devolver solo lo que se descontó
);
create index order_items_order_idx on public.order_items (order_id);

-- ---------- funciones ----------

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and is_admin)
$$;

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 80));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Única forma de crear un pedido. El navegador solo dice QUÉ quiere; precios, envío y stock salen de aquí.
create function public.create_order(p_customer jsonb, p_items jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_name text := trim(coalesce(p_customer ->> 'name', ''));
  v_email text := lower(trim(coalesce(p_customer ->> 'email', '')));
  v_phone text := trim(coalesce(p_customer ->> 'phone', ''));
  v_address text := trim(coalesce(p_customer ->> 'address', ''));
  v_city text := trim(coalesce(p_customer ->> 'city', ''));
  v_zip text := trim(coalesce(p_customer ->> 'zip', ''));
  v_order public.orders;
  v_settings public.settings;
  v_product public.products;
  v_size public.sizes;
  v_line record;
  v_unit int;
  v_subtotal int := 0;
  v_shipping int;
begin
  if length(v_name) not between 2 and 80
    or length(v_email) > 120 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
    or length(v_phone) not between 7 and 20
    or length(v_address) not between 4 and 160
    or length(v_city) not between 2 and 60
    or length(v_zip) > 12 then
    raise exception 'Check your details and try again.';
  end if;
  if jsonb_typeof(p_items) is distinct from 'array'
    or jsonb_array_length(p_items) not between 1 and 50 then
    raise exception 'Your bag is empty.';
  end if;

  -- Freno al abuso: sin esto cualquiera podría vaciar el stock con pedidos falsos.
  -- shortcut: límite por correo y global, añadir captcha (Turnstile) si llega spam.
  perform pg_advisory_xact_lock(hashtext('create_order'));
  if (select count(*) from public.orders where email = v_email and created_at > now() - interval '1 hour') >= 5
    or (select count(*) from public.orders where created_at > now() - interval '1 hour') >= 100 then
    raise exception 'Too many orders in a short time. Please try again later.';
  end if;

  select * into strict v_settings from public.settings;

  insert into public.orders (user_id, name, email, phone, address, city, zip, subtotal_cents, shipping_cents, total_cents)
  values ((select auth.uid()), v_name, v_email, v_phone, v_address, v_city, v_zip, 0, 0, 0)
  returning * into v_order;

  for v_line in
    select i ->> 'slug' as slug, i ->> 'size' as size, sum((i ->> 'qty')::int) as qty, min((i ->> 'qty')::int) as min_qty
    from jsonb_array_elements(p_items) i
    group by 1, 2
    order by 1, 2 -- mismo orden de bloqueo siempre: evita interbloqueos
  loop
    if v_line.qty is null or v_line.min_qty < 1 or v_line.qty > 99 then
      raise exception 'Quantities must be between 1 and 99.';
    end if;
    select * into v_product from public.products where slug = v_line.slug and active for update;
    if not found then
      raise exception 'A candle in your bag is no longer available.';
    end if;
    select * into v_size from public.sizes where id = v_line.size;
    if not found then
      raise exception 'That size is not available.';
    end if;
    if v_product.stock is not null then
      if v_product.stock < v_line.qty then
        raise exception 'Only % left of %.', v_product.stock, v_product.name;
      end if;
      update public.products set stock = stock - v_line.qty where slug = v_product.slug;
    end if;
    v_unit := (v_product.price_cents::bigint * v_size.factor_bps + 5000) / 10000;
    v_subtotal := v_subtotal + v_unit * v_line.qty;
    insert into public.order_items (order_id, product_slug, product_name, size_id, size_label, unit_cents, qty, stock_taken)
    values (v_order.id, v_product.slug, v_product.name, v_size.id, v_size.label, v_unit, v_line.qty, v_product.stock is not null);
  end loop;

  v_shipping := case when v_subtotal >= v_settings.free_shipping_from then 0 else v_settings.shipping_cost end;
  update public.orders
  set subtotal_cents = v_subtotal, shipping_cents = v_shipping, total_cents = v_subtotal + v_shipping
  where id = v_order.id;

  return jsonb_build_object('number', v_order.number, 'total_cents', v_subtotal + v_shipping);
end $$;

-- new → paid → shipped → delivered. Se puede cancelar antes de entregar (devuelve stock).
create function public.set_order_status(p_order uuid, p_status text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_current text;
begin
  if not public.is_admin() then
    raise exception 'No autorizado.' using errcode = '42501';
  end if;
  select status into v_current from public.orders where id = p_order for update;
  if not found then
    raise exception 'El pedido no existe.';
  end if;
  if not (
    (v_current = 'new' and p_status in ('paid', 'cancelled'))
    or (v_current = 'paid' and p_status in ('shipped', 'cancelled'))
    or (v_current = 'shipped' and p_status in ('delivered', 'cancelled'))
  ) then
    raise exception 'No se puede pasar de % a %.', v_current, p_status;
  end if;
  if p_status = 'cancelled' then
    update public.products p set stock = p.stock + i.qty
    from (
      select product_slug, sum(qty) as qty from public.order_items
      where order_id = p_order and stock_taken group by product_slug
    ) i
    where p.slug = i.product_slug and p.stock is not null;
  end if;
  update public.orders set status = p_status, updated_at = now() where id = p_order;
end $$;

-- ---------- seguridad ----------

alter table public.settings enable row level security;
alter table public.sizes enable row level security;
alter table public.products enable row level security;
alter table public.profiles enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Se parte de cero y se concede solo lo necesario.
revoke all on public.settings, public.sizes, public.products, public.profiles, public.orders, public.order_items
  from anon, authenticated;
grant select on public.settings, public.sizes, public.products to anon, authenticated;
grant update on public.settings to authenticated;
grant insert, update on public.products to authenticated;
grant select on public.profiles, public.orders, public.order_items to authenticated;

revoke execute on function public.is_admin(), public.handle_new_user(), public.create_order(jsonb, jsonb), public.set_order_status(uuid, text)
  from public, anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.create_order(jsonb, jsonb) to anon, authenticated;
grant execute on function public.set_order_status(uuid, text) to authenticated;

create policy "ajustes visibles" on public.settings for select using (true);
create policy "admin edita ajustes" on public.settings for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "tallas visibles" on public.sizes for select using (true);

create policy "productos activos visibles" on public.products for select
  using (active or (select public.is_admin()));
create policy "admin crea productos" on public.products for insert to authenticated
  with check ((select public.is_admin()));
create policy "admin edita productos" on public.products for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "perfil propio" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

create policy "pedidos propios" on public.orders for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "lineas de pedidos propios" on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id)); -- hereda la política de orders
