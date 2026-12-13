"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, BookOpen, ChevronRight, Code2, Flame, Gauge, Home, Layers3, LockKeyhole, Play, Search, Settings, Sparkles, Trophy, UserRound } from "lucide-react";

const courses = [
  { title: "Python Foundations", level: "Beginner", progress: 68, lessons: "26 lessons", tone: "purple", icon: Code2 },
  { title: "Data Structures", level: "Intermediate", progress: 24, lessons: "31 lessons", tone: "blue", icon: Layers3 },
  { title: "Problem Solving", level: "Beginner", progress: 42, lessons: "18 lessons", tone: "peach", icon: Gauge }
];

export default function HomePage() {
  const [active, setActive] = useState("Dashboard");
  const [simulationStep, setSimulationStep] = useState(1);
  const step = simulationStep === 1 ? { label: "Assign a value", value: "10", code: "a = 10", text: "The value 10 moves into the container named a." } : { label: "Reassign the value", value: "20", code: "a = 20", text: "The old value leaves and the new value enters." };

  return <main className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark"><Sparkles size={18} /></span><span>CodeMotion</span></div>
      <nav className="nav-list" aria-label="Main navigation">
        {[{label:"Dashboard",icon:Home,href:"/"},{label:"Learn",icon:BookOpen,href:"/courses"},{label:"Practice",icon:Code2,href:"/practice"},{label:"Projects",icon:Layers3,href:"/projects"},{label:"Account",icon:UserRound,href:"/account"}].map(({label,icon:Icon,href}) => <Link key={label} href={href} className={`nav-item ${active===label?"active":""}`} onClick={()=>setActive(label)}><Icon size={18}/>{label}</Link>)}
      </nav>
      <div className="sidebar-bottom"><button className="nav-item"><Settings size={18}/>Settings</button><div className="upgrade-card"><Sparkles size={18}/><strong>Unlock your path</strong><span>Personal AI tutoring for your course.</span><Link href="/premium">Explore Premium <ChevronRight size={14}/></Link></div></div>
    </aside>

    <section className="content">
      <header className="topbar"><div className="search"><Search size={17}/><input aria-label="Search lessons and projects" placeholder="Search lessons, projects..." /></div><div className="top-actions"><button className="icon-button"><Bell size={18}/><i /></button><div className="profile"><div className="avatar">D</div><div><strong>Dhanush</strong><span>Level 4 learner</span></div><ChevronRight size={15}/></div></div></header>

      <div className="page-wrap">
        <section className="welcome-row"><div><p className="eyebrow">SUNDAY, DECEMBER 13</p><h1>Keep building, Dhanush<span>.</span></h1><p className="muted">A little practice today makes tomorrow’s problems easier.</p></div><div className="streak"><div className="streak-icon"><Flame size={21}/></div><div><strong>7 day streak</strong><span>Best: 12 days</span></div></div></section>

        <section className="hero-card"><div className="hero-copy"><span className="pill">CONTINUE LEARNING</span><h2>See how Python<br/><em>thinks.</em></h2><p>Understand variables through a visual simulation, then make the code work yourself.</p><Link className="primary" href="/learn/variables-and-values"><Play size={15} fill="currentColor"/> Continue lesson</Link></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="float-card small-card">value<br/><strong>{step.value}</strong></div><div className="container-card"><span>a</span><strong>{step.value}</strong><small>container</small></div><div className="float-card code-float"><Code2 size={14}/> {step.code}</div><div className="sparkle s1">✦</div><div className="sparkle s2">✦</div></div></section>

        <section className="section-head"><div><p className="eyebrow">YOUR LAB</p><h2>Experience the concept</h2></div><button className="text-button">Open simulator <ChevronRight size={15}/></button></section>
        <section className="simulation-card"><div className="sim-top"><div><span className="lesson-tag">LESSON 03 · VARIABLES</span><h3>{step.label}</h3><p>{step.text}</p></div><div className="sim-controls"><button className="round-button" onClick={()=>setSimulationStep(1)}>1</button><button className="round-button" onClick={()=>setSimulationStep(2)}>2</button><button className="play-button"><Play size={15} fill="currentColor"/> Run step</button></div></div><div className="sim-stage"><div className="value-token">{step.value}</div><div className={`motion-line ${simulationStep===2?"reverse":""}`}><span /></div><div className="variable-box"><strong>a</strong><span>{step.value}</span><small>variable container</small></div></div><div className="timeline"><div className="timeline-step done"><span>✓</span><div><strong>Start</strong><small>Ready to run</small></div></div><div className={`timeline-step ${simulationStep===1?"current":"done"}`}><span>02</span><div><strong>{simulationStep===1?"Assign value":"Reassign value"}</strong><small>{step.code}</small></div></div><div className="timeline-step"><span>03</span><div><strong>Explain</strong><small>Connect it to Python</small></div></div></div></section>

        <section className="section-head courses-head"><div><p className="eyebrow">YOUR ROADMAP</p><h2>Courses in progress</h2></div><Link className="text-button" href="/courses">View all <ChevronRight size={15}/></Link></section>
        <section className="course-grid">{courses.map(({title,level,progress,lessons,tone,icon:Icon})=><article className="course-card" key={title}><div className={`course-illustration ${tone}`}><Icon size={30}/><span className="mini-orbit"/></div><div className="course-body"><div className="course-meta"><span>{level}</span><span>{lessons}</span></div><h3>{title}</h3><div className="progress-row"><div className="progress"><i style={{width:`${progress}%`}}/></div><strong>{progress}%</strong></div><Link className="course-action" href={`/courses/${title==="Python Foundations"?"python-foundations":title==="Data Structures"?"data-structures":"problem-solving"}`}>Continue <ChevronRight size={14}/></Link></div></article>)}</section>

        <section className="bottom-grid"><div className="weekly-card"><div className="section-head"><div><p className="eyebrow">THIS WEEK</p><h2>Your activity</h2></div><span className="small-muted">12h 40m</span></div><div className="bars">{[40,62,32,80,55,92,28].map((h,i)=><div className="bar-wrap" key={i}><div className={`bar ${i===5?"today":""}`} style={{height:`${h}%`}}/><small>{["M","T","W","T","F","S","S"][i]}</small></div>)}</div></div><div className="notice-card"><div className="notice-icon"><Trophy size={18}/></div><div><p className="eyebrow">NEXT MILESTONE</p><h3>Python Explorer</h3><p className="muted">Complete 3 more lessons to unlock your first project.</p><div className="mini-progress"><i style={{width:"72%"}}/></div></div><LockKeyhole size={18} className="lock"/></div></section>
      </div>
    </section>
  </main>;
}



