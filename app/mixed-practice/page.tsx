"use client";
/* eslint-disable react-hooks/set-state-in-effect -- choose a fresh unseen mixed problem on entry */
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Brain, Check, RotateCcw, Target } from "lucide-react";
import { getAllLessonPractice, type LessonPractice } from "@/lib/lesson-practice";

const strategyFor: Record<string, string> = {
  "decompose-problem":"Decompose into smaller transformations", "constraints-and-contracts":"Analyze constraints and define the contract", "examples-edge-cases":"Probe boundary and edge cases", pseudocode:"Write and trace pseudocode", "brute-force":"Build a brute-force baseline", "big-o":"Analyze growth and bottlenecks", "time-space-complexity":"Compare time and memory tradeoffs", "array-scan-patterns":"Use a one-pass scan", "linear-and-binary-search":"Use binary search on ordered data", "sorting-algorithms":"Sort, then process", "two-pointers":"Use two coordinated pointers", "sliding-window":"Maintain a sliding window", "prefix-sums":"Precompute prefix summaries", "hash-counting":"Track values in a hash map", "recursion-fundamentals":"Reduce the problem recursively", backtracking:"Explore choices with backtracking", "greedy-choice":"Use a provably safe greedy choice", "dynamic-programming":"Define dynamic-programming states", "minimum-spanning-tree":"Build a minimum spanning tree", "strongly-connected-components":"Use graph passes to find components", "fenwick-trees":"Use a Fenwick tree", "segment-trees":"Use a segment tree", "monotonic-stack":"Maintain a monotonic stack", "string-matching-kmp":"Use prefix-based string matching", "bit-manipulation":"Use bit masks and bitwise operations", "number-theory-for-coding":"Use number-theory reductions"
};
const choices = Array.from(new Set(Object.values(strategyFor)));
const blindStatements: Record<string, string> = {
  "decompose-problem":"A list of records must be transformed into smaller, independently checkable groups while preserving every item.",
  "constraints-and-contracts":"Keep only the values that meet a threshold, including values exactly on the boundary.",
  "examples-edge-cases":"Return the first and last item from a sequence, including the smallest valid sequence.",
  pseudocode:"Read a sequence once and return both the number of positive items and their total.",
  "brute-force":"Decide whether two distinct values in a list add up to a target.",
  "big-o":"Find a target in a list and count how many values were inspected.",
  "time-space-complexity":"Return how many times each distinct value appears in a sequence.",
  "array-scan-patterns":"Return the largest value, including for negative and repeated inputs.",
  "linear-and-binary-search":"Find the first index of a target in an ordered sequence; return -1 if absent.",
  "sorting-algorithms":"Order records by score while preserving the original order of ties.",
  "two-pointers":"Given an ordered list and a target, decide whether two distinct items sum to it.",
  "sliding-window":"Find the largest total among all contiguous groups of a fixed length.",
  "prefix-sums":"Answer many range-sum questions over the same list, including empty ranges.",
  "hash-counting":"Count each character in a word, including repeated characters.",
  "recursion-fundamentals":"Compute the sum of all positive integers up to n, with zero as the smallest case.",
  backtracking:"Generate every sequence of zeroes and ones of a given length.",
  "greedy-choice":"Choose the largest possible set of activities that do not overlap.",
  "dynamic-programming":"Count the ways to reach step n when each move advances one or two steps.",
  "minimum-spanning-tree":"Connect all towns with the lowest total road cost, without redundant loops.",
  "strongly-connected-components":"Group vertices in a one-way network when every member can reach every other member.",
  "fenwick-trees":"Support frequent value changes and prefix-total requests on one numeric list.",
  "segment-trees":"Support interval queries and point changes when the list is large.",
  "monotonic-stack":"For each value, report the first larger value that appears later.",
  "string-matching-kmp":"Find the first occurrence of a repeated-pattern word inside a long text.",
  "bit-manipulation":"Count the number of one-bits in a nonnegative integer.",
  "number-theory-for-coding":"Find the largest positive integer that divides both inputs exactly."
};
const problems = getAllLessonPractice().filter(task => task.course === "problem-solving" && task.level === "Hard");
function lessonLink(task: LessonPractice) { return `/curriculum/${task.slug}?course=problem-solving&level=Hard#coding-practice`; }

export default function MixedPracticePage() {
  const [task, setTask] = useState<LessonPractice | null>(null);
  const [choice, setChoice] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [used, setUsed] = useState<string[]>([]);
  const selectNext = useCallback((exclude: string[] = []) => {
    const remaining = problems.filter(item => !exclude.includes(item.slug));
    const pool = remaining.length ? remaining : problems;
    setTask(pool[Math.floor(Math.random() * pool.length)] || null);
    setChoice(""); setRevealed(false);
  }, []);
  useEffect(() => { selectNext([]); }, [selectNext]);
  const answer = task ? strategyFor[task.slug] : "";
  const correct = choice === answer;
  const reveal = () => { if (!task || !choice) return; setRevealed(true); setUsed(previous => [...previous, task.slug]); };

  return <main className="mixed-page"><header className="mixed-top"><Link className="back-link" href="/courses/problem-solving"><ArrowRight className="back-arrow" size={15}/> Problem Solving</Link><span className="lesson-tag">MIXED STRATEGY PRACTICE</span></header>
    <section className="mixed-hero"><span className="mixed-icon"><Brain size={24}/></span><p className="eyebrow">NO TOPIC LABELS</p><h1>Choose your approach first.</h1><p>Real problems rarely announce which pattern to use. Read the prompt, name a strategy, and only then reveal the lesson and solve its Hard task.</p><span className="mixed-count">{used.length} {used.length === 1 ? "problem explored" : "problems explored"}</span></section>
    {task && <section className="mixed-card"><div className="mixed-card-head"><span className="lesson-tag">PROBLEM {used.length + 1}</span><span><Target size={14}/> Explain your choice</span></div><h2>{blindStatements[task.slug] || task.prompt.replace(/^Stretch: /, "")}</h2><p className="mixed-prompt-note">Before coding, decide what the input structure suggests and what complexity the constraints allow.</p>
      {!revealed ? <><fieldset className="strategy-options"><legend>Which first approach would you try?</legend>{choices.map(item => <label key={item} className={choice === item ? "selected" : ""}><input type="radio" name="strategy" value={item} checked={choice === item} onChange={() => setChoice(item)}/><span>{item}</span></label>)}</fieldset><button className="play-button" disabled={!choice} onClick={reveal}>Reveal the reasoning <ArrowRight size={15}/></button></> : <div className={`strategy-feedback ${correct ? "correct" : "review"}`}><strong>{correct ? <><Check size={16}/> Good strategy match</> : "Compare your choice with a strong starting point"}</strong><p><b>Useful approach:</b> {answer}</p><p>{task.hint}</p><p><b>Question to ask yourself:</b> {task.reflect}</p><div className="mixed-actions"><Link className="play-button" href={lessonLink(task)}>Solve the Hard coding task <ArrowRight size={14}/></Link><button className="hint-button" onClick={() => selectNext([...used, task.slug])}><RotateCcw size={14}/> Another problem</button></div></div>}
    </section>}
  </main>;
}
