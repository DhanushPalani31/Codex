import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ArrowRight, BriefcaseBusiness, CheckCircle2, Clock3 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

const projects: Record<string, { title: string; description: string; href: string }> = {
  "number-guessing": { title: "Number detective", description: "A number guessing game built with conditionals and input logic.", href: "/projects/number-guessing" },
  "word-counter": { title: "Word counter", description: "A text analysis tool using loops, strings, and dictionaries.", href: "/projects/word-counter" },
  "sorting-visualizer": { title: "Sorting visualizer", description: "A step-by-step bubble sort with comparisons and swaps.", href: "/projects/sorting-visualizer" }
};

type ProjectRow = { project_slug: string; code_snapshot: string; completed_milestones: number[]; updated_at: string };

export default async function PortfolioPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth?next=%2Fportfolio");
  const [{ data: profile }, { data: rows, error }] = await Promise.all([
    supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle(),
    supabase.from("project_progress").select("project_slug,code_snapshot,completed_milestones,updated_at").eq("user_id", user.id).order("updated_at", { ascending: false })
  ]);
  const saved = (rows || []) as ProjectRow[];
  const name = profile?.display_name || user.user_metadata?.full_name || user.email?.split("@")[0] || "Learner";
  return <main className="portfolio-page"><header className="portfolio-head"><Link href="/account" className="back-link"><ArrowLeft size={15}/> Account</Link><span className="lesson-tag">YOUR WORK</span></header><section className="portfolio-intro"><span className="portfolio-icon"><BriefcaseBusiness size={20}/></span><p className="eyebrow">LEARNER PORTFOLIO</p><h1>{name}’s projects</h1><p className="muted">A record of the code you’ve built and milestones you’ve completed.</p><div className="portfolio-total"><strong>{saved.length}</strong><span>saved projects</span></div></section>{error?<section className="portfolio-empty"><h2>Your project space is being prepared</h2><p>Apply the Supabase schema migration to enable cloud project storage.</p><Link href="/projects" className="play-button">Browse projects <ArrowRight size={14}/></Link></section>:saved.length?<section className="portfolio-grid">{saved.map((row)=>{const project=projects[row.project_slug];if(!project)return null;const complete=Array.isArray(row.completed_milestones)?row.completed_milestones.length:0;return <article className="portfolio-card" key={row.project_slug}><div className="portfolio-card-top"><span className="lesson-tag">PYTHON PROJECT</span><span className="portfolio-check"><CheckCircle2 size={15}/>{complete} milestones</span></div><h2>{project.title}</h2><p>{project.description}</p><div className="portfolio-progress"><span><Clock3 size={13}/> Edited {new Date(row.updated_at).toLocaleDateString()}</span><span>{row.code_snapshot?.length||0} characters of code</span></div><Link href={project.href} className="next-lesson">Continue project <ArrowRight size={14}/></Link></article>})}</section>:<section className="portfolio-empty"><h2>Your first project starts here</h2><p>Build a project, save it, and its code and milestones will appear in your portfolio.</p><Link href="/projects" className="play-button">Choose a project <ArrowRight size={14}/></Link></section>}</main>;
}
