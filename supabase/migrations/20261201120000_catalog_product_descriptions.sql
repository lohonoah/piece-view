alter table public.catalog_products
  add column if not exists description text not null default '';
