# JB — The Naughty List: Free support chat

Customer chat: https://paymentlinkaccess.github.io/jbhereiam/support/
Owner inbox: https://paymentlinkaccess.github.io/jbhereiam/support/admin.html

## What is included
- Customer chat with email-only entry (the email is unverified and is not proof of purchase).
- Separate `jb_support_chats` and `jb_support_messages` tables; this does not use Private Gallery support data.
- Owner inbox restricted server-side to `blakeallen1232@gmail.com`, with email-link sign-in.
- AI replies through Cloudflare Workers AI, using the free Workers allocation.
- Human takeover, AI on/off, and close/reopen controls.

## One-time setup still required
1. In Supabase Auth settings, enable **Anonymous sign-ins**. This allows customers to enter with no password or OTP.
2. Create a Cloudflare account and keep the account on the **Workers Free** plan. Do not upgrade to Workers Paid or add a paid AI Gateway.
3. In Cloudflare Dashboard → Workers AI → Use REST API, create a Workers AI API token with Workers AI Read and Workers AI Edit permissions. Copy the Account ID.
4. In Supabase Dashboard → Edge Functions → Secrets, add:
   - `CLOUDFLARE_ACCOUNT_ID` = your Cloudflare Account ID
   - `CLOUDFLARE_API_TOKEN` = your Cloudflare API token
   - Optional: `CLOUDFLARE_AI_MODEL` = `@cf/meta/llama-3.2-3b-instruct`
5. Make sure Supabase remains on its Free plan and do not enable any paid add-ons.

Cloudflare Workers AI's Free plan currently includes 10,000 Neurons per day. If that allowance is exhausted, inference requests fail until the daily reset; they do not automatically switch to paid usage while the account remains on Workers Free. See https://developers.cloudflare.com/workers-ai/platform/pricing/ and https://developers.cloudflare.com/workers-ai/get-started/rest-api/.

Supabase Free and Cloudflare Workers Free have usage limits and can pause or reject requests when those limits are reached. No hosted service can promise unlimited free usage.

## Safety boundaries
The email entered at chat start is unverified contact information, not proof of identity or payment. The assistant cannot verify payments, grant access, issue refunds, cancel subscriptions, or send recovery links. Stripe server-side records and the owner remain authoritative. Never ask customers for card numbers, passwords, or verification codes.
