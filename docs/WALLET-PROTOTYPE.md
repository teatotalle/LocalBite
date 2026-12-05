# LocalBite wallet prototype

## Customer experience

The customer tab bar now has four evenly spaced destinations: Home, Search, Wallet and Account. The wallet screen shows an available balance, add-money action, recent credit/debit activity, a sample welcome promotion, wallet feature explanations and support entry point.

Checkout includes LocalBite Wallet as a payment option. A demo payment is accepted only when the local demo balance covers the order subtotal; otherwise the customer can open the wallet to add demo funds. A successful demo wallet checkout reduces the local balance and records a debit transaction.

## Prototype-only behaviour

- Initial illustrative balance: ₹1,250.
- Sample activity: ₹1,500 welcome credit and ₹250 sample restaurant debit.
- Add-money choices: ₹100, ₹250, ₹500, ₹1,000, or a custom amount between ₹50 and ₹10,000.
- Top-ups and checkout debits update AsyncStorage on the current device only.
- No UPI intent, card capture, bank transfer, gateway, settlement, real stored value, refund or cash-out exists.
- The welcome reward panel is concept copy only. No free order, discount or reward is promised or applied.
- Do not use sample balance as real customer funds or migrate demo transactions into a production ledger.

## Production architecture required before real money

A wallet is a financial ledger, not just a balance field. Before enabling real money, design and review a server-authoritative, double-entry ledger with immutable journal entries, unique idempotency keys, currency and amount precision, pending/available/blocked balances, top-up reconciliation, order debit and refund postings, chargeback/dispute handling, audit history, limits, fraud monitoring, account recovery controls and strict per-user row-level security. Every balance-changing operation must execute transactionally on a trusted backend; the client must never set its own balance or create authoritative ledger entries.

Use a regulated payment provider and obtain specialist legal/compliance advice for India/UAE availability, stored-value / prepaid payment instrument requirements, KYC, safeguarding, refund and expiry rules, consumer disclosures, tax and cross-border restrictions. Confirm the operating country and currency model before choosing the provider. Never ship a Supabase service-role key in the mobile app.

## Promotion design decision still needed

The screen currently describes a possible first-three-wallet-orders welcome reward without assigning a cash value or promising free orders. Define whether the benefit is a delivery-fee waiver, fixed discount, percentage cashback or points; specify caps, minimum basket, eligible stores, expiry, refunds and abuse controls before implementing it.
