// @vitest-environment jsdom
import { formatCode, nameText } from '@tamalou/ranking';
import { Ladder, ladderRequest } from '@tamalou/ranking/server';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { savedToken } from '../src/connection/remote.ts';
import { HomeScreen } from '../src/home/HomeScreen.tsx';
import { refreshProfile } from '../src/profile/avatar.ts';
import { historyFile, reloadHistory } from '../src/profile/history.ts';
import { LevelCard } from '../src/ranked/LevelCard.tsx';
import { RankedResult } from '../src/ranked/RankedResult.tsx';
import { RankedScreen } from '../src/ranked/RankedScreen.tsx';
import { rankedFromFile, rankedSecret, reloadRanked, saveRankedSecret } from '../src/ranked/store.ts';
import { openTab } from './launch.ts';

// The «Classé» screen against the real ladder: fetch answers through packages/ranking over an in-memory SQLite, as the
// Worker's LadderObject does over its own.

let ladder: Ladder;
let up = true;
let plays: unknown[] = [];

function serve() {
  // Read at run time: the browser-like test environment refuses to bundle a Node built-in.
  const { DatabaseSync } = process.getBuiltinModule('node:sqlite') as typeof import('node:sqlite');
  const db = new DatabaseSync(':memory:');
  ladder = new Ladder({ exec: <T,>(q: string, ...b: (string | number | null)[]) => db.prepare(q).all(...b) as T[] });
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init?: RequestInit) => {
      if (!up) throw new TypeError('offline');
      const op = /\/api\/ladder\/([a-z]+)$/.exec(url)?.[1] ?? '';
      const body = JSON.parse(String(init?.body ?? 'null'));
      plays.push(op === 'play' ? body : null);
      const reply = await ladderRequest(ladder, op, body, new Date());
      // The Worker answers a game opened by the ladder with the room it made for it.
      if (op === 'play' && reply.status === 200)
        return new Response(JSON.stringify({ code: 'RANKD', token: 'seat-token', ...(reply.body as object) }), {
          status: 201,
        });
      return new Response(reply.body === undefined ? null : JSON.stringify(reply.body), { status: reply.status });
    }),
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
beforeEach(() => {
  localStorage.clear();
  reloadRanked();
  reloadHistory();
  refreshProfile();
  up = true;
  plays = [];
  serve();
});

const AVATAR = { color: 'teal', icon: 'moon' } as const;
const screenFor = () => render(<RankedScreen avatar={AVATAR} onClose={() => {}} />);

describe('the ranked profile', () => {
  it('is offered from the launch screen on the online server only', () => {
    const first = render(<HomeScreen onPlay={() => {}} online />);
    openTab('Progrès');
    expect(screen.queryByText('Classé')).toBeNull();
    first.unmount();
    // Greyed on «Progrès» until ten games are played here (ADR-0033).
    const second = render(<HomeScreen onPlay={() => {}} online ranked />);
    openTab('Progrès');
    expect(screen.getByText('S’ouvre après 10 parties (0/10)')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Classé/ })).toBeNull();
    second.unmount();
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
    localStorage.setItem('tamalou-history', JSON.stringify([...Array(10).keys()].map((at) => ({ ...game, at }))));
    reloadHistory();
    render(<HomeScreen onPlay={() => {}} online ranked />);
    // On top of the hand, behind the last game…
    expect(screen.getByRole('button', { name: 'Partie classée' })).toBeTruthy();
    // …and open on «Progrès».
    openTab('Progrès');
    fireEvent.click(screen.getByRole('button', { name: /^Classé/ }));
    expect(screen.getByRole('button', { name: 'Créer mon profil classé' })).toBeTruthy();
  });

  it('is created with a drawn name and a recovery code shown once, the secret kept on the device only', async () => {
    screenFor();
    fireEvent.click(screen.getByRole('button', { name: 'Créer mon profil classé' }));
    await screen.findByText('Note ton code de récupération');
    const secret = rankedSecret();
    expect(secret).toMatch(/^[0-9A-Z]{25}$/);
    expect(screen.getByText(formatCode(secret ?? ''))).toBeTruthy();
    const [stored] = ladder.exportFile(new Date()).players;
    expect(stored?.avatar).toEqual(AVATAR);
    expect(screen.getByText(nameText(stored?.name ?? ''))).toBeTruthy();
    expect(JSON.stringify(stored)).not.toContain(secret ?? '-');
    expect(screen.getByText('0 partie classée sur 10')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'C’est noté' }));
    expect(screen.queryByText(formatCode(secret ?? ''))).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Afficher' }));
    expect(screen.getByText(formatCode(secret ?? ''))).toBeTruthy();
  });

  it('comes back on another phone from its code typed loosely, and says when a code is unknown', async () => {
    screenFor();
    fireEvent.click(screen.getByRole('button', { name: 'Créer mon profil classé' }));
    await screen.findByText('Note ton code de récupération');
    const secret = rankedSecret() ?? '';
    const name = nameText(ladder.exportFile(new Date()).players[0]?.name ?? '');
    cleanup();
    localStorage.clear();
    reloadRanked();

    screenFor();
    fireEvent.click(screen.getByRole('button', { name: 'J’ai déjà un code' }));
    const input = screen.getByRole('textbox', { name: 'Ton code de récupération' });
    fireEvent.change(input, { target: { value: '00000-00000-00000-00000-00000' } });
    fireEvent.click(screen.getByRole('button', { name: 'Retrouver mon profil' }));
    await screen.findByText('Aucun profil classé n’a ce code.');
    fireEvent.change(input, { target: { value: formatCode(secret).toLowerCase().replaceAll('-', ' ') } });
    fireEvent.click(screen.getByRole('button', { name: 'Retrouver mon profil' }));
    await screen.findByText(name);
    expect(rankedSecret()).toBe(secret);
  });

  it('draws another name, hands over the data and deletes the profile everywhere', async () => {
    saveRankedSecret('0123456789ABCDEFGHJKMNPQR');
    await ladderRequest(ladder, 'create', { secret: '0123456789ABCDEFGHJKMNPQR' }, new Date(), () => 0);
    screenFor();
    await screen.findByText('Deux Rusé 000');
    fireEvent.click(screen.getByRole('button', { name: 'Tirer un autre nom' }));
    await waitFor(() => expect(screen.queryByText('Deux Rusé 000')).toBeNull());

    const click = vi.fn();
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:x', revokeObjectURL: () => {} }));
    HTMLAnchorElement.prototype.click = click;
    fireEvent.click(screen.getByRole('button', { name: 'Mes données' }));
    await waitFor(() => expect(click).toHaveBeenCalled());

    fireEvent.click(screen.getByRole('button', { name: 'Supprimer mon profil' }));
    fireEvent.click(screen.getByRole('button', { name: 'Supprimer' }));
    await screen.findByText('Profil classé supprimé.');
    expect(rankedSecret()).toBeNull();
    expect(ladder.count()).toBe(0);
    expect(screen.getByRole('button', { name: 'Créer mon profil classé' })).toBeTruthy();
  });

  it('forgets a profile the server no longer has, and offers to retry when it does not answer', async () => {
    saveRankedSecret('0123456789ABCDEFGHJKMNPQR');
    screenFor();
    await screen.findByText(/Ton profil classé n’existe plus/);
    expect(rankedSecret()).toBeNull();
    cleanup();

    saveRankedSecret('0123456789ABCDEFGHJKMNPQR');
    await ladderRequest(ladder, 'create', { secret: '0123456789ABCDEFGHJKMNPQR' }, new Date(), () => 0);
    up = false;
    screenFor();
    await screen.findByText('Le serveur ne répond pas. Réessaie dans un instant.');
    up = true;
    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
    await screen.findByText('Deux Rusé 000');
  });

  it('travels in «Mes parties»’s saved file', () => {
    expect(rankedFromFile(historyFile([], '0123456789ABCDEFGHJKMNPQR'))).toBe('0123456789ABCDEFGHJKMNPQR');
    expect(rankedFromFile(historyFile([]))).toBeNull();
    expect(rankedFromFile('not json')).toBeNull();
  });
});

describe('ranked games against bots', () => {
  const SECRET = '0123456789ABCDEFGHJKMNPQR';

  it('opens a game and its room, the seat kept by its token, the bots named in the device’s language', async () => {
    saveRankedSecret(SECRET);
    await ladderRequest(ladder, 'create', { secret: SECRET }, new Date(), () => 0);
    const onPlay = vi.fn();
    render(<RankedScreen avatar={AVATAR} onClose={() => {}} onPlay={onPlay} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Contre les bots' }));
    await waitFor(() => expect(onPlay).toHaveBeenCalledWith('RANKD', expect.stringMatching(/^[\w-]{16}$/)));
    expect(savedToken('RANKD')).toBe('seat-token');
    expect(plays.find(Boolean)).toMatchObject({
      secret: SECRET,
      botNames: expect.arrayContaining([expect.any(String)]),
    });
  });

  it('shows the place and the level after the game, once the ladder has it', async () => {
    saveRankedSecret(SECRET);
    await ladderRequest(ladder, 'create', { secret: SECRET }, new Date(), () => 0);
    const p = ladder.exportFile(new Date()).players[0];
    ladder.openGame(p?.id ?? '', 'gggggggggggggggg', new Date());
    ladder.startGame('gggggggggggggggg');
    render(<RankedResult gameId="gggggggggggggggg" />);
    expect(screen.getByText('Calcul de ton niveau…')).toBeTruthy();
    ladder.endGame('gggggggggggggggg', 1, [2, 3, 4], new Date());
    await screen.findByText('1er sur 4', {}, { timeout: 3000 });
    expect(screen.getByText('1 partie classée sur 10')).toBeTruthy();
  });

  it('draws the level as its card once calibrated, with the next one to reach', () => {
    render(<LevelCard level={{ tier: 10, progress: 0.4, calibrating: false }} games={30} />);
    expect(screen.getByText('Niveau Dame')).toBeTruthy();
    expect(screen.getByText('Prochain niveau : Roi')).toBeTruthy();
    cleanup();
    render(<LevelCard level={{ tier: 12, progress: 1, calibrating: false }} games={90} />);
    expect(screen.getByText('Le plus haut niveau')).toBeTruthy();
  });
});

describe('the leaderboard', () => {
  const SECRET = '0123456789ABCDEFGHJKMNPQR';

  /** `n` other players who played one game each, then this device's player with a profile. */
  async function seed(n: number, mePlays: boolean) {
    for (let i = 0; i < n; i++) {
      const secret = `${'0123456789ABCDEFGHJKMNPQ'}${'STVWXYZ'[i] ?? 'Z'}`;
      await ladderRequest(ladder, 'create', { secret }, new Date(), () => (i + 1) / (n + 2));
      const play = await ladderRequest(ladder, 'play', { secret }, new Date());
      const id = (play.body as { game: { id: string } }).game.id;
      ladder.startGame(id);
      ladder.endGame(id, i === 0 ? 1 : 4, [2, 3, 4], new Date());
    }
    saveRankedSecret(SECRET);
    await ladderRequest(ladder, 'create', { secret: SECRET }, new Date(), () => 0);
    if (mePlays) {
      const play = await ladderRequest(ladder, 'play', { secret: SECRET }, new Date());
      const id = (play.body as { game: { id: string } }).game.id;
      ladder.startGame(id);
      ladder.endGame(id, 2, [1, 3, 4], new Date());
    }
  }

  it('shows my place and my neighbours on the «Classé» screen, then the whole window', async () => {
    await seed(5, true);
    render(<RankedScreen avatar={AVATAR} onClose={() => {}} />);
    await screen.findByText(/^Tu es \d+e sur 6\.$/);
    // My name, on my profile and on my line of the board.
    expect(screen.getAllByText('Deux Rusé 000')).toHaveLength(2);
    expect(screen.getAllByRole('listitem').filter((li) => li.getAttribute('aria-current') === 'true')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Voir autour de moi' }));
    await screen.findByText('Autour de toi');
    expect(screen.getAllByRole('listitem')).toHaveLength(6);
    expect(screen.getAllByText('calibrage').length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: 'Retour' }));
    await screen.findByText('Contre les bots');
  });

  it('shows the top to a player who has not played yet, and says when nobody is ranked', async () => {
    await seed(2, false);
    render(<RankedScreen avatar={AVATAR} onClose={() => {}} />);
    await screen.findByText('Joue une partie classée pour y prendre ta place.');
    cleanup();
    localStorage.clear();
    reloadRanked();
    serve();
    saveRankedSecret(SECRET);
    await ladderRequest(ladder, 'create', { secret: SECRET }, new Date(), () => 0);
    render(<RankedScreen avatar={AVATAR} onClose={() => {}} />);
    await screen.findByText('Personne n’est encore classé : joue la première partie classée.');
  });
});
