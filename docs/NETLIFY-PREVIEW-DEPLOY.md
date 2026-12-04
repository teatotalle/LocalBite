# LocalBite — Netlify preview deployment

## What this publishes
Only the compiled Expo web output in `mobile/dist` is deployed. The source tree, Git history, local environment files, and Supabase migration files are not part of the publish directory.

## Current setup
- Root `netlify.toml`: Netlify build settings, Node 22 and baseline security headers.
- `mobile/public/_redirects`: SPA route fallback for Expo Router's `web.output: single`.
- `mobile/dist`: generated successfully on 5 December 2026; 60 files, including `index.html` and Expo assets.
- Source-map scan of `mobile/dist`: no `.map` files found.
- `mobile/.env`: not present.
- `.env.example`: contains blank placeholders only.
- No Git remote or Netlify site link exists yet.
- Netlify CLI authentication has not been completed.

## One-time account setup
1. Create/sign into a Netlify account at https://app.netlify.com/.
2. Open PowerShell in the project root:
   `C:\Users\agnal\Documents\LocalFoodPlatform`
3. Run `npx netlify-cli login` and complete the browser authorization.
4. Run `npx netlify-cli init` and create/link a site named LocalBite Preview.
5. After the site is linked, run `deploy-preview.cmd` from the project root.

The first successful deploy command creates a draft preview URL that can be shared with a reviewer. Review the draft before making a production deploy.

## Repeat deployments
Run `deploy-preview.cmd`. It rebuilds the Expo web app and uploads a new draft deploy. The script does not publish to production.

For production publication, use the Netlify CLI's `--prod` flag only after the draft has been reviewed and approved.

## Important privacy and prototype limits
- A Netlify URL is publicly reachable by anyone who has it unless separate access control is configured. `noindex` headers discourage search indexing; they do NOT make the site private or password-protected.
- The preview contains sample restaurant/seller/admin interfaces. Seller and admin dashboards are demo UI only; they do not have real server-side role enforcement yet.
- Customer addresses, favourites, carts and demo orders are stored in that visitor's browser/device storage. They do not sync to the owner's laptop or to the seller dashboard.
- No Supabase project is connected and no real payment or order processing is active.
- Do not enter real customer personal information or payment card details into this prototype.
- The web bundle is compiled JavaScript and assets, not the original editable source tree, but frontend code is always inspectable by visitors. Never embed secrets in a frontend app.
- Netlify hosting does not turn this prototype into a production ordering system.

## Checks performed
- Expo web export completed successfully on 5 December 2026.
- `mobile/dist/index.html` exists.
- `mobile/dist/_redirects` exists and contains the SPA fallback.
- No source maps found under `mobile/dist`.
- A basic source scan found no hard-coded instance of the personal email/mobile shown in the user's screenshot.
