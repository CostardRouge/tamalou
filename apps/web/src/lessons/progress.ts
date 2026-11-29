import { LESSON_IDS } from '@tamalou/lessons';
import { useSyncExternalStore } from 'react';

// Which lessons this device has passed (docs/IDEAS.md §3): kept in localStorage and nowhere else, read by any screen
// that needs it — the lessons' list, the launch screen's offer, and later the solo path (docs/IDEAS.md §2), which can
// count a lesson passed as its first steps by its id (`packages/lessons`, never renamed).

const KEY = 'tamalou-lessons';

export interface LessonProgress {
  /** Lesson id → the day it was first passed (YYYY-MM-DD). */
  done: Readonly<Record<string, string>>;
  /** The launch screen offered the lessons to this new player (the owner's yes, 2026-11-29): offered once only. */
  offered: boolean;
}

const EMPTY: LessonProgress = { done: {}, offered: false };
let cached: LessonProgress | null = null;
const listeners = new Set<() => void>();

function read(): LessonProgress {
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    if (!raw) return EMPTY;
    const p = JSON.parse(raw) as Partial<LessonProgress>;
    const done: Record<string, string> = {};
    if (p.done && typeof p.done === 'object') {
      for (const [id, day] of Object.entries(p.done)) {
        // An id this build does not know is kept: a newer build on the same device may have written it.
        if (typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day)) done[id] = day;
      }
    }
    return { done, offered: p.offered === true };
  } catch {
    return EMPTY;
  }
}

function write(next: LessonProgress) {
  cached = next;
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage refused (a private window): the progress lasts as long as the page.
  }
  for (const l of listeners) l();
}

export function lessonProgress(): LessonProgress {
  if (!cached) cached = read();
  return cached;
}

export const isLessonDone = (id: string) => id in lessonProgress().done;

export function markLessonDone(id: string, today = new Date()) {
  const p = lessonProgress();
  if (id in p.done) return;
  write({ ...p, done: { ...p.done, [id]: today.toISOString().slice(0, 10) } });
}

export function markLessonsOffered() {
  const p = lessonProgress();
  if (!p.offered) write({ ...p, offered: true });
}

/** A saved file's lessons («Mes parties», ADR-0032), added to this device's: the first day of each kept. */
export function restoreLessons(text: string): void {
  let done: unknown;
  try {
    done = (JSON.parse(text) as { lessons?: unknown })?.lessons;
  } catch {
    return;
  }
  if (!done || typeof done !== 'object') return;
  const p = lessonProgress();
  const next: Record<string, string> = { ...p.done };
  for (const [id, day] of Object.entries(done as Record<string, unknown>)) {
    if (!/^\w{1,24}$/.test(id) || typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day)) continue;
    const known = next[id];
    if (!known || day < known) next[id] = day;
  }
  write({ ...p, done: next });
}

/** The lesson "Continuer" opens: the first in order not passed yet, or null once all are. */
export function nextLesson(p: LessonProgress = lessonProgress()): string | null {
  return LESSON_IDS.find((id) => !(id in p.done)) ?? null;
}

/** How many of this build's lessons are passed. */
export const doneCount = (p: LessonProgress = lessonProgress()) => LESSON_IDS.filter((id) => id in p.done).length;

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useLessonProgress(): LessonProgress {
  return useSyncExternalStore(subscribe, lessonProgress, lessonProgress);
}

/** Tests: forget what was read, so the next read comes from storage. */
export function resetLessonProgressCache() {
  cached = null;
}
