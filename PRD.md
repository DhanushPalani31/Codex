# CodeMotion Academy — Product Requirements Document

## Product vision

CodeMotion Academy teaches Python and data structures through plain-language explanations, visual concept models, runnable code, and deliberate practice. Learners should understand why code works and develop a repeatable way to solve unfamiliar problems.

## Audience and prerequisites

- Complete beginners with basic computer and browser familiarity.
- Learners who know Python syntax and want data structures and algorithms.
- Self-paced learners who benefit from short lessons and immediate feedback.

No programming experience is required. The first course introduces files, the editor, commands, and how to run code.

## Learning experience

Each lesson should include a clear goal, beginner-friendly explanation, a concept-specific visual simulation with step controls, a working Python example, a prediction or mental-model prompt, a quick check with explanation, and practice or a next step. Code execution should be isolated from the application UI. Saved progress should resume the learner's place.

Each lesson also provides a three-step coding ladder (Easy, Medium, Hard), broadens its tests from typical to edge cases, asks learners to explain their reasoning, and schedules later retrieval practice. Mixed practice hides topic labels so learners must choose a strategy. Progress and feedback should expose where the learner is ready to move on and what needs review.

### Concept visualization

The concept simulation explains the idea independently of code execution. It models states such as values moving into variables, scope frames, control flow, collections, references, recursion, or algorithm operations. Each step highlights what changed and why. Code execution visualization may additionally expose output, variables, and execution trace when supported.

## Curriculum

The curriculum is organized into three guided tracks:

1. Python Foundations — 26 lessons from computer basics and setup through syntax, core data types, control flow, functions, collections, files, errors, modules, OOP, testing, and projects.
2. Data Structures — 31 lessons covering complexity foundations, arrays, linked lists, stacks, queues, hash tables, trees, heaps, tries, graphs, union-find, searching, sorting, and tradeoffs.
3. Problem Solving — 26 lessons covering decomposition, constraints, examples, pseudocode, brute force, complexity, common array/search/sort patterns, recursion, backtracking, greedy methods, dynamic programming, graph optimization, range-query trees, string matching, bit manipulation, and number theory.

The live catalog and lesson records in `lib/python-lessons.ts` and `lib/curriculum.ts` define the detailed lesson titles and subtopics. Every curriculum lesson must have an explanation, visual steps, runnable example, and one answerable concept check.

## Core application areas

- Learner dashboard with real progress, recent lesson, activity, course roadmap, and lesson search.
- Course catalog and ordered roadmaps with completion state.
- Lesson workspace with concept simulation, explanation, quick check, code editor, run output, and next lesson navigation.
- Algorithm practice and guided projects.
- Learner account, password recovery, profile, and private project portfolio.
- Optional Premium plan for AI tutoring and advanced learning support.

## Accounts and data

Email and password sign-up/sign-in and password recovery are the current account scope. Google sign-in is postponed. Supabase provides authentication and per-user progress storage with row-level security. The app remains usable in local mode when Supabase environment keys are absent. Course-aware lesson identity must prevent cross-course slug collisions.

## Monetization and AI

Premium uses Stripe subscriptions and server-verified entitlements. The AI coach uses a server-side Groq API key, is grounded in the current lesson context, and is available only to eligible signed-in Premium learners. External credentials are configured through environment variables and are never committed.

## Design requirements

Use a consistent, polished visual system based on the selected reference direction: clear typography, warm light surfaces, restrained indigo/blue accents, generous spacing, rounded cards, and purposeful learning illustrations. Maintain responsive desktop and mobile layouts, visible keyboard focus, semantic labels, reduced-motion support, and readable contrast. Avoid false user data, fake progress, and nonfunctional controls.

## Technology

- Next.js App Router, React, TypeScript, and CSS for the web application.
- Monaco Editor for code editing and a Web Worker with Pyodide for browser Python execution.
- React/SVG/CSS purpose-built state diagrams for concept simulation; animation should explain state changes, rather than merely decorate code execution.
- Supabase Auth and Postgres with row-level security for accounts and cloud progress.
- Groq server API for contextual AI tutoring.
- Stripe Checkout, billing portal, and signed webhooks for Premium entitlements.
- GitHub Actions, ESLint, TypeScript, and production build for continuous integration.

## Acceptance criteria

- All 83 planned Python, DSA, and problem-solving lessons are discoverable and have coherent lesson content.
- Every lesson offers Easy, Medium, and Hard coding practice with multiple input checks, reflection, and a spaced-review schedule.
- Mixed practice includes unlabeled problems that ask learners to choose and justify a strategy before revealing the worked approach.
- Every example runs successfully and produces an illustrative result; quick-check answers match their choices.
- Simulations can be stepped, replayed, and reset; focus and content update together.
- Lesson progress persists locally and, when configured and signed in, syncs to the correct course lesson in Supabase.
- Dashboard progress and activity derive from learner data; search, navigation, and visible controls work.
- Authentication uses email/password and recovery; Google is absent until deliberately implemented.
- Lint and production build pass; routes render and the UI is reviewed at desktop and mobile sizes.
- Production deployment, monitoring, analytics, accessibility review, and live billing/provider credentials are tracked as launch activation work.

## Current implementation status

This PRD describes the intended product. The feature checklist and external launch configuration are tracked in `LAUNCH_STATUS.md`. Credentials and third-party provider activation are deployment tasks, not source code features.
