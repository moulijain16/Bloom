alter table public.reviews
  add column if not exists photo_paths text[] not null default '{}';

alter table public.reviews
  drop constraint if exists reviews_photo_paths_limit;
alter table public.reviews
  add constraint reviews_photo_paths_limit
  check (cardinality(photo_paths) <= 3);

create or replace function public.validate_review_photo_paths()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if cardinality(new.photo_paths) > 3 then
    raise exception 'A review can have at most three photos.';
  end if;

  if exists (
    select 1
    from unnest(new.photo_paths) as photos(path)
    where split_part(photos.path, '/', 1) <> auth.uid()::text
      or split_part(photos.path, '/', 2) !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|png|webp)$'
      or array_length(string_to_array(photos.path, '/'), 1) <> 2
  ) then
    raise exception 'Review photos must be stored in your own folder.';
  end if;

  return new;
end;
$$;

revoke all on function public.validate_review_photo_paths() from public, anon, authenticated;

drop trigger if exists validate_review_photo_paths on public.reviews;
create trigger validate_review_photo_paths
  before insert or update of photo_paths on public.reviews
  for each row execute function public.validate_review_photo_paths();

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'review-photos',
  'review-photos',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = true,
    file_size_limit = 2097152,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "Users can list their own review photos" on storage.objects;
create policy "Users can list their own review photos"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'review-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users can upload their own review photos" on storage.objects;
create policy "Users can upload their own review photos"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'review-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and name ~* '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(jpg|png|webp)$'
  );

drop policy if exists "Users can delete their own review photos" on storage.objects;
create policy "Users can delete their own review photos"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'review-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
