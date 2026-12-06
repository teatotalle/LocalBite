-- Live pilot ordering: seed the first five seller catalogues and add a trusted order RPC.
-- Customer-supplied prices are never trusted; totals are calculated from menu_items and service areas.

create unique index if not exists menu_items_restaurant_name_uidx
  on public.menu_items (restaurant_id, name);

with seed(restaurant_id, category_name, item_name, description, price) as (
 values
 ('10000000-0000-4000-8000-000000000001'::uuid,'Biryani','Chicken Biryani','Aromatic basmati rice with spiced chicken',180::numeric),
 ('10000000-0000-4000-8000-000000000001','Meals','South Indian Meals','Rice, seasonal sides and traditional accompaniments',120),
 ('10000000-0000-4000-8000-000000000001','Starters','Chicken 65','Crispy, spicy chicken bites',140),
 ('10000000-0000-4000-8000-000000000001','Meals','Masala Dosa','Crisp dosa with potato masala',80),
 ('10000000-0000-4000-8000-000000000001','Meals','Parotta (2 pcs)','Flaky layered parotta',40),
 ('10000000-0000-4000-8000-000000000001','Drinks','Fresh Lime Juice','Freshly squeezed lime',35),
 ('10000000-0000-4000-8000-000000000002','Meals','Homestyle Veg Meals','Rice with homestyle vegetable sides',100),
 ('10000000-0000-4000-8000-000000000002','Sides','Egg Curry','Eggs simmered in a spiced gravy',60),
 ('10000000-0000-4000-8000-000000000002','Rice & Biryani','Mushroom Biryani','Fragrant rice with mushrooms and spices',150),
 ('10000000-0000-4000-8000-000000000002','Meals','Fish Curry Meal','Local fish curry served with rice',170),
 ('10000000-0000-4000-8000-000000000003','Biryani','Coastal Chicken Biryani','House special dum biryani',190),
 ('10000000-0000-4000-8000-000000000003','Seafood','Fish Fry','Spiced and pan-fried local fish',160),
 ('10000000-0000-4000-8000-000000000003','Seafood','Fish Curry Meals','Fish curry with rice and sides',180),
 ('10000000-0000-4000-8000-000000000003','Sides','Pepper Chicken','Peppery chicken starter',150),
 ('10000000-0000-4000-8000-000000000004','Meals','Chicken Meals','Rice with chicken gravy and sides',160),
 ('10000000-0000-4000-8000-000000000004','Parotta','Egg Kothu Parotta','Chopped parotta with egg masala',110),
 ('10000000-0000-4000-8000-000000000004','Sides','Chicken Gravy','Spiced chicken gravy',130),
 ('10000000-0000-4000-8000-000000000005','Biryani','Mutton Biryani','Fragrant dum biryani',240),
 ('10000000-0000-4000-8000-000000000005','Grills','Chicken Grill Quarter','Spiced grilled chicken quarter',160),
 ('10000000-0000-4000-8000-000000000005','Starters','Chicken Lollipop','Crispy chicken starter',130)
),
categories as (
 select distinct restaurant_id, category_name from seed
)
insert into public.menu_categories (restaurant_id,name)
select restaurant_id, category_name from categories
on conflict (restaurant_id,name) do nothing;

with seed(restaurant_id, category_name, item_name, description, price) as (
 values
 ('10000000-0000-4000-8000-000000000001'::uuid,'Biryani','Chicken Biryani','Aromatic basmati rice with spiced chicken',180::numeric),
 ('10000000-0000-4000-8000-000000000001','Meals','South Indian Meals','Rice, seasonal sides and traditional accompaniments',120),
 ('10000000-0000-4000-8000-000000000001','Starters','Chicken 65','Crispy, spicy chicken bites',140),
 ('10000000-0000-4000-8000-000000000001','Meals','Masala Dosa','Crisp dosa with potato masala',80),
 ('10000000-0000-4000-8000-000000000001','Meals','Parotta (2 pcs)','Flaky layered parotta',40),
 ('10000000-0000-4000-8000-000000000001','Drinks','Fresh Lime Juice','Freshly squeezed lime',35),
 ('10000000-0000-4000-8000-000000000002','Meals','Homestyle Veg Meals','Rice with homestyle vegetable sides',100),
 ('10000000-0000-4000-8000-000000000002','Sides','Egg Curry','Eggs simmered in a spiced gravy',60),
 ('10000000-0000-4000-8000-000000000002','Rice & Biryani','Mushroom Biryani','Fragrant rice with mushrooms and spices',150),
 ('10000000-0000-4000-8000-000000000002','Meals','Fish Curry Meal','Local fish curry served with rice',170),
 ('10000000-0000-4000-8000-000000000003','Biryani','Coastal Chicken Biryani','House special dum biryani',190),
 ('10000000-0000-4000-8000-000000000003','Seafood','Fish Fry','Spiced and pan-fried local fish',160),
 ('10000000-0000-4000-8000-000000000003','Seafood','Fish Curry Meals','Fish curry with rice and sides',180),
 ('10000000-0000-4000-8000-000000000003','Sides','Pepper Chicken','Peppery chicken starter',150),
 ('10000000-0000-4000-8000-000000000004','Meals','Chicken Meals','Rice with chicken gravy and sides',160),
 ('10000000-0000-4000-8000-000000000004','Parotta','Egg Kothu Parotta','Chopped parotta with egg masala',110),
 ('10000000-0000-4000-8000-000000000004','Sides','Chicken Gravy','Spiced chicken gravy',130),
 ('10000000-0000-4000-8000-000000000005','Biryani','Mutton Biryani','Fragrant dum biryani',240),
 ('10000000-0000-4000-8000-000000000005','Grills','Chicken Grill Quarter','Spiced grilled chicken quarter',160),
 ('10000000-0000-4000-8000-000000000005','Starters','Chicken Lollipop','Crispy chicken starter',130)
)
insert into public.menu_items (restaurant_id,category_id,name,description,price,is_available)
select s.restaurant_id,c.id,s.item_name,s.description,s.price,true
from seed s join public.menu_categories c
 on c.restaurant_id=s.restaurant_id and c.name=s.category_name
on conflict (restaurant_id,name) do update
 set category_id=excluded.category_id, description=excluded.description,
     price=excluded.price, is_available=true, updated_at=now();

create or replace function public.create_customer_order(
 p_restaurant_id uuid,
 p_locality_name text,
 p_fulfilment_method text,
 p_customer_name text,
 p_customer_phone text,
 p_delivery_address text,
 p_customer_note text,
 p_items jsonb
) returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
 v_user_id uuid := auth.uid();
 v_locality_id uuid;
 v_fee numeric(10,2) := 0;
 v_minimum numeric(10,2) := 0;
 v_subtotal numeric(10,2) := 0;
 v_order_id uuid;
 v_item jsonb;
 v_menu_item public.menu_items%rowtype;
 v_quantity integer;
 v_count integer := 0;
begin
 if v_user_id is null then raise exception 'Please sign in before placing an order.'; end if;
 if p_fulfilment_method not in ('delivery','pickup') then raise exception 'Invalid fulfilment method.'; end if;
 if coalesce(trim(p_customer_name),'') = '' or coalesce(trim(p_customer_phone),'') = '' then
   raise exception 'Customer name and phone are required.';
 end if;
 if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 40 then
   raise exception 'Your cart is empty or contains too many different items.';
 end if;
 if p_fulfilment_method = 'delivery' and coalesce(trim(p_delivery_address),'') = '' then
   raise exception 'A delivery address is required.';
 end if;
 if not exists (
   select 1 from public.restaurants r
   where r.id=p_restaurant_id and r.status='active'
     and (p_fulfilment_method='pickup' or r.accepts_delivery)
     and (p_fulfilment_method='delivery' or r.accepts_pickup)
 ) then raise exception 'This restaurant is not accepting that fulfilment method.'; end if;

 select id into v_locality_id from public.localities
 where lower(name)=lower(trim(p_locality_name)) and is_active;
 if v_locality_id is null then raise exception 'Choose a supported delivery locality.'; end if;

 select delivery_fee, minimum_order into v_fee, v_minimum
 from public.restaurant_service_areas
 where restaurant_id=p_restaurant_id and locality_id=v_locality_id
   and ((p_fulfilment_method='delivery' and delivery_enabled) or
        (p_fulfilment_method='pickup' and pickup_enabled));
 if not found then raise exception 'This restaurant does not serve that locality for the selected fulfilment method.'; end if;
 if p_fulfilment_method='pickup' then v_fee := 0; end if;

 for v_item in select value from jsonb_array_elements(p_items)
 loop
   if coalesce(trim(v_item->>'item_name'),'')='' then raise exception 'Invalid cart item.'; end if;
   if coalesce(v_item->>'quantity','') !~ '^[0-9]+$' then raise exception 'Invalid item quantity.'; end if;
   v_quantity := (v_item->>'quantity')::integer;
   if v_quantity < 1 or v_quantity > 99 then raise exception 'Item quantity must be between 1 and 99.'; end if;
   select * into v_menu_item from public.menu_items
    where restaurant_id=p_restaurant_id and name=v_item->>'item_name' and is_available;
   if not found then raise exception 'An item in your cart is unavailable. Please refresh the menu.'; end if;
   v_subtotal := v_subtotal + (v_menu_item.price * v_quantity);
   v_count := v_count + 1;
 end loop;
 if v_count <> jsonb_array_length(p_items) then raise exception 'Invalid cart.'; end if;
 if v_subtotal < v_minimum then raise exception 'Minimum order value is INR %.',v_minimum; end if;

 insert into public.orders (
   customer_id,restaurant_id,locality_id,status,fulfilment_method,
   customer_name,customer_phone,delivery_address,subtotal,delivery_fee,total,customer_note
 ) values (
   v_user_id,p_restaurant_id,v_locality_id,'pending_restaurant',p_fulfilment_method,
   trim(p_customer_name),trim(p_customer_phone),
   case when p_fulfilment_method='delivery' then trim(p_delivery_address) else null end,
   v_subtotal,v_fee,v_subtotal+v_fee,nullif(trim(coalesce(p_customer_note,'')),'')
 ) returning id into v_order_id;

 for v_item in select value from jsonb_array_elements(p_items)
 loop
   v_quantity := (v_item->>'quantity')::integer;
   select * into v_menu_item from public.menu_items
    where restaurant_id=p_restaurant_id and name=v_item->>'item_name' and is_available;
   insert into public.order_items(order_id,menu_item_id,item_name,unit_price,quantity,line_total)
   values(v_order_id,v_menu_item.id,v_menu_item.name,v_menu_item.price,v_quantity,v_menu_item.price*v_quantity);
 end loop;

 insert into public.order_status_history(order_id,old_status,new_status,changed_by,note)
 values(v_order_id,null,'pending_restaurant',v_user_id,'Order placed by customer.');
 return v_order_id;
end;
$$;

revoke all on function public.create_customer_order(uuid,text,text,text,text,text,text,jsonb) from public, anon;
grant execute on function public.create_customer_order(uuid,text,text,text,text,text,text,jsonb) to authenticated;
