import { LEVEL_RANKS } from '@tamalou/ranking';
import type { Avatar as AvatarValue } from '@tamalou/shared';
import { useEffect, useState } from 'react';
import { ordinal, rankName, t } from '../i18n/index.ts';
import { Avatar } from '../profile/Avatar.tsx';
import { type Board, type BoardRow, fetchBoard } from './api.ts';
import { rankedName } from './names.ts';

// The leaderboard (the owner's pick B on the 2026-11-27 canvas, ADR-0029, step R2): the players around me, under the
// names the ladder drew for them, with their level. On the «Classé» screen, a glimpse (me and my two neighbours) and
// the way to the whole window. «Croisés récemment» joins it with the public queue (R3): bots are all one meets yet.

/** A player who never chose an avatar: the same neutral one on every screen. */
const NO_AVATAR: AvatarValue = { color: 'slate', icon: 'star' };

function useBoard(secret: string, refresh: number): Board | 'down' | null {
  const [board, setBoard] = useState<Board | 'down' | null>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: asked again when the player's games change (refresh)
  useEffect(() => {
    let live = true;
    fetchBoard(secret).then((r) => {
      if (live) setBoard(r.ok ? r.value : 'down');
    });
    return () => {
      live = false;
    };
  }, [secret, refresh]);
  return board;
}

const levelText = (r: BoardRow) =>
  r.level.calibrating ? t('rankedBoardCalibrating') : rankName({ rank: LEVEL_RANKS[r.level.tier] ?? '2' });

function Rows({ rows }: { rows: BoardRow[] }) {
  return (
    <ol className="board-rows">
      {rows.map((r) => (
        <li key={r.position} className={r.me ? 'me' : undefined} aria-current={r.me ? 'true' : undefined}>
          <span className="board-pos mono">{r.position}</span>
          <Avatar avatar={r.avatar ?? NO_AVATAR} size="sm" />
          <span className="board-name">
            {rankedName(r.name)}
            {r.me ? <small> {t('rankedBoardYou')}</small> : null}
          </span>
          <span className="board-level">{levelText(r)}</span>
        </li>
      ))}
    </ol>
  );
}

function Where({ board }: { board: Board }) {
  if (board.total === 0) return <p className="muted">{t('rankedBoardEmpty')}</p>;
  return (
    <p className="board-where">
      {board.me
        ? t('rankedBoardMine', { position: ordinal(board.me.position), total: board.me.total })
        : t('rankedBoardOut')}
    </p>
  );
}

/** On the «Classé» screen: where I stand, my neighbours, and the way to the whole window. */
export function BoardGlimpse({ secret, refresh, onAll }: { secret: string; refresh: number; onAll: () => void }) {
  const board = useBoard(secret, refresh);
  if (board === null || board === 'down') return null;
  const at = board.rows.findIndex((r) => r.me);
  const rows = at < 0 ? board.rows.slice(0, 3) : board.rows.slice(Math.max(0, at - 1), at + 2);
  return (
    <section className="board" aria-labelledby="board-title">
      <h3 id="board-title">{t('rankedBoard')}</h3>
      <Where board={board} />
      {rows.length ? <Rows rows={rows} /> : null}
      {board.total > rows.length ? (
        <button type="button" className="btn btn-secondary" onClick={onAll}>
          {t('rankedBoardAll')}
        </button>
      ) : null}
    </section>
  );
}

/** The whole window: five players on each side of me, or the top while I have no place. */
export function BoardFull({ secret }: { secret: string }) {
  const board = useBoard(secret, 0);
  if (board === null) return <p className="muted">{t('rankedLoading')}</p>;
  if (board === 'down') return <p className="notice">{t('rankedErrorOffline')}</p>;
  return (
    <section className="board" aria-labelledby="board-full-title">
      <h3 id="board-full-title">{t(board.me ? 'rankedBoardAround' : 'rankedBoardTop')}</h3>
      <Where board={board} />
      {board.rows.length ? <Rows rows={board.rows} /> : null}
    </section>
  );
}
