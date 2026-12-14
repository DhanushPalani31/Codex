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

-- Seed every DSA and problem-solving lesson so authenticated learners can sync progress.
insert into public.lessons (course_id,slug,title,summary,sort_order,is_published)
select c.id,v.slug,v.title,v.summary,v.sort_order,true
from public.courses c join (values
('data-structures','array-memory','Arrays and contiguous memory','Store a sequence in indexed slots and see why nearby items are fast to access.',1),
 ('data-structures','array-traversal','Traverse an array','Visit each item once with a loop and keep a running result.',2),
 ('data-structures','array-insert-delete','Insert and delete by index','Track the shifts needed to make or close a gap in an array.',3),
 ('data-structures','dynamic-arrays','Dynamic arrays and capacity','See how spare capacity makes repeated appends efficient on average.',4),
 ('data-structures','two-dimensional-arrays','2D arrays and grids','Map row and column coordinates to a value in a nested sequence.',5),
 ('data-structures','array-search','Search an unsorted array','Check values one by one until you find a match or run out of items.',6),
 ('data-structures','singly-linked-lists','Singly linked lists','Follow references from one node to the next instead of using adjacent memory.',7),
 ('data-structures','linked-list-operations','Insert and remove linked nodes','Reconnect references to add or unlink a node.',8),
 ('data-structures','doubly-linked-lists','Doubly linked lists','Move forward and backward by storing two references per node.',9),
 ('data-structures','stacks','Stacks: last in, first out','Add and remove from one end to model undo, nested work, and call frames.',10),
 ('data-structures','queues','Queues: first in, first out','Serve the earliest arrival first, like tasks waiting in a line.',11),
 ('data-structures','deques','Deques and circular buffers','Use both ends efficiently and understand how a bounded queue wraps around.',12),
 ('data-structures','hash-functions','Hash functions and hash tables','Turn a key into a bucket location for fast average-case lookup.',13),
 ('data-structures','hash-collisions','Hash collisions','Resolve the case where different keys choose the same bucket.',14),
 ('data-structures','sets-and-maps','Sets and maps','Choose between unique membership and key-to-value lookup.',15),
 ('data-structures','recursion-stack','Recursion and the call stack','Break a problem into smaller calls and watch frames return in reverse order.',16),
 ('data-structures','tree-terms','Tree structure and terminology','Read parent-child relationships, depth, leaves, and subtrees.',17),
 ('data-structures','binary-trees','Binary trees and traversals','Visit each node in a deliberate order: preorder, inorder, or postorder.',18),
 ('data-structures','binary-search-trees','Binary search tree operations','Use the ordering rule to search, insert, and remove keys.',19),
 ('data-structures','balanced-trees','Balanced trees and rotations','Keep tree height small so operations stay efficient as values are added.',20),
 ('data-structures','heaps-priority-queues','Heaps and priority queues','Keep the highest or lowest priority at the root for quick access.',21),
 ('data-structures','tries','Tries and prefix search','Share character paths to find words by prefix.',22),
 ('data-structures','graph-representations','Graphs and representations','Model relationships with nodes and edges; choose adjacency lists or matrices.',23),
 ('data-structures','breadth-first-search','Breadth-first search','Explore a graph layer by layer with a queue.',24),
 ('data-structures','depth-first-search','Depth-first search','Follow a branch deeply, then backtrack to explore alternatives.',25),
 ('data-structures','shortest-paths','Shortest paths with Dijkstra','Relax nearby distances in order of the smallest known cost.',26),
 ('data-structures','topological-sort','Topological ordering','Order dependency tasks so every prerequisite comes first.',27),
 ('data-structures','union-find','Disjoint sets and union-find','Track connected groups with near-constant amortized find and union.',28),
 ('data-structures','sorting-comparison','Sorting and stability','Compare sorting strategies by comparisons, memory, and stability.',29),
 ('data-structures','binary-search','Binary search and invariants','Shrink a sorted search range by half while preserving a clear invariant.',30),
 ('data-structures','complexity-tradeoffs','Choose a structure by its tradeoffs','Compare operation costs, memory, ordering, and expected workload.',31),
 ('problem-solving','decompose-problem','Break a problem into parts','Turn a broad task into smaller transformations with clear responsibilities.',1),
 ('problem-solving','constraints-and-contracts','Read constraints and define a contract','Use input limits and promised behavior to narrow the right solution.',2),
 ('problem-solving','examples-edge-cases','Examples and edge cases','Test tiny, typical, boundary, and unusual inputs before coding deeply.',3),
 ('problem-solving','pseudocode','Write pseudocode before implementation','Describe decisions and loops in plain steps, then translate them into Python.',4),
 ('problem-solving','brute-force','Start with a correct brute-force solution','Build a simple baseline, then identify its repeated work and bottleneck.',5),
 ('problem-solving','big-o','Big O and growth rates','Describe how work grows as input grows, ignoring constant factors.',6),
 ('problem-solving','time-space-complexity','Time and space complexity','Account for both runtime work and extra memory a solution uses.',7),
 ('problem-solving','array-scan-patterns','Array scan patterns','Use a running count, sum, minimum, or best candidate in one pass.',8),
 ('problem-solving','linear-and-binary-search','Linear and binary search','Choose a search based on order, update frequency, and input size.',9),
 ('problem-solving','sorting-algorithms','Sorting algorithms in practice','Compare simple quadratic sorts with faster divide-and-conquer methods.',10),
 ('problem-solving','two-pointers','Two pointers','Move two indexes through data to avoid checking every pair.',11),
 ('problem-solving','sliding-window','Sliding windows','Maintain a contiguous range while shifting its boundaries.',12),
 ('problem-solving','prefix-sums','Prefix sums and range queries','Precompute cumulative totals so many range sums can be answered quickly.',13),
 ('problem-solving','hash-counting','Hash maps for counting','Count frequencies and remember previously seen values in one pass.',14),
 ('problem-solving','recursion-fundamentals','Recursion fundamentals','Solve a problem by reducing it to a smaller version of itself.',15),
 ('problem-solving','backtracking','Backtracking and search trees','Explore a choice, undo it when it fails, and try the next option.',16),
 ('problem-solving','greedy-choice','Greedy algorithms','Make a locally best choice and prove it leads to a global optimum.',17),
 ('problem-solving','dynamic-programming','Dynamic programming and memoization','Store overlapping subproblem results instead of recomputing them.',18),
 ('problem-solving','minimum-spanning-tree','Minimum spanning trees','Connect every vertex at minimum total edge cost without creating cycles.',19),
 ('problem-solving','strongly-connected-components','Strongly connected components','Group directed-graph vertices that can all reach one another.',20),
 ('problem-solving','fenwick-trees','Fenwick trees for prefix sums','Update one value and query a prefix sum in logarithmic time.',21),
 ('problem-solving','segment-trees','Segment trees for range queries','Answer and update ranges by combining summaries stored over an interval tree.',22),
 ('problem-solving','monotonic-stack','Monotonic stacks','Find next greater or smaller values by keeping a stack ordered by value.',23),
 ('problem-solving','string-matching-kmp','KMP string matching','Search for a pattern without rechecking text characters already known to match.',24),
 ('problem-solving','bit-manipulation','Bit manipulation patterns','Use binary representations and bitwise operations for compact state and fast tests.',25),
 ('problem-solving','number-theory-for-coding','Number theory for coding','Apply divisibility, gcd, modular arithmetic, and prime sieves to algorithmic problems.',26)
) as v(course_slug,slug,title,summary,sort_order) on c.slug=v.course_slug
on conflict (course_id,slug) do update set title=excluded.title,summary=excluded.summary,sort_order=excluded.sort_order,is_published=true;
