import { compareScores, dayNumber, type FriendChallenge, PRESETS, tableId } from '@tamalou/shared';
import { type Key, ordinal, plural, presetText, t } from '../i18n/index.ts';
import { Avatar } from '../profile/Avatar.tsx';
import { useProfile } from '../profile/avatar.ts';
import { type PlayedGame, resultOn, useHistory } from '../profile/history.ts';
import { ResultScreen, ShareButton } from './Daily.tsx';
import { challengeOf, dayTitle, inviteText, resultLine } from './daily.ts';

// «Défie un ami» (the owner's pick A on the 2026-11-27 canvas): a link opens on who sent it and their score, before
// the friend plays; once both have played the table, the two results side by side, and the way to send mine back.

const LEVEL_CHIP: Record<FriendChallenge['table']['level'], Key> = {
  easy: 'levelChip_easy',
  medium: 'levelChip_medium',
  hard: 'levelChip_hard',
};
const FALLBACK = { color: 'slate', icon: 'star' } as const;

/** What the challenge is played on: the day's challenge, or a table of bots and rules. */
function tableLine(c: FriendChallenge): string {
  const n = c.day ? dayNumber(c.day) : null;
  if (c.day && n) return t('friendOnDaily', { n, date: dayTitle(c.day) });
  const preset = PRESETS.find((p) => p.id === c.table.rules.preset);
  const parts = [plural('heroBots', c.table.bots), t(LEVEL_CHIP[c.table.level])];
  if (preset) parts.push(presetText(preset.id, preset).name);
  if (Object.keys(c.table.rules.overrides).length > 0) parts.push(t('friendOwnRules'));
  return parts.join(' · ');
}

const senderName = (c: FriendChallenge) => c.from.name ?? t('friendThem');

/** The result a friend's challenge is weighed against: mine on the same table, if I played it. */
export function useMyResult(c: FriendChallenge): PlayedGame | null {
  return resultOn(useHistory(), tableId(c.table));
}

/** Opened from a `#defi=` link: who challenges me, on what, with which score; then play, or compare once played. */
export function FriendInvite({ c, onPlay, onClose }: { c: FriendChallenge; onPlay: () => void; onClose: () => void }) {
  const mine = useMyResult(c);
  return (
    <div className="panel friend-panel">
      <div className="friend-head">
        <Avatar avatar={c.from.avatar ?? FALLBACK} size="lg" />
        <div>
          <h2 id="friend-title">{c.from.name ? t('friendFrom', { name: c.from.name }) : t('friendSomeone')}</h2>
          <p className="muted">{tableLine(c)}</p>
        </div>
      </div>
      {mine ? (
        <FriendCompare c={c} mine={mine} />
      ) : (
        <>
          <div className="friend-score">
            <span>{t('friendTheirScore')}</span>
            <b>{plural('points', c.score.total)}</b>
            <small className="muted">
              {t('dailyPlace', { place: ordinal(c.score.place), players: c.score.players })}
            </small>
          </div>
          <p className="muted friend-note">{t('friendSame')}</p>
          <div className="buttons">
            <button type="button" className="btn btn-primary" onClick={onPlay}>
              {t('friendPlay')}
            </button>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              {t('friendLater')}
            </button>
          </div>
        </>
      )}
      {mine ? (
        <div className="buttons">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            {t('close')}
          </button>
        </div>
      ) : null}
    </div>
  );
}

/** My result and theirs on one table, who did better, and «Renvoyer» with my own result in the link. */
export function FriendCompare({ c, mine }: { c: FriendChallenge; mine: PlayedGame }) {
  const me = useProfile();
  const verdict = compareScores(mine.total, c.score.total);
  const gap = Math.abs(mine.total - c.score.total);
  const name = senderName(c);
  const mineAsChallenge = challengeOf(mine, c.table, { name: me.name || null, avatar: me.avatar }, c.day);
  return (
    <section className="friend-compare" aria-label={t('friendCompare')}>
      <div className="friend-sides">
        <div className={verdict === 'win' ? 'friend-side best' : 'friend-side'}>
          <b>{mine.total}</b>
          <span>{t('friendYou')}</span>
        </div>
        <span className="muted">{t('friendVs')}</span>
        <div className={verdict === 'lose' ? 'friend-side best' : 'friend-side'}>
          <b>{c.score.total}</b>
          <span>{name}</span>
        </div>
      </div>
      <p className={`friend-verdict ${verdict}`}>
        {verdict === 'draw'
          ? t('friendDraw')
          : verdict === 'win'
            ? plural('friendWin', gap)
            : plural('friendLose', gap, { name })}
      </p>
      <p className="muted friend-mine">{resultLine(mine)}</p>
      <ShareButton
        text={inviteText(mineAsChallenge, mine)}
        className="btn btn-primary"
        label={c.from.name ? 'friendReply' : 'friendReplyNobody'}
        params={{ name }}
        report="reply"
      />
    </section>
  );
}

/** A friend's challenge, once played: both results on a screen of their own after the round's panel («fin B»). */
export function FriendResultScreen({
  c,
  mine,
  onBack,
  onQuit,
}: {
  c: FriendChallenge;
  mine: PlayedGame;
  onBack: () => void;
  onQuit: () => void;
}) {
  const title = c.from.name ? t('friendTitle', { name: c.from.name }) : t('friendTitleNobody');
  return (
    <ResultScreen title={title} onBack={onBack} onQuit={onQuit}>
      <p className="muted result-sub">{tableLine(c)}</p>
      <FriendCompare c={c} mine={mine} />
    </ResultScreen>
  );
}
