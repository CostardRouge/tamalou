import {
  type DailyChallenge,
  localDay,
  readStripCode,
  type Streak,
  type StreakState,
  type StripMark,
  streakOf,
} from '@tamalou/shared';
import { useEffect, useState } from 'react';
import { currentLocale, type Key, plural, t } from '../i18n/index.ts';
import { usePathProgress } from '../path/store.ts';
import { useProfile } from '../profile/avatar.ts';
import { type PlayedGame, useHistory } from '../profile/history.ts';
import { reportUsage } from '../usage.ts';
import {
  challengeOf,
  dayTitle,
  inviteText,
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

/** The end of the day's game: my result, my moves with their legend, and what «Partager» sends. */
export function DailyResult({ challenge, result }: { challenge: DailyChallenge; result: PlayedGame }) {
  const streak = useStreak(challenge.day);
  const text = shareText(result, challenge.number, undefined, streak.current);
  return (
    <section className="daily-result" aria-label={t('dailyKicker', { n: challenge.number })}>
      <p className="daily-score">{resultLine(result)}</p>
      <Strip code={result.strip} legend />
      <StreakRow day={challenge.day} played />
      <pre className="daily-preview mono">{text}</pre>
      <p className="muted daily-note">{t('dailyShareNote')}</p>
      <ShareButton text={text} className="btn btn-primary" report="result" />
      <DailyFriendButton challenge={challenge} result={result} className="btn btn-secondary" />
    </section>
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
