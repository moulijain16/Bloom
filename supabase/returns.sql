alter table public.orders
  add column if not exists delivered_at timestamptz,
  add column if not exists refund_status text not null default 'none',
  add column if not exists cancellation_reason text;

alter table public.orders
  drop constraint if exists orders_refund_status_check;
alter table public.orders
  add constraint orders_refund_status_check
  check (refund_status in ('none', 'initiated', 'refunded'));

update public.orders
set delivered_at = updated_at
where status = 'delivered'
  and delivered_at is null;

create sequence if not exists public.order_number_seq start with 1001;
select setval(
  'public.order_number_seq',
  greatest(
    coalesce(
      (
        select max(substring(order_number from '^BLM-([0-9]+)$')::bigint)
        from public.orders
        where order_number ~ '^BLM-[0-9]{1,6}$'
      ),
      1000
    ),
    1000
  ),
  true
);

create or replace function public.next_order_number()
returns text
language sql
security definer
set search_path = ''
as $$
  select 'BLM-' || nextval('public.order_number_seq'::regclass)::text;
$$;

revoke all on function public.next_order_number() from public, anon, authenticated;
grant execute on function public.next_order_number() to service_role;
revoke all on sequence public.order_number_seq from public, anon, authenticated;
grant usage, select on sequence public.order_number_seq to service_role;

create unique index if not exists order_items_id_order_unique
  on public.order_items (id, order_id);

create table if not exists public.return_requests (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null,
  order_item_id uuid not null,
  type text not null check (type in ('return', 'exchange')),
  reason text not null,
  details text not null default '',
  new_size text,
  new_color text,
  upi_id text,
  status text not null default 'requested'
    check (
      status in (
        'requested',
        'approved',
        'picked_up',
        'received',
        'refunded',
        'new_item_shipped',
        'completed'
      )
    ),
  created_at timestamptz not null default now(),
  constraint return_requests_order_item_match
    foreign key (order_item_id, order_id)
    references public.order_items (id, order_id)
    on delete cascade
);

create index if not exists return_requests_order_idx
  on public.return_requests (order_id, created_at desc);
create index if not exists return_requests_item_idx
  on public.return_requests (order_item_id);

alter table public.return_requests enable row level security;
revoke all on table public.return_requests from public, anon, authenticated;
grant select, insert on table public.return_requests to authenticated;
grant update (status) on table public.return_requests to authenticated;
grant all on table public.return_requests to service_role;

drop policy if exists "Users read their own return requests"
  on public.return_requests;
create policy "Users read their own return requests"
  on public.return_requests for select
  to authenticated
  using (
    exists (
      select 1
      from public.orders
      where id = return_requests.order_id
        and user_id = (select auth.uid())
    )
  );

drop policy if exists "Admins read all return requests"
  on public.return_requests;
create policy "Admins read all return requests"
  on public.return_requests for select
  to authenticated
  using (
    exists (
      select 1
      from public.profiles
      where id = (select auth.uid())
        and role = 'admin'
    )
  );

drop policy if exists "Users create their own return requests"
  on public.return_requests;
create policy "Users create their own return requests"
  on public.return_requests for insert
  to authenticated
  with check (
    status = 'requested'
    and exists (
      select 1
      from public.orders
      where id = return_requests.order_id
        and user_id = (select auth.uid())
        and status = 'delivered'
        and delivered_at >= now() - interval '7 days'
        and delivered_at <= now()
    )
    and exists (
      select 1
      from public.order_items
      where id = return_requests.order_item_id
        and order_id = return_requests.order_id
    )
  );

drop policy if exists "Admins update return request status"
  on public.return_requests;
create policy "Admins update return request status"
  on public.return_requests for update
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

create or replace function public.advance_return_request(
  p_request_id uuid,
  p_next_status text,
  p_actor uuid
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  request_row public.return_requests%rowtype;
  expected_status text;
begin
  if not exists (
    select 1
    from public.profiles
    where id = p_actor
      and role = 'admin'
  ) then
    raise exception 'Admin access is required';
  end if;

  select *
  into request_row
  from public.return_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception 'Return request not found';
  end if;

  if request_row.type = 'return' then
    expected_status := case request_row.status
      when 'requested' then 'approved'
      when 'approved' then 'picked_up'
      when 'picked_up' then 'received'
      when 'received' then 'refunded'
      else null
    end;
  else
    expected_status := case request_row.status
      when 'requested' then 'approved'
      when 'approved' then 'picked_up'
      when 'picked_up' then 'new_item_shipped'
      when 'new_item_shipped' then 'completed'
      else null
    end;
  end if;

  if expected_status is null or p_next_status <> expected_status then
    raise exception 'Invalid next return status';
  end if;

  update public.return_requests
  set status = p_next_status
  where id = request_row.id;

  if request_row.type = 'return' and p_next_status = 'refunded' then
    update public.orders
    set refund_status = 'refunded'
    where id = request_row.order_id;
  end if;

  return p_next_status;
end;
$$;

revoke all on function public.advance_return_request(uuid, text, uuid)
  from public, anon, authenticated;
grant execute on function public.advance_return_request(uuid, text, uuid)
  to service_role;
