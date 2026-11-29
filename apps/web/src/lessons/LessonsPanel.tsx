import { LESSONS } from '@tamalou/lessons';
import { focusOnMount } from '../game/Overlay.tsx';
import { t } from '../i18n/index.ts';
import { doneCount, nextLesson, useLessonProgress } from './progress.ts';
import { lessonSub, lessonTitle } from './words.ts';

// «Apprendre» (the owner's pick I on the 2026-11-29 canvas): one big button that carries on in order, and every
// lesson open below it, to skip ahead or play one again; a tick on those passed on this device.

export function LessonsPanel({ onLesson, onClose }: { onLesson: (id: string) => void; onClose: () => void }) {
  const progress = useLessonProgress();
  const next = nextLesson(progress);
  const passed = doneCount(progress);
  return (
    <section className="lessons" aria-labelledby="lessons-title">
      <div className="panel-head">
        <h2 id="lessons-title" className="field-title">
          {t('lessonsTitle')}
        </h2>
        <button type="button" className="ghost" onClick={onClose} ref={focusOnMount}>
          {t('close')}
        </button>
      </div>
      <p className="muted lessons-intro">{t('lessonsIntro')}</p>
      {next ? (
        <button type="button" className="btn btn-primary lessons-go" onClick={() => onLesson(next)}>
          {t(passed === 0 ? 'lessonsStart' : 'lessonsContinue', { title: lessonTitle(next) })}
        </button>
      ) : (
        <p className="lessons-all">{t('lessonsAllDone')}</p>
      )}
      <ol className="lessons-list">
        {LESSONS.map((l, i) => {
          const done = l.id in progress.done;
          return (
            <li key={l.id}>
              <button
                type="button"
                className={`lesson-row${done ? ' done' : ''}${l.id === next ? ' next' : ''}`}
                onClick={() => onLesson(l.id)}
              >
                <span className="lesson-n mono" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="lesson-words">
                  <b>{lessonTitle(l.id)}</b>
                  <small>{lessonSub(l)}</small>
                </span>
                {done ? (
                  <svg className="lesson-tick" viewBox="0 0 24 24" role="img" aria-label={t('lessonPassed')}>
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                ) : null}
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
