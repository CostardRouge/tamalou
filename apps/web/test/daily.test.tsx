// @vitest-environment jsdom
import { addDays, dailyChallenge, type GameEvent, localDay, type PlayerView } from '@tamalou/shared';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { newDailyGame, resultLine, shareText, todayChallenge, untilTomorrow } from '../src/challenge/daily.ts';
import type { GameConnection } from '../src/connection/types.ts';
import { RoundOver } from '../src/game/RoundOver.tsx';
import { HomeScreen } from '../src/home/HomeScreen.tsx';
import { refreshProfile } from '../src/profile/avatar.ts';
import { dailyResult, type PlayedGame, playedGames, reloadHistory } from '../src/profile/history.ts';
import { setUsageAvailable } from '../src/usage.ts';
import { openTab } from './launch.ts';

afterEach(() => {
  cleanup();
  setUsageAvailable(false);
});
beforeEach(() => {
  localStorage.clear();
  reloadHistory();
  refreshProfile();
});

const played = (extra: Partial<PlayedGame> = {}): PlayedGame => ({
  at: 1,
  mode: 'solo',
  place: 1,
  players: 4,
  others: ['Ada', 'Basile', 'Cosette'],
  total: 4,
  rounds: 1,
  won: true,
  called: 1,
  made: 1,
  daily: '2026-12-01',
  strip: 'ktpqkc',
  ...extra,
});

describe('the day’s result', () => {
  it('is shared as the day’s number, my points and place, my moves as squares and the link: never a card', () => {
    expect(resultLine(played())).toBe('4 points · 1er sur 4 · Tamalou ! réussi');
    expect(resultLine(played({ total: 1, place: 3, called: 0, made: 0 }))).toBe('1 point · 3e sur 4');
    expect(resultLine(played({ total: 15, place: 4, made: 0 }))).toBe('15 points · 4e sur 4 · Tamalou ! raté');
    expect(shareText(played(), 3, 'https://x/play/#jour')).toBe(
      'Tamalou · Partie du jour n° 3\n4 points · 1er sur 4 · Tamalou ! réussi\n🟦⬜🟪⚡🟦📣\nhttps://x/play/#jour',
    );
  });

  it('counts the time to the device’s midnight', () => {
    expect(untilTomorrow(new Date(2026, 11, 1, 16, 48, 10))).toBe('7 h 12');
    expect(untilTomorrow(new Date(2026, 11, 1, 23, 59, 50))).toBe('0 h 01');
  });

  it('keeps the first game of the day, not a later one of the same deal', () => {
    const list = [played({ at: 9, total: 2 }), played({ at: 5, total: 8 }), played({ at: 3, daily: '2026-11-30' })];
    expect(dailyResult(list, '2026-12-01')?.total).toBe(8);
    expect(dailyResult(list, '2026-12-02')).toBeNull();
  });

  it('is kept in «Mes parties» with its day and my moves, read back from storage', () => {
    localStorage.setItem('tamalou-history', JSON.stringify([played(), played({ at: 2, daily: 'hier', strip: 'zz' })]));
    reloadHistory();
    // Newest first: the line of `at: 2` carries a day and a strip that are not ones, and keeps neither.
    expect(playedGames()[0]?.daily).toBeUndefined();
    expect(playedGames()[0]?.strip).toBeUndefined();
    expect(playedGames()[1]).toMatchObject({ daily: '2026-12-01', strip: 'ktpqkc' });
  });
});

describe('the day’s tile', () => {
  it('offers today’s challenge, played under the profile’s name', () => {
    localStorage.setItem('tamalou-name', 'Steeve');
    refreshProfile();
    const onDaily = vi.fn();
    render(<HomeScreen onPlay={() => {}} onDaily={onDaily} />);
    openTab('Défis');
    const today = todayChallenge();
    expect(screen.getByText(`Partie du jour · n° ${today?.number}`)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Jouer le défi' }));
    expect(onDaily).toHaveBeenCalledWith(today, 'Steeve');
  });

  it('shows how it went once played, the way to share it and the time to the next one', () => {
    const day = localDay(new Date());
    localStorage.setItem('tamalou-history', JSON.stringify([played({ daily: day })]));
    reloadHistory();
    render(<HomeScreen onPlay={() => {}} onDaily={() => {}} />);
    openTab('Défis');
    expect(screen.getByRole('heading', { name: '4 points · 1er sur 4 · Tamalou ! réussi' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Jouer le défi' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Partager' })).toBeTruthy();
    expect(screen.getByText(/^Prochain défi dans \d+ h \d\d$/)).toBeTruthy();
    expect(screen.getByRole('list', { name: 'Tes coups, dans l’ordre' }).children).toHaveLength(6);
  });

  it('copies the text where the phone has no share sheet', async () => {
    const beacons: unknown[] = [];
    Object.defineProperty(navigator, 'sendBeacon', {
      configurable: true,
      value: (_url: string, body: Blob) => {
        void body.text().then((t) => beacons.push(JSON.parse(t)));
        return true;
      },
    });
    setUsageAvailable(true);
    const day = localDay(new Date());
    localStorage.setItem('tamalou-history', JSON.stringify([played({ daily: day })]));
    reloadHistory();
    const writeText = vi.fn(async (_text: string) => {});
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<HomeScreen onPlay={() => {}} onDaily={() => {}} />);
    openTab('Défis');
    fireEvent.click(screen.getByRole('button', { name: 'Partager' }));
    expect(await screen.findByRole('button', { name: 'Copié !' })).toBeTruthy();
    // Counted for the statistics (ADR-0024): a result went out.
    await vi.waitFor(() =>
      expect(beacons).toContainEqual(expect.objectContaining({ event: { kind: 'challengeShared', what: 'result' } })),
    );
    expect(writeText.mock.calls[0]?.[0]).toContain(`Partie du jour n° ${dailyChallenge(day).number}`);
  });
});

describe('the day’s game', () => {
  it('seats me and the three bots of the day, for one round', () => {
    const conn = newDailyGame(dailyChallenge('2026-12-01'), 'Steeve');
    const view = conn.view();
    expect(view.players.map((p) => p.name)).toEqual(['Steeve', 'Ada', 'Basile', 'Cosette']);
    expect(conn.rules.gameEnd).toMatchObject({ mode: 'rounds', rounds: 1 });
    // The same deal as any other device's: the cards I peek at are the day's.
    const again = newDailyGame(dailyChallenge('2026-12-01'), 'Moi');
    const peek = (c: GameConnection) => c.events().find((e) => e.type === 'initialPeek');
    expect(peek(again)).toEqual(peek(conn));
    conn.dispose();
    again.dispose();
  });

  it('ends on the result to share, and keeps the day with my moves', () => {
    const daily = dailyChallenge('2026-12-01');
    const events: GameEvent[] = [
      { type: 'drew', player: 'you', from: 'deck' },
      { type: 'swapped', player: 'you', slot: 0, discarded: { id: 3, rank: '9', suit: 'S', deck: 0 } },
      { type: 'tamalouCalled', player: 'you' },
      { type: 'roundEnded', result: { round: 1, caller: 'you', callerFailed: false, scores: [], eliminated: [] } },
      { type: 'gameEnded', winners: ['you'], totals: [] },
    ];
    const view = {
      phase: 'gameOver',
      me: 'you',
      winners: ['you'],
      lastResult: { round: 1, caller: 'you', callerFailed: false, scores: [], eliminated: [] },
      players: [
        { id: 'you', name: 'Moi', total: 3, slots: [] },
        { id: 'bot1', name: 'Ada', total: 9, slots: [] },
      ],
    } as unknown as PlayerView;
    const conn = { readyForNext: () => [], events: () => events } as unknown as GameConnection;
    render(
      <RoundOver view={view} conn={conn} nameOf={(id) => id} onQuit={() => {}} challenge={{ table: daily, daily }} />,
    );
    // First the round's panel (the owner's «fin B»): the hands and the points, and the way to the result.
    expect(screen.getByRole('heading', { name: 'Partie du jour · n° 3' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Partager' })).toBeNull();
    // No «Rejouer»: the day's deal counts once. One round: no «Manche» column beside the total.
    expect(screen.queryByRole('button', { name: 'Rejouer' })).toBeNull();
    expect(screen.queryByRole('columnheader', { name: 'Manche' })).toBeNull();
    expect(playedGames()[0]).toMatchObject({ daily: '2026-12-01', strip: 'kc', total: 3 });
    // Then the result, on a screen of its own: points, place, strip, sharing; no shared text shown.
    fireEvent.click(screen.getByRole('button', { name: 'Voir mon résultat du jour' }));
    expect(screen.getByText('3 points')).toBeTruthy();
    expect(screen.getByText('1er sur 2 · Tamalou ! réussi')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Partager' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Défier un ami' })).toBeTruthy();
    expect(document.querySelector('pre')).toBeNull();
    // The strip's legend only on demand.
    expect(document.querySelector('.strip-legend')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Ce que veulent dire les couleurs' }));
    expect(document.querySelector('.strip-legend')?.textContent).toContain('Carte gardée');
    // And back to the round.
    fireEvent.click(screen.getByRole('button', { name: 'Revenir à la manche' }));
    expect(screen.getByRole('button', { name: 'Voir mon résultat du jour' })).toBeTruthy();
    // Each step keeps the game once in «Mes parties».
    expect(playedGames()).toHaveLength(1);
  });
});

describe('the streak', () => {
  // Thursday 10 December 2026: well after the first challenge.
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 10, 12));
  });
  afterEach(() => vi.useRealTimers());
  const day = (n: number) => addDays('2026-12-10', n);
  const keep = (...offsets: number[]) => {
    localStorage.setItem(
      'tamalou-history',
      JSON.stringify(offsets.map((o, i) => played({ at: 100 - i, daily: day(o) }))),
    );
    reloadHistory();
  };

  it('shows nothing before a first day’s challenge', () => {
    render(<HomeScreen onPlay={() => {}} onDaily={() => {}} />);
    openTab('Défis');
    expect(screen.queryByText(/d’affilée/)).toBeNull();
  });

  it('shows the days in a row, the record, this week and the joker on the tile', () => {
    keep(-1, -2, -3);
    render(<HomeScreen onPlay={() => {}} onDaily={() => {}} />);
    openTab('Défis');
    expect(screen.getByText('3 jours d’affilée')).toBeTruthy();
    expect(screen.getByText('record : 3')).toBeTruthy();
    expect(screen.getByRole('list', { name: 'Cette semaine' }).children).toHaveLength(7);
    expect(screen.getByText('aujourd’hui, à jouer')).toBeTruthy();
  });

  it('adds the streak to the shared text from two days on', () => {
    expect(shareText(played(), 3, 'L', 1)).not.toContain('🔥');
    expect(shareText(played(), 3, 'L', 5).split('\n')[3]).toBe('🔥 5 jours d’affilée');
  });
});
