import { STEPS, type Step, type StepOutcome, statusOf, stepNumber, stepsOf } from '@tamalou/path';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CardView } from '../cards/CardView.tsx';
import { DeckStyleContext } from '../cards/classic.tsx';
import type { GameConnection } from '../connection/types.ts';
import { updateSettings, useSettings } from '../feedback/settings.ts';
import { focusOnMount } from '../game/Overlay.tsx';
import { t } from '../i18n/index.ts';
import { FeatChips } from './Feats.tsx';
import { STAR } from './PathScreen.tsx';
import { earnGameFeats, recordPathGame } from './store.ts';
import { chapterName, goalText, rewardName } from './words.ts';

// The end of a step's game (the owner's pick A on the 2026-11-29 canvas): the stars this game won, what is still
// missing, and on a first win that gives one, the new effect shown on the player's own cards. The scores stay one
// touch away: the end-of-game panel is under this screen.

interface Props {
  step: Step;
  conn: GameConnection;
  onNext: (step: Step) => void;
  onReplay: () => void;
  onMap: () => void;
}

export function StepEnd({ step, conn, onNext, onReplay, onMap }: Props) {
  const [outcome, setOutcome] = useState<StepOutcome | null>(null);
  const [feats, setFeats] = useState<string[]>([]);
  const [shown, setShown] = useState(true);
  const settings = useSettings();
  // Once, when the game is over: the goals counted and kept.
  // biome-ignore lint/correctness/useExhaustiveDependencies: the game this screen ends does not change
  useEffect(() => {
    setOutcome(recordPathGame(step.id, conn.events(), conn.view().me));
    // After the step is kept, so that a chapter just finished counts (the end-of-game panel asks again: the same list).
    setFeats(earnGameFeats(conn.events(), conn.view().me));
  }, []);
  if (!outcome) return null;
  if (!shown) {
    return (
      <button type="button" className="btn btn-secondary step-end-back" onClick={() => setShown(true)}>
        {t('pathEndBack')}
      </button>
    );
  }
  const index = STEPS.indexOf(step);
  const won = outcome.met[0] === true;
  const nextStep = STEPS[index + 1];
  const nextOpen = nextStep && statusOf(outcome.progress, index + 1) !== 'locked' ? nextStep : null;
  const lastOfChapter = stepsOf(step.chapter).at(-1)?.id === step.id;
  const title = !won
    ? 'pathEndLost'
    : outcome.firstWin && index === STEPS.length - 1
      ? 'pathEndDone'
      : outcome.firstWin && lastOfChapter
        ? 'pathEndChapter'
        : 'pathEndWon';
  const missing = step.goals.filter((_, i) => !outcome.met[i]).map((g) => goalText(g, step));
  const reward = outcome.reward;
  const wearing = reward ? settings.deck.effect === reward : false;

  // In the body: the end-of-game panel it is given to moves on a spring, and a transformed parent would hold a fixed
  // screen inside its own box.
  return createPortal(
    <div className="step-end" role="dialog" aria-modal="true" aria-labelledby="step-end-title">
      <motion.div
        className="step-end-body"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 24 }}
      >
        <p className="step-end-kicker">
          {chapterName(step.chapter)} · {t('pathStepN', { n: stepNumber(step.id) })}
        </p>
        <h2 id="step-end-title">{t(title)}</h2>
        <ol className="step-end-stars" aria-label={t('pathGoals')}>
          {step.goals.map((g, i) => (
            <motion.li
              key={g.kind}
              className={outcome.met[i] ? 'on' : ''}
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.25 + 0.2 * i, type: 'spring', stiffness: 260, damping: 16 }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={STAR} />
              </svg>
              <span className="sr-only">
                {goalText(g, step)}, {t(outcome.met[i] ? 'pathGoalWon' : 'pathGoalOpen')}
              </span>
              {outcome.fresh.includes(i) ? <small>{t('pathEndNew')}</small> : null}
            </motion.li>
          ))}
        </ol>
        {missing.length ? (
          <p className="step-end-missing">{t('pathEndMissing', { goals: missing.join(' · ') })}</p>
        ) : (
          <p className="step-end-missing">{t('pathEndAll')}</p>
        )}

        <FeatChips ids={feats} dark />

        {reward ? (
          <div className="step-end-reward">
            <motion.div
              className="step-end-card"
              initial={{ rotateY: 180, scale: 0.6, opacity: 0 }}
              animate={{ rotateY: 0, scale: 1, opacity: 1 }}
              transition={{ delay: 0.9, type: 'spring', stiffness: 120, damping: 16 }}
            >
              <DeckStyleContext.Provider value={{ ...settings.deck, effect: reward }}>
                <CardView card={null} label="" size="lg" />
              </DeckStyleContext.Provider>
            </motion.div>
            <small>{t('pathEndReward')}</small>
            <b>{rewardName(reward)}</b>
          </div>
        ) : null}

        <div className="step-end-acts">
          {reward && !wearing ? (
            <button
              type="button"
              className="btn btn-primary btn-big"
              ref={focusOnMount}
              onClick={() => updateSettings({ deck: { ...settings.deck, effect: reward } })}
            >
              {t('pathEndUse')}
            </button>
          ) : won && nextOpen ? (
            <button
              type="button"
              className="btn btn-primary btn-big"
              ref={focusOnMount}
              onClick={() => onNext(nextOpen)}
            >
              {t('pathEndNext', { n: stepNumber(nextOpen.id) })}
            </button>
          ) : (
            <button type="button" className="btn btn-primary btn-big" ref={focusOnMount} onClick={onReplay}>
              {t('pathEndAgain')}
            </button>
          )}
          <div className="step-end-row">
            {reward && !wearing ? (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => (nextOpen ? onNext(nextOpen) : onMap())}
              >
                {t('pathEndLater')}
              </button>
            ) : won && nextOpen ? (
              <button type="button" className="btn btn-secondary" onClick={onReplay}>
                {t('pathEndAgain')}
              </button>
            ) : null}
            <button type="button" className="btn btn-secondary" onClick={() => setShown(false)}>
              {t('pathEndScores')}
            </button>
            <button type="button" className="btn btn-secondary" onClick={onMap}>
              {t('pathTitle')}
            </button>
          </div>
        </div>
      </motion.div>
    </div>,
    document.body,
  );
}
