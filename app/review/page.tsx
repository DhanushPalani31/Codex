"use client";
/* eslint-disable react-hooks/set-state-in-effect -- load due reviews from learner storage */
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, BookOpenCheck, CalendarClock, Check, Clock3, RefreshCw } from "lucide-react";
import { getAllLessonPractice, type LessonPractice } from "@/lib/lesson-practice";
import { practiceKey, readPracticeProgress, type PracticeAttempt } from "@/lib/practice-progress";

const allTasks = getAllLessonPractice();
function taskHref(task: LessonPractice) {
  const level = encodeURIComponent(task.level);
  if (task.course === "python-foundations") return `/learn/${task.slug}?level=${level}#coding-practice`;
  const course = task.course === "problem-solving" ? "course=problem-solving&" : "";
  return `/curriculum/${task.slug}?${course}level=${level}#coding-practice`;
}

export default function ReviewPage() {
  const [attempts, setAttempts] = useState<Record<string, PracticeAttempt>>({});
  const [now, setNow] = useState(0);
  useEffect(() => { setAttempts(readPracticeProgress()); setNow(Date.now()); }, []);
  const scheduled = allTasks.map(task => ({ task, attempt: attempts[practiceKey(task)] })).filter(row => row.attempt?.nextDue).sort((a, b) => (a.attempt!.nextDue || 0) - (b.attempt!.nextDue || 0));
  const due = scheduled.filter(row => (row.attempt?.nextDue || Infinity) <= now);
  const upcoming = scheduled.filter(row => (row.attempt?.nextDue || 0) > now).slice(0, 4);
  const dueCount = due.length;

  return <main className="review-page"><header className="review-top"><Link className="back-link" href="/"><ArrowLeft size={15}/> Dashboard</Link><span className="lesson-tag">RETRIEVE · REVISIT · RETAIN</span></header>
    <section className="review-hero"><div className="review-icon"><BookOpenCheck size={23}/></div><p className="eyebrow">SPACED REVIEW</p><h1>Bring old ideas back.</h1><p>Short coding recalls are scheduled after you solve a task. If one feels rusty, the runner gives you a fresh attempt and schedules another revisit.</p><div className="review-summary"><strong>{dueCount}</strong><span>{dueCount === 1 ? "review due now" : "reviews due now"}</span><strong>{scheduled.length}</strong><span>scheduled in total</span></div></section>
    <section className="review-section"><div className="review-section-head"><div><p className="eyebrow">READY WHEN YOU ARE</p><h2>Due for another look</h2></div><span>{due.length} due</span></div>
      {due.length ? <div className="review-list">{due.map(({ task, attempt }) => <Link href={taskHref(task)} className="review-item" key={practiceKey(task)}><span className="review-item-icon"><RefreshCw size={16}/></span><span className="review-item-copy"><strong>{task.title}</strong><small>{task.level} · {task.course.replaceAll("-", " ")}</small>{attempt?.note && <small>Your note: {attempt.note}</small>}</span><span className="review-due">Review now <Check size={14}/></span></Link>)}</div> : <div className="review-empty"><CalendarClock size={22}/><strong>No reviews due yet</strong><p>Solve a coding level, then come back when it is scheduled. A mixed strategy problem is ready in the meantime.</p><Link className="play-button" href="/mixed-practice">Try mixed practice</Link></div>}
    </section>
    {upcoming.length > 0 && <section className="review-section"><div className="review-section-head"><div><p className="eyebrow">COMING UP</p><h2>Your next recalls</h2></div><Clock3 size={18}/></div><div className="review-list">{upcoming.map(({ task, attempt }) => <Link href={taskHref(task)} className="review-item upcoming" key={practiceKey(task)}><span className="review-item-copy"><strong>{task.title}</strong><small>{task.level} · {task.course.replaceAll("-", " ")}</small></span><span className="review-date">{new Date(attempt!.nextDue!).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span></Link>)}</div></section>}
  </main>;
}
