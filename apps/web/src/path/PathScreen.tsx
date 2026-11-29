import {
  CHAPTERS,
  countStars,
  currentStep,
  isWon,
  MAX_STARS,
  type PathProgress,
  STEPS,
  type Step,
  type StepStatus,
  starsOf,
  statusOf,
  stepNumber,
  stepsOf,
  totalStars,
} from '@tamalou/path';
import { avatarsFor, localDay, streakOf } from '@tamalou/shared';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { CardView } from '../cards/CardView.tsx';
import { DeckStyleContext } from '../cards/classic.tsx';
import { useSettings } from '../feedback/settings.ts';
import { Overlay } from '../game/Overlay.tsx';
import { joinList, plural, t } from '../i18n/index.ts';
import { useLessonProgress } from '../lessons/progress.ts';
import { Avatar } from '../profile/Avatar.tsx';
import { rememberedAvatar } from '../profile/avatar.ts';
import { useHistory } from '../profile/history.ts';
import { usePathProgress } from './store.ts';
import { botsLine, chapterName, goalText, rewardName, rulePills, stepKicker, stepTitle } from './words.ts';

// The solo path's map (the owner's pick A on the 2026-11-29 canvas, https://claude.ai/artifact/NwszCRWCPC4SEV6YbzZLgu):
// the steps on a winding road, chapter by chapter, the stars under each, the next one to play ringed. A step opens its
// sheet from the bottom (the sheet A's head over the poster B's goals, pills and reward); a locked one does nothing.

const COLUMN = 328;
const XS = [96, 178, 248, 178, 96];
const ROW = 104;
const BANNER = 64;

type Item =
  | { kind: 'banner'; chapter: number; y: number }
  | { kind: 'node'; step: Step; index: number; x: number; y: number };

function layout(): { items: Item[]; height: number } {
  const items: Item[] = [];
  let y = 12;
  for (const c of CHAPTERS) {
    items.push({ kind: 'banner', chapter: c.id, y });
    y += BANNER + 36;
    stepsOf(c.id).forEach((step, i) => {
      items.push({ kind: 'node', step, index: STEPS.indexOf(step), x: XS[i % XS.length] ?? 164, y: y + 38 });
      y += ROW;
    });
    y += 12;
  }
  return { items, height: y + 96 };
}

const LAYOUT = layout();

/** The bots of a step as the table will seat them: me first, so their avatars match the game's. */
export function stepAvatars(s: Step) {
  const seats = [
    { id: 'you', avatar: rememberedAvatar() },
    ...s.bots.map((_, i) => ({ id: `bot${i + 1}`, avatar: null })),
  ];
  const faces = avatarsFor(seats);
  return s.bots.map((_, i) => faces.get(`bot${i + 1}`)).filter((a) => a !== undefined);
}

export const STAR = 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z';
export const FLAME = 'M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-6 6-6 9-1-1-2-2-2-4-2 2-3 4-3 7 0 4 4 7 9 7z';
const LOCK =
  'M7 11V8a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1zm2 0h6V8a3 3 0 0 0-6 0z';

export function Stars({ bits, size = 'sm' }: { bits: number; size?: 'sm' | 'md' }) {
  return (
    <span className={`path-stars path-stars-${size}`} aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <svg key={i} viewBox="0 0 24 24" aria-hidden="true" className={bits & (1 << i) ? 'on' : ''}>
          <path d={STAR} />
        </svg>
      ))}
    </span>
  );
}

/** The streak, the day's challenge and the path together (ADR-0032): the days played in a row, and this week's joker. */
export function usePlayStreak() {
  const history = useHistory();
  const path = usePathProgress();
  const days = [...history.flatMap((g) => (g.daily ? [g.daily] : [])), ...path.days];
  return streakOf(days, localDay(new Date()));
}

interface Props {
  onBack: () => void;
  onPlay: (step: Step) => void;
  onLesson: (id: string) => void;
  /** The step whose sheet opens at once («Continuer» on the launch screen). */
  open?: string | undefined;
}

export function PathScreen({ onBack, onPlay, onLesson, open }: Props) {
  const p = usePathProgress();
  const learned = useLessonProgress();
  const done = new Set(Object.keys(learned.done));
  const streak = usePlayStreak();
  const next = currentStep(p);
  const [sheet, setSheet] = useState<Step | null>(() => STEPS.find((s) => s.id === open) ?? null);
  const nextRef = useRef<HTMLButtonElement>(null);
  // The map opens on the step to play.
  // In braces: Chromium's scrollIntoView now returns a promise, which React would take for a cleanup and throw on.
  useEffect(() => {
    nextRef.current?.scrollIntoView?.({ block: 'center' });
  }, []);
  const stars = totalStars(p, done);
  const nodes = LAYOUT.items.filter((i) => i.kind === 'node');

  return (
    <main className="path">
      <header className="path-bar">
        <div className="path-bar-row">
          <button type="button" className="icon-btn" aria-label={t('actHome')} onClick={onBack}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 6l-6 6 6 6" />
            </svg>
          </button>
          <h1>{t('pathTitle')}</h1>
          {streak.current > 0 ? (
            <span className="path-streak">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={FLAME} />
              </svg>
              {plural('streakDays', streak.current)}
            </span>
          ) : null}
        </div>
        <div className="path-bar-row path-total">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="path-star-icon">
            <path d={STAR} />
          </svg>
          <span>{plural('pathStars', stars, { max: MAX_STARS })}</span>
          <span className="path-meter" aria-hidden="true">
            <i style={{ width: `${(100 * stars) / MAX_STARS}%` }} />
          </span>
          {streak.best > 0 ? (
            <span className={`path-joker${streak.jokerLeft ? '' : ' used'}`}>
              {t(streak.jokerLeft ? 'streakJoker' : 'streakJokerUsed')}
            </span>
          ) : null}
        </div>
      </header>

      <div className="path-map" style={{ width: COLUMN, height: LAYOUT.height }}>
        <svg className="path-road" width={COLUMN} height={LAYOUT.height} aria-hidden="true">
          {nodes.slice(1).map((n, i) => {
            const prev = nodes[i];
            if (!prev || n.kind !== 'node' || prev.kind !== 'node') return null;
            const walked = isWon(p, prev.step);
            return (
              <line key={n.step.id} x1={prev.x} y1={prev.y} x2={n.x} y2={n.y} className={walked ? 'walked' : 'ahead'} />
            );
          })}
        </svg>

        {LAYOUT.items.map((item) =>
          item.kind === 'banner' ? (
            <Banner key={`c${item.chapter}`} chapter={item.chapter} y={item.y} />
          ) : (
            <Node
              key={item.step.id}
              step={item.step}
              status={statusOf(p, item.index)}
              bits={starsOf(p, item.step, done)}
              next={item.step.id === next.id && !isWon(p, item.step)}
              x={item.x}
              y={item.y}
              onOpen={() => setSheet(item.step)}
              innerRef={item.step.id === next.id ? nextRef : undefined}
            />
          ),
        )}
      </div>

      <div className="path-go">
        <button type="button" className="btn btn-primary btn-big" onClick={() => setSheet(next)}>
          {t('pathPlay', { n: stepNumber(next.id) })}
        </button>
      </div>

      {sheet ? (
        <StepSheet
          step={sheet}
          p={p}
          done={done}
          onClose={() => setSheet(null)}
          onPlay={() => onPlay(sheet)}
          onLesson={onLesson}
        />
      ) : null}
    </main>
  );
}

function Banner({ chapter, y }: { chapter: number; y: number }) {
  const first = stepsOf(chapter)[0];
  return (
    <div className="path-banner" style={{ top: y, height: BANNER }}>
      {first ? <Avatar avatar={stepAvatars(first)[0] ?? { color: 'green', icon: 'moon' }} size="md" /> : null}
      <span>
        <small>{t('pathChapterKicker', { n: chapter, name: chapterName(chapter) })}</small>
        <b>{first ? botsLine(first) : ''}</b>
      </span>
    </div>
  );
}

interface NodeProps {
  step: Step;
  status: StepStatus;
  bits: number;
  next: boolean;
  x: number;
  y: number;
  onOpen: () => void;
  innerRef: React.Ref<HTMLButtonElement> | undefined;
}

function Node({ step, status, bits, next, x, y, onOpen, innerRef }: NodeProps) {
  const n = stepNumber(step.id);
  const size = next ? 76 : 60;
  const label =
    status === 'locked'
      ? joinList([t('pathStepN', { n }), t('pathLocked', { n: n - 1 })])
      : joinList([stepKicker(step), stepTitle(step), plural('pathStarsOf', countStars(bits))]);
  const left = x < COLUMN / 2;
  return (
    <>
      <div
        className={`path-node path-${status}${next ? ' path-next' : ''}`}
        style={{ left: x - size / 2, top: y - size / 2 }}
      >
        <button
          type="button"
          ref={innerRef}
          style={{ width: size, height: size } as CSSProperties}
          disabled={status === 'locked'}
          aria-label={label}
          onClick={onOpen}
        >
          {status === 'locked' ? (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={LOCK} />
            </svg>
          ) : (
            n
          )}
        </button>
        {status === 'locked' ? null : <Stars bits={bits} />}
      </div>
      {next ? (
        <div
          className={`path-tag ${left ? 'right' : 'left'}`}
          style={{ top: y - 34, [left ? 'left' : 'right']: left ? x + 50 : COLUMN - x + 50 }}
        >
          <small>{t('pathStepNext', { n })}</small>
          <b>{stepTitle(step)}</b>
          <span>{botsLine(step)}</span>
        </div>
      ) : step.reward && status !== 'won' ? (
        <RewardHint step={step} x={x} y={y} />
      ) : null}
    </>
  );
}

function RewardHint({ step, x, y }: { step: Step; x: number; y: number }) {
  const deck = useSettings().deck;
  if (!step.reward) return null;
  const left = x < COLUMN / 2;
  return (
    <div className="path-reward" style={{ top: y - 24, [left ? 'left' : 'right']: left ? x + 44 : COLUMN - x + 44 }}>
      <DeckStyleContext.Provider value={{ ...deck, effect: step.reward }}>
        <CardView card={null} label="" size="sm" />
      </DeckStyleContext.Provider>
      <span>
        {t('pathRewardAt', { n: stepNumber(step.id) })}
        <b>{rewardName(step.reward)}</b>
      </span>
    </div>
  );
}

interface SheetProps {
  step: Step;
  p: PathProgress;
  done: ReadonlySet<string>;
  onClose: () => void;
  onPlay: () => void;
  onLesson: (id: string) => void;
}

/** A step's sheet: who, the three stars, the rules in pills, the lessons in chapter 1, what it gives, «Jouer». */
export function StepSheet({ step, p, done, onClose, onPlay, onLesson }: SheetProps) {
  const bits = starsOf(p, step, done);
  const deck = useSettings().deck;
  const faces = stepAvatars(step);
  return (
    <Overlay className="sheet-overlay path-overlay" labelledBy="step-title" onClose={onClose}>
      <div className="sheet path-sheet">
        <div className="panel-head">
          <div className="step-head">
            <span className="step-faces">
              {faces.map((a, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: the bots' seats, in order
                <Avatar key={i} avatar={a} size="md" />
              ))}
            </span>
            <span>
              <small>{stepKicker(step)}</small>
              <h2 id="step-title">{stepTitle(step)}</h2>
              <span className="muted">{botsLine(step)}</span>
            </span>
          </div>
          <button type="button" className="ghost" onClick={onClose}>
            {t('close')}
          </button>
        </div>
        <div className="sheet-body step-body">
          <p className="step-label">{t('pathGoals')}</p>
          <ul className="step-goals">
            {step.goals.map((g, i) => (
              <li key={g.kind} className={bits & (1 << i) ? 'won' : ''}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={STAR} />
                </svg>
                <span>{goalText(g, step)}</span>
                <span className="sr-only">{t(bits & (1 << i) ? 'pathGoalWon' : 'pathGoalOpen')}</span>
              </li>
            ))}
          </ul>
          <ul className="step-pills">
            {rulePills(step).map((pill) => (
              <li key={pill}>{pill}</li>
            ))}
          </ul>
          {step.lessons.length > 0 ? (
            <>
              <p className="step-label">{t('pathLessons')}</p>
              <div className="step-lessons">
                {step.lessons.map((id) => (
                  <button key={id} type="button" className={done.has(id) ? 'done' : ''} onClick={() => onLesson(id)}>
                    <span>{t(`lessonTitle_${id}` as 'lessonTitle_peekOwn')}</span>
                    <small>{t(done.has(id) ? 'pathLessonDone' : 'pathLessonGo')}</small>
                  </button>
                ))}
              </div>
            </>
          ) : null}
          {step.reward ? (
            <div className="step-reward">
              <DeckStyleContext.Provider value={{ ...deck, effect: step.reward }}>
                <CardView card={null} label="" size="sm" />
              </DeckStyleContext.Provider>
              <span>{t(isWon(p, step) ? 'pathRewardWon' : 'pathRewardKey', { reward: rewardName(step.reward) })}</span>
            </div>
          ) : null}
        </div>
        <div className="setup-go">
          <button type="button" className="btn btn-primary btn-big" onClick={onPlay}>
            {t('pathGo')}
          </button>
        </div>
      </div>
    </Overlay>
  );
}
