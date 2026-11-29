import { cardOfSpec, LESSONS, type Lesson, lessonRules, type Spot, slotsOf } from '@tamalou/lessons';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { trackEvent } from '../audience.ts';
import { CardView } from '../cards/CardView.tsx';
import { Overlay } from '../game/Overlay.tsx';
import { t } from '../i18n/index.ts';
import type { LessonConnection } from './connection.ts';
import { markLessonDone } from './progress.ts';
import { lessonFiche, lessonSay, lessonTitle } from './words.ts';

// Over the game's own table during a lesson (the owner's picks on the 2026-11-29 canvas): the table dimmed but for
// what the step asks to touch (E), a bubble with the guide's sentence and, after a move the lesson does not want, the
// real rule in a second line (E1); at the end, the card to keep in mind (K) and the next lesson (I).

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The elements a spot names on the table: places by `data-place`, the action bar's buttons by `data-act`. */
function selectorsOf(conn: LessonConnection, spot: Spot): string[] {
  if (spot === 'deck' || spot === 'discard' || spot === 'drawn') return [`[data-place="${spot}"]`];
  if ('act' in spot) return [`[data-act="${spot.act}"]`];
  return slotsOf(conn.run, spot.slot).map((s) => `[data-place="slot:${spot.slot.who}:${s}"]`);
}

function measure(selectors: string[]): Box[] {
  const out: Box[] = [];
  for (const sel of selectors) {
    const el = document.querySelector(sel);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    out.push({ x: r.left, y: r.top, w: r.width, h: r.height });
  }
  return out;
}

const PAD = 6;
const same = (a: Box[], b: Box[]) =>
  a.length === b.length && a.every((x, i) => Math.abs(x.x - (b[i]?.x ?? -1)) + Math.abs(x.y - (b[i]?.y ?? -1)) < 1);

/**
 * Where the bubble goes, as the bubble's top edge: between the others and the piles (where the table's band says whose
 * turn it is), else just above my hand, else under the top bar; the first place that covers nothing the spotlight shows
 * nor the others' cards.
 */
function bubbleTop(boxes: Box[], h: number): number {
  const rect = (sel: string) => document.querySelector(sel)?.getBoundingClientRect();
  const bar = rect('.game-bar')?.bottom ?? 48;
  const others = rect('.opponents')?.bottom ?? bar;
  const piles = rect('.center')?.top ?? 300;
  const mine = rect('[data-zone="mine"]')?.top ?? 500;
  const clear = (top: number) => !boxes.some((b) => b.y - PAD < top + h && b.y + b.h + PAD > top);
  const middle = piles - 8 - h;
  if (middle >= others + 4 && clear(middle)) return middle;
  const low = mine - 8 - h;
  if (low >= bar + 4 && clear(low)) return low;
  return bar + 8;
}

interface Props {
  conn: LessonConnection;
  /** Opens another lesson (the next one, or this one again). */
  onLesson: (id: string) => void;
  /** Back to the launch screen, with the lessons' list open. */
  onList: () => void;
  /** Back to the launch screen. */
  onHome: () => void;
}

export function LessonLayer({ conn, onLesson, onList, onHome }: Props) {
  const [, bump] = useReducer((x: number) => x + 1, 0);
  useEffect(() => {
    const off = conn.subscribe(bump);
    return () => {
      off();
    };
  }, [conn]);
  const { guide, refused, done } = conn.guide();
  const lesson = conn.lesson;
  const show = done ? [] : (guide?.show ?? []);
  const selectors = show.flatMap((s) => selectorsOf(conn, s));
  const key = selectors.join('|');

  // The spotlight follows its cards wherever the table puts them (a deal, a flight, a phone turned).
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [top, setTop] = useState(0);
  useLayoutEffect(() => {
    let frame = 0;
    const list = key ? key.split('|') : [];
    const tick = () => {
      const next = measure(list);
      setBoxes((prev) => (same(prev, next) ? prev : next));
      const h = document.querySelector<HTMLElement>('.lesson-bubble')?.offsetHeight ?? 90;
      const at = Math.round(bubbleTop(next, h));
      setTop((prev) => (Math.abs(prev - at) < 2 ? prev : at));
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, [key]);

  // The end: once the screen has played the last move out, the card to keep in mind.
  const [ended, setEnded] = useState(false);
  const counted = useRef(false);
  useEffect(() => {
    if (!done) return;
    if (!counted.current) {
      counted.current = true;
      markLessonDone(lesson.id);
      trackEvent('lesson-finished', { lesson: lesson.id });
    }
    if (conn.showing || ended) return;
    const id = window.setTimeout(() => setEnded(true), 700);
    return () => window.clearTimeout(id);
  });

  const at = conn.run.at;
  const wrong = refused && refused.step === at ? lessonSay(lesson.id, refused.say, guide?.params ?? {}) : null;
  const words = guide ? lessonSay(lesson.id, guide.say, guide.params) : null;
  const vw = typeof window === 'undefined' ? 0 : window.innerWidth;
  const vh = typeof window === 'undefined' ? 0 : window.innerHeight;

  return (
    <>
      {boxes.length > 0 && !ended ? (
        <svg className="lesson-spot" width={vw} height={vh} aria-hidden="true">
          <defs>
            <mask id="lesson-holes">
              <rect width={vw} height={vh} fill="white" />
              {boxes.map((b) => (
                <rect
                  key={`${b.x}:${b.y}`}
                  x={b.x - PAD}
                  y={b.y - PAD}
                  width={b.w + PAD * 2}
                  height={b.h + PAD * 2}
                  rx={12}
                  fill="black"
                />
              ))}
            </mask>
          </defs>
          <rect className="lesson-dim" width={vw} height={vh} mask="url(#lesson-holes)" />
          {boxes.map((b) => (
            <rect
              key={`ring:${b.x}:${b.y}`}
              className="lesson-ring"
              x={b.x - PAD}
              y={b.y - PAD}
              width={b.w + PAD * 2}
              height={b.h + PAD * 2}
              rx={12}
            />
          ))}
        </svg>
      ) : null}
      <AnimatePresence>
        {!ended && (words || wrong) ? (
          <motion.aside
            key={at}
            className="lesson-bubble"
            style={{ top }}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            aria-label={t('lessonGuide')}
          >
            <span className="lesson-kicker">
              {t('lessonNumber', { n: LESSONS.indexOf(lesson) + 1 })} · {lessonTitle(lesson.id)}
            </span>
            {words ? <p aria-live="polite">{words}</p> : null}
            {wrong ? (
              <p className="lesson-wrong" aria-live="assertive">
                {wrong}
              </p>
            ) : null}
          </motion.aside>
        ) : null}
      </AnimatePresence>
      {ended ? <LessonEnd lesson={lesson} onLesson={onLesson} onList={onList} onHome={onHome} /> : null}
    </>
  );
}

function LessonEnd({
  lesson,
  onLesson,
  onList,
  onHome,
}: {
  lesson: Lesson;
  onLesson: (id: string) => void;
  onList: () => void;
  onHome: () => void;
}) {
  const next = LESSONS[LESSONS.indexOf(lesson) + 1];
  const { rule, tip } = lessonFiche(lesson);
  const card = cardOfSpec(lesson.fiche.card, lessonRules());
  return (
    <Overlay labelledBy="lesson-end-title" className="lesson-end">
      <div className="panel lesson-fiche">
        <p className="lesson-done">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
          {t('lessonDoneTitle')}
        </p>
        <h2 id="lesson-end-title">{lessonTitle(lesson.id)}</h2>
        <div className="lesson-rule">
          <CardView card={card} label={rule} size="md" />
          <p>{rule}</p>
        </div>
        <p className="lesson-tip">{tip}</p>
        {!next ? <p className="lesson-last">{t('lessonLastDone')}</p> : null}
        <div className="lesson-acts">
          {next ? (
            <button type="button" className="btn btn-primary" onClick={() => onLesson(next.id)}>
              {t('lessonNext', { title: lessonTitle(next.id) })}
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={onHome}>
              {t('lessonPlay')}
            </button>
          )}
          <button type="button" className="btn" onClick={() => onLesson(lesson.id)}>
            {t('lessonAgain')}
          </button>
          <button type="button" className="link" onClick={onList}>
            {t('lessonAll')}
          </button>
        </div>
      </div>
    </Overlay>
  );
}
