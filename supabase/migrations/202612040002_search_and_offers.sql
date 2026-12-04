-- Search indexes and restaurant promotions for LocalBite.
-- Review and test in a separate Supabase development project before production.

create table if not exists public.restaurant_offers (
 id uuid primary key default gen_random_uuid(),
 restaurant_id uuid not null references public.restaurants(id) on delete cascade,
 locality_id uuid references public.localities(id) on delete cascade,
 title text not null,
 description text,
 discount_type text not null check (discount_type in ('percentage','fixed_amount','free_delivery')),
 discount_value numeric(10,2) not null default 0 check (discount_value >= 0),
 minimum_order numeric(10,2) not null default 0 check (minimum_order >= 0),
 maximum_discount numeric(10,2) check (maximum_discount is null or maximum_discount >= 0),
 starts_at timestamptz,
 ends_at timestamptz,
 is_active boolean not null default true,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check (ends_at is null or starts_at is null or ends_at > starts_at),
 check (discount_type <> 'percentage' or discount_value <= 100),
 check (discount_type = 'free_delivery' or discount_value > 0)
);

create index if not exists restaurant_offers_restaurant_active_idx
 on public.restaurant_offers (restaurant_id, is_active);
create index if not exists restaurant_offers_locality_idx
 on public.restaurant_offers (locality_id);

alter table public.restaurant_offers enable row level security;
grant select on public.restaurant_offers to anon, authenticated;
grant insert, update, delete on public.restaurant_offers to authenticated;

create policy offers_read_current on public.restaurant_offers
 for select to anon, authenticated
 using (
   is_active
   and (starts_at is null or starts_at <= now())
   and (ends_at is null or ends_at > now())
   and exists (
     select 1 from public.restaurants r
     where r.id = restaurant_id and r.status = 'active'
   )
   and (locality_id is null or exists (
     select 1 from public.restaurant_service_areas sa
     where sa.restaurant_id = restaurant_id
       and sa.locality_id = restaurant_offers.locality_id
       and sa.delivery_enabled = true
   ))
 );

create policy offers_restaurant_manage on public.restaurant_offers
 for all to authenticated
 using (public.is_restaurant_member(restaurant_id) or public.is_platform_admin())
 with check (public.is_restaurant_member(restaurant_id) or public.is_platform_admin());

-- Full-text search across restaurant names/descriptions and dish names/descriptions.
create index if not exists restaurants_search_idx on public.restaurants
 using gin (to_tsvector('simple', coalesce(name,'') || ' ' || coalesce(description,'')));
create index if not exists menu_items_search_idx on public.menu_items
 using gin (to_tsvector('simple', coalesce(name,'') || ' ' || coalesce(description,'')));
