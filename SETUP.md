# MUSIC CLUB — Setup & deployment

## Stack
Next.js 15 / React 19, Supabase Auth + PostgreSQL, Cloudflare Pages static export.

## Supabase
The Supabase project is provisioned and has tables for profiles, channels, projects, collaboration requests, follows, posts, likes, comments, notifications, subscriptions and reports, with Row Level Security enabled.

Project URL: https://danwkjvzojrabnaixrzr.supabase.co
Project ref: danwkjvzojrabnaixrzr

The Supabase public URL and publishable key are configured as Cloudflare Pages environment variables. Never expose a service-role key in browser code.

## Cloudflare Pages
A Pages project named `music-club` has been created.
- Expected domain: https://music-club-209.pages.dev
- Build command: `npm run build`
- Output directory: `out`
- Production branch: `main`

Automatic Git deployments are not active yet. Cloudflare returned an internal Git installation error when connecting the repository. Reinstall/reconnect the Cloudflare Pages GitHub App from the Cloudflare dashboard, then connect `music-club-max/music-club` on branch `main`.

## Local development
1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Add the Supabase public URL and publishable key.
5. Run `npm run dev`.

## Current feature status
Implemented: responsive landing page, creator demo cards/search, Supabase email/password signup and login, Supabase-backed project listing and publishing.

Not yet implemented: channel submissions/directory, creator messaging, follows, community posts, notifications, moderation, and paid memberships. Payments are disabled and no payment is collected.
