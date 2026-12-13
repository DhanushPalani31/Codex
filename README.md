# CodeMotion Academy

An interactive Python and data structures learning app built with Next.js, React, Monaco Editor, and Supabase.

See [`PRD.md`](PRD.md) for product requirements and [`LAUNCH_STATUS.md`](LAUNCH_STATUS.md) for implementation status and launch activation work.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Supabase setup

1. Create a free Supabase project.
2. Copy its Project URL and publishable/anon key into `.env.local` as `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (see `.env.example`). These are public client credentials; never put a service role key in the browser or commit secrets.
3. In Supabase Dashboard → SQL Editor, run [`supabase/schema.sql`](supabase/schema.sql). It creates the course, profile, lesson progress, project progress, and subscription tables, row-level security policies, and all Python Foundations, Data Structures, and Problem Solving lesson seed rows.
4. In Authentication → URL Configuration, set the local site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` as a redirect URL. Add the deployed app URL and callback after deployment.
5. Email and password sign-in and password recovery are implemented. Google sign-in is postponed and is not currently part of the UI.

The app keeps working without Supabase configuration. Account sign-in and cloud progress require the project keys and SQL migration.

## AI tutor setup

Set `GROQ_API_KEY` in the server environment to enable the contextual lesson tutor. Optionally set `GROQ_MODEL` to a model available to your Groq account. The key is only used by the server API route and must not use a `NEXT_PUBLIC_` prefix.

## Premium billing setup

1. Create a recurring subscription price in Stripe and set `STRIPE_PRICE_ID`, `STRIPE_SECRET_KEY`, and `NEXT_PUBLIC_APP_URL`.
2. Configure a Stripe webhook for `/api/billing/webhook` with `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `checkout.session.completed`, and `checkout.session.async_payment_succeeded` events.
3. Set the signing secret as `STRIPE_WEBHOOK_SECRET` and the Supabase service role key as `SUPABASE_SERVICE_ROLE_KEY` on the server only. The service role key bypasses row-level security and must never use a `NEXT_PUBLIC_` prefix.
4. Run the SQL migration in the Supabase setup above so subscription entitlements have a protected table.

The tutor API checks for an active or trialing subscription on every request. Stripe webhooks, rather than the browser's success redirect, control entitlements.

## Current product areas

- Python Foundations lessons and coding practice
- DSA concept labs and interactive algorithm visualizations
- Guided coding projects
- Supabase email/password authentication and course-aware cloud progress support
- Twelve runnable algorithm practice problems and a saved learner portfolio

## Continuous integration

GitHub Actions runs `npm ci`, the dependency audit, ESLint, and the production build for pushes to `main` and pull requests targeting `main`.

