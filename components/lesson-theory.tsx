import type { LessonTheory } from "@/lib/lesson-theory";

export default function LessonTheoryPanel({ title, code, theory }: { title: string; code: string; theory: LessonTheory }) {
  return <section className="theory-panel" aria-labelledby="theory-heading">
    <div className="theory-heading"><span className="lesson-tag">BUILD THE MENTAL MODEL</span><h2 id="theory-heading">Understand {title}</h2><p>First learn the rule, then watch it work, and finally use it somewhere new.</p></div>
    <article className="theory-card theory-core"><span>01 · THE IDEA</span><p>{theory.model}</p></article>
    <article className="theory-card theory-worked"><div><span>02 · WORKED EXAMPLE</span><p>Read this example from top to bottom. For each line, ask what value or state changes.</p></div><pre><code>{code}</code></pre></article>
    <div className="theory-pair"><article className="theory-card theory-misconception"><span>03 · COMMON MIX-UP</span><p>{theory.misconception}</p></article><article className="theory-card theory-transfer"><span>04 · MAKE IT YOURS</span><p>{theory.transfer}</p></article></div>
  </section>;
}
