-- =============================================================================
--  Optical store — initial schema
--  Tables, relations, indexes, triggers, RLS policies and storage bucket.
--  Run with the Supabase CLI (`supabase db push`) or paste in the SQL editor.
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- Enumerations
-- -----------------------------------------------------------------------------
do $$ begin
  create type public.stock_status as enum ('in_stock', 'low_stock', 'out_of_stock', 'on_order');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.product_gender as enum ('homme', 'femme', 'enfant', 'unisexe');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.request_status as enum ('new', 'contacted', 'completed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.admin_role as enum ('owner', 'admin', 'editor');
exception when duplicate_object then null; end $$;

-- -----------------------------------------------------------------------------
-- Helpers
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Lower-case and strip the most common latin accents so that search works
-- with or without accents ("métal" == "metal").
create or replace function public.normalize_search(input text)
returns text
language sql
immutable
as $$
  select lower(translate(coalesce(input, ''),
    'ÀÁÂÃÄÅàáâãäåÈÉÊËèéêëÌÍÎÏìíîïÒÓÔÕÖòóôõöÙÚÛÜùúûüÇçÑñ',
    'AAAAAAaaaaaaEEEEeeeeIIIIiiiiOOOOOoooooUUUUuuuuCcNn'));
$$;

-- -----------------------------------------------------------------------------
-- Administrators
-- -----------------------------------------------------------------------------
create table if not exists public.admin_users (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null,
  full_name   text,
  role        public.admin_role not null default 'admin',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create unique index if not exists admin_users_email_key on public.admin_users (lower(email));

-- Security definer so that it can be used inside RLS policies without recursion.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users where id = auth.uid());
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- -----------------------------------------------------------------------------
-- Catalogue taxonomy
-- -----------------------------------------------------------------------------
create table if not exists public.categories (
  id               uuid primary key default gen_random_uuid(),
  name             text not null check (char_length(name) between 1 and 120),
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description      text,
  image_url        text,
  parent_id        uuid references public.categories (id) on delete set null,
  sort_order       integer not null default 0,
  is_active        boolean not null default true,
  show_in_menu     boolean not null default true,
  seo_title        text,
  seo_description  text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint categories_not_own_parent check (parent_id is null or parent_id <> id)
);
create index if not exists categories_parent_idx on public.categories (parent_id);
create index if not exists categories_sort_idx on public.categories (sort_order, name);

create table if not exists public.brands (
  id           uuid primary key default gen_random_uuid(),
  name         text not null check (char_length(name) between 1 and 120),
  slug         text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  logo_url     text,
  cover_url    text,
  description  text,
  website_url  text,
  is_active    boolean not null default true,
  is_featured  boolean not null default false,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists brands_active_idx on public.brands (is_active, sort_order, name);

create table if not exists public.collections (
  id               uuid primary key default gen_random_uuid(),
  name             text not null check (char_length(name) between 1 and 120),
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  eyebrow          text,
  description      text,
  image_url        text,
  is_active        boolean not null default true,
  is_featured      boolean not null default false,
  sort_order       integer not null default 0,
  seo_title        text,
  seo_description  text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index if not exists collections_active_idx on public.collections (is_active, sort_order);

-- -----------------------------------------------------------------------------
-- Products
-- -----------------------------------------------------------------------------
create table if not exists public.products (
  id               uuid primary key default gen_random_uuid(),
  name             text not null check (char_length(name) between 1 and 160),
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  reference        text not null unique check (char_length(reference) between 1 and 60),
  brand_id         uuid references public.brands (id) on delete set null,
  category_id      uuid references public.categories (id) on delete set null,
  description      text,
  price            numeric(10, 2) not null check (price >= 0),
  discount_price   numeric(10, 2) check (discount_price is null or (discount_price >= 0 and discount_price < price)),
  effective_price  numeric(10, 2) generated always as (coalesce(discount_price, price)) stored,
  gender           public.product_gender not null default 'unisexe',
  frame_shape      text,
  frame_material   text,
  frame_color      text,
  lens_type        text,
  frame_width      smallint check (frame_width is null or frame_width between 1 and 300),
  lens_width       smallint check (lens_width is null or lens_width between 1 and 120),
  bridge_width     smallint check (bridge_width is null or bridge_width between 1 and 60),
  temple_length    smallint check (temple_length is null or temple_length between 1 and 200),
  stock_status     public.stock_status not null default 'in_stock',
  is_published     boolean not null default false,
  is_featured      boolean not null default false,
  is_new           boolean not null default false,
  is_bestseller    boolean not null default false,
  view_count       integer not null default 0,
  contact_count    integer not null default 0,
  search_text      text not null default '',
  seo_title        text,
  seo_description  text,
  published_at     timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index if not exists products_published_idx on public.products (is_published, created_at desc);
create index if not exists products_brand_idx on public.products (brand_id);
create index if not exists products_category_idx on public.products (category_id);
create index if not exists products_price_idx on public.products (effective_price);
create index if not exists products_popularity_idx on public.products (view_count desc);
create index if not exists products_flags_idx on public.products (is_featured, is_new, is_bestseller);
create index if not exists products_gender_idx on public.products (gender);
create index if not exists products_shape_idx on public.products (frame_shape);
create index if not exists products_color_idx on public.products (frame_color);

create table if not exists public.product_images (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid not null references public.products (id) on delete cascade,
  url           text not null,
  storage_path  text,
  alt           text,
  width         integer,
  height        integer,
  sort_order    integer not null default 0,
  is_primary    boolean not null default false,
  created_at    timestamptz not null default now()
);
create index if not exists product_images_product_idx on public.product_images (product_id, sort_order);
create unique index if not exists product_images_one_primary on public.product_images (product_id) where is_primary;

create table if not exists public.product_variants (
  id              uuid primary key default gen_random_uuid(),
  product_id      uuid not null references public.products (id) on delete cascade,
  color_name      text not null check (char_length(color_name) between 1 and 80),
  color_hex       text check (color_hex is null or color_hex ~ '^#[0-9A-Fa-f]{6}$'),
  sku             text unique,
  stock_status    public.stock_status not null default 'in_stock',
  price_override  numeric(10, 2) check (price_override is null or price_override >= 0),
  image_id        uuid references public.product_images (id) on delete set null,
  sort_order      integer not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index if not exists product_variants_product_idx on public.product_variants (product_id, sort_order);

create table if not exists public.collection_products (
  collection_id  uuid not null references public.collections (id) on delete cascade,
  product_id     uuid not null references public.products (id) on delete cascade,
  sort_order     integer not null default 0,
  created_at     timestamptz not null default now(),
  primary key (collection_id, product_id)
);
create index if not exists collection_products_product_idx on public.collection_products (product_id);

-- Keep products.search_text in sync (name + reference + brand + colour + shape).
create or replace function public.products_build_search_text()
returns trigger
language plpgsql
as $$
declare
  brand_name text;
begin
  select name into brand_name from public.brands where id = new.brand_id;
  new.search_text := public.normalize_search(
    concat_ws(' ', new.name, new.reference, brand_name, new.frame_color, new.frame_shape, new.frame_material)
  );
  if new.is_published and new.published_at is null then
    new.published_at := now();
  end if;
  return new;
end;
$$;

create or replace function public.brands_refresh_product_search()
returns trigger
language plpgsql
as $$
begin
  if new.name is distinct from old.name then
    update public.products set updated_at = now() where brand_id = new.id;
  end if;
  return new;
end;
$$;

create index if not exists products_search_idx on public.products (search_text);

-- -----------------------------------------------------------------------------
-- Contact requests
-- -----------------------------------------------------------------------------
create table if not exists public.contact_requests (
  id            uuid primary key default gen_random_uuid(),
  full_name     text not null check (char_length(full_name) between 2 and 120),
  phone         text not null check (char_length(phone) between 6 and 30),
  email         text check (email is null or char_length(email) <= 200),
  subject       text not null check (char_length(subject) between 2 and 160),
  message       text not null check (char_length(message) between 5 and 4000),
  product_id    uuid references public.products (id) on delete set null,
  product_name  text,
  product_ref   text,
  source        text not null default 'contact_page',
  status        public.request_status not null default 'new',
  admin_notes   text,
  ip_hash       text,
  user_agent    text,
  contacted_at  timestamptz,
  completed_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists contact_requests_status_idx on public.contact_requests (status, created_at desc);
create index if not exists contact_requests_created_idx on public.contact_requests (created_at desc);
create index if not exists contact_requests_ip_idx on public.contact_requests (ip_hash, created_at desc);
create index if not exists contact_requests_product_idx on public.contact_requests (product_id);

-- -----------------------------------------------------------------------------
-- Editable website content
-- -----------------------------------------------------------------------------
create table if not exists public.homepage_sections (
  id          uuid primary key default gen_random_uuid(),
  key         text not null unique check (key ~ '^[a-z0-9_]+$'),
  label       text not null,
  content     jsonb not null default '{}'::jsonb,
  is_active   boolean not null default true,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.site_settings (
  id                     smallint primary key default 1 check (id = 1),
  store_name             text not null default 'Votre opticien',
  tagline                text,
  logo_url               text,
  address                text,
  city                   text,
  postal_code            text,
  country                text,
  phone                  text,
  whatsapp               text,
  email                  text,
  opening_hours          jsonb not null default '[]'::jsonb,
  socials                jsonb not null default '{}'::jsonb,
  google_maps_url        text,
  google_maps_embed_url  text,
  currency               text not null default 'EUR' check (currency ~ '^[A-Z]{3}$'),
  default_locale         text not null default 'fr',
  theme                  jsonb not null default '{}'::jsonb,
  seo_title              text,
  seo_description        text,
  about_content          jsonb not null default '{}'::jsonb,
  demo_notice            boolean not null default false,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);

-- Added for the virtual try-on: optional transparent front-view PNG of a frame.
alter table public.products add column if not exists tryon_image_url text;

-- Added after the first release: shows a "demo catalogue" notice on the site.
alter table public.site_settings add column if not exists demo_notice boolean not null default false;

-- -----------------------------------------------------------------------------
-- Analytics
-- -----------------------------------------------------------------------------
create table if not exists public.analytics_events (
  id          bigint generated always as identity primary key,
  event_type  text not null check (event_type in ('page_view', 'product_view', 'whatsapp_click', 'phone_click', 'contact_submit', 'search')),
  product_id  uuid references public.products (id) on delete set null,
  path        text,
  referrer    text,
  session_id  text,
  metadata    jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index if not exists analytics_events_type_date_idx on public.analytics_events (event_type, created_at desc);
create index if not exists analytics_events_product_idx on public.analytics_events (product_id, event_type);
create index if not exists analytics_events_date_idx on public.analytics_events (created_at desc);

-- Records an event and maintains the product counters. Called by the server
-- (service role) only.
create or replace function public.record_event(
  p_event_type text,
  p_product_id uuid default null,
  p_path text default null,
  p_referrer text default null,
  p_session_id text default null,
  p_metadata jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.analytics_events (event_type, product_id, path, referrer, session_id, metadata)
  values (p_event_type, p_product_id, left(p_path, 500), left(p_referrer, 500), left(p_session_id, 64), coalesce(p_metadata, '{}'::jsonb));

  if p_product_id is not null then
    if p_event_type = 'product_view' then
      update public.products set view_count = view_count + 1 where id = p_product_id;
    elsif p_event_type in ('whatsapp_click', 'phone_click', 'contact_submit') then
      update public.products set contact_count = contact_count + 1 where id = p_product_id;
    end if;
  end if;
end;
$$;
revoke all on function public.record_event(text, uuid, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.record_event(text, uuid, text, text, text, jsonb) to service_role;

-- Daily activity for the dashboard (admins only, enforced by RLS on the table).
create or replace function public.analytics_daily(p_days integer default 14)
returns table (day date, page_views bigint, product_views bigint, contacts bigint)
language sql
stable
security invoker
set search_path = public
as $$
  with days as (
    select generate_series(current_date - (greatest(least(p_days, 90), 1) - 1), current_date, interval '1 day')::date as day
  )
  select
    d.day,
    count(e.*) filter (where e.event_type = 'page_view') as page_views,
    count(e.*) filter (where e.event_type = 'product_view') as product_views,
    count(e.*) filter (where e.event_type in ('whatsapp_click', 'phone_click', 'contact_submit')) as contacts
  from days d
  left join public.analytics_events e on e.created_at::date = d.day
  group by d.day
  order by d.day;
$$;
grant execute on function public.analytics_daily(integer) to authenticated, service_role;

-- Distinct filter values of the published catalogue (public).
create or replace function public.catalog_facets()
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  select jsonb_build_object(
    'shapes',    coalesce((select jsonb_agg(distinct frame_shape order by frame_shape) from public.products where is_published and frame_shape is not null and frame_shape <> ''), '[]'::jsonb),
    'colors',    coalesce((select jsonb_agg(distinct frame_color order by frame_color) from public.products where is_published and frame_color is not null and frame_color <> ''), '[]'::jsonb),
    'materials', coalesce((select jsonb_agg(distinct frame_material order by frame_material) from public.products where is_published and frame_material is not null and frame_material <> ''), '[]'::jsonb),
    'min_price', coalesce((select min(effective_price) from public.products where is_published), 0),
    'max_price', coalesce((select max(effective_price) from public.products where is_published), 0)
  );
$$;
grant execute on function public.catalog_facets() to anon, authenticated, service_role;

-- -----------------------------------------------------------------------------
-- Triggers
-- -----------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array['admin_users', 'categories', 'brands', 'collections', 'products', 'product_variants', 'contact_requests', 'homepage_sections', 'site_settings']
  loop
    execute format('drop trigger if exists %I_set_updated_at on public.%I', t, t);
    execute format('create trigger %I_set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

drop trigger if exists products_search_text on public.products;
create trigger products_search_text
  before insert or update on public.products
  for each row execute function public.products_build_search_text();

drop trigger if exists brands_refresh_search on public.brands;
create trigger brands_refresh_search
  after update on public.brands
  for each row execute function public.brands_refresh_product_search();

-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------
alter table public.admin_users         enable row level security;
alter table public.categories          enable row level security;
alter table public.brands              enable row level security;
alter table public.collections         enable row level security;
alter table public.products            enable row level security;
alter table public.product_images      enable row level security;
alter table public.product_variants    enable row level security;
alter table public.collection_products enable row level security;
alter table public.contact_requests    enable row level security;
alter table public.homepage_sections   enable row level security;
alter table public.site_settings       enable row level security;
alter table public.analytics_events    enable row level security;

-- admin_users: an admin can read the list; writes only via service role.
drop policy if exists "admin_users_select" on public.admin_users;
create policy "admin_users_select" on public.admin_users
  for select to authenticated using (id = auth.uid() or public.is_admin());

-- Public catalogue tables: visitors read active rows, admins manage everything.
drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read" on public.categories
  for select to anon, authenticated using (is_active or public.is_admin());
drop policy if exists "categories_admin_write" on public.categories;
create policy "categories_admin_write" on public.categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "brands_public_read" on public.brands;
create policy "brands_public_read" on public.brands
  for select to anon, authenticated using (is_active or public.is_admin());
drop policy if exists "brands_admin_write" on public.brands;
create policy "brands_admin_write" on public.brands
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "collections_public_read" on public.collections;
create policy "collections_public_read" on public.collections
  for select to anon, authenticated using (is_active or public.is_admin());
drop policy if exists "collections_admin_write" on public.collections;
create policy "collections_admin_write" on public.collections
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "products_public_read" on public.products;
create policy "products_public_read" on public.products
  for select to anon, authenticated using (is_published or public.is_admin());
drop policy if exists "products_admin_write" on public.products;
create policy "products_admin_write" on public.products
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "product_images_public_read" on public.product_images;
create policy "product_images_public_read" on public.product_images
  for select to anon, authenticated using (
    public.is_admin() or exists (select 1 from public.products p where p.id = product_id and p.is_published)
  );
drop policy if exists "product_images_admin_write" on public.product_images;
create policy "product_images_admin_write" on public.product_images
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "product_variants_public_read" on public.product_variants;
create policy "product_variants_public_read" on public.product_variants
  for select to anon, authenticated using (
    public.is_admin() or exists (select 1 from public.products p where p.id = product_id and p.is_published)
  );
drop policy if exists "product_variants_admin_write" on public.product_variants;
create policy "product_variants_admin_write" on public.product_variants
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "collection_products_public_read" on public.collection_products;
create policy "collection_products_public_read" on public.collection_products
  for select to anon, authenticated using (
    public.is_admin() or exists (select 1 from public.products p where p.id = product_id and p.is_published)
  );
drop policy if exists "collection_products_admin_write" on public.collection_products;
create policy "collection_products_admin_write" on public.collection_products
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Contact requests: created by the server (service role) only, managed by admins.
drop policy if exists "contact_requests_admin_read" on public.contact_requests;
create policy "contact_requests_admin_read" on public.contact_requests
  for select to authenticated using (public.is_admin());
drop policy if exists "contact_requests_admin_update" on public.contact_requests;
create policy "contact_requests_admin_update" on public.contact_requests
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "contact_requests_admin_delete" on public.contact_requests;
create policy "contact_requests_admin_delete" on public.contact_requests
  for delete to authenticated using (public.is_admin());

drop policy if exists "homepage_sections_public_read" on public.homepage_sections;
create policy "homepage_sections_public_read" on public.homepage_sections
  for select to anon, authenticated using (is_active or public.is_admin());
drop policy if exists "homepage_sections_admin_write" on public.homepage_sections;
create policy "homepage_sections_admin_write" on public.homepage_sections
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "site_settings_public_read" on public.site_settings;
create policy "site_settings_public_read" on public.site_settings
  for select to anon, authenticated using (true);
drop policy if exists "site_settings_admin_write" on public.site_settings;
create policy "site_settings_admin_write" on public.site_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "analytics_admin_read" on public.analytics_events;
create policy "analytics_admin_read" on public.analytics_events
  for select to authenticated using (public.is_admin());
drop policy if exists "analytics_admin_delete" on public.analytics_events;
create policy "analytics_admin_delete" on public.analytics_events
  for delete to authenticated using (public.is_admin());

-- Table privileges (RLS still applies on top of these grants).
grant usage on schema public to anon, authenticated, service_role;
grant select on public.categories, public.brands, public.collections, public.products,
  public.product_images, public.product_variants, public.collection_products,
  public.homepage_sections, public.site_settings to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;

-- -----------------------------------------------------------------------------
-- Default rows (content to be completed from the admin panel)
-- -----------------------------------------------------------------------------
insert into public.site_settings (id, store_name, opening_hours, socials)
values (1, 'Votre opticien',
  '[{"day":"Lundi","hours":""},{"day":"Mardi","hours":""},{"day":"Mercredi","hours":""},{"day":"Jeudi","hours":""},{"day":"Vendredi","hours":""},{"day":"Samedi","hours":""},{"day":"Dimanche","hours":"Fermé"}]'::jsonb,
  '{}'::jsonb)
on conflict (id) do nothing;

insert into public.homepage_sections (key, label, sort_order, content) values
  ('hero', 'Hero', 10, '{"eyebrow": "", "title": "Vos lunettes,\nchoisies et ajustées ici.", "subtitle": "Examen de vue sur place, atelier de montage et d’ajustement, marques rares et conseil adapté à votre visage : tout se passe chez un opticien indépendant.", "primary_cta_label": "Réserver un essai", "primary_cta_href": "/contact", "secondary_cta_label": "Voir les montures", "secondary_cta_href": "/boutique", "image_url": "", "secondary_image_url": ""}'),
  ('bestsellers', 'Sur l’établi', 20, '{"eyebrow": "", "title": "Sur l’établi", "mode": "bestsellers", "product_ids": []}'),
  ('services', 'Services', 30, '{"eyebrow": "", "title": "Ce que fait l’atelier", "items": [{"title": "Examen de vue sur place", "body": "Un opticien contrôle votre vue et prend vos mesures en boutique avant de vous conseiller des verres."}, {"title": "Montage et ajustement", "body": "Montage des verres, ajustement de la monture à votre visage et petites réparations sont faits ici, dans notre atelier."}, {"title": "Marques rares", "body": "Des créateurs que l’on ne trouve pas ailleurs en ville, aux côtés de montures accessibles pour tous les jours."}, {"title": "Conseil visage et style", "body": "Nous essayons avec vous les formes, les matières et les couleurs qui vont à votre visage et à votre façon de vivre."}]}'),
  ('featured_collections', 'Collections à la une', 40, '{"eyebrow": "", "title": "Collections", "items": []}'),
  ('editorial', 'La boutique', 50, '{"eyebrow": "", "title": "Un opticien indépendant, un atelier sur place", "body": "Chaque monture est choisie pour la qualité de ses matériaux, la justesse de ses proportions et son confort au quotidien. En boutique, nous prenons le temps de comprendre votre vue, votre visage et votre style.", "image_url": "", "cta_label": "", "cta_href": ""}'),
  ('promo', 'Bannière promotionnelle', 60, '{"eyebrow": "", "title": "Les nouveautés de la saison", "body": "Découvrez les dernières montures arrivées en boutique.", "cta_label": "Voir les nouveautés", "cta_href": "/boutique?nouveautes=1", "image_url": ""}'),
  ('brands', 'Marques à la une', 70, '{"eyebrow": "", "title": "Marques rares et montures de tous les jours"}'),
  ('social', 'Galerie sociale', 80, '{"eyebrow": "", "title": "Suivez l’atelier", "handle": "", "images": []}')
on conflict (key) do nothing;

-- -----------------------------------------------------------------------------
-- Storage bucket for images (public read, admin write)
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do nothing;

drop policy if exists "media_public_read" on storage.objects;
create policy "media_public_read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'media');
drop policy if exists "media_admin_insert" on storage.objects;
create policy "media_admin_insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "media_admin_update" on storage.objects;
create policy "media_admin_update" on storage.objects
  for update to authenticated using (bucket_id = 'media' and public.is_admin());
drop policy if exists "media_admin_delete" on storage.objects;
create policy "media_admin_delete" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and public.is_admin());
