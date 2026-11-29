import {
  autoAction,
  guideOf,
  isDone,
  type Lesson,
  type LessonRun,
  MALO,
  playAuto,
  startLesson,
  submit,
  viewOfRun,
  YOU,
} from '@tamalou/lessons';
import { type Scheduler, systemClock } from '@tamalou/room';
import { type Action, type Avatar, avatarsFor, type GameEvent, isVisibleTo, type PlayerView } from '@tamalou/shared';
import type { GameConnection, SendResult } from '../connection/types.ts';

// A lesson on the game's own table (the owner's pick E, 2026-11-29): the same GameScreen as a solo game, fed by a
// lesson run (packages/lessons) instead of a Table. The learner's moves go to the lesson, which plays the one it waits
// for and refuses any other kindly (pick E1); Malo's moves and the host's are played on a timer, after what the screen
// still shows (setShowing), like the Table's bots.

/** Malo's pace: a move, then the next, slow enough to be followed. */
const MALO_MS = 900;
/** Malo's look, the home page's bot. */
const MALO_FACE: Avatar = { color: 'teal', icon: 'moon' };

export class LessonConnection implements GameConnection {
  readonly me = YOU;
  readonly lesson: Lesson;
  private current: LessonRun;
  private readonly log: GameEvent[] = [];
  private readonly listeners = new Set<() => void>();
  private readonly faces: ReadonlyMap<string, Avatar>;
  private readonly scheduler: Scheduler;
  private timer: unknown = null;
  private showingNow = false;
  /** The view is worked out again only when the table changed (a refused move changes the guide, not the table). */
  private cachedView: { state: LessonRun['state']; view: PlayerView } | null = null;
  private disposed = false;

  constructor(
    lesson: Lesson,
    who: { you: string; malo: string; avatar: Avatar | null },
    scheduler: Scheduler = systemClock,
  ) {
    this.lesson = lesson;
    this.scheduler = scheduler;
    const { run, events } = startLesson(lesson, { you: who.you, malo: who.malo });
    this.current = run;
    this.keep(events);
    this.faces = avatarsFor([
      { id: YOU, avatar: who.avatar },
      { id: MALO, avatar: MALO_FACE },
    ]);
  }

  get rules() {
    return this.current.rules;
  }
  get run(): LessonRun {
    return this.current;
  }
  /** What the guide says now, the move refused last, and whether the lesson is over (LessonLayer). */
  guide() {
    return { guide: guideOf(this.current), refused: this.current.refused, done: isDone(this.current) };
  }
  /** The screen still plays moves out (flights, hands): the end card waits for it too. */
  get showing() {
    return this.showingNow;
  }

  view(): PlayerView {
    if (this.cachedView?.state !== this.current.state) {
      this.cachedView = { state: this.current.state, view: viewOfRun(this.current) };
    }
    return this.cachedView.view;
  }
  events() {
    return this.log;
  }
  send(action: Action): SendResult {
    const r = submit(this.current, action);
    this.current = r.run;
    if (r.ok) {
      this.keep(r.events);
      this.plan();
    }
    this.notify();
    return r.ok ? { ok: true } : { ok: false, error: 'lesson' };
  }
  avatars() {
    return this.faces;
  }
  continueRound() {}
  readyForNext() {
    return [];
  }
  drawPending() {
    return false;
  }
  paused() {
    return null;
  }
  setShowing(on: boolean) {
    this.showingNow = on;
    if (!on) this.plan();
    this.notify();
  }
  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  dispose() {
    this.disposed = true;
    if (this.timer !== null) this.scheduler.clearTimeout(this.timer);
    this.timer = null;
    this.listeners.clear();
  }

  private keep(events: GameEvent[]) {
    for (const e of events) if (isVisibleTo(e, YOU)) this.log.push(e);
  }
  private notify() {
    for (const l of this.listeners) l();
  }
  /** Malo's next move, or the host's, once the screen has shown the last one. */
  private plan() {
    if (this.disposed || this.timer !== null || this.showingNow || !autoAction(this.current)) return;
    this.timer = this.scheduler.setTimeout(() => {
      this.timer = null;
      if (this.disposed) return;
      if (this.showingNow) return;
      const r = playAuto(this.current);
      if (!r.ok) return;
      this.current = r.run;
      this.keep(r.events);
      this.notify();
      this.plan();
    }, MALO_MS);
  }
}
