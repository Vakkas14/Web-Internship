begin;

-- 1. Storage policies for replacing/reading/deleting media in storefront-media
--    (Upsert requires INSERT + SELECT + UPDATE)
create policy storefront_media_read on storage.objects
for select to anon, authenticated
using (bucket_id = 'storefront-media');

create policy storefront_media_update on storage.objects
for update to authenticated
using (
  bucket_id = 'storefront-media'
  and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or (select storefront_private.has_role('admin'))
  )
)
with check (
  bucket_id = 'storefront-media'
  and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or (select storefront_private.has_role('admin'))
  )
);

create policy storefront_media_delete on storage.objects
for delete to authenticated
using (
  bucket_id = 'storefront-media'
  and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or (select storefront_private.has_role('admin'))
  )
);

-- 2. updated_at columns and trigger
alter table public.profiles add column if not exists updated_at timestamptz not null default now();
alter table public.categories add column if not exists updated_at timestamptz not null default now();
alter table public.products add column if not exists updated_at timestamptz not null default now();
alter table public.orders add column if not exists updated_at timestamptz not null default now();
alter table public.announcements add column if not exists updated_at timestamptz not null default now();

create or replace function storefront_private.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function storefront_private.set_updated_at();

drop trigger if exists categories_set_updated_at on public.categories;
create trigger categories_set_updated_at before update on public.categories
for each row execute function storefront_private.set_updated_at();

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at before update on public.products
for each row execute function storefront_private.set_updated_at();

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at before update on public.orders
for each row execute function storefront_private.set_updated_at();

drop trigger if exists announcements_set_updated_at on public.announcements;
create trigger announcements_set_updated_at before update on public.announcements
for each row execute function storefront_private.set_updated_at();

-- 3. Admin audit log table
create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles on delete set null,
  action text not null check (length(btrim(action)) between 1 and 120),
  entity_type text not null check (length(btrim(entity_type)) between 1 and 80),
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists admin_audit_logs_actor_idx on public.admin_audit_logs (actor_id, created_at desc);
create index if not exists admin_audit_logs_entity_idx on public.admin_audit_logs (entity_type, entity_id);

alter table public.admin_audit_logs enable row level security;
revoke all on public.admin_audit_logs from public, anon, authenticated;
grant select on public.admin_audit_logs to authenticated;
grant insert on public.admin_audit_logs to service_role;

create policy admin_audit_logs_read on public.admin_audit_logs
for select to authenticated
using ((select storefront_private.has_role('admin')));

-- 4. Newsletter subscribers table
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (length(btrim(email)) between 3 and 254),
  created_at timestamptz not null default now()
);

alter table public.newsletter_subscribers enable row level security;
revoke all on public.newsletter_subscribers from public, anon, authenticated;
grant insert (email) on public.newsletter_subscribers to anon, authenticated;
grant select, delete on public.newsletter_subscribers to authenticated;

create policy newsletter_subscribe on public.newsletter_subscribers
for insert to anon, authenticated
with check (length(btrim(email)) between 3 and 254);

create policy newsletter_admin_manage on public.newsletter_subscribers
for all to authenticated
using ((select storefront_private.has_role('admin')))
with check ((select storefront_private.has_role('admin')));

commit;
