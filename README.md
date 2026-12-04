# LocalFoodPlatform — prototype workspace

**Working codename:** LocalBite (temporary; final name not chosen)

An English-only, Android-first local-commerce prototype for the Marthandam–Colachel corridor in Kanyakumari district, including Kulasekharam and nearby communities.

## Product direction
- Customer app for restaurant discovery, menus, cart, checkout and order history.
- Restaurant partner dashboard for order handling, menu availability and store pause controls.
- Platform administrator dashboard for sample restaurant approvals, locality availability and marketplace oversight.
- Fictional demo restaurants and sample orders for prototype testing before real restaurant onboarding.
- Restaurants manage fulfilment; delivery zones, estimated delivery times, fees and pickup availability will be configured per business.
- Longer-distance ordering (including larger/party orders) may be supported when a restaurant opts in, with a clearly displayed fee, realistic ETA and any minimum-order/advance-notice rule.
- No WhatsApp hand-off and no live payment processing in the first prototype. Use a clearly labelled test/COD flow only.

## Development approach
- Expo + React Native + TypeScript.
- Laptop-first development using Expo web preview; Android device testing will follow.
- Supabase (Postgres, Auth, Storage, Realtime) is planned for the backend.
- Git for version control; secrets kept out of source control.

## Current prototype status
The customer journey includes locality selection, restaurant discovery, sample menus, cart, demo checkout, confirmation and local demo order history. The restaurant partner and platform admin dashboards are now available as interactive UI previews using fictional data and local component state. They are not connected to a backend and are not protected by real role-based authentication yet.

See `docs/TASK-1-STATUS.md`, `docs/MOBILE-STATE-AND-TESTING.md`, `docs/VIEWING-THE-PROTOTYPE.md`, `docs/BACKEND-DATABASE-DESIGN.md` and `docs/THREAT-MODEL.md`.

## Confirmed product direction
This is one shared local-commerce platform, not separate restaurant and grocery apps. The first release focuses on restaurant ordering, with future categories such as bakeries, cafes, grocery stores, vegetable shops and everyday essentials. Each business will eventually manage its own catalogue, availability, service localities, delivery rules and orders through its dashboard. Platform owners will manage the overall marketplace through an administrator dashboard.

The MVP uses business-managed delivery and optional pickup. Long-distance, bulk and advance orders are available only when a business enables and configures them. The prototype uses fictional businesses and test data; no real payment gateway or card data is involved. New business categories will be added gradually after the restaurant MVP is validated.
