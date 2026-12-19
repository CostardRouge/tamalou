import type { BotTuning } from '@tamalou/bots';
import type { BOT_LEVEL_NAMES, RulesChoice } from '@tamalou/shared';

// The solo path (docs/IDEAS.md §2, ADR-0032): fifteen steps in three chapters, each a short game against bots that grow
// stronger, three stars to win per step. Chapter 1 teaches: each step names the lessons of its gesture (packages/lessons)
// and asks for that gesture in a real game. A step is data only: its rules are a preset and a diff of the RuleSet, its
// bots a level and a name, its goals read later from the game's events (goals.ts). An id is stored on the device: never
// rename one.

export type BotLevelName = (typeof BOT_LEVEL_NAMES)[number];

/** What a star asks for. */
export type Goal =
  /** Win the game. Always a step's first goal: winning it is what opens the next step. */
  | { kind: 'win' }
  /** Call Tamalou and make it. */
  | { kind: 'call' }
  /** End a round with fewer than `points` added to my total. */
  | { kind: 'under'; points: number }
  /** Look at a card with a power (a 7 to a 10 by default). */
  | { kind: 'look' }
  /** Swap two cards with a power (a jack or a queen by default). */
  | { kind: 'swap' }
  /** A quick discard that works. */
  | { kind: 'quick' }
  /** A quick discard on an opponent's card that works. */
  | { kind: 'steal' }
  /** The step's lessons, passed (read from the lessons' progress, not from the game). */
  | { kind: 'lessons' };

/** A cosmetic a step gives the first time it is won (the owner, 2026-11-29: Irisé and Holo, free until now). */
export type Reward = 'iris' | 'holo';

export interface PathBot {
  /** A level, or «novice», the bot between easy and medium only the path seats (step P3). */
  level: BotTuning;
  /** Which of the language's bot names it takes (`botNames`), so a chapter keeps its characters in every language. */
  name: number;
}

export interface Step {
  id: string;
  chapter: number;
  rules: RulesChoice;
  bots: PathBot[];
  goals: readonly [Goal, Goal, Goal];
  /** Lessons a chapter 1 step teaches, played from its sheet (ids of packages/lessons). */
  lessons: readonly string[];
  /** About how long a game takes, in minutes, shown on the sheet. */
  minutes: number;
  reward?: Reward;
}

export interface Chapter {
  id: number;
  /** The chapter's place, a word for the dictionaries (`pathChapter_<key>`). */
  key: string;
}

export const CHAPTERS: readonly Chapter[] = [
  { id: 1, key: 'learn' },
  { id: 2, key: 'cafe' },
  { id: 3, key: 'club' },
];

const rounds = (n: number) => ({ gameEnd: { mode: 'rounds' as const, rounds: n } });
const WIN: Goal = { kind: 'win' };
const CALL: Goal = { kind: 'call' };
const under = (points: number): Goal => ({ kind: 'under', points });
const LESSONS: Goal = { kind: 'lessons' };

/**
 * The first path. Chapter 1: Débutant rules, one easy bot, one round. Then medium bots, then hard ones, each chapter's
 * steps in the order of their difficulty as `pnpm path` measures it (a reference bot's wins at each table).
 */
export const STEPS: readonly Step[] = [
  {
    id: 'look',
    chapter: 1,
    rules: { preset: 'beginner', overrides: rounds(1) },
    bots: [{ level: 'easy', name: 0 }],
    goals: [WIN, { kind: 'look' }, LESSONS],
    lessons: ['peekOwn', 'peekOther'],
    minutes: 4,
  },
  {
    id: 'swap',
    chapter: 1,
    rules: { preset: 'beginner', overrides: rounds(1) },
    bots: [{ level: 'easy', name: 0 }],
    goals: [WIN, { kind: 'swap' }, LESSONS],
    lessons: ['blindSwap', 'peekSwap'],
    minutes: 4,
  },
  {
    id: 'quick',
    chapter: 1,
    rules: { preset: 'beginner', overrides: rounds(1) },
    bots: [{ level: 'easy', name: 0 }],
    goals: [WIN, { kind: 'quick' }, LESSONS],
    lessons: ['quickOwn', 'quickMiss'],
    minutes: 4,
  },
  {
    id: 'steal',
    chapter: 1,
    rules: { preset: 'beginner', overrides: rounds(1) },
    bots: [{ level: 'easy', name: 0 }],
    goals: [WIN, { kind: 'steal' }, LESSONS],
    lessons: ['quickOther'],
    minutes: 4,
  },
  {
    id: 'call',
    chapter: 1,
    rules: { preset: 'beginner', overrides: rounds(1) },
    bots: [{ level: 'easy', name: 0 }],
    goals: [WIN, CALL, LESSONS],
    lessons: ['call'],
    minutes: 4,
  },
  {
    id: 'cafe',
    chapter: 2,
    rules: { preset: 'classic', overrides: rounds(1) },
    bots: [{ level: 'novice', name: 1 }],
    goals: [WIN, CALL, under(5)],
    lessons: [],
    minutes: 4,
  },
  {
    id: 'cafeJokers',
    chapter: 2,
    rules: { preset: 'classic', overrides: { ...rounds(2), deck: { jokers: true } } },
    bots: [{ level: 'novice', name: 2 }],
    goals: [WIN, CALL, under(1)],
    lessons: [],
    minutes: 7,
  },
  {
    id: 'cafeRounds',
    chapter: 2,
    rules: { preset: 'classic', overrides: rounds(2) },
    bots: [{ level: 'medium', name: 1 }],
    goals: [WIN, { kind: 'steal' }, under(5)],
    lessons: [],
    minutes: 7,
  },
  {
    id: 'cafeTwo',
    chapter: 2,
    rules: { preset: 'classic', overrides: rounds(1) },
    bots: [
      { level: 'novice', name: 1 },
      { level: 'medium', name: 2 },
    ],
    goals: [WIN, CALL, under(5)],
    lessons: [],
    minutes: 6,
  },
  {
    id: 'cafeFinal',
    chapter: 2,
    rules: { preset: 'classic', overrides: rounds(3) },
    bots: [
      { level: 'medium', name: 1 },
      { level: 'medium', name: 2 },
    ],
    goals: [WIN, CALL, under(5)],
    lessons: [],
    minutes: 12,
    reward: 'iris',
  },
  {
    id: 'club',
    chapter: 3,
    rules: { preset: 'classic', overrides: rounds(1) },
    bots: [{ level: 'hard', name: 3 }],
    goals: [WIN, CALL, under(5)],
    lessons: [],
    minutes: 4,
  },
  {
    id: 'clubRounds',
    chapter: 3,
    rules: { preset: 'classic', overrides: rounds(2) },
    bots: [{ level: 'hard', name: 3 }],
    goals: [WIN, { kind: 'steal' }, under(3)],
    lessons: [],
    minutes: 7,
  },
  {
    id: 'clubDouble',
    chapter: 3,
    rules: { preset: 'classic', overrides: { ...rounds(2), tamalou: { failPenalty: { mode: 'double' } } } },
    bots: [
      { level: 'hard', name: 3 },
      { level: 'hard', name: 4 },
    ],
    goals: [WIN, CALL, under(5)],
    lessons: [],
    minutes: 9,
  },
  {
    id: 'clubThree',
    chapter: 3,
    rules: { preset: 'classic', overrides: rounds(1) },
    bots: [
      { level: 'hard', name: 3 },
      { level: 'hard', name: 4 },
      { level: 'hard', name: 5 },
    ],
    goals: [WIN, CALL, under(5)],
    lessons: [],
    minutes: 7,
  },
  {
    id: 'final',
    chapter: 3,
    rules: { preset: 'classic', overrides: rounds(3) },
    bots: [
      { level: 'hard', name: 3 },
      { level: 'hard', name: 4 },
      { level: 'hard', name: 5 },
    ],
    goals: [WIN, CALL, under(5)],
    lessons: [],
    minutes: 15,
    reward: 'holo',
  },
];

export const MAX_STARS = STEPS.length * 3;

export const stepById = (id: string): Step | undefined => STEPS.find((s) => s.id === id);

/** The step's place in the path, 1 for the first. */
export const stepNumber = (id: string): number => STEPS.findIndex((s) => s.id === id) + 1;

export const stepsOf = (chapter: number): Step[] => STEPS.filter((s) => s.chapter === chapter);
