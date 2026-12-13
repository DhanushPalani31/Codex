import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, Code2, Gauge } from "lucide-react";
import { courses } from "@/lib/courses";

const icons = [Code2, BookOpen, Gauge];
export default function CoursesPage() {
  return <main className="catalog-page"><Link className="back-link" href="/"><ArrowLeft size={16}/> Dashboard</Link><header className="catalog-header"><p className="eyebrow">YOUR LEARNING PATH</p><h1>Choose what to learn<span>.</span></h1><p className="muted">Every course combines simple explanations, interactive simulations, code, and practice.</p></header><div className="catalog-grid">{courses.map((course,i)=>{const Icon=icons[i];return <article className="catalog-card" key={course.slug}><div className={`course-illustration ${course.tone}`}><Icon size={34}/><span className="mini-orbit"/></div><div className="course-body"><div className="course-meta"><span>{course.level}</span><span>{course.lessons} lessons</span></div><h2>{course.title}</h2><p className="muted">{course.description}</p><Link className="catalog-action" href={`/courses/${course.slug}`}>Explore course <ArrowRight size={15}/></Link></div></article>})}</div></main>;
}
