-- Allow authenticated clients to query their own restaurant memberships.
-- Row-level security remains responsible for restricting which rows are visible.
grant select on table public.restaurant_members to authenticated;
