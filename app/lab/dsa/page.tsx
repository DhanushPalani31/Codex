/* eslint-disable react-hooks/set-state-in-effect -- reset simulation when algorithm or data changes */
"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw, SkipBack, SkipForward } from "lucide-react";

type Algorithm = "bubble" | "selection" | "insertion" | "linear" | "binary";
type Frame = { values: number[]; active: number[]; message: string; comparisons: number; swaps: number; found?: number };
const labels: Record<Algorithm, string> = { bubble: "Bubble sort", selection: "Selection sort", insertion: "Insertion sort", linear: "Linear search", binary: "Binary search" };

function makeFrames(source: number[], algorithm: Algorithm): Frame[] {
  const values = algorithm === "binary" ? [...source].sort((a, b) => a - b) : [...source];
  const target = source[Math.floor(source.length / 2)];
  const frames: Frame[] = [{ values: [...values], active: [], message: algorithm === "binary" ? `Binary search needs sorted data. Search for ${target} in this sorted array.` : algorithm === "linear" ? `Search for ${target} by checking each value from left to right.` : "Start with an unsorted array. Follow the highlighted values as the algorithm compares them.", comparisons: 0, swaps: 0 }];
  let comparisons = 0;
  let swaps = 0;
  if (algorithm === "bubble") {
    for (let end = values.length - 1; end > 0; end--) {
      let changed = false;
      for (let i = 0; i < end; i++) {
        comparisons++;
        frames.push({ values: [...values], active: [i, i + 1], message: `Compare neighbors ${values[i]} and ${values[i + 1]}.`, comparisons, swaps });
        if (values[i] > values[i + 1]) { [values[i], values[i + 1]] = [values[i + 1], values[i]]; swaps++; changed = true; frames.push({ values: [...values], active: [i, i + 1], message: `Swap them. ${values[i]} moves left.`, comparisons, swaps }); }
      }
      if (!changed) break;
    }
    frames.push({ values: [...values], active: [], message: "Sorted! A pass moves the largest remaining value to the right edge.", comparisons, swaps });
  } else if (algorithm === "selection") {
    for (let i = 0; i < values.length - 1; i++) {
      let min = i;
      for (let j = i + 1; j < values.length; j++) { comparisons++; frames.push({ values: [...values], active: [min, j], message: `Compare current minimum ${values[min]} with ${values[j]}.`, comparisons, swaps }); if (values[j] < values[min]) min = j; }
      if (min !== i) { [values[i], values[min]] = [values[min], values[i]]; swaps++; frames.push({ values: [...values], active: [i, min], message: `Place the smallest remaining value, ${values[i]}, at position ${i}.`, comparisons, swaps }); }
    }
    frames.push({ values: [...values], active: [], message: "Sorted! Each pass selects the smallest value in the unsorted section.", comparisons, swaps });
  } else if (algorithm === "insertion") {
    for (let i = 1; i < values.length; i++) {
      const key = values[i]; let j = i - 1;
      while (j >= 0) { comparisons++; frames.push({ values: [...values], active: [j, j + 1], message: `Compare ${values[j]} with the value being inserted, ${key}.`, comparisons, swaps }); if (values[j] <= key) break; values[j + 1] = values[j]; swaps++; frames.push({ values: [...values], active: [j, j + 1], message: `Shift ${values[j]} one place right to make space.`, comparisons, swaps }); j--; }
      values[j + 1] = key; frames.push({ values: [...values], active: [j + 1], message: `Insert ${key} into the open position. The left section stays sorted.`, comparisons, swaps });
    }
    frames.push({ values: [...values], active: [], message: "Sorted! Insertion sort grows a sorted prefix one value at a time.", comparisons, swaps });
  } else if (algorithm === "linear") {
    let found = -1;
    for (let i = 0; i < values.length; i++) { comparisons++; frames.push({ values: [...values], active: [i], message: `Compare index ${i}, value ${values[i]}, with target ${target}.`, comparisons, swaps }); if (values[i] === target) { found = i; frames.push({ values: [...values], active: [i], message: `Found ${target} at index ${i}.`, comparisons, swaps, found: i }); break; } }
    if (found < 0) frames.push({ values: [...values], active: [], message: `${target} is not in this array.`, comparisons, swaps });
  } else {
    let low = 0, high = values.length - 1, found = -1;
    while (low <= high) { const mid = Math.floor((low + high) / 2); comparisons++; frames.push({ values: [...values], active: [low, mid, high], message: `Check the middle value ${values[mid]} against target ${target}.`, comparisons, swaps }); if (values[mid] === target) { found = mid; frames.push({ values: [...values], active: [mid], message: `Found ${target} at index ${mid}.`, comparisons, swaps, found: mid }); break; } if (values[mid] < target) { low = mid + 1; frames.push({ values: [...values], active: Array.from({ length: Math.max(0, high - low + 1) }, (_, i) => low + i), message: `Discard the left half because ${values[mid]} is smaller than ${target}.`, comparisons, swaps }); } else { high = mid - 1; frames.push({ values: [...values], active: Array.from({ length: Math.max(0, high - low + 1) }, (_, i) => low + i), message: `Discard the right half because ${values[mid]} is larger than ${target}.`, comparisons, swaps }); } }
    if (found < 0) frames.push({ values: [...values], active: [], message: `${target} is not in this array.`, comparisons, swaps });
  }
  return frames;
}

export default function DsaLab() {
  const [seed, setSeed] = useState([7, 3, 6, 2, 5, 1, 4]);
  const [algorithm, setAlgorithm] = useState<Algorithm>("bubble");
  const frames = useMemo(() => makeFrames(seed, algorithm), [seed, algorithm]);
  const [index, setIndex] = useState(0); const [playing, setPlaying] = useState(false);
  const frame = frames[Math.min(index, frames.length - 1)]; const last = index === frames.length - 1;
  useEffect(() => { setIndex(0); setPlaying(false); }, [algorithm, seed]);
  useEffect(() => { if (!playing) return; const timer = window.setInterval(() => setIndex(current => { if (current >= frames.length - 1) { setPlaying(false); return current; } return current + 1; }), 650); return () => window.clearInterval(timer); }, [playing, frames.length]);
  const shuffle = () => setSeed(Array.from({ length: 7 }, () => Math.floor(Math.random() * 9) + 1));
  const complexity = algorithm === "binary" ? "O(log n)" : algorithm === "linear" ? "O(n)" : "O(n²)";
  const isSort = ["bubble", "selection", "insertion"].includes(algorithm);
  const insight = algorithm === "bubble" ? "Bubble sort checks neighboring pairs. A full pass moves the largest remaining value to the right." : algorithm === "selection" ? "Selection sort scans the unsorted section to find its smallest value, then places it at the boundary." : algorithm === "insertion" ? "Insertion sort grows a sorted prefix. It shifts larger values right to create a space for the next value." : algorithm === "linear" ? "Linear search checks each value in order and stops when it finds the target. It works even if data is unsorted." : "Binary search checks the middle item in sorted data. Each comparison removes about half of the remaining candidates.";
  return <main className="lab-page"><Link className="back-link" href="/courses/data-structures"><ArrowLeft size={16}/> Data Structures</Link><header className="lab-heading"><p className="eyebrow">DSA VISUAL LAB · SEARCH & SORT</p><h1>Watch an algorithm <span>think.</span></h1><p className="muted">Choose a method, predict its next move, then play through each decision.</p></header><section className="lab-card"><div className="lab-card-head"><div><span className="lesson-tag">ALGORITHM</span><h2>{labels[algorithm]}</h2></div><button className="save-button" onClick={shuffle}>New array <RotateCcw size={14}/></button></div><div className="algorithm-picker">{(["bubble", "selection", "insertion", "linear", "binary"] as Algorithm[]).map(item => <button key={item} onClick={() => setAlgorithm(item)} className={algorithm === item ? "active" : ""}>{labels[item]}</button>)}</div><div className="array-stage" aria-label={`Array state: ${frame.values.join(", ")}`}>{frame.values.map((value, i) => <div className={`array-cell ${frame.active.includes(i) ? "comparing" : ""} ${isSort && last || frame.found === i ? "sorted" : ""}`} key={`${i}-${value}`}><span style={{ height: `${Math.max(24, value * 17)}px` }}>{value}</span><small>{i}</small></div>)}</div><p className="step-explanation" aria-live="polite"><strong>What’s happening</strong>{frame.message}</p><div className="lab-controls"><button className="round-button" onClick={() => { setIndex(0); setPlaying(false); }} aria-label="Reset"><SkipBack size={15}/></button><button className="round-button" onClick={() => { setPlaying(false); setIndex(Math.max(0, index - 1)); }} aria-label="Previous step"><ArrowLeft size={15}/></button><span>Step {index + 1} of {frames.length}</span><button className="play-button" onClick={() => last ? setIndex(0) : setPlaying(!playing)}>{playing ? <Pause size={14}/> : <Play size={14} fill="currentColor"/>}{playing ? "Pause" : last ? "Replay" : "Play"}</button><button className="round-button" onClick={() => setIndex(Math.min(frames.length - 1, index + 1))} aria-label="Next step" disabled={last}><SkipForward size={15}/></button></div><div className="lab-stats"><div><small>COMPARISONS</small><strong>{frame.comparisons}</strong></div><div><small>SWAPS / SHIFTS</small><strong>{frame.swaps}</strong></div><div><small>TIME COMPLEXITY</small><strong>{complexity}</strong></div><div><small>SPACE</small><strong>O(1)</strong></div></div></section><section className="lab-insight"><h2>Build the mental model</h2><p>{insight}</p><div className="think-prompt"><strong>Your turn</strong><span>Before advancing a step, predict which value or position the algorithm will inspect next.</span></div></section><Link className="next-lesson" href="/courses/data-structures">Back to the data structures roadmap <ArrowRight size={16}/></Link></main>;
}




