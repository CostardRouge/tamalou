import { type PlayerId, type PlayerView, stripCode, tableId, turnStrip } from '@tamalou/shared';
import { motion } from 'motion/react';
import { type ReactNode, useEffect, useState } from 'react';
import { trackEvent } from '../audience.ts';
import { CardView } from '../cards/CardView.tsx';
import { DailyResultScreen, ShareButton } from '../challenge/Daily.tsx';
import { challengeOf, countsForDay, type GameChallenge, inviteText } from '../challenge/daily.ts';
import { FriendResultScreen } from '../challenge/Friend.tsx';
import type { GameConnection } from '../connection/types.ts';
import { rememberedName } from '../home/name.ts';
import { cardName, t } from '../i18n/index.ts';
import { FeatChips } from '../path/Feats.tsx';
import { earnGameFeats } from '../path/store.ts';
import { useProfile } from '../profile/avatar.ts';
import { gameLine, type PlayedGame, type PlayedMode, recordGame } from '../profile/history.ts';
import { endGame } from '../usage.ts';
import { focusOnMount } from './Overlay.tsx';
import { roundHeadline, type Seats, seatLabel } from './roundText.ts';

// The end of a round (docs/SPEC.md §6): every hand turned over one card after the other, the points of the round and
// the totals, then "next round". At the end of the game, the winners and the way back.

interface Props {
  view: PlayerView;
  conn: GameConnection;
  nameOf: (id: PlayerId) => string;
  onQuit: () => void;
  /** Leaving between two rounds, once confirmed: the panel always has a way out, even while the others keep it waiting
   * (a lost connection, a room whose players left). */
  onLeave?: (() => void) | undefined;
  onReplay?: (() => void) | undefined;
  /** What the replay button says, when not «Rejouer». */
  replayLabel?: string | undefined;
  /** Shown at the end of the game, above the buttons (a ranked game's level). */
  ending?: ReactNode;
  /**
   * The table this game was dealt from, when a friend can be sent it: the day's challenge (its end shows the result to
   * share), a friend's (the two results side by side), or a solo game («Défier un ami» beside «Rejouer»).
   */
  challenge?: GameChallenge | undefined;
}

/** The game as «Mes parties» keeps it, with its table, my moves and the day it counts for when it has one. */
function lineOf(view: PlayerView, conn: GameConnection, me: PlayerId, mode: PlayedMode, challenge?: GameChallenge) {
  const events = conn.events();
  const line = gameLine(view, events, me, mode, Date.now());
  if (!line || !challenge) return line;
  const day = countsForDay(challenge);
  return {
    ...line,
    table: tableId(challenge.table),
    strip: stripCode(turnStrip(events, me)),
    ...(day ? { daily: day } : {}),
  } satisfies PlayedGame;
}

export function RoundOver({ view, conn, nameOf, onQuit, onLeave, onReplay, replayLabel, ending, challenge }: Props) {
  const daily = challenge?.daily;
  const friend = challenge?.friend;
  const result = view.lastResult;
  const over = view.phase === 'gameOver';
  const rounds = result?.round ?? 0;
  // The achievements this game gave (ADR-0032), shown above the scores.
  const [feats, setFeats] = useState<string[]>([]);
  // A challenge's end comes in two steps (the owner's pick «fin B», 2026-12-18): this panel, then its result screen.
  const [resultOpen, setResultOpen] = useState(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: once, when the game is over
  useEffect(() => {
    if (!over) return;
    trackEvent('game-over', { rounds });
    // Whether this device's player won: a shared screen is a table, not a person.
    endGame(rounds, conn.handoff ? null : (view.winners ?? []).includes(view.me));
    // «Mes parties» (ADR-0025): the game as this device's player saw it. A shared table counts for the player who has
    // the device's name, if one has; a spectator has no seat and nothing to keep.
    const mode: PlayedMode = conn.handoff ? 'pass' : conn.presence ? 'online' : 'solo';
    const owner = rememberedName().toLocaleLowerCase();
    const me = conn.handoff ? view.players.find((p) => p.name.trim().toLocaleLowerCase() === owner)?.id : view.me;
    if (me) {
      recordGame(lineOf(view, conn, me, mode, challenge), conn.events());
      setFeats(earnGameFeats(conn.events(), me));
    }
  }, [over, rounds]);
  if (!result) return null;
  const waiting = conn.readyForNext().includes(view.me);
  const seats: Seats = { me: view.me, nameOf, shared: !!conn.handoff };
  const winners = view.winners ?? [];
  const headline = roundHeadline(view, seats);
  const challengeEnd = over && challenge && (daily || friend) ? challenge : null;
  if (challengeEnd && resultOpen) {
    return (
      <ChallengeEnd
        view={view}
        conn={conn}
        challenge={challengeEnd}
        onBack={() => setResultOpen(false)}
        onQuit={onQuit}
      />
    );
  }
  // One round played: the round is the total, one column says it (a penalty shows beside the total).
  const oneRound = over && result.round === 1;

  return (
    <div className="overlay overlay-round" role="dialog" aria-modal="true" aria-labelledby="round-title">
      <motion.div
        className="panel"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 24 }}
      >
        <h2 id="round-title">
          {over && friend
            ? friend.from.name
              ? t('friendTitle', { name: friend.from.name })
              : t('friendTitleNobody')
            : over && daily
              ? t('dailyKicker', { n: daily.number })
              : over
                ? t('gameOver')
                : t('roundOver', { round: result.round })}
        </h2>
        <p className="headline">{headline}</p>
        {over ? <FeatChips ids={feats} /> : null}
        <table className="scores">
          <thead>
            <tr>
              <th scope="col">{t('colPlayer')}</th>
              <th scope="col">{t('colHand')}</th>
              {oneRound ? null : (
                <th scope="col" className="num">
                  {t('colRound')}
                </th>
              )}
              <th scope="col" className="num">
                {t('colTotal')}
              </th>
            </tr>
          </thead>
          <tbody>
            {result.scores.map((s, row) => {
              const seat = view.players.find((p) => p.id === s.player);
              const out = result.eliminated.includes(s.player);
              const label = seatLabel(s.player, seats);
              return (
                <tr key={s.player} className={winners.includes(s.player) ? 'win' : ''}>
                  <th scope="row">
                    {label.name}
                    {label.you ? <span className="muted"> ({t('roundYou')})</span> : null}
                    {s.player === result.caller ? <span className="badge">{t('badgeCaller')}</span> : null}
                    {out ? <span className="muted"> · {t('eliminated')}</span> : null}
                  </th>
                  <td>
                    <div className="hand-row">
                      {/* No card left: an empty place, as on the table, so the row keeps a card's height (the owner,
                          2026-11-26: the row was lower than the others). */}
                      {(seat?.slots ?? []).some((sl) => sl.filled) ? null : (
                        <CardView card={null} size="sm" empty label={t('handEmpty')} />
                      )}
                      {(seat?.slots ?? [])
                        .filter((sl) => sl.filled)
                        .map((sl, i) => (
                          <motion.div
                            key={sl.slot}
                            initial={{ rotateY: 180, opacity: 0.4 }}
                            animate={{ rotateY: 0, opacity: 1 }}
                            transition={{ delay: 0.15 * (row * 4 + i), duration: 0.35 }}
                          >
                            <CardView card={sl.card} size="sm" label={sl.card ? cardName(sl.card) : t('cardHidden')} />
                          </motion.div>
                        ))}
                    </div>
                  </td>
                  {oneRound ? null : (
                    <td className="num mono">
                      {s.scored > s.hand ? (
                        <>
                          {s.hand} <span className="bad">+{s.scored - s.hand}</span>
                        </>
                      ) : (
                        s.scored
                      )}
                    </td>
                  )}
                  <td className="num mono strong">
                    {oneRound && s.scored > s.hand ? <span className="bad">+{s.scored - s.hand} </span> : null}
                    {s.total}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {over && ending ? ending : null}
        <div className="buttons">
          {challengeEnd ? (
            <>
              <button type="button" className="btn btn-primary" ref={focusOnMount} onClick={() => setResultOpen(true)}>
                {t(friend ? 'friendSeeResult' : 'dailySeeResult')}
              </button>
              <button type="button" className="btn btn-secondary" onClick={onQuit}>
                {t('actHome')}
              </button>
            </>
          ) : over ? (
            <>
              {onReplay ? (
                <button type="button" className="btn btn-primary" onClick={onReplay}>
                  {replayLabel ?? t('actReplay')}
                </button>
              ) : ending ? null : (
                <p className="muted">{t('waitingGameMaster')}</p>
              )}
              {challenge ? <SoloFriendButton view={view} conn={conn} challenge={challenge} /> : null}
              <button type="button" className="btn btn-secondary" onClick={onQuit}>
                {t('actHome')}
              </button>
            </>
          ) : (
            <>
              {waiting ? (
                <p className="muted">{t('waitingOthers')}</p>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  ref={focusOnMount}
                  onClick={() => conn.continueRound()}
                >
                  {t('actNextRound')}
                </button>
              )}
              {onLeave ? (
                <button type="button" className="btn btn-secondary" onClick={onLeave}>
                  {t('quitGame')}
                </button>
              ) : null}
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}

/** A challenge's result screen, once over: a friend's, my result beside theirs; the day's, what it gave to share. */
function ChallengeEnd({
  view,
  conn,
  challenge,
  onBack,
  onQuit,
}: {
  view: PlayerView;
  conn: GameConnection;
  challenge: GameChallenge;
  onBack: () => void;
  onQuit: () => void;
}) {
  const line = lineOf(view, conn, view.me, 'solo', challenge);
  if (!line) return null;
  if (challenge.friend) return <FriendResultScreen c={challenge.friend} mine={line} onBack={onBack} onQuit={onQuit} />;
  return challenge.daily ? (
    <DailyResultScreen challenge={challenge.daily} result={line} onBack={onBack} onQuit={onQuit} />
  ) : null;
}

/** «Défier un ami» at the end of a solo game: the same deal, with my result, to a friend. */
function SoloFriendButton({
  view,
  conn,
  challenge,
}: {
  view: PlayerView;
  conn: GameConnection;
  challenge: GameChallenge;
}) {
  const me = useProfile();
  const line = lineOf(view, conn, view.me, 'solo', challenge);
  if (!line) return null;
  const c = challengeOf(line, challenge.table, { name: me.name || null, avatar: me.avatar });
  return (
    <ShareButton text={inviteText(c, line)} className="btn btn-secondary" label="friendChallenge" report="invite" />
  );
}
