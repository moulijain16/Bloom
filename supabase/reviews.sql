create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  title text,
  comment text,
  reviewer_name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reviews_one_per_user_per_product unique (product_id, user_id),
  constraint reviews_title_length check (title is null or char_length(title) <= 100),
  constraint reviews_comment_length check (comment is null or char_length(comment) <= 1000)
);

create index if not exists reviews_product_created_idx
  on public.reviews (product_id, created_at desc);

alter table public.reviews enable row level security;
revoke all on table public.reviews from public, anon, authenticated;
grant select on table public.reviews to anon, authenticated;
grant insert, update, delete on table public.reviews to authenticated;
grant all on table public.reviews to service_role;

drop policy if exists "Anyone can read product reviews" on public.reviews;
create policy "Anyone can read product reviews"
  on public.reviews for select
  to anon, authenticated
  using (true);

drop policy if exists "Users create their own product reviews" on public.reviews;
create policy "Users create their own product reviews"
  on public.reviews for insert
  to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "Users update their own product reviews" on public.reviews;
create policy "Users update their own product reviews"
  on public.reviews for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "Users delete their own product reviews" on public.reviews;
create policy "Users delete their own product reviews"
  on public.reviews for delete
  to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.update_review_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke all on function public.update_review_updated_at() from public, anon, authenticated;

drop trigger if exists set_review_updated_at on public.reviews;
create trigger set_review_updated_at
  before update on public.reviews
  for each row execute function public.update_review_updated_at();
