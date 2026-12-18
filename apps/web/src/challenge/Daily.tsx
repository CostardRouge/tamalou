import {
  type DailyChallenge,
  localDay,
  readStripCode,
  type Streak,
  type StreakState,
  type StripMark,
  streakOf,
} from '@tamalou/shared';
import { motion } from 'motion/react';
import { type ReactNode, useEffect, useState } from 'react';
import { currentLocale, type Key, plural, t } from '../i18n/index.ts';
import { usePathProgress } from '../path/store.ts';
import { useProfile } from '../profile/avatar.ts';
import { type PlayedGame, useHistory } from '../profile/history.ts';
import { reportUsage } from '../usage.ts';
import {
  challengeOf,
  dayTitle,
  inviteText,
  resultDetail,
  resultLine,
  type ShareOutcome,
  shareResult,
  shareText,
  untilTomorrow,
} from './daily.ts';

// What the launch screen and the end of the game show of the «Partie du jour» (the owner's picks on the 2026-11-27
// canvas: the tile on the launch screen, C; the strip of moves, B).

const MARK_KEY: Record<StripMark, Key> = {
  kept: 'strip_kept',
  thrown: 'strip_thrown',
  power: 'strip_power',
  quick: 'strip_quick',
  penalty: 'strip_penalty',
  call: 'strip_call',
};
const LEGEND: StripMark[] = ['kept', 'thrown', 'power', 'quick', 'penalty', 'call'];

/** My moves as coloured squares, in order, each named for a screen reader; the legend lists the kinds it shows. */
export function Strip({ code, legend = false }: { code: string | undefined; legend?: boolean }) {
  const marks = readStripCode(code) ?? [];
  if (!marks.length) return null;
  const seen = LEGEND.filter((m) => marks.includes(m));
  return (
    <div className="strip-block">
      <ol className="strip" aria-label={t('dailyStrip')}>
        {marks.map((m, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a move's place in the strip is what it is
          <li key={i} className={`strip-${m}`}>
            <span className="sr-only">{t(MARK_KEY[m])}</span>
          </li>
        ))}
      </ol>
      {legend ? (
        <ul className="strip-legend">
          {seen.map((m) => (
            <li key={m}>
              <span className={`strip-dot strip-${m}`} aria-hidden="true" />
              {t(MARK_KEY[m])}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/** «Partager», then for a moment «Copié !» when the text went to the clipboard. */
export function ShareButton({
  text,
  className,
  label = 'dailyShare',
  params = {},
  report,
}: {
  text: string;
  className: string;
  label?: Key;
  params?: Record<string, string | number>;
  /** What the statistics count when the text went out (ADR-0024). */
  report: 'result' | 'invite' | 'reply';
}) {
  const [said, setSaid] = useState<ShareOutcome>('none');
  useEffect(() => {
    if (said !== 'copied') return;
    const id = setTimeout(() => setSaid('none'), 2000);
    return () => clearTimeout(id);
  }, [said]);
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        const outcome = await shareResult(text);
        if (outcome !== 'none') reportUsage({ kind: 'challengeShared', what: report });
        setSaid(outcome);
      }}
    >
      {said === 'copied' ? t('dailyCopied') : t(label, params)}
    </button>
  );
}

/** The time left until tomorrow's challenge, kept current. */
function useUntilTomorrow(): string {
  const [text, setText] = useState(() => untilTomorrow());
  useEffect(() => {
    const id = setInterval(() => setText(untilTomorrow()), 30_000);
    return () => clearInterval(id);
  }, []);
  return text;
}

/** The launch screen's tile: today's challenge to play, or how it went and the way to share it. */
export function DailyTile({
  challenge,
  result,
  onPlay,
}: {
  challenge: DailyChallenge;
  result: PlayedGame | null;
  onPlay: () => void;
}) {
  return (
    <section className={`daily-tile${result ? ' done' : ''}`} aria-labelledby="daily-title">
      <p className="daily-kicker">{t(result ? 'dailyKickerDone' : 'dailyKicker', { n: challenge.number })}</p>
      {result ? (
        <DailyDone challenge={challenge} result={result} />
      ) : (
        <DailyToPlay challenge={challenge} onPlay={onPlay} />
      )}
      <StreakRow day={challenge.day} />
    </section>
  );
}

function DailyToPlay({ challenge, onPlay }: { challenge: DailyChallenge; onPlay: () => void }) {
  return (
    <>
      <h2 id="daily-title">{dayTitle(challenge.day)}</h2>
      <p className="daily-text">{t('dailyText')}</p>
      <button type="button" className="daily-play" onClick={onPlay}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7 4.5v15l12-7.5z" />
        </svg>
        {t('dailyPlay')}
      </button>
    </>
  );
}

function DailyDone({ challenge, result }: { challenge: DailyChallenge; result: PlayedGame }) {
  const until = useUntilTomorrow();
  const streak = useStreak(challenge.day);
  return (
    <>
      <h2 id="daily-title" className="daily-score">
        {resultLine(result)}
      </h2>
      <Strip code={result.strip} />
      <div className="daily-buttons">
        <ShareButton
          text={shareText(result, challenge.number, undefined, streak.current)}
          className="daily-play"
          report="result"
        />
        <DailyFriendButton challenge={challenge} result={result} className="daily-play daily-secondary" />
      </div>
      <p className="daily-next">{t('dailyNext', { time: until })}</p>
    </>
  );
}

/**
 * The day's result, on a screen of its own after the round's panel (the owner's pick «fin B», 2026-12-18: the panel
 * was too crowded): my points large, my place, the strip (its legend behind «?»), the streak, then «Partager»,
 * «Défier un ami» and the way home. The shared text is not shown: the phone's share sheet shows it.
 */
export function DailyResultScreen({
  challenge,
  result,
  onBack,
  onQuit,
}: {
  challenge: DailyChallenge;
  result: PlayedGame;
  onBack: () => void;
  onQuit: () => void;
}) {
  const streak = useStreak(challenge.day);
  const [legend, setLegend] = useState(false);
  return (
    <ResultScreen title={t('dailyKicker', { n: challenge.number })} onBack={onBack} onQuit={onQuit}>
      <div className="result-score">
        <b>{plural('points', result.total)}</b>
        <span>{resultDetail(result)}</span>
      </div>
      <div className="result-strip">
        <Strip code={result.strip} legend={legend} />
        <button
          type="button"
          className="strip-help"
          aria-label={t('stripLegend')}
          aria-expanded={legend}
          onClick={() => setLegend((on) => !on)}
        >
          ?
        </button>
      </div>
      <StreakRow day={challenge.day} played />
      <div className="result-acts">
        <ShareButton
          text={shareText(result, challenge.number, undefined, streak.current)}
          className="btn btn-primary"
          report="result"
        />
        <DailyFriendButton challenge={challenge} result={result} className="btn btn-secondary" />
      </div>
    </ResultScreen>
  );
}

/** A challenge's result screen: over the table, the way back to the round's panel, the content, the way home. */
export function ResultScreen({
  title,
  onBack,
  onQuit,
  children,
}: {
  title: string;
  onBack: () => void;
  onQuit: () => void;
  children: ReactNode;
}) {
  return (
    <div className="result-screen" role="dialog" aria-modal="true" aria-labelledby="result-title">
      <motion.div
        className="result-inner"
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 240, damping: 26 }}
      >
        <header className="result-head">
          <button type="button" className="icon-btn" aria-label={t('resultBack')} onClick={onBack}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 6l-6 6 6 6" />
            </svg>
          </button>
          <h2 id="result-title">{title}</h2>
        </header>
        {children}
        <button type="button" className="btn result-home" onClick={onQuit}>
          {t('actHome')}
        </button>
      </motion.div>
    </div>
  );
}

/** «Défier un ami» on the day's table: my result and the link that deals it, to a friend. */
function DailyFriendButton({
  challenge,
  result,
  className,
}: {
  challenge: DailyChallenge;
  result: PlayedGame;
  className: string;
}) {
  const me = useProfile();
  const c = challengeOf(result, challenge, { name: me.name || null, avatar: me.avatar }, challenge.day);
  return <ShareButton text={inviteText(c, result)} className={className} label="friendChallenge" report="invite" />;
}

// ---------------------------------------------------------------- the streak (the owner's pick B)

/**
 * The streak: the days the day's challenge was played («Mes parties») and, since the solo path (ADR-0032), the days a
 * step of it was — one streak for both. `playedDay` counts a day played whose game the history may not hold yet (the
 * end of the game draws before it is kept).
 */
function useStreak(playedDay?: string): Streak {
  const path = usePathProgress();
  const days = [...useHistory().flatMap((g) => (g.daily ? [g.daily] : [])), ...path.days];
  return streakOf(playedDay ? [...days, playedDay] : days, localDay(new Date()));
}

const STATE_KEY: Record<StreakState, Key> = {
  played: 'streak_played',
  joker: 'streak_joker',
  missed: 'streak_missed',
  open: 'streak_open',
  future: 'streak_future',
};

const FLAME = 'M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-6 6-6 9-1-1-2-2-2-4-2 2-3 4-3 7 0 4 4 7 9 7z';

/** Days in a row, the record, this week's days and the joker; nothing before a first day's challenge is played. */
export function StreakRow({ day, played = false }: { day: string; played?: boolean }) {
  const s = useStreak(played ? day : undefined);
  if (s.best === 0) return null;
  const weekday = new Intl.DateTimeFormat(currentLocale(), { weekday: 'narrow', timeZone: 'UTC' });
  return (
    <div className="streak">
      <p className="streak-count">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={FLAME} />
        </svg>
        <b>{plural('streakDays', s.current)}</b>
        <span className="muted">{t('streakBest', { n: s.best })}</span>
      </p>
      <ol className="streak-week" aria-label={t('streakWeek')}>
        {s.week.map((w) => (
          <li key={w.day} className={`streak-${w.state}`}>
            <span aria-hidden="true">{weekday.format(new Date(`${w.day}T12:00:00Z`))}</span>
            <i aria-hidden="true">{w.state === 'joker' ? 'J' : ''}</i>
            <span className="sr-only">{t(STATE_KEY[w.state])}</span>
          </li>
        ))}
      </ol>
      <p className={`streak-jokerline${s.jokerLeft ? '' : ' used'}`}>
        <b>{t(s.jokerLeft ? 'streakJoker' : 'streakJokerUsed')}</b> {t('streakJokerHelp')}
      </p>
    </div>
  );
}
