-- LocalBite fictional pilot restaurants for seller-portal testing.
-- These are replaceable sample business records, not real merchant data.
insert into public.localities (name) values
 ('Thiruvattar'), ('Aattur')
on conflict (name) do nothing;

insert into public.restaurants (id,name,description,status,accepts_delivery,accepts_pickup)
values
 ('10000000-0000-4000-8000-000000000001','Spice Garden','Sample South Indian, biryani and meals restaurant.','active',true,true),
 ('10000000-0000-4000-8000-000000000002','Town Kitchen','Sample homestyle South Indian restaurant.','active',true,true),
 ('10000000-0000-4000-8000-000000000003','Coastal Biryani House','Sample biryani and seafood restaurant.','active',true,true),
 ('10000000-0000-4000-8000-000000000004','Annan Mess','Sample meals and parotta restaurant.','active',true,true),
 ('10000000-0000-4000-8000-000000000005','Tamilan Biryani Point','Sample biryani and grill restaurant.','active',true,true),
 ('10000000-0000-4000-8000-000000000006','Nagercoil Tiffin House','Sample dosa and tiffin restaurant.','active',true,true),
 ('10000000-0000-4000-8000-000000000007','Coastal Spice Kitchen','Sample coastal seafood restaurant.','active',true,true),
 ('10000000-0000-4000-8000-000000000008','Spice Leaf Vegetarian','Sample vegetarian South Indian restaurant.','active',true,true),
 ('10000000-0000-4000-8000-000000000009','Karungal Grill House','Sample grill and shawarma restaurant.','active',true,true),
 ('10000000-0000-4000-8000-000000000010','Village Pot Kitchen','Sample traditional meals and curry restaurant.','active',true,true)
on conflict (id) do update set
 name=excluded.name, description=excluded.description, status='active',
 accepts_delivery=excluded.accepts_delivery, accepts_pickup=excluded.accepts_pickup,
 updated_at=now();

insert into public.restaurant_service_areas
 (restaurant_id,locality_id,delivery_fee,minimum_order,delivery_enabled,pickup_enabled,estimated_minutes)
select r.id,l.id,25,100,true,true,35
from (values
 ('10000000-0000-4000-8000-000000000001'::uuid,'Marthandam'),
 ('10000000-0000-4000-8000-000000000001'::uuid,'Kulasekharam'),
 ('10000000-0000-4000-8000-000000000001'::uuid,'Kuzhithurai'),
 ('10000000-0000-4000-8000-000000000002'::uuid,'Kulasekharam'),
 ('10000000-0000-4000-8000-000000000002'::uuid,'Karungal'),
 ('10000000-0000-4000-8000-000000000003'::uuid,'Colachel'),
 ('10000000-0000-4000-8000-000000000003'::uuid,'Monday Market'),
 ('10000000-0000-4000-8000-000000000003'::uuid,'Karungal'),
 ('10000000-0000-4000-8000-000000000004'::uuid,'Marthandam'),
 ('10000000-0000-4000-8000-000000000004'::uuid,'Karungal'),
 ('10000000-0000-4000-8000-000000000005'::uuid,'Kuzhithurai'),
 ('10000000-0000-4000-8000-000000000005'::uuid,'Marthandam'),
 ('10000000-0000-4000-8000-000000000006'::uuid,'Thiruvattar'),
 ('10000000-0000-4000-8000-000000000006'::uuid,'Aattur'),
 ('10000000-0000-4000-8000-000000000007'::uuid,'Colachel'),
 ('10000000-0000-4000-8000-000000000007'::uuid,'Monday Market'),
 ('10000000-0000-4000-8000-000000000008'::uuid,'Kulasekharam'),
 ('10000000-0000-4000-8000-000000000008'::uuid,'Marthandam'),
 ('10000000-0000-4000-8000-000000000009'::uuid,'Karungal'),
 ('10000000-0000-4000-8000-000000000009'::uuid,'Colachel'),
 ('10000000-0000-4000-8000-000000000010'::uuid,'Aattur'),
 ('10000000-0000-4000-8000-000000000010'::uuid,'Thiruvattar')
) as seed(restaurant_id,locality_name)
join public.restaurants r on r.id=seed.restaurant_id
join public.localities l on l.name=seed.locality_name
on conflict (restaurant_id,locality_id) do update set
 delivery_fee=excluded.delivery_fee, minimum_order=excluded.minimum_order,
 delivery_enabled=excluded.delivery_enabled, pickup_enabled=excluded.pickup_enabled,
 estimated_minutes=excluded.estimated_minutes;
