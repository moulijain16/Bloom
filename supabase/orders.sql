create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid not null references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null,
  phone text not null,
  address_line text not null,
  city text not null,
  state text not null,
  pin_code text not null,
  country text not null default 'India',
  payment_method text not null check (payment_method in ('cod', 'razorpay')),
  payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  razorpay_signature text,
  subtotal integer not null check (subtotal >= 0),
  shipping integer not null check (shipping >= 0),
  total integer not null check (total = subtotal + shipping),
  status text not null default 'placed'
    check (status in ('placed', 'packed', 'shipped', 'delivered', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_slug text not null,
  product_name text not null,
  image text,
  size text not null,
  color text not null,
  quantity integer not null check (quantity > 0),
  unit_price integer not null check (unit_price > 0),
  line_total integer not null check (line_total = quantity * unit_price)
);

create index if not exists orders_user_created_idx
  on public.orders (user_id, created_at desc);
create index if not exists order_items_order_idx
  on public.order_items (order_id);

create or replace function public.update_order_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke all on function public.update_order_updated_at() from public;

drop trigger if exists set_order_updated_at on public.orders;
create trigger set_order_updated_at
  before update on public.orders
  for each row execute function public.update_order_updated_at();

alter table public.orders enable row level security;
alter table public.order_items enable row level security;

revoke all on table public.orders, public.order_items
  from public, anon, authenticated;
grant select on table public.orders, public.order_items to authenticated;
grant update (status) on table public.orders to authenticated;
grant all on table public.orders, public.order_items to service_role;

drop policy if exists "Users read their own orders" on public.orders;
create policy "Users read their own orders"
  on public.orders for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Admins read all orders" on public.orders;
create policy "Admins read all orders"
  on public.orders for select
  to authenticated
  using (
    exists (
      select 1
      from public.profiles
      where id = (select auth.uid())
        and role = 'admin'
    )
  );

drop policy if exists "Admins update order status" on public.orders;
create policy "Admins update order status"
  on public.orders for update
  to authenticated
  using (
    exists (
      select 1
      from public.profiles
      where id = (select auth.uid())
        and role = 'admin'
    )
  )
  with check (
    exists (
      select 1
      from public.profiles
      where id = (select auth.uid())
        and role = 'admin'
    )
  );

drop policy if exists "Users read their own order items" on public.order_items;
create policy "Users read their own order items"
  on public.order_items for select
  to authenticated
  using (
    exists (
      select 1
      from public.orders
      where id = order_id
        and user_id = (select auth.uid())
    )
  );

drop policy if exists "Admins read all order items" on public.order_items;
create policy "Admins read all order items"
  on public.order_items for select
  to authenticated
  using (
    exists (
      select 1
      from public.orders
      where id = order_id
    )
    and exists (
      select 1
      from public.profiles
      where id = (select auth.uid())
        and role = 'admin'
    )
  );
