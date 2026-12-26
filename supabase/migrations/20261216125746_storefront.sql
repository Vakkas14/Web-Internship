begin;
create schema storefront_private;
revoke all on schema storefront_private from public;

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null,
  email text not null,
  is_admin boolean not null default false,
  is_seller boolean not null default false,
  seller_info jsonb,
  created_at timestamptz not null default now()
);
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text not null default '',
  image_url text,
  is_active boolean not null default true
);
create table public.products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid references public.profiles on delete set null,
  category_id uuid references public.categories on delete set null,
  name text not null,
  brand text not null default '',
  image_url text not null,
  model_url text,
  description text not null default '',
  price numeric(12,2) not null check (price >= 0 and price < 'Infinity'::numeric),
  count_in_stock integer not null check (count_in_stock >= 0),
  rating numeric(3,2) not null default 0 check (rating between 0 and 5),
  num_reviews integer not null default 0 check (num_reviews >= 0),
  created_at timestamptz not null default now()
);
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products on delete cascade,
  user_id uuid references public.profiles on delete set null default auth.uid(),
  reviewer_name text not null default '',
  rating integer not null check (rating between 1 and 5),
  comment text not null check (length(comment) between 1 and 2000),
  created_at timestamptz not null default now(),
  unique (product_id, user_id)
);
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles on delete set null,
  checkout_id uuid,
  unique (user_id, checkout_id),
  shipping_address jsonb not null,
  payment_method text not null check (payment_method = 'PayPal'),
  payment_result jsonb,
  items_price numeric(16,2) not null check (items_price >= 0),
  tax_price numeric(16,2) not null check (tax_price >= 0),
  shipping_price numeric(16,2) not null check (shipping_price >= 0),
  total_price numeric(16,2) generated always as (items_price + tax_price + shipping_price) stored,
  paid_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz not null default now(),
  check (delivered_at is null or paid_at is not null)
);
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders on delete cascade,
  product_id uuid references public.products on delete set null,
  seller_id uuid references public.profiles on delete set null,
  name text not null,
  image_url text not null,
  qty integer not null check (qty > 0),
  price numeric(12,2) not null check (price >= 0)
);
create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  message text not null,
  type text not null default 'announcement' check (type in ('sale', 'announcement')),
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index one_active_announcement on public.announcements (is_active) where is_active;
create index products_category_idx on public.products (category_id);
create index products_seller_idx on public.products (seller_id);
create index reviews_user_idx on public.reviews (user_id);
create index orders_user_idx on public.orders (user_id);
create index order_items_order_idx on public.order_items (order_id);
create index order_items_product_idx on public.order_items (product_id);
create index order_items_seller_idx on public.order_items (seller_id, order_id);

create function storefront_private.sync_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name, email)
  values (new.id, left(coalesce(nullif(new.raw_user_meta_data->>'name', ''), split_part(new.email, '@', 1)), 100), new.email)
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;
create trigger sync_storefront_profile after insert or update of email on auth.users
for each row when (new.email is not null) execute function storefront_private.sync_profile();
insert into public.profiles (id, name, email)
select id, left(coalesce(nullif(raw_user_meta_data->>'name', ''), split_part(email, '@', 1)), 100), email
from auth.users where email is not null on conflict (id) do nothing;

create function storefront_private.has_role(required_role text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = (select auth.uid())
    and case required_role when 'admin' then p.is_admin when 'seller' then p.is_seller else false end);
$$;
create function storefront_private.seller_has_order(target uuid, whole_order boolean default false)
returns boolean language sql stable security definer set search_path = '' as $$
  select storefront_private.has_role('seller') and exists (
    select 1 from public.order_items where order_id = target and seller_id = (select auth.uid())
  ) and (not whole_order or not exists (
    select 1 from public.order_items where order_id = target and seller_id is distinct from (select auth.uid())
  ));
$$;

create function storefront_private.prepare_review() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    perform 1 from public.products where id = old.product_id for update;
    return old;
  end if;
  perform 1 from public.products where id = new.product_id for update;
  select name into new.reviewer_name from public.profiles where id = new.user_id;
  new.reviewer_name := coalesce(new.reviewer_name, 'Customer');
  return new;
end;
$$;
create function storefront_private.refresh_product_rating() returns trigger
language plpgsql security definer set search_path = '' as $$
declare target uuid := coalesce(new.product_id, old.product_id);
begin
  update public.products
  set (rating, num_reviews) = (
    select coalesce(avg(rating), 0), count(*) from public.reviews where product_id = target
  ) where id = target;
  return null;
end;
$$;
create trigger prepare_review before insert or delete or update of rating on public.reviews
for each row execute function storefront_private.prepare_review();
create trigger refresh_product_rating after insert or delete or update of rating on public.reviews
for each row execute function storefront_private.refresh_product_rating();

create function storefront_private.place_order(items jsonb, address jsonb, method text, checkout_id uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  buyer uuid := auth.uid();
  new_order uuid := gen_random_uuid();
  line record;
  product public.products%rowtype;
  subtotal numeric(16,2) := 0;
begin
  if buyer is null then raise sqlstate '42501' using message = 'Sign in to place an order'; end if;
  if jsonb_typeof(items) is distinct from 'array' or method is distinct from 'PayPal'
     or jsonb_typeof(address) is distinct from 'object' then
    raise sqlstate '22023' using message = 'Invalid checkout data';
  end if;
  if jsonb_array_length(items) not between 1 and 100
     or exists (
       select 1 from unnest(array['address','city','postalCode','country']) as field(key)
       where jsonb_typeof(address->field.key) is distinct from 'string'
         or length(btrim(address->>field.key)) not between 1 and 200
     ) then
    raise sqlstate '22023' using message = 'Invalid cart or shipping address';
  end if;
  if exists (select 1 from jsonb_to_recordset(items) as l(product uuid, qty integer)
             where l.product is null or l.qty is null or l.qty not between 1 and 1000) then
    raise sqlstate '22023' using message = 'Invalid order item';
  end if;

  insert into public.orders (id, user_id, checkout_id, shipping_address, payment_method, items_price, tax_price, shipping_price)
  values (new_order, buyer, checkout_id, jsonb_build_object('address', address->>'address', 'city', address->>'city',
    'postalCode', address->>'postalCode', 'country', address->>'country'), method, 0, 0, 0)
  on conflict on constraint orders_user_id_checkout_id_key do nothing;
  if not found then
    return (select o.id from public.orders o where o.user_id = buyer and o.checkout_id = place_order.checkout_id);
  end if;

  -- Acquire inventory locks in product order so concurrent checkouts use the same lock order.
  for line in select l.product, sum(l.qty)::integer as qty
      from jsonb_to_recordset(items) as l(product uuid, qty integer)
      group by l.product order by l.product loop
    update public.products set count_in_stock = count_in_stock - line.qty
    where id = line.product and count_in_stock >= line.qty
    returning * into product;
    if not found then raise sqlstate 'PT409' using message = 'An item is unavailable in the requested quantity'; end if;
    insert into public.order_items (order_id, product_id, seller_id, name, image_url, qty, price)
    values (new_order, product.id, product.seller_id, product.name, product.image_url, line.qty, product.price);
    subtotal := subtotal + product.price * line.qty;
  end loop;

  update public.orders set items_price = subtotal, tax_price = round(subtotal * 0.15, 2),
    shipping_price = case when subtotal > 100 then 0 else 10 end where id = new_order;
  return new_order;
end;
$$;
create function public.place_order(items jsonb, address jsonb, method text, checkout_id uuid) returns uuid
language sql security invoker set search_path = '' as $$
  select storefront_private.place_order(items, address, method, checkout_id);
$$;

create function public.save_announcement(target uuid, headline text, body text, kind text, active boolean)
returns public.announcements language plpgsql security invoker set search_path = '' as $$
declare result public.announcements;
begin
  if not storefront_private.has_role('admin') then raise sqlstate '42501' using message = 'Admin access required'; end if;
  perform pg_advisory_xact_lock(103971287);
  if target is not null and not exists (select 1 from public.announcements where id = target) then
    raise sqlstate 'PT404' using message = 'Announcement not found';
  end if;
  if active then
    update public.announcements set is_active = false where is_active and id is distinct from target;
  end if;
  if target is null then
    insert into public.announcements (title, message, type, is_active)
    values (headline, body, coalesce(kind, 'announcement'), coalesce(active, false)) returning * into result;
  else
    update public.announcements set title = coalesce(headline, title), message = coalesce(body, message),
      type = coalesce(kind, type), is_active = coalesce(active, is_active)
      where id = target returning * into result;
  end if;
  return result;
end;
$$;

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.reviews enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.announcements enable row level security;

create policy profile_read on public.profiles for select to authenticated
using (id = (select auth.uid()) or (select storefront_private.has_role('admin')));
create policy profile_edit on public.profiles for update to authenticated
using (id = (select auth.uid()) or (select storefront_private.has_role('admin')))
with check (id = (select auth.uid()) or (select storefront_private.has_role('admin')));
create policy category_read on public.categories for select to anon, authenticated using (true);
create policy category_admin on public.categories for all to authenticated
using ((select storefront_private.has_role('admin'))) with check ((select storefront_private.has_role('admin')));
create policy product_read on public.products for select to anon, authenticated using (true);
create policy product_manage on public.products for all to authenticated
using ((select storefront_private.has_role('admin')) or
  (seller_id = (select auth.uid()) and (select storefront_private.has_role('seller'))))
with check ((select storefront_private.has_role('admin')) or
  (seller_id = (select auth.uid()) and (select storefront_private.has_role('seller'))));
create policy review_read on public.reviews for select to anon, authenticated using (true);
create policy review_create on public.reviews for insert to authenticated with check (user_id = (select auth.uid()));
create policy review_edit on public.reviews for update to authenticated
using (user_id = (select auth.uid()) or (select storefront_private.has_role('admin')))
with check (user_id = (select auth.uid()) or (select storefront_private.has_role('admin')));
create policy review_delete on public.reviews for delete to authenticated
using (user_id = (select auth.uid()) or (select storefront_private.has_role('admin')));
create policy order_read on public.orders for select to authenticated
using (user_id = (select auth.uid()) or (select storefront_private.has_role('admin'))
  or storefront_private.seller_has_order(id));
create policy order_admin_update on public.orders for update to authenticated
using ((select storefront_private.has_role('admin'))) with check ((select storefront_private.has_role('admin')));
create policy order_item_read on public.order_items for select to authenticated
using ((select storefront_private.has_role('admin'))
  or (seller_id = (select auth.uid()) and (select storefront_private.has_role('seller')))
  or exists (select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid())));
create policy announcement_read on public.announcements for select to anon, authenticated
using (is_active or (select storefront_private.has_role('admin')));
create policy announcement_admin on public.announcements for all to authenticated
using ((select storefront_private.has_role('admin'))) with check ((select storefront_private.has_role('admin')));

create function storefront_private.deliver_order(target uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or not (storefront_private.has_role('admin') or storefront_private.seller_has_order(target, true)) then
    raise sqlstate '42501' using message = 'Only an admin or the seller of the full order can mark it delivered';
  end if;
  update public.orders set delivered_at = coalesce(delivered_at, now()) where id = target and paid_at is not null;
  if not found then raise sqlstate 'PT409' using message = 'A paid order is required'; end if;
  return target;
end;
$$;
create function public.deliver_order(target uuid) returns uuid
language sql security invoker set search_path = '' as $$
  select storefront_private.deliver_order(target);
$$;

revoke all on public.profiles, public.categories, public.products, public.reviews, public.orders,
  public.order_items, public.announcements from anon, authenticated, public;
grant select on public.categories, public.products, public.reviews, public.announcements to anon, authenticated;
grant select on public.profiles, public.orders, public.order_items to authenticated;
grant update (name) on public.profiles to authenticated;
grant insert, update, delete on public.categories, public.announcements to authenticated;
grant insert (seller_id, category_id, name, brand, image_url, model_url, description, price, count_in_stock),
  update (category_id, name, brand, image_url, model_url, description, price, count_in_stock),
  delete on public.products to authenticated;
grant insert (product_id, rating, comment), update (rating, comment), delete on public.reviews to authenticated;
grant update (paid_at, payment_result, delivered_at) on public.orders to authenticated;
grant all on public.profiles, public.categories, public.products, public.reviews, public.orders,
  public.order_items, public.announcements to service_role;
revoke execute on all functions in schema storefront_private from public, anon, authenticated;
grant usage on schema storefront_private to anon, authenticated;
grant execute on function storefront_private.has_role(text) to anon, authenticated;
grant execute on function storefront_private.seller_has_order(uuid, boolean),
  storefront_private.place_order(jsonb, jsonb, text, uuid), storefront_private.deliver_order(uuid) to authenticated;
revoke execute on function public.place_order(jsonb, jsonb, text, uuid), public.deliver_order(uuid),
  public.save_announcement(uuid, text, text, text, boolean) from public, anon;
grant execute on function public.place_order(jsonb, jsonb, text, uuid), public.deliver_order(uuid),
  public.save_announcement(uuid, text, text, text, boolean) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('storefront-media', 'storefront-media', true, 20971520,
  array['image/jpeg', 'image/png', 'image/webp', 'model/gltf-binary']);
create policy storefront_media_create on storage.objects for insert to authenticated
with check (bucket_id = 'storefront-media' and (storage.foldername(name))[1] = (select auth.uid())::text
  and ((select storefront_private.has_role('seller')) or (select storefront_private.has_role('admin'))));
create function public.can_deliver_order(target uuid) returns boolean
language sql stable security invoker set search_path = '' as $$
  select storefront_private.has_role('admin') or storefront_private.seller_has_order(target, true);
$$;
create function public.admin_dashboard() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'totalUsers', (select count(*) from public.profiles),
    'totalProducts', (select count(*) from public.products),
    'totalOrders', (select count(*) from public.orders),
    'totalSales', (select coalesce(sum(total_price), 0) from public.orders),
    'dailySales', (select coalesce(jsonb_agg(jsonb_build_object('_id', day, 'sales', sales) order by day), '[]'::jsonb)
      from (select (created_at at time zone 'UTC')::date as day, sum(total_price) as sales from public.orders group by 1) dates)
  ) where storefront_private.has_role('admin');
$$;
create function public.seller_dashboard() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'totalProducts', (select count(*) from public.products where seller_id = (select auth.uid())),
    'totalOrders', count(distinct order_id), 'totalSales', coalesce(sum(qty * price), 0)
  )
  from public.order_items where seller_id = (select auth.uid())
  having storefront_private.has_role('seller');
$$;
create function storefront_private.set_seller_logo(logo_path text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare seller uuid := auth.uid();
begin
  if not storefront_private.has_role('seller') or split_part(logo_path, '/', 1) is distinct from seller::text
     or not exists (select 1 from storage.objects where bucket_id = 'storefront-media' and name = logo_path
       and metadata->>'mimetype' in ('image/jpeg','image/png','image/webp')) then
    raise sqlstate '42501' using message = 'Only the seller who uploaded this logo can set it';
  end if;
  update public.profiles set seller_info = coalesce(seller_info, jsonb_build_object('name', name))
    || jsonb_build_object('logo_path', logo_path) where id = seller;
  return seller;
end;
$$;
create function public.set_seller_logo(logo_path text) returns uuid
language sql security invoker set search_path = '' as $$
  select storefront_private.set_seller_logo(logo_path);
$$;
revoke execute on function storefront_private.set_seller_logo(text), public.can_deliver_order(uuid),
  public.admin_dashboard(), public.seller_dashboard(), public.set_seller_logo(text) from public, anon;
grant execute on function storefront_private.set_seller_logo(text), public.can_deliver_order(uuid),
  public.admin_dashboard(), public.seller_dashboard(), public.set_seller_logo(text) to authenticated;
commit;
