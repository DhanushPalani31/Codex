/* eslint-disable react-hooks/set-state-in-effect -- initialize the progress view from learner local storage */
"use client";
import { useEffect, useState } from "react";

export default function CourseProgress({courseSlug,lessonSlugs}:{courseSlug:string;lessonSlugs:string[]}){
 const [completed,setCompleted]=useState(0);
 useEffect(()=>{let count=0;for(const slug of lessonSlugs){try{const raw=localStorage.getItem(courseSlug==="python-foundations"?`codemotion:${slug}`:`codemotion:curriculum:${courseSlug}:${slug}`);if(!raw)continue;const state=JSON.parse(raw) as {exerciseDone?:boolean;complete?:boolean;status?:string};if(state.exerciseDone||state.complete||state.status==="completed")count++}catch{}}setCompleted(count)},[courseSlug,lessonSlugs]);
 const percent=lessonSlugs.length?Math.round(completed/lessonSlugs.length*100):0;
 return <><div className="mini-progress" role="progressbar" aria-label={`${courseSlug.replaceAll("-"," ")} completed lessons`} aria-valuemin={0} aria-valuemax={lessonSlugs.length} aria-valuenow={completed}><i style={{width:`${percent}%`}}/></div><small>{completed} of {lessonSlugs.length} lessons complete</small></>;
}
