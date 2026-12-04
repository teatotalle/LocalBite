# Task 1 — live execution notes

## Environment
- Authorized Windows 11 development machine connected through Desktop Commander.
- Node.js v22.16.0, npm 10.9.2, Git 2.56.0 and Python 3.12.10 available.
- Expo Router / React Native / TypeScript project: `Documents\\LocalFoodPlatform\\mobile`.

## Customer prototype
- Home screen with locality selector, account/cart shortcuts, responsive hero, categories and sample restaurant previews.
- Foreground location flow using Expo Location: explicit permission request, GPS fix, reverse geocoding on native devices, best-effort matching to six configured localities, and manual selection fallback.
- Localities: Kulasekharam, Marthandam, Kuzhithurai, Karungal, Monday Market and Colachel.
- Restaurant list filters fictional sample restaurants against example service areas.
- Sample menus, add-to-cart and single-restaurant cart guard.
- Cart quantity controls, subtotal and empty-cart state.
- Demo checkout with delivery or pickup and basic required-field checks.
- Demo confirmation clearly states no restaurant receives an order, no payment is taken and no delivery is arranged.
- Orders tab displays locally persisted demo checkout history, clearly labelled as device-only and not live tracking.
- Cart, selected locality and demo order history persist locally using AsyncStorage.

## Restaurant partner dashboard (new)
- `/restaurant-dashboard` contains sample incoming orders with accept/reject and preparation/ready status controls.
- Includes sample menu availability toggles and open/paused store controls.
- All content is fictional and state is local to the screen; no restaurant receives notifications and no real orders are changed.

## Platform admin dashboard (new)
- `/admin-dashboard` shows sample restaurant directory, approval/disable controls, locality availability toggles and future category placeholders.
- Includes a short platform safeguards panel.
- All content is fictional and state is local to the screen; no real business or marketplace records are changed.
- Neither dashboard is protected by actual operator/admin authentication yet. Do not expose these previews as production controls.

## Authentication and backend preparation
- Customer authentication UI includes email sign-up, sign-in, password reset request and sign-out, with an explicit demo-mode state when Supabase credentials are absent.
- Supabase client and `mobile/.env.example` are present. No live Supabase project is connected.
- Initial database migration is unexecuted and requires review/testing.
- Orders intentionally have no direct client write policies; a trusted server-side order workflow is required.
- Database design and threat model are in `docs/BACKEND-DATABASE-DESIGN.md` and `docs/THREAT-MODEL.md`.

## Validation and known limitations
- A previous Expo Doctor run passed 20/20 checks before the latest dashboard work.
- TypeScript passed on the latest run after the dashboard additions; ESLint validation is currently running / pending confirmation.
- Expo Metro is running at `http://localhost:8083`. Older Metro logs contain transient errors from before the latest source fixes; check a fresh bundle before treating the web preview as verified.
- The latest dependency audit reports three moderate advisories involving `minimatch` through Expo's fingerprint dependency. The suggested forced fix would downgrade Expo across a breaking major version, so it was not applied.
- Native Android permission behavior still requires an Android build and physical-device test.
- GPS-to-locality matching is best-effort text matching, not a verified boundary/geofence service.
- Search and future categories remain visual placeholders.
- No real orders, payments, push notifications, live inventory, synced customer accounts, restaurant/operator role enforcement or Play Store build yet.

## Security direction
- Never put Supabase service-role credentials or secrets in the mobile client.
- Enforce authorization, restaurant ownership, order totals, delivery fees, service areas and order-state transitions server-side.
- Apply and test Row Level Security before real user data is introduced.
- Use synthetic demo data until security and operational checks are complete.

## Next work
1. Complete lint/Expo validation and fresh web bundle checks.
2. Manually test customer, restaurant and admin preview routes in the browser.
3. Review and test the database migration in a separate Supabase development project.
4. Implement trusted order creation and status transition workflows before enabling real ordering.
5. Add role-based authentication and backend-backed restaurant/admin dashboards.
