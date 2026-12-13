import { notFound } from "next/navigation";
import { dsaLessons, findCurriculumLesson, problemLessons } from "@/lib/curriculum";
import CurriculumLessonClient from "./viewer";

export function generateStaticParams(){return [...dsaLessons,...problemLessons].map(({slug})=>({slug}));}
export default async function CurriculumLessonPage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const lesson=findCurriculumLesson(slug);if(!lesson)notFound();
 const isDsa=dsaLessons.some(item=>item.slug===slug);const list=isDsa?dsaLessons:problemLessons;const index=list.findIndex(item=>item.slug===slug);
 return <CurriculumLessonClient lesson={lesson} course={isDsa?"Data Structures":"Problem Solving"} courseSlug={isDsa?"data-structures":"problem-solving"} index={index} total={list.length} next={list[index+1]?.slug}/>;
}
