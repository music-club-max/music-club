# Music Club

A creator community for independent artists, musicians, producers, DJs, editors and video creators.

## Stack
- Next.js 15 / React 19
- Supabase Auth + PostgreSQL
- Cloudflare Pages (static export)

## Features currently implemented
- Responsive Music Club landing page and navigation
- Demo creator discovery cards and search
- Supabase email/password authentication
- Supabase-backed project listing and project publishing

## Deploy
Cloudflare Pages project: `music-club`
- Build command: `npm run build`
- Output directory: `out`
- Production branch: `main`

Cloudflare Pages GitHub integration needs reconnecting before automatic deployments can run. See [SETUP.md](./SETUP.md).

## Local development
```bash
npm install
cp .env.example .env.local
npm run dev
```

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`.

Do not commit secrets. Payments are not enabled.