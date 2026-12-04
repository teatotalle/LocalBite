# LocalBite — Session checkpoint (5 December 2026)

## Project location
`C:\Users\agnal\Documents\LocalFoodPlatform`

The existing project is the source of truth. Continue from these files; do not recreate the app or overwrite working customer flows.

## Work completed in this session

### Seller dashboard
Replaced the earlier basic Spice Garden seller preview in:
- `mobile/app/restaurant-dashboard.tsx`

The new preview is organised as a desktop-style business portal with a left navigation and six sections:
1. Overview — new/active/completed demo order counts, sample sales, recent orders, store controls.
2. Orders — filters for order status, customer/order details, delivery/pickup, customer notes, accept/reject and status progression.
3. Menu — sample catalogue, availability toggles, and a working local Add menu item form.
4. Store settings — store visibility, accepting orders, delivery/pickup switches, prep time, minimum order and contact number fields, opening-hours preview.
5. Delivery areas — sample locality enable/disable controls and delivery policy guidance.
6. Promotions — sample promotion toggle and offer text.

Order preview lifecycle:
New → Accepted → Preparing → Ready → Out for delivery → Completed.
Pickup can move from Ready to Completed. Rejection is available for new orders.

The page identifies itself as PREVIEW MODE. Its sample data and changes are component state only. They do not persist to Supabase, appear in the customer app, send notifications, or represent actual customer orders. Some controls (for example full menu editing and opening-hour configuration) are still preview/future UI, not complete backend features.

### Validation
After the dashboard update:
- `npx tsc --noEmit` passed.
- `npx eslint app src` passed.

These are code checks, not a full manual browser or Android test. A JSX wrapper issue and one lint apostrophe were corrected before the passing run.

## Existing project status to retain

### Customer app
The customer-side prototype already includes:
- Home and category browsing
- Locality/address selection and address book
- Restaurant list and sample menus
- Cart and demo checkout
- Demo order confirmation and local order history
- Profile and personal information
- Search and favourites work previously added in earlier sessions

The customer checkout is still a demo flow. It does not create a real backend order, charge a payment method, or notify a restaurant.

### Admin dashboard
File: `mobile/app/admin-dashboard.tsx`

It remains the earlier basic local-state preview with sample restaurant approval toggles, locality availability, categories and safeguards. It has NOT yet been upgraded in this session.

### Backend
- No Supabase project has been connected.
- `.env.example` has placeholder values; no real credentials should be invented or committed.
- Initial SQL migration exists at `supabase/migrations/202612040001_initial_schema.sql`, but it is a starter migration, not executed or production-ready.
- Auth, database-backed seller accounts, restaurant onboarding, real orders, realtime updates and notifications are not live.
- Never put a Supabase service-role key in the client app.

## Architecture decisions agreed in conversation

Target platform has three interfaces backed by one shared database:
1. Customer: Android app.
2. Business partners: responsive web portal, usable on a computer; mobile-friendly layout can be supported too.
3. Platform owner/admin: separate web admin portal.

A restaurant owner signs into the shared business portal and only sees the restaurant(s) assigned to their account. The platform admin should be able to add a business through a form (business name, owner/contact, category, address, logo, service areas, delivery fees, minimum order, hours, delivery/pickup settings), invite the owner to set up their credentials, and manage the business without writing code for each new seller.

All business categories should use a reusable onboarding/catalogue model (restaurant first; later bakery, cafe, grocery, vegetables and essentials). Keep tenant isolation and role-based access enforced in the backend, not merely by hiding UI.

### Order lifecycle concept
- Customer submits order.
- Restaurant receives it and accepts/rejects.
- Restaurant manually updates Accepted → Preparing → Ready.
- Pickup: customer is told it is ready for collection, then order is completed.
- Delivery: restaurant marks Out for delivery, then Delivered/Completed.
- Customer sees status changes in the app.
- Later: Supabase Realtime for status updates; push notifications and possibly SMS/WhatsApp Business after consent/provider setup.
- Live driver GPS tracking is a later phase, not required for initial launch.

## Recommended next session tasks

1. Open the existing Expo web preview and manually inspect the updated Spice Garden dashboard at desktop width and a narrower/mobile width. Check layout, scrolling, navigation, order status buttons, Add menu item modal and all six sections.
2. Fix any visual or functional issues found in that manual test.
3. Upgrade `mobile/app/admin-dashboard.tsx` into a proper admin portal, prioritising:
   - Dashboard overview and platform metrics (clearly marked demo data)
   - Restaurant directory and details
   - Add Restaurant form
   - Approval/suspension controls
   - Invite business owner / account setup flow (UI preview only until Auth is connected)
   - Localities/service-area oversight
   - Category management
   - Order oversight and basic support tools
   - Clear demo-mode notice
4. Decide and implement the web routing/deployment shape for the seller and admin portals. Prefer reusable responsive screens and role-based routing rather than separate hard-coded copies.
5. Then connect Supabase in a development project and implement/test authentication, business memberships, tenant isolation, menu CRUD, service-area configuration, trusted order creation/status transitions, and realtime updates.
6. Add push/SMS notifications after the order lifecycle is secure and reliable.

## Important working rules
- Preserve the customer app; don't casually refactor unrelated routes.
- Keep demo data visibly labelled as demo.
- Don't claim local preview actions are persisted or sent to customers.
- Don't connect production users or real payment collection during prototype work.
- Test after each meaningful change with TypeScript and ESLint, then manually inspect the actual preview.
- Do not run `npm audit fix --force`.
- Current preview Metro process may already be running on port 8083. Check active sessions before starting another; don't kill existing processes without asking.

## Git / saving
Code and this checkpoint are saved on the laptop. Git has previously been initialized, but the project was still showing untracked files and no commit had been made. Check `git status` before deciding whether to stage/commit; do not include secrets or local environment files.
