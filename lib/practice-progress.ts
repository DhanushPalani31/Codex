import type { LessonPractice } from "@/lib/lesson-practice";

export type PracticeAttempt = { attempts: number; reviews?: number; passedAt?: number; nextDue?: number; note?: string };
export type PracticeProgress = Record<string, PracticeAttempt>;
export const PRACTICE_STORAGE_KEY = "codemotion:practice-progress-v1";

export function readPracticeProgress(): PracticeProgress {
  try { return JSON.parse(localStorage.getItem(PRACTICE_STORAGE_KEY) || "{}"); } catch { return {}; }
}
export function writePracticeProgress(progress: PracticeProgress) {
  try { localStorage.setItem(PRACTICE_STORAGE_KEY, JSON.stringify(progress)); } catch { /* Storage can be unavailable in private browsing. */ }
}
export function practiceKey(task: Pick<LessonPractice, "course" | "slug" | "level">) {
  return `${task.course}:${task.slug}:${task.level}`;
}
