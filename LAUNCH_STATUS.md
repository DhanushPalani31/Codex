# CodeMotion Academy launch status

Updated: 2026-12-13

## Implemented in the repository

- Python Foundations: 26 lessons with concept steps, quick checks, and coding exercises.
- DSA labs: arrays, linked lists, BST insert/search and traversals, graph BFS/DFS, hash tables, heaps, tries, recursion, two pointers, sliding windows, greedy, backtracking, and dynamic programming.
- DSA practice: 12 runnable Python problems across core data structures and algorithm patterns.
- Browser Python runtime, guided projects, local progress, account pages, Supabase cloud progress support, and a learner portfolio.
- Email and Google OAuth flows, contextual Groq tutor endpoint, Stripe Checkout/webhook/billing portal, premium entitlement checks.
- Next.js 16 / React 19 migration, ESLint, GitHub Actions quality workflow, keyboard skip navigation, focus styles, reduced-motion support.

## External activation still required

1. **Apply Supabase schema:** In Supabase Dashboard → SQL Editor, run [`supabase/schema.sql`](supabase/schema.sql). The app currently has the project URL and public key, but the expected tables are not available yet, so cloud progress and account data will not sync until this migration is applied.
2. **Finish Supabase Auth settings:** Set the site URL and `/auth/callback` redirect URLs for localhost and the eventual production domain. Add Google OAuth client credentials in Supabase Auth if Google sign-in is wanted.
3. **Enable AI tutoring:** Set `GROQ_API_KEY` on the server. The endpoint requires a signed-in active Premium member.
4. **Enable subscriptions:** Create a recurring Stripe price; set `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID`, `STRIPE_WEBHOOK_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, and `NEXT_PUBLIC_APP_URL`. Configure the webhook to send subscription created/updated/deleted and Checkout completion events to `/api/billing/webhook`.
5. **Deploy and monitor:** Choose a hosting project/domain, configure production secrets and auth redirects, deploy, then add production error monitoring and analytics.

Never prefix Groq, Stripe, webhook, or Supabase service-role secrets with `NEXT_PUBLIC_`, and never commit them.

## Remaining product scope

- The Python Foundations course has 26 interactive lessons. Data Structures and Problem Solving still have roadmap outlines and selected labs rather than a complete lesson for every one of their planned 31 and 18 topics.
- Concept simulations cover each Python Foundations lesson and selected DSA structures/algorithms. DSA does not yet have an individual rich simulation for every roadmap subtopic.
- The portfolio currently displays the signed-in learner’s saved projects privately; public shareable portfolio pages are not implemented.
- Accessibility changes are a baseline. A full manual screen-reader, keyboard, contrast, and assistive-technology review remains.
- CI, lint, production build, and dependency audit are set up. Production deployment, monitoring, and product analytics remain unconfigured.

## Local verification

- `npm run lint` — passes.
- `npm run build` — passes.
- `npm audit --audit-level=high` — 0 vulnerabilities.
- Local production server — [http://localhost:3000](http://localhost:3000); homepage, authentication, course, lesson, lab, practice, project, and premium routes return HTTP 200.
