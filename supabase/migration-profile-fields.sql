alter table public.profiles
  add column if not exists first_name text,
  add column if not exists last_name text,
  add column if not exists phone text,
  add column if not exists alt_mobile text,
  add column if not exists address text,
  add column if not exists city text,
  add column if not exists postal_code text,
  add column if not exists country text not null default 'India',
  add column if not exists state text;

alter table public.profiles enable row level security;

drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

revoke all on table public.profiles from public, anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (
  first_name,
  last_name,
  phone,
  alt_mobile,
  address,
  city,
  postal_code,
  country,
  state
) on table public.profiles to authenticated;

create or replace function public.sync_profile_full_name()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.full_name := btrim(
    concat_ws(
      ' ',
      nullif(btrim(coalesce(new.first_name, '')), ''),
      nullif(btrim(coalesce(new.last_name, '')), '')
    )
  );
  return new;
end;
$$;

revoke all on function public.sync_profile_full_name() from public;

drop trigger if exists sync_profile_full_name on public.profiles;
create trigger sync_profile_full_name
  before insert or update of first_name, last_name on public.profiles
  for each row execute function public.sync_profile_full_name();

create or replace function public.prevent_profile_role_change_by_non_admin()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
    and auth.uid() is not null
    and not exists (
      select 1
      from public.profiles
      where id = auth.uid()
        and role = 'admin'
    )
  then
    raise exception 'Only admins can change a profile role';
  end if;

  return new;
end;
$$;

revoke all on function public.prevent_profile_role_change_by_non_admin() from public;

drop trigger if exists prevent_profile_role_change_by_non_admin on public.profiles;
create trigger prevent_profile_role_change_by_non_admin
  before update of role on public.profiles
  for each row execute function public.prevent_profile_role_change_by_non_admin();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  signup_metadata jsonb := new.raw_user_meta_data;
  signup_first_name text := btrim(coalesce(signup_metadata ->> 'first_name', ''));
  signup_last_name text := btrim(coalesce(signup_metadata ->> 'last_name', ''));
begin
  insert into public.profiles (
    id,
    first_name,
    last_name,
    full_name,
    email,
    phone,
    alt_mobile,
    address,
    city,
    postal_code,
    country,
    state,
    role
  )
  values (
    new.id,
    signup_first_name,
    signup_last_name,
    btrim(concat_ws(
      ' ',
      nullif(signup_first_name, ''),
      nullif(signup_last_name, '')
    )),
    coalesce(new.email, ''),
    nullif(btrim(coalesce(signup_metadata ->> 'phone', '')), ''),
    nullif(btrim(coalesce(signup_metadata ->> 'alt_mobile', '')), ''),
    nullif(btrim(coalesce(signup_metadata ->> 'address', '')), ''),
    nullif(btrim(coalesce(signup_metadata ->> 'city', '')), ''),
    nullif(btrim(coalesce(signup_metadata ->> 'postal_code', '')), ''),
    coalesce(nullif(btrim(signup_metadata ->> 'country'), ''), 'India'),
    nullif(btrim(coalesce(signup_metadata ->> 'state', '')), ''),
    'customer'
  );
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
