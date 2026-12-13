import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { courses } from "@/lib/courses";
import { dsaLessons, problemLessons } from "@/lib/curriculum";
import { pythonLessons } from "@/lib/python-lessons";
import CourseProgress from "./progress";

export function generateStaticParams(){return courses.map(({slug})=>({slug}));}
export default async function CoursePage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const course=courses.find(item=>item.slug===slug);if(!course)notFound();
 const routeLessons=slug==="data-structures"?dsaLessons:slug==="problem-solving"?problemLessons:pythonLessons;
 return <main className="catalog-page"><Link className="back-link" href="/courses"><ArrowLeft size={16}/> All courses</Link><section className="course-hero"><p className="eyebrow">{course.level.toUpperCase()} PATH · {course.lessons} LESSONS</p><h1>{course.title}<span>.</span></h1><p>{course.description}</p><div className="course-hero-stats"><span><CheckCircle2 size={16}/> Visual explanations</span><span><CheckCircle2 size={16}/> Code practice</span><span><CheckCircle2 size={16}/> Concept checks</span></div></section><div className="roadmap-layout"><section><p className="eyebrow">COURSE ROADMAP</p><h2>Learn in small steps</h2><div className="module-list">{routeLessons.map((lesson,i)=>{const target=slug==="python-foundations"?`/learn/${lesson.slug}`:`/curriculum/${lesson.slug}`;return <Link className={`module-row ${i===0?"module-current":""}`} href={target} key={lesson.slug}><span className="module-node">{i===0?<CheckCircle2 size={17}/>:String(i+1).padStart(2,"0")}</span><span className="module-copy"><strong>{lesson.title}</strong><small>Interactive lesson · concept simulation · code experiment · quick check</small></span><ArrowRight size={17}/></Link>})}</div></section><aside className="roadmap-aside"><p className="eyebrow">YOUR APPROACH</p><h3>Understand before memorizing.</h3><p className="muted">Every topic explains the idea, lets you step through a visual model, and gives you a runnable Python example and knowledge check.</p><CourseProgress courseSlug={slug} lessonSlugs={routeLessons.map(lesson=>lesson.slug)}/>{slug==="problem-solving"&&<Link className="next-lesson" href="/practice">Open coding practice <ArrowRight size={14}/></Link>}</aside></div></main>
}
