"use client";
/* eslint-disable react-hooks/set-state-in-effect -- hydrate saved coding attempts from local storage */
import { useEffect, useMemo, useState } from "react";
import Editor from "@monaco-editor/react";
import { Check, CircleHelp, Lightbulb, Play, RotateCcw } from "lucide-react";
import { getLessonPractice, type LessonPractice, type PracticeLevel } from "@/lib/lesson-practice";
import { practiceKey, readPracticeProgress, writePracticeProgress, type PracticeProgress } from "@/lib/practice-progress";
import Tutor from "@/app/learn/tutor";

const levels: PracticeLevel[] = ["Easy", "Medium", "Hard"];
const dueInDays: Record<PracticeLevel, number> = { Easy: 1, Medium: 3, Hard: 7 };

export default function ProgressivePractice({ slug, course, title }: { slug: string; course: LessonPractice["course"]; title: string }) {
  const tasks = useMemo(() => getLessonPractice(slug, course, title), [slug, course, title]);
  const [level, setLevel] = useState<PracticeLevel>("Easy");
  const [code, setCode] = useState("");
  const [progress, setProgress] = useState<PracticeProgress>({});
  const [output, setOutput] = useState("Run the tests to check your solution.");
  const [running, setRunning] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const task = tasks.find(item => item.level === level);
  const key = task ? practiceKey(task) : "";
  const attempt = progress[key];

  useEffect(() => { setProgress(readPracticeProgress()); }, []);
  useEffect(() => { const requested = new URLSearchParams(window.location.search).get("level"); if (levels.includes(requested as PracticeLevel)) setLevel(requested as PracticeLevel); }, [slug]);
  useEffect(() => { if (!task) return; setCode(task.starter); setOutput("Run the tests to check your solution."); setShowHint(false); }, [task]);
  useEffect(() => { if (Object.keys(progress).length) writePracticeProgress(progress); }, [progress]);

  if (!task) return null;
  const run = () => {
    setRunning(true); setOutput("Starting Python and running every test case…");
    const worker = new Worker("/python.worker.js", { type: "module" });
    const timeout = window.setTimeout(() => { worker.terminate(); setRunning(false); setOutput("Execution stopped after 8 seconds. Check for an endless loop."); }, 8000);
    worker.onmessage = (event: MessageEvent<{ output: string; ok: boolean }>) => {
      clearTimeout(timeout); setRunning(false); setOutput(event.data.output || (event.data.ok ? "All tests passed." : "A test failed."));
      const now = Date.now();
      setProgress(previous => {
        const old = previous[key] || { attempts: 0 };
        const correct = event.data.ok;
        const reviews = correct ? (old.reviews || 0) + 1 : 0;
        const interval = correct ? Math.min(30, dueInDays[task.level] * (2 ** Math.max(0, reviews - 1))) : 0;
        return { ...previous, [key]: { ...old, attempts: old.attempts + 1, reviews, passedAt: correct ? now : old.passedAt, nextDue: now + (correct ? interval * 86400000 : 20 * 60000) } };
      });
      worker.terminate();
    };
    worker.onerror = event => { clearTimeout(timeout); worker.terminate(); setRunning(false); setOutput(event.message || "Could not start the Python runner."); };
    worker.postMessage({ code, cases: task.tests });
  };
  const saveNote = (note: string) => setProgress(previous => ({ ...previous, [key]: { ...(previous[key] || { attempts: 0 }), note } }));

  return <section className="progressive-practice" id="coding-practice">
    <div className="progressive-head"><div><span className="lesson-tag">PRACTICE · 3 LEVELS</span><h2>Make the idea yours</h2><p>Start with help, tackle a variation, then solve edge cases from a blank editor.</p></div><span className="practice-count">{tasks.filter(item => progress[practiceKey(item)]?.passedAt).length}/3 complete</span></div>
    <div className="practice-levels" role="tablist" aria-label="Coding difficulty">
      {levels.map(item => { const current = tasks.find(entry => entry.level === item)!; const done = Boolean(progress[practiceKey(current)]?.passedAt); return <button type="button" role="tab" aria-selected={level === item} className={`practice-level ${level === item ? "active" : ""} ${done ? "complete" : ""}`} key={item} onClick={() => setLevel(item)}><span>{done ? <Check size={13}/> : item === "Easy" ? "1" : item === "Medium" ? "2" : "3"}</span><strong>{item}</strong><small>{done ? "Passed" : item === "Easy" ? "Guided start" : item === "Medium" ? "New variation" : "Edge-case stretch"}</small></button>; })}
    </div>
      <div className="practice-task"><div className="practice-task-copy"><span className={`practice-difficulty ${level.toLowerCase()}`}>{level}</span><h3>{task.prompt}</h3><p>For each test, the runner provides the input as <code>data</code>. Assign your answer to <code>result</code>. Every test runs independently, so your solution must work for each input.</p><div className="practice-example"><small>Example input</small><code>data = {JSON.stringify(task.tests[0]?.input)}</code><small>Expected result</small><code>{JSON.stringify(task.tests[0]?.expected)}</code></div></div>
      <div className="practice-editor-head"><strong>solution.py</strong><button type="button" onClick={() => { setCode(task.starter); setOutput("Starter restored."); }} aria-label="Restore starter code"><RotateCcw size={14}/></button></div>
      <Editor height="215px" defaultLanguage="python" theme="vs-dark" value={code} onChange={value => setCode(value || "")} options={{ minimap: { enabled: false }, fontSize: 13, scrollBeyondLastLine: false, padding: { top: 14 }, fontFamily: "JetBrains Mono, monospace", automaticLayout: true }}/>
      <div className="practice-task-actions"><button className="play-button" type="button" disabled={running} onClick={run}><Play size={14} fill="currentColor"/>{running ? "Checking…" : "Run all tests"}</button><button className="hint-button" type="button" onClick={() => setShowHint(value => !value)}><Lightbulb size={14}/>{showHint ? "Hide hint" : "Need a hint?"}</button></div>
      {showHint && <p className="practice-hint"><strong>Hint:</strong> {task.hint}</p>}
      <pre className={`practice-result ${output.startsWith("Passed") ? "success" : output.includes("failed") || output.includes("Expected") ? "error" : ""}`} aria-live="polite">{output}</pre>
      {attempt?.passedAt && <div className="practice-coach"><strong><Check size={14}/> Nice work. Now explain the choice.</strong><p>{task.reflect}</p><p className="complexity-note"><b>Complexity to consider:</b> {task.timeSpace}</p><label htmlFor={`reflection-${key}`}><CircleHelp size={14}/> Your reasoning or doubt</label><textarea id={`reflection-${key}`} value={attempt.note || ""} onChange={event => saveNote(event.target.value)} placeholder="What assumption did you make? What would you like to ask?" rows={2}/><small>Saved on this device. Revisit this problem in spaced review.</small></div>}
      {!attempt?.passedAt && <p className="practice-question"><CircleHelp size={15}/><span><strong>Before you run it:</strong> {task.reflect}</span></p>}
      <Tutor lesson={`${title} · ${level} coding practice`} explanation={`${task.prompt}\nCore idea: ${task.hint}\nThink about: ${task.reflect}`} code={code}/>
    </div>
  </section>;
}
