# Backend and database design

## Scope

This is the planned first production-shaped data model for the local ordering platform. It is not connected to a Supabase project yet. All prototype restaurant/menu data remains fictional and local to the app.

## Main entities

- **profiles**: one customer profile per Supabase Auth user. Authentication identity remains in `auth.users`.
- **localities**: the canonical delivery-area list.
- **restaurants**: business profile, owner-facing status, and public listing status.
- **restaurant_members**: maps authenticated operators to one or more restaurants. Membership, not a client-editable profile role, grants restaurant access.
- **restaurant_service_areas**: each restaurant's own locality coverage, delivery fee, minimum order, and delivery/pickup options.
- **menu_categories / menu_items**: restaurant-owned menu data and current price/availability.
- **orders / order_items / order_status_history**: customer orders, server-priced line snapshots, and an auditable status timeline.
- **admin_users**: explicit admin allow-list maintained only by a trusted backend process.
- The initial migration seeds the six prototype localities and creates a profile row when a new Supabase Auth user is registered.

## Security rules

1. Customers can read and update only their own profile.
2. Public users can read only active restaurants, active menu categories/items, and active localities/service areas.
3. Restaurant operators can read and update only restaurants to which they have an active membership.
4. Customers can read only their own orders and order items.
5. Operators can read orders for their assigned restaurants and update permitted operational fields through trusted server functions.
6. The mobile client must not directly insert orders or set prices, totals, delivery fees, restaurant ownership, or status history.
7. A trusted server function must re-read menu prices and availability, validate service coverage, calculate fees and totals, and enforce allowed status transitions in a transaction.
8. Supabase service-role keys must never be shipped in the app.

## Location handling

- Ask for foreground location permission only when the user chooses location detection.
- Store the chosen delivery locality separately from raw GPS coordinates.
- Do not persist exact coordinates by default. If a future delivery-pin feature requires them, collect only after clear explanation and retain only as long as operationally necessary.
- Reverse-geocoded address text is a suggestion, not proof of service eligibility.
- Final availability is checked against the restaurant's configured service areas, not merely the customer's GPS locality label.
- Always provide manual locality selection when permission is denied or geocoding is uncertain.

## Order lifecycle proposal

`pending_restaurant` → `accepted` → `preparing` → `ready_for_pickup` → `out_for_delivery` → `delivered`

Alternative terminal states: `rejected`, `cancelled`. Pickup orders may move from `ready_for_pickup` to `completed`. The server must validate transitions and write each change to `order_status_history`.

## Initial locality seed

The current prototype has: Kulasekharam, Marthandam, Kuzhithurai, Karungal, Monday Market, and Colachel. Confirm spellings, official coverage boundaries, and any additional villages with the project owners before production.

## Not yet implemented

- No Supabase project or credentials have been connected.
- No real authentication, order-creation RPC, payment, notifications, or operator/admin dashboard exists.
- SQL migration is a starting schema and must be reviewed and tested in a separate Supabase development project before production use.


## Restaurant search, menus, and delivery pricing

- The customer search experience should query one shared catalog of active restaurants, menu categories, and available menu items. Search must match restaurant names, cuisine/tags, dish names, and descriptions. A dish result must retain its restaurant relationship so selecting it opens the correct restaurant/menu.
- The current mobile catalog is a fictional local demo dataset in `mobile/src/data/catalog.ts`. It is not yet synced to Supabase. Production search must read from Supabase and apply active/availability filters server-side or through secure public-read policies.
- Restaurant delivery coverage and fee are configured per restaurant and locality in `restaurant_service_areas`. The existing `delivery_fee` column is the configured fee for that service-area pair; `minimum_order`, `delivery_enabled`, and `estimated_minutes` sit alongside it.
- The `orders.delivery_fee` column stores the fee snapshot accepted for that order, and `orders.total` must equal subtotal plus that snapshot. Do not recalculate old order fees when restaurant pricing changes.
- Initial launch can use a restaurant-managed flat fee per locality. If pricing later depends on actual distance, add a trusted server-side quote workflow that calculates road distance from the confirmed delivery point to the restaurant and applies a restaurant-defined base fee, per-kilometre rate, minimum/maximum, and delivery radius. The mobile client must display the quote returned by that workflow; it must never be authoritative for price calculation.
- The client may request a quote before checkout, but the order-creation transaction must revalidate service coverage, fee, minimum basket, item availability, and prices before saving the order.
- Never expose a live fee as guaranteed until the backend has validated the address and service zone. The current demo locality fees in `catalog.ts` are illustrative only.
