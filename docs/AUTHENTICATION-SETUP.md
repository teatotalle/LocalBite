# Customer authentication setup

## Authentication options implemented in the app

The customer screen at `/auth` has two modes: **Log in** and **Create account**. Each mode can use either:

- **Email & password**
  - Login: email address and password.
  - Create account: full name, Indian mobile number, email address, password and confirm password.
  - Required fields are marked with an asterisk and validated before submission.
  - Passwords must be at least 8 characters and both entries must match.
- **Mobile OTP**
  - Login: Indian mobile number and one-time SMS code.
  - Create account: full name, Indian mobile number and one-time SMS code. An email address or password is not required for this route.
  - The UI accepts a 10-digit Indian mobile number and supplies the +91 country code.
  - OTP send and verification calls are wired to Supabase Auth, but real SMS delivery is not active until a provider is configured.

Supabase Auth handles credential storage and verification. The app does not read or store a user's plaintext password. This reduces exposure, but no authentication design can promise that an account is immune to every breach or account takeover.

## Connect a development Supabase project

1. Create a new Supabase project for development. Do not use production data.
2. Open Project Settings → API and copy the project URL and publishable/anon client key.
3. Copy `mobile/.env.example` to `mobile/.env`.
4. Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
5. Never put a `service_role` key in the app or any `EXPO_PUBLIC_*` variable.
6. Review and apply the SQL migration in `supabase/migrations/202612040001_initial_schema.sql` to the development database.
7. In Supabase Authentication settings, enable email/password and configure email verification and redirect URLs for the app's scheme.
8. Restart Expo after changing environment variables.

## Enable Indian mobile OTP

1. In Supabase Dashboard, open Authentication → Providers and enable Phone authentication.
2. Configure an SMS provider supported by Supabase Auth (for example, Twilio) and add its credentials in the Supabase dashboard. Keep provider secrets out of the mobile app and source control.
3. Configure the SMS message template and any provider sender/registration requirements that apply to Indian numbers. Confirm current India delivery rules and pricing directly with the SMS provider before launch.
4. Set appropriate OTP expiry, resend cooldown and rate limits. Enable abuse protection/CAPTCHA where supported.
5. Test with dedicated development numbers and verify both first-time signup and existing-user login.
6. Only after testing should you enable the provider for production.

The app uses Supabase `signInWithOtp` and `verifyOtp` with SMS. The phone-only route is therefore an implementation path, not a claim that OTP delivery is already configured.

## Not implemented yet

- Google sign-in / Google OAuth. This can be added later if we decide we want it; it requires Google Cloud OAuth credentials and Supabase provider configuration.
- No Supabase project has been connected and no real email or SMS authentication has been tested.
- Email verification and password recovery redirect URLs need project-specific configuration.
- Account deletion, profile editing and customer support/recovery workflows remain to be implemented.
- Do not invite real customers or restaurants until RLS and order workflows have been tested with separate customer/operator test accounts.
