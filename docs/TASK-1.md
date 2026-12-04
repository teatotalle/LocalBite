# Task 1 — Foundation and prototype definition

**Status:** In progress  
**Goal:** establish a stable, secure, testable project foundation before building customer-facing features.

## 1. Product decisions for the prototype
1. English-only interface for the first release; no Tamil localisation in this scope.
2. Android-first app built with Expo + React Native + TypeScript.
3. Laptop-only development is supported: browser preview and Android emulator can be used without owning an Android phone. Borrow a physical Android phone later for real-device checks (permissions, notifications, layout and performance).
4. No WhatsApp ordering hand-off. Orders are created in the app and stored in the backend.
5. Demo data only: fictional restaurant, menu, test customer and restaurant operator.
6. Customer can browse, add items to cart, enter delivery/pickup details and submit a test order.
7. Restaurant operator can view only orders belonging to their restaurant and update allowed statuses.
8. Admin can manage demo restaurants, service zones and delivery rules. Admin privilege is never granted from a client-editable profile field.
9. No real payment processing in the first prototype. Clearly label payment as test/COD; do not collect card details.
10. Restaurants control their own delivery. Each restaurant configures service areas, delivery fee rules, minimum order, estimated preparation/delivery time, pickup option and whether long-distance/large orders are accepted.

## 2. Geography and delivery model
Initial discovery corridor: Marthandam, Kuzhithurai, Karungal, Monday Market, Kolasegaram and Colachel, plus nearby villages only where a participating restaurant confirms service.

Do not use a single hard-coded radius for every restaurant. Model restaurant-specific service zones or delivery rules. At checkout, validate the selected customer locality against the restaurant's service coverage and show:
- delivery available / unavailable;
- delivery fee before order submission;
- estimated delivery/preparation window (not a guaranteed promise);
- minimum order and advance-notice requirements, if any;
- pickup availability.

Long-distance and bulk/party orders: allow them only when the restaurant explicitly enables them. They may have a higher distance-based delivery fee, minimum basket value, advance notice and restaurant confirmation. Do not promise delivery time until the restaurant accepts the order. The first prototype can use admin-configured locality/zone fees; map-distance automation can come later.

## 3. Recommended stack
- Expo + React Native + TypeScript: Android app and later web dashboard reuse.
- Expo Router: navigation and route organisation.
- Supabase: PostgreSQL, Auth, Storage and Realtime.
- Git + GitHub: source history and collaboration.
- Expo web preview for laptop-only UI testing; Android emulator for Android-specific testing.

## 4. First prototype scope (MVP)
**Customer:** browse by locality, list restaurants serving that locality, view menu, item detail, cart, delivery/pickup selection, address/contact form, place order, order confirmation and order history/status.

**Restaurant:** authenticated demo login, incoming orders for its own restaurant, accept/reject, preparing, ready/out-for-delivery, completed/cancelled as allowed transitions; manage menu availability and delivery rules.

**Admin:** protected management of demo restaurants, localities/zones, fee rules and test orders. Never expose service-role credentials in the app.

**Out of scope:** live GPS tracking, delivery fleet, coupons, loyalty, reviews, chat, multiple payment gateways, subscriptions, real restaurant onboarding and production-scale analytics.

## 5. Data model to design in Task 2
- profiles (auth user id, display name, phone, role metadata controlled by trusted admin)
- localities and service_zones (locality name, active flag, coverage and fee configuration)
- restaurants (name, address, operating hours, active state, fulfilment modes)
- restaurant_members (user id, restaurant id, operator role)
- restaurant_service_areas (restaurant id, locality/zone id, fee, ETA range, minimum order, long-distance/bulk enabled)
- categories and menu_items (restaurant id, name, description, price in paise, availability, image path)
- orders (customer id, restaurant id, delivery locality/address snapshot, status, fulfilment mode, delivery fee, totals, timestamps)
- order_items (order id, item id snapshot, item name/price/quantity at purchase time)
- order_status_events (order id, actor id, old/new status, timestamp)

Use integer paise for money; never floating-point currency. Store order-item price/name snapshots so later menu edits do not rewrite history. Backend calculates totals and delivery fees from trusted configuration.

## 6. Task 1 checklist
- [x] Inspect connected Windows development environment.
- [x] Confirm Node.js, npm and Git availability.
- [x] Confirm Flutter and Android SDK are not currently available in default paths.
- [x] Create project workspace and documentation.
- [x] Generate Expo Router tabs starter and install npm dependencies.
- [x] Initialise Git and add a safe `.gitignore`.
- [ ] Run Expo web preview on laptop and verify it renders.
- [ ] Decide whether to install Android Studio/emulator (optional, useful for Android-specific checks).
- [ ] Record exact setup steps and known blockers.
- [ ] Finalise exact locality list and initial sample delivery rules.

## 7. Security requirements from day one
- No secrets, elevated API keys, or real personal data in Git.
- Supabase publishable/anon key may be used in client only with strict RLS; service-role/secret key is server-only.
- Enable RLS on every exposed table; explicitly test allow and deny cases for each role.
- Customer may read/update only their own profile and read only their own orders.
- Restaurant operator may access only orders/menu for restaurants they are explicitly assigned to.
- Customer cannot set order status, price, restaurant ownership, role or totals in trusted fields.
- Backend calculates totals and validates restaurant availability, locality coverage, delivery fee and minimum order.
- Validate all input and enforce allowed order-status transitions server-side.
- Rate-limit sensitive endpoints and authentication flows; redact phone numbers/address from logs.
- Use synthetic test accounts and data until privacy, legal and operational readiness is confirmed.

## 8. Definition of done for Task 1
A reproducible local project exists, dependencies install cleanly, the app opens in a laptop browser preview, the architecture and scope are documented, Git is initialised, and the threat model is agreed. Android emulator/device testing may follow; a physical Android phone is not a blocker for Task 1.

## 9. Risks / decisions to revisit
- Whether the legal operating model makes the platform an e-commerce food business operator; obtain FSSAI/CA advice before real order facilitation.
- Google Play developer account type and current testing rules before public release.
- Privacy policy, terms, grievance/contact process, cancellation/refund policy and data-retention plan before production.
- Delivery fees, long-distance/bulk-order policy and realistic ETAs must be validated with local restaurants; never infer exact road distance from locality names alone.

## Confirmed product and architecture decisions (2026-12-04)

The project owner confirmed the following decisions:
- One customer application and one shared platform for all business categories.
- Restaurants are the first MVP category; bakeries, cafes, groceries, vegetable shops and everyday essentials are planned expansion categories.
- The architecture must support multiple business categories from the beginning, without building every category in the first release.
- Each participating business has its own account/dashboard and independently configures products, operating hours, service localities, delivery charges, minimum order values and delivery options.
- The platform owners (the user and their brother) operate the platform through administrator accounts/dashboard.
- Customer app, business dashboard and platform admin dashboard share the same backend, with strict role and business-level access controls.
- Use the spelling **Kulasekharam** for the locality.

### Product architecture implications
Use a generic business model with business categories/types, business-specific catalogues, products/menu items, availability and stock fields where relevant, locality/service-zone rules, delivery configuration and orders. Keep category-specific behaviour modular: restaurant preparation statuses differ from grocery inventory, quantity and substitution workflows. The backend must calculate and validate prices, fees and order totals; clients must not be trusted to set authoritative values.

### Delivery and rollout constraints
The first version uses business-managed delivery and optional pickup. Delivery availability is business-specific. Long-distance, bulk and advance orders are supported only where the business opts in and configures applicable fees, minimums, advance notice and confirmation. Show charges and estimated delivery information before checkout; do not promise a final ETA before business confirmation. Configure service areas and fees manually for the MVP; consider mapping/road-distance integration later.

Build and validate the restaurant MVP first using fictional businesses and test accounts. Add further categories incrementally after validation. No real payment gateway or card-data collection in the prototype.
