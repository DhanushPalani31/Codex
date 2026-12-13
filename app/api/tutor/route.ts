import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Sign in to ask the AI tutor." }, { status: 401 });
    const { data: membership } = await supabase.from("subscriptions").select("status").eq("user_id", user.id).maybeSingle();
    if (membership?.status !== "active" && membership?.status !== "trialing") return NextResponse.json({ error: "AI tutoring is a Premium feature. View plans to continue." , premiumRequired: true }, { status: 402 });
  } catch {
    return NextResponse.json({ error: "Account services are not configured yet." }, { status: 503 });
  }
  const key = process.env.GROQ_API_KEY;
  if (!key) return NextResponse.json({ error: "The AI tutor is not configured yet. Add GROQ_API_KEY to the server environment." }, { status: 503 });

  let body: { question?: unknown; lesson?: unknown; explanation?: unknown; code?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Send a valid question." }, { status: 400 }); }
  const question = typeof body.question === "string" ? body.question.trim().slice(0, 1200) : "";
  if (!question) return NextResponse.json({ error: "Write a question first." }, { status: 400 });

  const lesson = typeof body.lesson === "string" ? body.lesson.slice(0, 120) : "Python";
  const explanation = typeof body.explanation === "string" ? body.explanation.slice(0, 1600) : "";
  const code = typeof body.code === "string" ? body.code.slice(0, 2200) : "";
  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
        temperature: 0.5,
        max_completion_tokens: 450,
        messages: [
          { role: "system", content: "You are CodeMotion's patient Python and DSA tutor. Teach for understanding: explain the mental model in plain language, use a small concrete example, and ask one guiding question. Do not immediately give a full solution to a practice problem; offer a hint first. Stay focused on programming education." },
          { role: "user", content: `Lesson: ${lesson}\nCourse explanation: ${explanation}\nLearner's current code:\n${code}\n\nLearner asks: ${question}` }
        ]
      }),
      signal: AbortSignal.timeout(20000)
    });
    if (!response.ok) return NextResponse.json({ error: "The tutor could not answer right now. Please try again shortly." }, { status: 502 });
    const data = await response.json();
    const answer = data.choices?.[0]?.message?.content;
    if (typeof answer !== "string" || !answer.trim()) throw new Error("Empty tutor response");
    return NextResponse.json({ answer: answer.trim() });
  } catch {
    return NextResponse.json({ error: "The tutor connection failed. Please try again." }, { status: 502 });
  }
}
