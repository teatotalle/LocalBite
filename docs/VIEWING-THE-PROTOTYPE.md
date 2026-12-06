# Viewing LocalBite

## Local development preview
The Expo web preview uses port 8083.

1. Keep the Expo development server running on the Windows laptop.
2. Open a browser on that same laptop.
3. Visit `http://localhost:8083`.

To start it manually:

```powershell
Set-Location 'C:\Users\agnal\Documents\LocalFoodPlatform\mobile'
.\node_modules\.bin\expo.cmd start --web --port 8083
```

The local preview is separate from the public Netlify deployment.

## Customer journey
1. Create or sign in to a customer account using email and password.
2. Choose a supported locality.
3. Browse the restaurant catalogue and menu.
4. Add items from one restaurant to the cart.
5. Choose delivery or pickup and enter the required details.
6. Select cash on delivery.
7. Place the order. The Supabase database function validates the restaurant, service area, menu item availability, minimum order and authoritative item prices.
8. Open My Orders to see the signed-in customer's orders and their latest statuses.

Phone OTP is not enabled until an SMS provider is configured. Online payments and wallet payments are not enabled.

## Seller test journey
The first five test seller identities are linked to active restaurant memberships in Supabase:
- `spicegarden@localbite.test`
- `townkitchen@localbite.test`
- `coastalbiryanihouse@localbite.test`
- `annanmess@localbite.test`
- `tamilanbiryanipoint@localbite.test`

These are non-deliverable test email identities, not real Gmail inboxes. They require the passwords set when the test users were created. Do not put passwords in this document or source control.

1. Sign out of the customer account.
2. Open the sign-in page and choose seller sign-in.
3. Enter the relevant test seller email and its password.
4. The app checks the user's active restaurant membership before opening that restaurant's dashboard.
5. New customer orders appear in the seller's live order list. Order status changes are validated by Supabase.

## Current limitations
- The initial restaurant catalogue and menu content are sample data, not proof of real merchant participation.
- Menu editing and selected store settings in the seller portal remain local preview functionality.
- The platform admin dashboard is not yet a production-grade role-protected admin workflow.
- Seller test email addresses must be replaced with real business identities before launch.
- Netlify must have the two public Supabase build variables configured, and the deployed domain must be allowed in Supabase Auth settings.
- Phone OTP, online payments, push notifications and delivery dispatch are not integrated.
