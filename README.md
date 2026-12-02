# Music Club

**Grow Together, Create Together.**

A free creator community for musicians, YouTubers, lyric video editors, producers, DJs and independent artists.

## Stack
- Next.js 15 / React 19
- Supabase Auth + PostgreSQL + Row Level Security
- Cloudflare Pages (static export)

## Features in this build
- Email/password sign-up, sign-in and sign-out
- Creator profiles and creator discovery/search
- Follow and unfollow creators
- YouTube channel submission with admin approval
- Approved channel directory with category filters
- Project posting and collaboration requests
- Community posts, likes, comments and reports
- In-app notifications
- Admin dashboard at `/admin` for channel moderation, reports, community posts, projects and member overview
- Responsive dark navy / purple / electric-blue visual system

## Admin setup
Create your member account, then follow [ADMIN_SETUP.md](./ADMIN_SETUP.md) to securely grant it admin access. The website does not allow members to promote themselves.

## Deploy
Cloudflare Pages project: `music-club`
- Build command: `npm run build`
- Output directory: `out`
- Production branch: `main`

## Local development
```bash
npm install
cp .env.example .env.local
npm run dev
```

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (the Supabase publishable key) in `.env.local`.

Never expose a Supabase secret/service-role key in browser code. Row Level Security must remain enabled.

All core creator features are free. Payment processing is not included.
