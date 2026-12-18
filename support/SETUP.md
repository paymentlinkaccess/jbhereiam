# JB — The Naughty List: Free support chat

## Deploy the customer chat on Cloudflare Pages
This folder is the standalone static support site. Keep the GitHub repository as the source; host the support site on Cloudflare Pages rather than GitHub Pages.

1. Create a Cloudflare account and stay on the **Workers Free** plan.
2. Open **Workers & Pages → Create → Pages → Connect to Git** and select `paymentlinkaccess/jbhereiam`.
3. Set the production branch to `main`.
4. Use no framework, leave the build command blank, and set the build output directory to `support`.
5. Deploy. Cloudflare will assign a `.pages.dev` address. The customer page is the project root (`/`) and the owner inbox is `/admin.html`.

## Connect free AI
1. In Cloudflare Dashboard → Workers AI → Use REST API, create a Workers AI API token with Workers AI Read and Workers AI Edit permissions. Copy the Account ID.
2. In Supabase Dashboard → Edge Functions → Secrets, add:
   - `CLOUDFLARE_ACCOUNT_ID` = your Cloudflare Account ID
   - `CLOUDFLARE_API_TOKEN` = your Cloudflare API token
   - Optional: `CLOUDFLARE_AI_MODEL` = `@cf/meta/llama-3.2-3b-instruct`
3. Keep Cloudflare on the **Workers Free** plan. Do not upgrade to Workers Paid or add a paid AI Gateway.

Cloudflare Workers AI's Free plan currently includes 10,000 Neurons per day. When the daily free allocation is exhausted, requests fail until the reset; they do not automatically switch to paid usage while the account remains on Workers Free. See https://developers.cloudflare.com/workers-ai/platform/pricing/ and https://developers.cloudflare.com/workers-ai/get-started/rest-api/.

## Supabase setup
In Supabase Auth settings, enable **Anonymous sign-ins** so customers can start without a password or OTP. Keep the existing Supabase project on its Free plan. Supabase Free has usage limits; the service can pause or reject requests when limits are reached.

## Features and boundaries
- Customer chat with email-only entry (the email is unverified and is not proof of purchase).
- Separate `jb_support_chats` and `jb_support_messages` tables; this does not use Private Gallery support data.
- Owner inbox restricted server-side to `blakeallen1232@gmail.com`, with email-link sign-in.
- AI replies through Cloudflare Workers AI free allocation.
- Human takeover, AI on/off, and close/reopen controls.
- The assistant cannot verify payments, grant access, issue refunds, cancel subscriptions, or send recovery links. Stripe server-side records and the owner remain authoritative.
- Never ask customers for card numbers, passwords, or verification codes.

**Cost guardrail:** Keep both Supabase and Cloudflare on their Free plans. No unlimited free service is guaranteed; when free quotas are reached, service may pause or fail rather than incur overage charges.
