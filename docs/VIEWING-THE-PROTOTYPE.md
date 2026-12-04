# Viewing the LocalFoodPlatform Prototype

## Current preview
The Expo web preview is configured on port 8083.

1. Keep the Expo development server running on the Windows laptop.
2. Open Chrome, Edge, or another browser on that same laptop.
3. Visit: http://localhost:8083
4. If the page does not load, check that the Expo terminal is still running and wait for Metro to finish bundling.

The preview is local to the development laptop. It is not a public website and cannot be opened from another device using localhost.

## Start the preview manually
Open PowerShell or the VS Code terminal and run:

```powershell
Set-Location 'C:\Users\agnal\Documents\LocalFoodPlatform\mobile'
.\node_modules\.bin\expo.cmd start --web --port 8083
```

Then open http://localhost:8083 in the browser.

To stop the development server, focus the terminal and press Ctrl+C.

## Suggested prototype walkthrough

### Customer experience
1. Check the selected locality on the home screen.
2. Change locality and return home.
3. Open Restaurants and choose a sample restaurant.
4. Browse the menu and add items.
5. Open the cart, change quantities and remove an item.
6. Try switching restaurants with items in the cart; confirm the mixed-restaurant protection.
7. Continue to checkout, choose Delivery or Pickup and enter sample details.
8. Place the demo order, review its reference and open Orders to see device-local demo history.
9. Reload the app and check that the cart/locality/order history persistence behaves as expected.

### Restaurant partner preview
1. Return home and select “Restaurant partner?”.
2. Accept or reject the sample new order.
3. Move an accepted order through Preparing and Ready.
4. Toggle a menu item between Available and Sold Out.
5. Pause and reopen the sample store.

### Platform administrator preview
1. Return home and select “Platform administrator”.
2. Enable/disable sample restaurant listings.
3. Pause/activate sample localities.
4. Review the future category placeholders and platform safeguards.

## Important limitations
- Restaurant names, menus, ratings, delivery times, prices, customer details and sample orders are fictional.
- Restaurant and admin dashboard controls only update local screen state. They are not connected to a backend and are not protected by real operator/admin roles.
- Customer checkout is a demonstration only. No real order is sent, no payment is collected, and no delivery is arranged.
- Customer demo history is stored on this device only; it is not synced to accounts or restaurants.
- There is no live Supabase backend, verified geofence, real order tracking, push notification or payment gateway yet.
