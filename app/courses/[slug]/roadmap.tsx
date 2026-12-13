"use client";
/* eslint-disable react-hooks/set-state-in-effect -- restore lesson status from saved browser progress */
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Check, Circle, Play } from "lucide-react";

type RoadmapLesson={slug:string;title:string};
export default function CourseRoadmap({courseSlug,lessons}:{courseSlug:string;lessons:RoadmapLesson[]}){
 const[completed,setCompleted]=useState<Set<string>>(new Set());
 useEffect(()=>{const done=new Set<string>();for(const lesson of lessons){try{const key=courseSlug==="python-foundations"?`codemotion:${lesson.slug}`:`codemotion:curriculum:${courseSlug}:${lesson.slug}`;const saved=JSON.parse(localStorage.getItem(key)||"{}");if(saved.exerciseDone||saved.complete||saved.status==="completed")done.add(lesson.slug)}catch{}}setCompleted(done)},[courseSlug,lessons]);
 const current=lessons.find(lesson=>!completed.has(lesson.slug))?.slug;
 return <div className="module-list">{lessons.map(lesson=>{const target=courseSlug==="python-foundations"?`/learn/${lesson.slug}`:`/curriculum/${lesson.slug}${courseSlug==="problem-solving"?"?course=problem-solving":""}`;const done=completed.has(lesson.slug);const isCurrent=lesson.slug===current;return <Link className={`module-row ${done?"module-complete":""} ${isCurrent?"module-current":""}`} href={target} key={lesson.slug} aria-label={`${lesson.title}, ${done?"completed":isCurrent?"up next":"not started"}`}><span className="module-node">{done?<Check size={16}/>:isCurrent?<Play size={14} fill="currentColor"/>:<Circle size={14}/>}</span><span className="module-copy"><strong>{lesson.title}</strong><small>{done?"Completed · revisit lesson anytime":isCurrent?"Up next · start this interactive lesson":"Not started · interactive lesson"}</small></span><ArrowRight size={17}/></Link>})}</div>;
}
