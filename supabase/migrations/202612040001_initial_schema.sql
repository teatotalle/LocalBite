-- Initial Supabase schema. Review and test in a separate development project before production.
create extension if not exists pgcrypto;
create type public.restaurant_status as enum ('draft','active','paused','suspended');
create type public.order_status as enum ('pending_restaurant','accepted','preparing','ready_for_pickup','out_for_delivery','delivered','completed','rejected','cancelled');

create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text, phone text,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.localities (
 id uuid primary key default gen_random_uuid(), name text not null unique,
 is_active boolean not null default true, created_at timestamptz not null default now()
);
create table public.restaurants (
 id uuid primary key default gen_random_uuid(), name text not null, description text,
 phone text, address text, status public.restaurant_status not null default 'draft',
 accepts_delivery boolean not null default true, accepts_pickup boolean not null default false,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.restaurant_members (
 restaurant_id uuid not null references public.restaurants(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 membership_role text not null check (membership_role in ('owner','manager','staff')),
 is_active boolean not null default true, created_at timestamptz not null default now(),
 primary key (restaurant_id,user_id)
);
create table public.admin_users (
 user_id uuid primary key references auth.users(id) on delete cascade,
 created_at timestamptz not null default now()
);
create table public.restaurant_service_areas (
 restaurant_id uuid not null references public.restaurants(id) on delete cascade,
 locality_id uuid not null references public.localities(id) on delete restrict,
 delivery_fee numeric(10,2) not null default 0 check (delivery_fee >= 0),
 minimum_order numeric(10,2) not null default 0 check (minimum_order >= 0),
 delivery_enabled boolean not null default true, pickup_enabled boolean not null default false,
 estimated_minutes integer check (estimated_minutes is null or estimated_minutes between 1 and 600),
 primary key (restaurant_id,locality_id)
);
create table public.menu_categories (
 id uuid primary key default gen_random_uuid(),
 restaurant_id uuid not null references public.restaurants(id) on delete cascade,
 name text not null, sort_order integer not null default 0, is_active boolean not null default true,
 unique (restaurant_id,name), unique (id,restaurant_id)
);
create table public.menu_items (
 id uuid primary key default gen_random_uuid(),
 restaurant_id uuid not null references public.restaurants(id) on delete cascade,
 category_id uuid,
 name text not null, description text, price numeric(10,2) not null check (price >= 0),
 is_available boolean not null default true, image_path text,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 constraint menu_items_category_same_restaurant_fk
   foreign key (category_id,restaurant_id)
   references public.menu_categories(id,restaurant_id) on delete restrict
);
create table public.orders (
 id uuid primary key default gen_random_uuid(),
 customer_id uuid not null references auth.users(id) on delete restrict,
 restaurant_id uuid not null references public.restaurants(id) on delete restrict,
 locality_id uuid not null references public.localities(id) on delete restrict,
 status public.order_status not null default 'pending_restaurant',
 fulfilment_method text not null check (fulfilment_method in ('delivery','pickup')),
 customer_name text not null, customer_phone text not null, delivery_address text,
 subtotal numeric(10,2) not null check (subtotal >= 0),
 delivery_fee numeric(10,2) not null default 0 check (delivery_fee >= 0),
 total numeric(10,2) not null check (total >= 0),
 customer_note text, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 check (total = subtotal + delivery_fee),
 check (fulfilment_method = 'pickup' or (delivery_address is not null and length(trim(delivery_address)) > 0))
);
create table public.order_items (
 id uuid primary key default gen_random_uuid(),
 order_id uuid not null references public.orders(id) on delete cascade,
 menu_item_id uuid references public.menu_items(id) on delete set null,
 item_name text not null, unit_price numeric(10,2) not null check (unit_price >= 0),
 quantity integer not null check (quantity between 1 and 99),
 line_total numeric(10,2) not null check (line_total = unit_price * quantity)
);
create table public.order_status_history (
 id uuid primary key default gen_random_uuid(),
 order_id uuid not null references public.orders(id) on delete cascade,
 old_status public.order_status, new_status public.order_status not null,
 changed_by uuid references auth.users(id) on delete set null, note text,
 created_at timestamptz not null default now()
);

insert into public.localities (name) values
 ('Kulasekharam'),
 ('Marthandam'),
 ('Kuzhithurai'),
 ('Karungal'),
 ('Monday Market'),
 ('Colachel')
on conflict (name) do nothing;

create index restaurant_members_user_idx on public.restaurant_members(user_id);
create index service_areas_locality_idx on public.restaurant_service_areas(locality_id);
create index menu_items_restaurant_idx on public.menu_items(restaurant_id);
create index orders_customer_created_idx on public.orders(customer_id,created_at desc);
create index orders_restaurant_created_idx on public.orders(restaurant_id,created_at desc);
create index order_items_order_idx on public.order_items(order_id);
create index order_history_order_idx on public.order_status_history(order_id,created_at);

create or replace function public.is_restaurant_member(target_restaurant uuid)
returns boolean language sql stable security definer set search_path = '' as $$
 select exists (select 1 from public.restaurant_members m
 where m.restaurant_id = target_restaurant and m.user_id = (select auth.uid()) and m.is_active);
$$;
create or replace function public.is_platform_admin()
returns boolean language sql stable security definer set search_path = '' as $$
 select exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()));
$$;

revoke all on function public.is_restaurant_member(uuid) from public, anon;
revoke all on function public.is_platform_admin() from public, anon;
-- These helpers return false for anonymous users and are needed by public-read RLS policies.
grant execute on function public.is_restaurant_member(uuid) to anon, authenticated;
grant execute on function public.is_platform_admin() to anon, authenticated;

create or replace function public.handle_new_auth_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
 insert into public.profiles (id,display_name,phone)
 values (
   new.id,
   nullif(trim(new.raw_user_meta_data ->> 'display_name'),''),
   nullif(trim(new.raw_user_meta_data ->> 'phone'),'')
 ) on conflict (id) do nothing;
 return new;
end;
$$;
revoke all on function public.handle_new_auth_user() from public, anon, authenticated;
create trigger on_auth_user_created
 after insert on auth.users
 for each row execute function public.handle_new_auth_user();

alter table public.profiles enable row level security;
alter table public.localities enable row level security;
alter table public.restaurants enable row level security;
alter table public.restaurant_members enable row level security;
alter table public.admin_users enable row level security;
alter table public.restaurant_service_areas enable row level security;
alter table public.menu_categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;

create policy profiles_select_own on public.profiles for select to authenticated
 using (id = (select auth.uid()) or public.is_platform_admin());
create policy profiles_update_own on public.profiles for update to authenticated
 using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy localities_read_active on public.localities for select to anon, authenticated
 using (is_active or public.is_platform_admin());
create policy localities_admin_manage on public.localities for all to authenticated
 using (public.is_platform_admin()) with check (public.is_platform_admin());

create policy restaurants_read_active on public.restaurants for select to anon, authenticated
 using (status = 'active' or public.is_restaurant_member(id) or public.is_platform_admin());
create policy restaurants_members_update on public.restaurants for update to authenticated
 using (public.is_restaurant_member(id) or public.is_platform_admin())
 with check (public.is_restaurant_member(id) or public.is_platform_admin());
-- Operators may edit public business details, but cannot change approval status.
revoke update on public.restaurants from authenticated;
grant update (name,description,phone,address,accepts_delivery,accepts_pickup,updated_at)
 on public.restaurants to authenticated;

create policy members_read_authorized on public.restaurant_members for select to authenticated
 using (user_id = (select auth.uid()) or public.is_restaurant_member(restaurant_id) or public.is_platform_admin());
create policy members_admin_manage on public.restaurant_members for all to authenticated
 using (public.is_platform_admin()) with check (public.is_platform_admin());
create policy admins_read_self on public.admin_users for select to authenticated
 using (user_id = (select auth.uid()));

create policy service_areas_read_active on public.restaurant_service_areas for select to anon, authenticated
 using (exists (select 1 from public.restaurants r where r.id = restaurant_id and r.status = 'active')
 or public.is_restaurant_member(restaurant_id) or public.is_platform_admin());
create policy service_areas_members_manage on public.restaurant_service_areas for all to authenticated
 using (public.is_restaurant_member(restaurant_id) or public.is_platform_admin())
 with check (public.is_restaurant_member(restaurant_id) or public.is_platform_admin());

create policy categories_read_active on public.menu_categories for select to anon, authenticated
 using ((is_active and exists (select 1 from public.restaurants r where r.id = restaurant_id and r.status = 'active'))
 or public.is_restaurant_member(restaurant_id) or public.is_platform_admin());
create policy categories_members_manage on public.menu_categories for all to authenticated
 using (public.is_restaurant_member(restaurant_id) or public.is_platform_admin())
 with check (public.is_restaurant_member(restaurant_id) or public.is_platform_admin());

create policy menu_items_read_active on public.menu_items for select to anon, authenticated
 using ((is_available and exists (select 1 from public.restaurants r where r.id = restaurant_id and r.status = 'active'))
 or public.is_restaurant_member(restaurant_id) or public.is_platform_admin());
create policy menu_items_members_manage on public.menu_items for all to authenticated
 using (public.is_restaurant_member(restaurant_id) or public.is_platform_admin())
 with check (public.is_restaurant_member(restaurant_id) or public.is_platform_admin());

create policy orders_customer_read_own on public.orders for select to authenticated
 using (customer_id = (select auth.uid()) or public.is_restaurant_member(restaurant_id) or public.is_platform_admin());
-- No direct client INSERT/UPDATE/DELETE policy: orders must be created/changed by trusted server workflows.
create policy order_items_read_authorized on public.order_items for select to authenticated
 using (exists (select 1 from public.orders o where o.id = order_id
 and (o.customer_id = (select auth.uid()) or public.is_restaurant_member(o.restaurant_id) or public.is_platform_admin())));
-- No direct client write policy for order items.
create policy order_history_read_authorized on public.order_status_history for select to authenticated
 using (exists (select 1 from public.orders o where o.id = order_id
 and (o.customer_id = (select auth.uid()) or public.is_restaurant_member(o.restaurant_id) or public.is_platform_admin())));
-- Status history is written only by trusted server-side workflows.
