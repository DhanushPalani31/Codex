-- Initial CodeMotion schema for Supabase Free.
-- Apply in Supabase SQL Editor after creating a project.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  level text not null default 'beginner',
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  slug text not null,
  title text not null,
  summary text not null default '',
  content jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  unique(course_id, slug)
);

create table if not exists public.lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  status text not null default 'started' check (status in ('started','completed')),
  mastery_score integer not null default 0 check (mastery_score between 0 and 100),
  last_step integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_progress enable row level security;

create policy "Profiles are readable by owner" on public.profiles
  for select to authenticated using (auth.uid() = id);
create policy "Profiles are insertable by owner" on public.profiles
  for insert to authenticated with check (auth.uid() = id);
create policy "Profiles are updatable by owner" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

create policy "Published courses are readable" on public.courses
  for select to anon, authenticated using (is_published);
create policy "Published lessons are readable" on public.lessons
  for select to anon, authenticated using (is_published);

create policy "Users manage their own progress" on public.lesson_progress
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

insert into public.courses (slug, title, description, level, sort_order, is_published)
values ('python-foundations', 'Python Foundations', 'Learn Python from first principles with interactive visual lessons.', 'beginner', 1, true)
on conflict (slug) do nothing;

insert into public.lessons (course_id, slug, title, summary, sort_order, is_published)
select id, 'variables-and-values', 'Variables and values', 'See how names connect to values and how reassignment changes state.', 1, true
from public.courses where slug = 'python-foundations'
on conflict (course_id, slug) do nothing;
