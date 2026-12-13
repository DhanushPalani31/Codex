-- CodeMotion Academy initial schema. Safe to re-run in Supabase SQL Editor.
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
  code_snapshot jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
alter table public.lesson_progress add column if not exists code_snapshot jsonb not null default '{}'::jsonb;

create table if not exists public.project_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  project_slug text not null,
  code_snapshot text not null default '',
  completed_milestones jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, project_slug)
);

create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  provider text not null default 'stripe',
  customer_id text unique,
  subscription_id text unique,
  status text not null default 'inactive',
  price_id text,
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'), new.raw_user_meta_data ->> 'avatar_url')
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.project_progress enable row level security;
alter table public.subscriptions enable row level security;

drop policy if exists "Profiles are readable by owner" on public.profiles;
create policy "Profiles are readable by owner" on public.profiles for select to authenticated using (auth.uid() = id);
drop policy if exists "Profiles are insertable by owner" on public.profiles;
create policy "Profiles are insertable by owner" on public.profiles for insert to authenticated with check (auth.uid() = id);
drop policy if exists "Profiles are updatable by owner" on public.profiles;
create policy "Profiles are updatable by owner" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "Published courses are readable" on public.courses;
create policy "Published courses are readable" on public.courses for select to anon, authenticated using (is_published);
drop policy if exists "Published lessons are readable" on public.lessons;
create policy "Published lessons are readable" on public.lessons for select to anon, authenticated using (is_published);
drop policy if exists "Users manage their own progress" on public.lesson_progress;
create policy "Users manage their own progress" on public.lesson_progress for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users manage their own project progress" on public.project_progress;
create policy "Users manage their own project progress" on public.project_progress for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users read their own subscription" on public.subscriptions;
create policy "Users read their own subscription" on public.subscriptions for select to authenticated using (auth.uid() = user_id);

-- Supabase requires SQL privileges as well as RLS policies for API access.
grant usage on schema public to anon, authenticated;
grant select on public.courses, public.lessons to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.lesson_progress, public.project_progress to authenticated;
grant select on public.subscriptions to authenticated;

insert into public.courses (slug,title,description,level,sort_order,is_published) values
 ('python-foundations','Python Foundations','Learn Python through interactive visual lessons and coding practice.','beginner',1,true),
 ('data-structures','Data Structures','Choose and use structures for organizing data.','intermediate',2,true),
 ('problem-solving','Problem Solving','Build a repeatable approach to unfamiliar problems.','beginner',3,true)
on conflict (slug) do update set title=excluded.title,description=excluded.description,level=excluded.level,is_published=true;

insert into public.lessons (course_id,slug,title,summary,sort_order,is_published)
select c.id,v.slug,v.title,v.summary,v.sort_order,true
from public.courses c join (values
 ('meet-python','Meet Python','Give your computer a clear instruction and read the result.',1),
 ('variables-and-values','Variables and values','Connect names to values and watch assignment change state.',2),
 ('numbers-and-operators','Numbers and operators','Combine numeric values with Python operators.',3),
 ('strings-and-formatting','Strings and formatting','Work with text and insert values into readable messages.',4),
 ('booleans-and-comparisons','Booleans and comparisons','Compare values and produce True or False.',5),
 ('if-and-else','Decisions with if and else','Choose instructions based on a condition.',6),
 ('for-loops','Repeat work with for loops','Process each item in a sequence.',7),
 ('lists','Lists: keep values together','Store ordered values and access them by index.',8),
 ('functions','Functions: reusable instructions','Package code into reusable functions.',9),
 ('errors-and-debugging','Errors and debugging','Read exceptions and handle expected problems.',10),
 ('input-and-output','Input and output','Read responses and show results.',11),
 ('type-conversion','Types and conversion','Inspect and convert Python values.',12),
 ('logical-operators','Combine conditions','Combine Boolean expressions with and, or, and not.',13),
 ('while-loops','Repeat with while','Repeat instructions while a condition is true.',14),
 ('break-and-continue','Control a loop','Stop early or skip the current iteration.',15),
 ('list-methods','Change lists with methods','Add, remove, sort, and slice list values.',16),
 ('tuples','Tuples and unpacking','Group fixed values and unpack them into names.',17),
 ('dictionaries','Dictionaries and key-value pairs','Look up values by meaningful keys.',18),
 ('sets','Sets and unique values','Keep unique values and compare collections.',19),
 ('function-parameters','Function parameters','Use defaults and accept flexible function inputs.',20),
 ('scope-and-lambdas','Scope and small functions','Understand name visibility and small expressions.',21),
 ('files-and-context-managers','Files and context managers','Read and write files while closing resources safely.',22),
 ('modules-and-packages','Modules and packages','Import reusable code and organize programs.',23),
 ('classes-and-objects','Classes and objects','Bundle state and behavior into objects.',24),
 ('inheritance-and-composition','Composition and inheritance','Build larger behavior from collaborating objects.',25),
 ('iterators-and-generators','Iterators and generators','Produce values on demand.',26)
) as v(slug,title,summary,sort_order) on c.slug='python-foundations'
on conflict (course_id,slug) do update set title=excluded.title,summary=excluded.summary,sort_order=excluded.sort_order,is_published=true;
