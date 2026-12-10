# iDris — Africa Connected

An Africa-first digital ecosystem for discovering businesses, products, services and opportunities.

## Current MVP

- Premium responsive landing and workspace experience
- Overview dashboard and navigation
- Marketplace preview with search, category filters and saved listings
- Business directory, AI Studio, Auctions and Messages module entry points
- Sign-up and login UI with optional Supabase email authentication
- Installable PWA manifest foundation

## Stack

- Next.js 15 App Router + TypeScript
- React 19
- CSS
- Supabase JS client (authentication integration)
- Lucide icons

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Supabase setup

Create a Supabase project and add these values to `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

Enable Email authentication in Supabase. The sign-up and sign-in form will use Supabase when both public environment variables are configured. Without them, the app remains in preview mode and explains the missing setup.

## Important implementation notes

This is the first UI/MVP foundation, not a production marketplace yet. Listings are sample data in the client. Before launch, implement database-backed listings, user profiles, business profiles, storage uploads, server-side authorization, moderation, payments and real-time messaging. Keep private API keys (including OpenAI keys) server-side only.

## Next milestones

1. Supabase schema, row-level security and persistent user profiles
2. Real listing creation, editing, images and search
3. Business onboarding and verification
4. iDris AI server routes with secure OpenAI key handling
5. Auctions, messaging and notifications
6. PWA icons, service worker and push notifications
7. Tests, monitoring and production deployment
