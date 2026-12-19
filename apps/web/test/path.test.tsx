// @vitest-environment jsdom
import { FEATS, STEPS, stepById } from '@tamalou/path';
import type { GameEvent } from '@tamalou/shared';
import { READY_LANGS } from '@tamalou/shared/languages';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { newStepGame } from '../src/App.tsx';
import type { GameConnection } from '../src/connection/types.ts';
import { HomeScreen } from '../src/home/HomeScreen.tsx';
import { setLang } from '../src/i18n/index.ts';
import { markLessonDone, resetLessonProgressCache } from '../src/lessons/progress.ts';
import { FeatsScreen, featHow, featName } from '../src/path/Feats.tsx';
import { PathScreen } from '../src/path/PathScreen.tsx';
import { StepEnd } from '../src/path/StepEnd.tsx';
import { earnGameFeats, pathProgress, recordPathGame, reloadPath, restorePath, syncFeats } from '../src/path/store.ts';
import { botsLine, goalText, rulePills, stepTitle } from '../src/path/words.ts';
import { historyFile, reloadHistory } from '../src/profile/history.ts';
import { openTab } from './launch.ts';

afterEach(cleanup);
beforeEach(() => {
  localStorage.clear();
  resetLessonProgressCache();
  reloadHistory();
  reloadPath();
});

const ME = 'you';
const won = (me = ME): GameEvent[] => [
  { type: 'powerUsed', player: me, power: 'peekOwn', targets: [] },
  {
    type: 'roundEnded',
    result: {
      round: 1,
      caller: null,
      callerFailed: false,
      scores: [{ player: me, hand: 6, scored: 6, total: 6 }],
      eliminated: [],
    },
  },
  { type: 'gameEnded', winners: [me], totals: [{ player: me, total: 6 }] },
];

/** Just what StepEnd reads of a game. */
const fakeGame = (events: GameEvent[]) =>
  ({ events: () => events, view: () => ({ me: ME }) }) as unknown as GameConnection;

const noop = () => {};

describe('the solo path on screen', () => {
  it('opens on the first step, the others locked', () => {
    render(<PathScreen onBack={noop} onPlay={noop} onLesson={noop} />);
    const steps = screen.getAllByRole('button', { name: /Étape \d+/ });
    expect(steps).toHaveLength(STEPS.length);
    expect(steps.filter((b) => !(b as HTMLButtonElement).disabled)).toHaveLength(1);
    expect(screen.getByRole('button', { name: /Chapitre 1 · Étape 1, Regarder/ })).toBeTruthy();
    expect(screen.getByText('0 étoile sur 45')).toBeTruthy();
  });

  it('shows a step’s sheet: who, three goals, the rules, the lessons, «Jouer»', () => {
    let played = '';
    let lesson = '';
    render(<PathScreen onBack={noop} onPlay={(s) => (played = s.id)} onLesson={(id) => (lesson = id)} />);
    fireEvent.click(screen.getByRole('button', { name: 'Jouer l’étape 1' }));
    const sheet = screen.getByRole('dialog', { name: 'Regarder' });
    expect(within(sheet).getByText('Ada, bot facile')).toBeTruthy();
    expect(within(sheet).getByText('Gagne la partie')).toBeTruthy();
    expect(within(sheet).getByText('Regarde une carte avec un pouvoir')).toBeTruthy();
    expect(within(sheet).getByText('Passe les 2 leçons de l’étape')).toBeTruthy();
    expect(within(sheet).getByText('Débutant')).toBeTruthy();
    fireEvent.click(within(sheet).getByRole('button', { name: /Regarder une de tes cartes/ }));
    expect(lesson).toBe('peekOwn');
    fireEvent.click(within(sheet).getByRole('button', { name: 'Jouer' }));
    expect(played).toBe('look');
  });

  it('counts a game once, keeps its stars and opens the next step', () => {
    const events = won();
    const first = recordPathGame('look', events, ME);
    expect(first?.met).toEqual([true, true, false]);
    expect(first?.firstWin).toBe(true);
    expect(recordPathGame('look', events, ME)).toBe(first);
    markLessonDone('peekOwn');
    markLessonDone('peekOther');
    render(<PathScreen onBack={noop} onPlay={noop} onLesson={noop} />);
    expect(screen.getByText('3 étoiles sur 45')).toBeTruthy();
    expect((screen.getByRole('button', { name: /Étape 2, Échanger/ }) as HTMLButtonElement).disabled).toBe(false);
    expect(JSON.parse(localStorage.getItem('tamalou-path') ?? '{}').stars).toEqual({ look: 3 });
  });

  it('ends a step’s game with its stars, and the effect it gives on a first win', () => {
    const { unmount } = render(
      <StepEnd
        step={stepById('look') ?? (STEPS[0] as never)}
        conn={fakeGame(won())}
        onNext={noop}
        onReplay={noop}
        onMap={noop}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Étape réussie !' })).toBeTruthy();
    expect(screen.getByText('Il manque : Passe les 2 leçons de l’étape')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Étape 2' })).toBeTruthy();
    unmount();
    const last = stepById('cafeFinal');
    if (!last) throw new Error('cafeFinal');
    render(<StepEnd step={last} conn={fakeGame(won())} onNext={noop} onReplay={noop} onMap={noop} />);
    expect(screen.getByRole('heading', { name: 'Chapitre réussi !' })).toBeTruthy();
    expect(screen.getByText('l’effet Irisé')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Mettre cet effet' }));
    expect(JSON.parse(localStorage.getItem('tamalou-settings') ?? '{}').deck?.effect).toBe('iris');
  });

  it('says «Pas cette fois» on a lost game, and offers it again', () => {
    let again = false;
    render(
      <StepEnd
        step={stepById('look') ?? (STEPS[0] as never)}
        conn={fakeGame([{ type: 'gameEnded', winners: ['bot1'], totals: [] }])}
        onNext={noop}
        onReplay={() => (again = true)}
        onMap={noop}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Pas cette fois' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Rejouer l’étape' }));
    expect(again).toBe(true);
  });

  it('opens after a few games, then offers its next step in the hand and on «Progrès»', () => {
    let opened: string | undefined = 'none';
    const { unmount } = render(<HomeScreen onPlay={noop} onPath={(s) => (opened = s)} />);
    // A fresh device: greyed on «Progrès», with what opens it; not in the hand.
    openTab('Progrès');
    expect(screen.getByText('S’ouvre une fois les leçons finies, ou après 3 parties (0/3)')).toBeTruthy();
    openTab('Jouer');
    expect(screen.queryByRole('heading', { name: 'Regarder' })).toBeNull();
    unmount();
    const game = {
      mode: 'solo',
      place: 1,
      players: 2,
      others: ['Ada'],
      total: 4,
      rounds: 1,
      won: true,
      called: 0,
      made: 0,
    };
    localStorage.setItem('tamalou-history', JSON.stringify([1, 2, 3].map((at) => ({ ...game, at }))));
    reloadHistory();
    render(<HomeScreen onPlay={noop} onPath={(s) => (opened = s)} />);
    expect(screen.getByRole('heading', { name: 'Regarder' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Commencer' }));
    expect(opened).toBe('look');
    openTab('Progrès');
    expect(screen.getByRole('button', { name: /^Regarder.*★ 0\/45/ })).toBeTruthy();
  });

  it('goes into «Mes parties»’s file and comes back from it', () => {
    recordPathGame('look', won(), ME);
    const file = historyFile([], null, { path: pathProgress(), lessons: {} });
    localStorage.clear();
    reloadPath();
    expect(pathProgress().stars).toEqual({});
    expect(restorePath(file)).toBe(true);
    expect(pathProgress().stars).toEqual({ look: 3 });
    expect(restorePath('{"format":"tamalou-history"}')).toBe(false);
  });

  it('deals a step with its rules and its bots, the player first', () => {
    const step = stepById('cafeTwo');
    if (!step) throw new Error('cafeTwo');
    const conn = newStepGame(step, 'Steeve');
    const view = conn.view();
    expect(view.players.map((p) => p.name)).toEqual(['Steeve', 'Basile', 'Cosette']);
    expect(conn.rules.gameEnd).toMatchObject({ mode: 'rounds', rounds: 1 });
    conn.dispose();
  });
});

describe('the path’s words', () => {
  it('names each bot’s level when a step mixes them (step P3)', () => {
    const two = STEPS.find((s) => s.id === 'cafeTwo');
    const first = STEPS.find((s) => s.id === 'cafe');
    if (!two || !first) throw new Error('no café step');
    expect(botsLine(two)).toBe('Basile, bot apprenti et Cosette, bot moyen');
    expect(botsLine(first)).toBe('Basile, bot apprenti');
  });

  it.each(READY_LANGS)('fill every step’s sentence and achievement in %s', async (lang) => {
    await setLang(lang, false);
    for (const s of STEPS) {
      const words = [stepTitle(s), botsLine(s), ...rulePills(s), ...s.goals.map((g) => goalText(g, s))];
      if (s === STEPS[0]) words.push(...FEATS.flatMap((f) => [featName(f.id), featHow(f.id)]));
      for (const w of words) expect(w, `${lang} ${s.id}`).not.toMatch(/\{|pathStep_|undefined/);
    }
    await setLang('fr', false);
  });
});

describe('the achievements on screen', () => {
  const madeCall: GameEvent[] = [
    {
      type: 'roundEnded',
      result: {
        round: 1,
        caller: ME,
        callerFailed: false,
        scores: [{ player: ME, hand: 0, scored: 0, total: 0 }],
        eliminated: [],
      },
    },
    { type: 'gameEnded', winners: [ME], totals: [{ player: ME, total: 0 }] },
  ];

  it('are won by a game once, with the day, and shown as medals', () => {
    const fresh = earnGameFeats(madeCall, ME, new Date(2026, 10, 29, 12));
    expect(fresh).toEqual(['firstCall', 'zero', 'noPower']);
    expect(earnGameFeats(madeCall, ME)).toBe(fresh);
    expect(pathProgress().feats).toEqual({ firstCall: '2026-11-29', zero: '2026-11-29', noPower: '2026-11-29' });
    render(<FeatsScreen onClose={noop} />);
    expect(screen.getByText('3 sur 13')).toBeTruthy();
    expect(screen.getByText(/Dernier obtenu · le 29 novembre/)).toBeTruthy();
    expect(screen.getByText('Réussis deux défausses rapides dans la même manche.')).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', { name: 'Obtenus' }));
    expect(screen.getAllByRole('listitem').filter((li) => li.closest('.feats-grid'))).toHaveLength(3);
    fireEvent.click(screen.getByRole('radio', { name: 'À faire' }));
    expect(screen.queryByText('Réussis ton premier Tamalou.')).toBeNull();
  });

  it('count what the device already holds: every lesson passed', () => {
    for (const id of ['peekOwn', 'peekOther', 'blindSwap', 'peekSwap', 'quickOwn', 'quickOther', 'quickMiss', 'call']) {
      markLessonDone(id);
    }
    expect(syncFeats()).toEqual(['scholar']);
    expect(syncFeats()).toEqual([]);
  });

  it('say «Aucun succès» before the first', () => {
    render(<FeatsScreen onClose={noop} />);
    expect(screen.getByText(/Aucun succès pour l’instant/)).toBeTruthy();
  });

  it('are on the launch screen’s counts', () => {
    earnGameFeats(madeCall, ME);
    render(<HomeScreen onPlay={noop} onPath={noop} />);
    openTab('Progrès');
    fireEvent.click(screen.getByRole('button', { name: /^Succès/ }));
    expect(screen.getByRole('dialog', { name: 'Succès' })).toBeTruthy();
  });
});
