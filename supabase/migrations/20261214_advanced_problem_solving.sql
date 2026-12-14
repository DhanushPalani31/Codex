-- Add the advanced algorithm lessons to the existing Problem Solving course.
insert into public.lessons (course_id,slug,title,summary,sort_order,is_published)
select c.id,v.slug,v.title,v.summary,v.sort_order,true
from public.courses c
join (values
 ('minimum-spanning-tree','Minimum spanning trees','Connect every vertex at minimum total edge cost without creating cycles.',19),
 ('strongly-connected-components','Strongly connected components','Group directed-graph vertices that can all reach one another.',20),
 ('fenwick-trees','Fenwick trees for prefix sums','Update one value and query a prefix sum in logarithmic time.',21),
 ('segment-trees','Segment trees for range queries','Answer and update ranges by combining summaries stored over an interval tree.',22),
 ('monotonic-stack','Monotonic stacks','Find next greater or smaller values by keeping a stack ordered by value.',23),
 ('string-matching-kmp','KMP string matching','Search for a pattern without rechecking text characters already known to match.',24),
 ('bit-manipulation','Bit manipulation patterns','Use binary representations and bitwise operations for compact state and fast tests.',25),
 ('number-theory-for-coding','Number theory for coding','Apply divisibility, gcd, modular arithmetic, and prime sieves to algorithmic problems.',26)
) as v(slug,title,summary,sort_order) on true
where c.slug='problem-solving'
on conflict (course_id,slug) do update
set title=excluded.title,summary=excluded.summary,sort_order=excluded.sort_order,is_published=true;
