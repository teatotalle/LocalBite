# Mobile state and testing

## Local persistence
The prototype cart and selected locality are stored on the device with AsyncStorage under @localfood/app-state-v1.
- Cart line data and quantities are restored after app restart.
- Selected locality is restored after app restart.
- Completed demo checkouts are recorded in a local device-only demo history with a reference ID, restaurant, locality, items, subtotal and timestamp.
- Demo history is not sent to a restaurant, is not a real order and is not synchronized across devices.
- Restored entries receive basic shape and numeric validation.
- This is device-local prototype state, not a synced account cart.
- Clearing the cart persists an empty cart.
- No payment details or passwords are stored in this state.

## Manual regression checklist
1. Open home and select a different locality.
2. Open a restaurant and add a menu item.
3. Open cart; verify item, price, quantity and subtotal.
4. Complete a demo checkout and verify a demo reference appears on the confirmation screen.
5. Open Orders and verify the demo record, item lines, locality and subtotal are displayed.
6. Reload the app and verify the demo record remains in local order history.
7. Change quantity and remove an item.
8. Add an item, reload the app, and verify cart restoration.
9. Reload and verify selected locality restoration.
10. Clear cart and reload; verify it remains empty.
11. Switch restaurants and verify mixed-restaurant cart protection.
12. Open /auth; verify demo notice appears without Supabase credentials.
13. Confirm auth does not claim success when Supabase is unconfigured.
14. Open /restaurant-dashboard and test accept, reject, preparation, menu availability and store pause controls.

## Remaining backend work
- Connect a development Supabase project and apply the reviewed migration.
- Test email confirmation, sign-in, password recovery and sign-out with test accounts.
- Add profile editing and account deletion.
- Add trusted order creation and restaurant status-update workflows before enabling real orders.
- Sync carts to accounts only if cross-device carts are required.
