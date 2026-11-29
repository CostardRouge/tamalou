import {
  emptyProgress,
  goalsMet,
  keepReward,
  lessonsPassed,
  mergeProgress,
  type PathProgress,
  readProgress,
  recordStep,
  type StepOutcome,
  stepById,
  unlockedRewards,
} from '@tamalou/path';
import { type GameEvent, localDay, type PlayerId } from '@tamalou/shared';
import { useSyncExternalStore } from 'react';
import type { DeckStyle } from '../cards/deck.ts';
import { getSettings } from '../feedback/settings.ts';
import { lessonProgress } from '../lessons/progress.ts';

// The solo path's progress on this device (ADR-0032, packages/path): the stars, the days a step was played and the
// effects kept from before; in localStorage and in «Mes parties»'s saved file, nowhere else.

const KEY = 'tamalou-path';

let cached: PathProgress | null = null;
const listeners = new Set<() => void>();

function write(next: PathProgress) {
  cached = next;
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage refused (a private window): the progress lasts as long as the page.
  }
  for (const l of listeners) l();
}

function load(): PathProgress {
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    if (raw) return readProgress(JSON.parse(raw));
  } catch {
    return emptyProgress();
  }
  // The path's first read on this device: an effect it already used before the path made it a reward stays its own.
  const p = keepReward(emptyProgress(), getSettings().deck.effect);
  write(p);
  return p;
}

export function pathProgress(): PathProgress {
  cached ??= load();
  return cached;
}

export function usePathProgress(): PathProgress {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    pathProgress,
    pathProgress,
  );
}

/** Tests: forget what was read. */
export function reloadPath(): void {
  cached = null;
  for (const l of listeners) l();
}

/** The lessons this device passed, by id. */
export const lessonsDone = (): ReadonlySet<string> => new Set(Object.keys(lessonProgress().done));

/** The games already counted, by the event that ended them, with what they gave: a panel drawn twice counts once. */
const counted = new WeakMap<object, StepOutcome>();

/** A step's game just ended: its goals met, kept once; what it gave, to show. */
export function recordPathGame(
  stepId: string,
  events: readonly GameEvent[],
  me: PlayerId,
  now = new Date(),
): StepOutcome | null {
  const step = stepById(stepId);
  const end = events.findLast((e) => e.type === 'gameEnded');
  if (!step || !end) return null;
  const known = counted.get(end);
  if (known) return known;
  const met = goalsMet(step, events, me, lessonsPassed(step, lessonsDone()));
  const outcome = recordStep(pathProgress(), stepId, met, localDay(now));
  counted.set(end, outcome);
  write(outcome.progress);
  return outcome;
}

/** The cards as this device may draw them: an effect still to win on the path is not drawn. */
export function usableDeck(deck: DeckStyle, p: PathProgress): DeckStyle {
  if (deck.effect === 'none') return deck;
  return unlockedRewards(p).includes(deck.effect) ? deck : { ...deck, effect: 'none' };
}

/** The path's part of «Mes parties»'s saved file. */
export const pathForFile = (): PathProgress => pathProgress();

/** A saved file's path, added to this device's; whether it held one. */
export function restorePath(text: string): boolean {
  try {
    const file = JSON.parse(text) as { path?: unknown };
    if (!file?.path || typeof file.path !== 'object') return false;
    write(mergeProgress(pathProgress(), readProgress(file.path)));
    return true;
  } catch {
    return false;
  }
}
