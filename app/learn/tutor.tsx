"use client";

import { FormEvent, useState } from "react";
import { Lightbulb, Send } from "lucide-react";

export default function Tutor({ lesson, explanation, code }: { lesson: string; explanation: string; code: string }) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [premiumRequired, setPremiumRequired] = useState(false);
  const [busy, setBusy] = useState(false);
  const ask = async (event: FormEvent) => {
    event.preventDefault();
    if (!question.trim() || busy) return;
    setBusy(true); setError(""); setAnswer("");
    try {
      const response = await fetch("/api/tutor", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question, lesson, explanation, code }) });
      const result = await response.json();
      if (!response.ok) { setPremiumRequired(Boolean(result.premiumRequired)); throw new Error(result.error || "Could not reach the tutor."); }
      setAnswer(result.answer); setQuestion("");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not reach the tutor."); }
    finally { setBusy(false); }
  };
  return <section className="tutor-card"><div className="tutor-heading"><span><Lightbulb size={16}/></span><div><small>CODEMOTION AI TUTOR</small><h2>Ask about this lesson</h2></div></div><p>Get a hint or ask for the idea in a different way. The tutor sees this lesson and your current code.</p><form onSubmit={ask}><input value={question} onChange={event=>setQuestion(event.target.value)} maxLength={1200} placeholder="What part feels confusing?" aria-label="Ask the AI tutor"/><button className="play-button" disabled={busy||!question.trim()}>{busy?"Thinking…":<>Ask <Send size={14}/></>}</button></form>{answer&&<div className="tutor-answer" aria-live="polite">{answer}</div>}{error&&<p className="tutor-error" role="status">{error} {premiumRequired&&<a href="/premium">Explore Premium</a>}</p>}</section>;
}
