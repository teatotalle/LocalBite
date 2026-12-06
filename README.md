# LocalBite

**Working name:** LocalBite (final brand is still to be confirmed).

An English-language, Android-first local-commerce platform for Marthandam, Colachel and nearby Kanniyakumari district localities.

## Product
- Customer experience for restaurant discovery, menus, cart, checkout and order history.
- Restaurant partner portal for restaurant-specific order handling.
- Platform administration portal for marketplace operations.
- Restaurant-managed delivery and optional pickup.
- Initial pilot catalogue contains fictional/sample restaurant listings and sample menu data.
- Cash on delivery only. No live card, UPI or wallet payment processing is integrated.

## Technology
- Expo, React Native, TypeScript and Expo Router.
- Supabase Auth and PostgreSQL with row-level security.
- Netlify deployment target for the web build.
- GitHub repository: `teatotalle/LocalBite`.

## Current implementation status
- Customer accounts use Supabase email/password authentication. Phone OTP is not enabled until an SMS provider is configured.
- Customer checkout calls a database function that validates restaurant availability, locality/service-area rules, menu availability, minimum order and database menu prices before creating an order.
- Customers can view their account's order history.
- Five pilot seller test identities are linked to their respective restaurant memberships in Supabase.
- Seller sign-in checks the authenticated user's active restaurant membership before opening the restaurant dashboard.
- Seller order lists read from Supabase and seller order status changes are validated by a database function.
- Initial menu data is seeded for the first five pilot restaurants.
- Menu editing and some store settings in the seller portal remain local preview functionality; they are not yet fully persisted to Supabase.
- The customer-facing catalogue still contains sample catalogue content. Do not represent fictional businesses as real partners.
- The admin portal is not yet a production-grade role-protected administration workflow.

## Local web preview
From the repository root:

```powershell
Set-Location .\mobile
npm ci
npx expo start --web --port 8083
```

Open `http://localhost:8083` on the same computer.

## Netlify build
The root `netlify.toml` configures a web export from `mobile` using Node 22. Configure these Netlify build environment variables for the production site:
- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

Use the Supabase project's public anon/publishable client key only. Never put a service-role or secret key in the browser build.

## Important launch limitations
- Test seller accounts use non-deliverable `.test` email addresses and must be replaced with real, verified business email identities before onboarding.
- Confirm the deployed Netlify domain is added to Supabase Auth's allowed redirect URLs and Site URL.
- Phone OTP, online payments, push notifications and live delivery dispatch are not integrated.
- Menu editing and selected store settings remain preview-only.
- Complete end-to-end testing on the deployed domain before inviting real customers or merchants.
