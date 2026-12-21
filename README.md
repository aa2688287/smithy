# Temp Cover Insurance

A recreation of the Temp Cover Insurance website, hosted with GitHub Pages and connected to the existing TempCover Supabase project.

## Current setup

- Static frontend suitable for GitHub Pages.
- Existing Supabase project: `lvjdaizpaqjnchjvrsni`.
- Existing Edge Functions used by the frontend:
  - `dvla-vehicle-lookup`
  - `create-checkout`
- Supabase Auth for customer sign-in.
- Existing `quotes`, `profiles`, `policies`, and `customer_notifications` tables.

The frontend uses only the Supabase publishable key. Never add the Supabase service-role key, Stripe secret key, DVLA key, or webhook signing secret to this repository.

## Deployment

GitHub Actions deploys the repository root to GitHub Pages on pushes to `main`. In repository Settings → Pages, choose GitHub Actions as the build and deployment source.

## Important integration note

The existing `create-checkout` Edge Function currently has success and cancellation URLs hard-coded to `https://tempcoverinsurance.uk`. Keep that domain connected to this GitHub Pages site, or update those two URLs in the Edge Function before testing checkout on a different domain.

Insurance sales must only be enabled once the insurer/intermediary permissions, underwriting, eligibility rules, and policy documents are confirmed.
