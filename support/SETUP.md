# JB AI Support
Customer chat: https://paymentlinkaccess.github.io/jbhereiam/support/
Owner inbox: https://paymentlinkaccess.github.io/jbhereiam/support/admin.html
Customers enter an email and chat without OTP. Email is unverified, not proof of identity or payment.
Owner inbox is restricted by the server to blakeallen1232@gmail.com and uses email-link login.
Supabase project ref: vvavsherdpabfdoskdfo. Dedicated jb_support_chats/jb_support_messages tables and jb-support function isolate these chats from Private Gallery support.
Enable Supabase Auth > Providers > Anonymous sign-ins. Add OPENAI_API_KEY in Edge Function secrets (optional OPENAI_MODEL; default gpt-4.1-mini).
AI cannot grant access, verify payment from screenshots, issue refunds, cancel subscriptions or send recovery links. Stripe server-side state is authoritative.
