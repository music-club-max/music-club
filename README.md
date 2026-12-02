# Music Club

A creator network for independent musicians, producers, DJs, editors and video creators.

## Stack
- Next.js 15 / React 19
- Supabase Auth and PostgreSQL
- Cloudflare Workers hosting (OpenNext adapter)

## Development
1. `npm install`
2. Copy `.env.example` to `.env.local` and set Supabase public URL/key.
3. `npm run dev`

## Production status
The Supabase database and RLS policies are provisioned. The app currently has demo creator cards; project listings and signup/login use Supabase. Channel directory, creator messaging, notifications, payment activation and moderation need further implementation. Razorpay is intentionally not enabled until credentials and verified webhook processing are configured.

Never commit `.env.local`, service-role keys, or payment secrets.
