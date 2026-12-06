-- Link the five confirmed pilot seller Auth users to their restaurants.
-- Idempotent: safe to reapply without duplicating memberships.
insert into public.restaurant_members (restaurant_id, user_id, membership_role, is_active)
values
 ('10000000-0000-4000-8000-000000000001', 'f0303358-7524-43c2-a7e9-5c11edfed9b7', 'owner', true), -- Spice Garden
 ('10000000-0000-4000-8000-000000000002', 'f60e969a-d84c-48d7-9aee-45531bcf51d8', 'owner', true), -- Town Kitchen
 ('10000000-0000-4000-8000-000000000003', '46600d15-e94a-4ad4-be51-8edb6b2cefe0', 'owner', true), -- Coastal Biryani House
 ('10000000-0000-4000-8000-000000000004', 'bda69a77-f0a5-4189-b7fa-5593ed8eb346', 'owner', true), -- Annan Mess
 ('10000000-0000-4000-8000-000000000005', 'e9fec08c-a191-4352-9153-3a023120fee9', 'owner', true)  -- Tamilan Biryani Point
on conflict (restaurant_id, user_id)
do update set membership_role = excluded.membership_role, is_active = excluded.is_active;
