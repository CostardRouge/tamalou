// @vitest-environment jsdom
import {
  dailyChallenge,
  decodeFriendChallenge,
  type FriendChallenge,
  type GameEvent,
  localDay,
  type PlayerView,
  tableId,
} from '@tamalou/shared';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App, newGame } from '../src/App.tsx';
import { challengeOf, friendFromLink, inviteText, newChallengeGame } from '../src/challenge/daily.ts';
import type { GameConnection } from '../src/connection/types.ts';
import { RoundOver } from '../src/game/RoundOver.tsx';
import { HomeScreen, loadChoice } from '../src/home/HomeScreen.tsx';
import { refreshProfile } from '../src/profile/avatar.ts';
import { type PlayedGame, playedGames, reloadHistory } from '../src/profile/history.ts';

afterEach(cleanup);
beforeEach(() => {
  localStorage.clear();
  reloadHistory();
  refreshProfile();
  history.replaceState(null, '', '/play/');
});

const daily = dailyChallenge('2026-12-01');
const steeve: FriendChallenge = {
  table: daily,
  day: '2026-12-01',
  from: { name: 'Steeve', avatar: { color: 'violet', icon: 'star' } },
  score: { total: 6, place: 2, players: 4 },
};
const line = (extra: Partial<PlayedGame> = {}): PlayedGame => ({
  at: 1,
  mode: 'solo',
  place: 1,
  players: 4,
  others: ['Ada', 'Basile', 'Cosette'],
  total: 4,
  rounds: 1,
  won: true,
  called: 0,
  made: 0,
  table: tableId(daily),
  ...extra,
});
const codeOf = (text: string) => /#defi=([\w-]+)/.exec(text)?.[1] ?? '';

describe('sending a challenge', () => {
  it('sends my result and a link that deals the same table, with my name', () => {
    const c = challengeOf(line(), daily, { name: 'Ada', avatar: null }, daily.day);
    const text = inviteText(c, line());
    expect(text).toMatch(
      /^Je te défie sur la Partie du jour n° 3 : 4 points · 1er sur 4\. À toi de faire mieux !\nhttp:\/\/localhost(:\d+)?\/play\/#defi=/,
    );
    expect(decodeFriendChallenge(codeOf(text))).toMatchObject({
      day: '2026-12-01',
      from: { name: 'Ada' },
      score: { total: 4, place: 1, players: 4 },
    });
  });

  it('sends a solo game as its seed and rules', () => {
    const table = { seed: 77, rules: { preset: 'quick', overrides: {} }, bots: 2, level: 'hard' as const };
    const g = line({ total: 30, place: 2, players: 3, table: tableId(table) });
    const text = inviteText(challengeOf(g, table, { name: null, avatar: null }), g);
    expect(text.startsWith('Je te défie au Tamalou : 30 points · 2e sur 3.')).toBe(true);
    expect(decodeFriendChallenge(codeOf(text))?.table).toEqual(table);
  });

  it('deals a friend the very game of my solo table', () => {
    const choice = { ...loadChoice(), mode: 'solo' as const, bots: 2, level: 'hard' as const, name: 'Moi' };
    const mine = newGame(choice, 4242);
    const theirs = newChallengeGame(
      { seed: 4242, rules: { preset: choice.preset, overrides: choice.overrides }, bots: 2, level: 'hard' },
      'Zoé',
    );
    const peek = (c: GameConnection) => c.events().find((e) => e.type === 'initialPeek');
    expect(peek(theirs)).toEqual(peek(mine));
    mine.dispose();
    theirs.dispose();
  });
});

describe('opening a challenge', () => {
  it('reads a #defi= link once, and refuses one it cannot deal', () => {
    const code = codeOf(inviteText(steeve, line()));
    history.replaceState(null, '', `/play/#defi=${code}`);
    expect(friendFromLink()?.from.name).toBe('Steeve');
    expect(location.hash).toBe('');
    history.replaceState(null, '', '/play/#defi=bm9wZQ');
    expect(friendFromLink()).toBeNull();
    // Valid rules, but eight cards each for ten players need more than one deck.
    const big = { v: 1, s: 1, p: 'classic', o: { hand: { size: 8 } }, b: 9, l: 'easy', t: 1, pl: 1, np: 10 };
    history.replaceState(null, '', `/play/#defi=${btoa(JSON.stringify(big)).replace(/=+$/, '')}`);
    expect(friendFromLink()).toBeNull();
  });

  it('opens on a link followed while the game is already open', async () => {
    render(<App />);
    expect(screen.queryByText('Steeve te défie')).toBeNull();
    await act(async () => {
      history.replaceState(null, '', `/play/#defi=${codeOf(inviteText(steeve, line()))}`);
      dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(screen.getByRole('heading', { name: 'Steeve te défie' })).toBeTruthy();
    // The invitation's own «Plus tard» (a fresh device also offers the lessons, with one of its own).
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Plus tard' }));
    expect(screen.queryByText('Steeve te défie')).toBeNull();
  });

  it('shows who challenges me and their score, then plays it under my name', () => {
    localStorage.setItem('tamalou-name', 'Ada');
    refreshProfile();
    const onFriend = vi.fn();
    render(<HomeScreen onPlay={() => {}} friend={steeve} onFriend={onFriend} onFriendClose={() => {}} />);
    expect(screen.getByRole('heading', { name: 'Steeve te défie' })).toBeTruthy();
    expect(screen.getByText(/^Partie du jour n° 3, mardi 1 décembre$/)).toBeTruthy();
    expect(screen.getByText('6 points')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Faire mieux' }));
    expect(onFriend).toHaveBeenCalledWith(steeve, 'Ada');
  });

  it('compares at once when I already played that table, and sends mine back', () => {
    localStorage.setItem('tamalou-history', JSON.stringify([line()]));
    reloadHistory();
    render(<HomeScreen onPlay={() => {}} friend={steeve} onFriend={() => {}} onFriendClose={() => {}} />);
    expect(screen.queryByRole('button', { name: 'Faire mieux' })).toBeNull();
    expect(screen.getByText('Tu gagnes de 2 points')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Renvoyer à Steeve' })).toBeTruthy();
  });
});

describe('the end of a friend’s challenge', () => {
  const view = (total: number) =>
    ({
      phase: 'gameOver',
      me: 'you',
      winners: ['bot1'],
      lastResult: { round: 1, caller: null, callerFailed: false, scores: [], eliminated: [] },
      players: [
        { id: 'you', name: 'Ada', total, slots: [] },
        { id: 'bot1', name: 'Basile', total: 2, slots: [] },
      ],
    }) as unknown as PlayerView;
  const events: GameEvent[] = [{ type: 'gameEnded', winners: ['bot1'], totals: [] }];
  const conn = { readyForNext: () => [], events: () => events } as unknown as GameConnection;

  it('puts my result beside theirs and keeps the table in «Mes parties»', () => {
    render(
      <RoundOver
        view={view(9)}
        conn={conn}
        nameOf={(id) => id}
        onQuit={() => {}}
        challenge={{ table: daily, friend: steeve }}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Le défi de Steeve' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Comparer nos scores' }));
    expect(screen.getByRole('heading', { name: 'Le défi de Steeve' })).toBeTruthy();
    expect(screen.getByText('Steeve gagne de 3 points')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Renvoyer à Steeve' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Rejouer' })).toBeNull();
    // A past day's challenge counts for its table, not for today's.
    expect(playedGames()[0]).toMatchObject({ table: tableId(daily), total: 9 });
    expect(playedGames()[0]?.daily).toBeUndefined();
  });

  it('counts as my day’s challenge when the link is today’s', () => {
    const today = dailyChallenge(localDay(new Date()));
    render(
      <RoundOver
        view={view(4)}
        conn={{ ...conn, events: () => [{ type: 'gameEnded', winners: [], totals: [] } as GameEvent] }}
        nameOf={(id) => id}
        onQuit={() => {}}
        challenge={{ table: today, friend: { ...steeve, table: today, day: today.day } }}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Comparer nos scores' }));
    expect(screen.getByText('Tu gagnes de 2 points')).toBeTruthy();
    expect(playedGames()[0]?.daily).toBe(today.day);
  });

  it('offers «Défier un ami» at the end of a solo game beside «Rejouer»', () => {
    const table = { seed: 9, rules: { preset: 'classic', overrides: {} }, bots: 1, level: 'medium' as const };
    render(
      <RoundOver
        view={view(9)}
        conn={{ ...conn, events: () => [{ type: 'gameEnded', winners: [], totals: [] } as GameEvent] }}
        nameOf={(id) => id}
        onQuit={() => {}}
        onReplay={() => {}}
        challenge={{ table }}
      />,
    );
    expect(screen.getByRole('button', { name: 'Rejouer' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Défier un ami' })).toBeTruthy();
    expect(playedGames()[0]?.table).toBe(tableId(table));
  });
});
