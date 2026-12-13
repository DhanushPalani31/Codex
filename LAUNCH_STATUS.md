# CodeMotion Academy launch status

Updated: 2026-12-13

## Implemented in the repository

- Python Foundations: 26 lessons with concept steps, quick checks, and coding exercises.
- Data Structures and Problem Solving: complete 31-topic and 18-topic curricula. Every topic has an individual explanation, step-through visual simulation, runnable Python example, and concept check. All 75 curriculum examples were executed and checked for output, answer, and focus coverage.
- DSA labs: arrays, linked lists, BST insert/search and traversals, graph BFS/DFS, hash tables, heaps, tries, recursion, two pointers, sliding windows, greedy, backtracking, and dynamic programming.
- DSA practice: 12 runnable Python problems across core data structures and algorithm patterns.
- Browser Python runtime, guided projects, local progress, account pages, Supabase cloud progress support, and a learner portfolio.
- Email/password sign-up, sign-in, password recovery, contextual Groq tutor endpoint, Stripe Checkout/webhook/billing portal, premium entitlement checks. Google sign-in is postponed.
- Next.js 16 / React 19 migration, ESLint, GitHub Actions quality workflow, keyboard skip navigation, focus styles, reduced-motion support.
- Refined responsive course catalog and roadmap layouts, with a polished course hero, readable lesson list, mobile stacking, and a branded editor loading state. Course progress keys and account links preserve the selected course when lesson slugs overlap; profile names are editable.
- Python lesson simulations now use concept-specific visual models for all 26 lessons. DSA visualizations distinguish tree edges, graph paths, linked-list pointers, tries, deques, and 2D array coordinates. Python execution workers stop after eight seconds and cap captured output.
- The dashboard merges signed-in profile and cloud progress with device progress, keeps search results course-specific, and uses a persistent mobile navigation bar. Styled dashboard links no longer inherit browser underlines accidentally.
- DSA concept-check mastery is saved separately from lesson completion; completion can be undone without losing the learner's code and step position.

## External activation still required

1. **Supabase schema and access:** Applied to the free Supabase project. Six app tables and three course records are present. All 75 lesson rows were seeded and verified: Python Foundations 26, Data Structures 31, and Problem Solving 18. The migration includes SQL grants alongside row-level security policies; public API access was checked after grants.
2. **Email/password authentication:** Email sign-up, sign-in, forgot-password email, and password reset are implemented. Google sign-in is postponed and no longer appears in the UI. Supabase local Site URL and `/auth/callback` redirect are configured; add production URLs before launch.
3. **Enable AI tutoring:** The configured Groq key and `openai/gpt-oss-120b` model were verified with a live completion. Set both `GROQ_API_KEY` and `GROQ_MODEL=openai/gpt-oss-120b` in the production server environment. The app endpoint requires a signed-in active Premium member, so authenticated in-app verification still requires a Premium test account.
4. **Enable subscriptions:** Create a recurring Stripe price; set `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID`, `STRIPE_WEBHOOK_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, and `NEXT_PUBLIC_APP_URL`. Configure the webhook to send subscription created/updated/deleted and Checkout completion events to `/api/billing/webhook`.
5. **Deploy and monitor:** Choose a hosting project/domain, configure production secrets and auth redirects, deploy, then add production error monitoring and analytics.

Never prefix Groq, Stripe, webhook, or Supabase service-role secrets with `NEXT_PUBLIC_`, and never commit them.

## Remaining product scope

- The Python Foundations course has 26 interactive lessons; Data Structures has 31; Problem Solving has 18. These are all seeded in the migration for course-aware progress sync. The roadmap pages now link every topic to its own learning workspace and simulation.
- Visuals are purpose-built by concept family and support stepping through the topic’s learning states; a dedicated bespoke animated scene for every subtopic remains an opportunity for future polish.
- The portfolio currently displays the signed-in learner’s saved projects privately; public shareable portfolio pages are not implemented.
- Accessibility changes are a baseline. A full manual screen-reader, keyboard, contrast, and assistive-technology review remains.
- CI, lint, production build, and dependency audit are set up. Production deployment, monitoring, and product analytics remain unconfigured.

## Local verification

- `npm run lint` — passes after the course routing, simulation, profile, and execution-safety changes.
- `npm run build` — passes after the course routing, simulation, profile, and execution-safety changes.
- `npm audit --audit-level=high` — 0 vulnerabilities.
- Local production server — [http://localhost:3000](http://localhost:3000); all 75 Python, Data Structures, and Problem Solving lesson routes plus 13 core routes returned successful HTTP responses.
- Browser checks — dashboard search/navigation, Python quick check and runner, DSA traversal runner, project output/checkpoints, authentication and Premium layouts.
- Regression check — a correct DSA concept answer shows feedback and saves mastery without marking the lesson complete; explicit completion and undo both update the roadmap state.
