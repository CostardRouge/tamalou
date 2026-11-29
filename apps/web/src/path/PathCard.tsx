import {
  countStars,
  currentStep,
  isWon,
  MAX_STARS,
  pathDone,
  STEPS,
  starsOf,
  stepNumber,
  stepsOf,
  totalStars,
} from '@tamalou/path';
import { plural, t } from '../i18n/index.ts';
import { useLessonProgress } from '../lessons/progress.ts';
import { FLAME, STAR, usePlayStreak } from './PathScreen.tsx';
import { usePathProgress } from './store.ts';
import { botsLine, chapterName, stepTitle } from './words.ts';

// The path on the launch screen (the owner's picks on the 2026-11-29 canvas): first, the step to play next and its
// chapter's progress, «Continuer» opening its sheet; and on the profile card, the days in a row and the stars (C).

/** The days in a row and the stars won, under «Bonjour». */
export function ProfileStats({ onPath }: { onPath: () => void }) {
  const p = usePathProgress();
  const learned = useLessonProgress();
  const streak = usePlayStreak();
  const stars = totalStars(p, new Set(Object.keys(learned.done)));
  return (
    <div className="hello-stats">
      <button type="button" className="hello-stat stat-days" onClick={onPath}>
        <b>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={FLAME} />
          </svg>
          {streak.current}
        </b>
        <small>{plural('statDays', streak.current)}</small>
      </button>
      <button type="button" className="hello-stat stat-stars" onClick={onPath}>
        <b>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={STAR} />
          </svg>
          {stars}
        </b>
        <small>{plural('statStars', stars, { max: MAX_STARS })}</small>
      </button>
    </div>
  );
}

/** The step to play next, ready in one touch. */
export function PathCard({ onOpen }: { onOpen: (step?: string) => void }) {
  const p = usePathProgress();
  const learned = useLessonProgress();
  const done = new Set(Object.keys(learned.done));
  const step = currentStep(p);
  const finished = pathDone(p);
  const chapter = stepsOf(step.chapter);
  const fresh = STEPS.every((s) => countStars(starsOf(p, s, done)) === 0);
  const left = 3 - countStars(starsOf(p, step, done));
  return (
    <section className="path-card" aria-labelledby="path-card-title">
      <p className="path-card-kicker">
        {finished ? t('pathTitle') : t('pathCardKicker', { n: step.chapter, name: chapterName(step.chapter) })}
      </p>
      <div className="path-card-step">
        <span className="path-card-num" aria-hidden="true">
          {stepNumber(step.id)}
        </span>
        <span>
          <h2 id="path-card-title">{finished ? t('pathAllDone') : stepTitle(step)}</h2>
          <small>
            {finished
              ? plural('pathStars', totalStars(p, done), { max: MAX_STARS })
              : `${botsLine(step)} · ${left > 0 ? plural('pathCardLeft', left) : t('pathCardAll')}`}
          </small>
        </span>
      </div>
      <ol className="path-card-bar" aria-hidden="true">
        {chapter.map((s) => (
          <li key={s.id} className={isWon(p, s) ? 'won' : s.id === step.id ? 'next' : ''} />
        ))}
      </ol>
      <button type="button" className="path-card-go" onClick={() => onOpen(finished ? undefined : step.id)}>
        {t(finished ? 'pathOpen' : fresh ? 'pathStart' : 'pathContinue')}
      </button>
    </section>
  );
}
