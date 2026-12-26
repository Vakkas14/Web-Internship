create table public.saved_products (
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  product_id uuid not null references public.products on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);
create index saved_products_product_idx on public.saved_products(product_id);
alter table public.saved_products enable row level security;
revoke all on public.saved_products from public, anon, authenticated;
grant select, delete, insert(product_id) on public.saved_products to authenticated;
create policy own_saved_products on public.saved_products for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
