# Initial threat model — LocalFoodPlatform

**Environment:** early prototype; synthetic data only.  
**Security objective:** a customer, restaurant operator or curious tester must not be able to access or alter another party's data or privileged actions.

## Assets
- Customer identity, phone number and delivery address.
- Restaurant account and menu data.
- Orders, prices, delivery fees, status history and customer/restaurant relationships.
- Admin privileges and backend credentials.
- App signing credentials and release artifacts.

## Trust boundaries
1. Android app ↔ public API/backend.
2. Customer ↔ restaurant operator.
3. Restaurant A ↔ Restaurant B.
4. Normal user ↔ platform administrator.
5. Development/test environment ↔ production environment.

## Main threats and controls
| Threat | Required control / test |
|---|---|
| IDOR: customer changes order ID to view another order | RLS and ownership checks; attempt cross-account reads |
| Restaurant sees competitor orders | restaurant membership mapping + RLS; test cross-restaurant access denied |
| Customer changes item price, total or delivery fee | backend recomputes from trusted menu and zone configuration; tamper request test |
| Customer changes own role to admin | role stored in trusted metadata; client update denied |
| Fake status updates | server-side transition rules; customer cannot update status |
| Customer orders outside service area | backend validates restaurant-locality coverage at checkout |
| Delivery fee/ETA manipulation | fee and ETA sourced from trusted restaurant-zone rules, not client-supplied totals |
| Secret key leaked in app bundle/Git | secret scanning, environment files ignored, no service key in client |
| Malicious/invalid input | schema validation, length limits, parameterised queries |
| Spam orders / brute force | auth protections, rate limits, abuse monitoring |
| Address/phone leakage in logs | redact PII; use synthetic test data |
| Untrusted menu image upload | file type/size limits, safe storage and rendering |

## Security test plan (later tasks)
- Authentication: invalid credentials, session expiry, logout, account recovery.
- Authorisation: customer A vs customer B; restaurant A vs restaurant B; customer vs operator; operator vs admin.
- API tampering: order IDs, restaurant IDs, item IDs, quantities, prices, delivery fees, totals and status fields.
- Database: RLS enabled on all exposed tables; explicit positive and negative tests.
- Storage: attempt unauthorised image read/write and unsafe object key manipulation.
- Mobile: inspect app configuration and release bundle for secrets; verify secure session handling.
- Abuse: repeated order submissions, oversized inputs, invalid quantities and rapid login attempts.

Only test systems and accounts you own or have explicit permission to assess. Keep evidence free of real customer data.