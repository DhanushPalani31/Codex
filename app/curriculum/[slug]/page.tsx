import { notFound } from "next/navigation";
import { dsaLessons, problemLessons } from "@/lib/curriculum";
import CurriculumLessonClient from "./viewer";

export function generateStaticParams(){return [...dsaLessons,...problemLessons].map(({slug})=>({slug}));}
export default async function CurriculumLessonPage({params,searchParams}:{params:Promise<{slug:string}>;searchParams:Promise<{course?:string}>}){
 const [{slug},{course:requestedCourse}]=await Promise.all([params,searchParams]);const isProblemSolving=requestedCourse==="problem-solving";const list=isProblemSolving?problemLessons:dsaLessons;const lesson=list.find(item=>item.slug===slug);if(!lesson)notFound();const index=list.findIndex(item=>item.slug===slug);
 return <CurriculumLessonClient lesson={lesson} course={isProblemSolving?"Problem Solving":"Data Structures"} courseSlug={isProblemSolving?"problem-solving":"data-structures"} index={index} total={list.length} next={list[index+1]?.slug}/>;
}
