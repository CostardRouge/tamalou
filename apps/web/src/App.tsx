import { lessonById } from '@tamalou/lessons';
import type { Step } from '@tamalou/path';
import {
  type ChallengeTable,
  type DailyChallenge,
  decodeRulesChoice,
  type FriendChallenge,
  normalizeRoomCode,
  type RulesChoice,
  rulesOf,
  tableId,
} from '@tamalou/shared';
import { MotionConfig } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { trackEvent, trackView } from './audience.ts';
import { DeckStyleContext } from './cards/classic.tsx';
import { useHoloTilt } from './cards/tilt.ts';
import { friendFromLink, type GameChallenge, newChallengeGame } from './challenge/daily.ts';
import { LocalConnection } from './connection/local.ts';
import { serverMode } from './connection/remote.ts';
import type { GameConnection } from './connection/types.ts';
import { getSettings, useSettings } from './feedback/settings.ts';
import { GameScreen } from './game/GameScreen.tsx';
import { PACE_FACTOR } from './game/pace.ts';
import { choiceFor, type GameChoice, HomeScreen, playerName } from './home/HomeScreen.tsx';
import { MODE_DEFAULTS } from './home/modes.ts';
import { rememberedName } from './home/name.ts';
import { onLangChange, t } from './i18n/index.ts';
import { LessonConnection } from './lessons/connection.ts';
import { LessonLayer } from './lessons/LessonLayer.tsx';
import { OnlineScreen } from './online/OnlineScreen.tsx';
import { PathScreen } from './path/PathScreen.tsx';
import { StepEnd } from './path/StepEnd.tsx';
import { usableDeck, usePathProgress } from './path/store.ts';
import { rememberedAvatar } from './profile/avatar.ts';
import { playedGames, resultOn } from './profile/history.ts';
import { applyUpdate, dismissUpdate, readShortcut, usePwa } from './pwa.ts';
import { startRanked } from './ranked/play.ts';
import { reportUsage, setUsageAvailable, startGame } from './usage.ts';

export function newGame(c: GameChoice, seed?: number): GameConnection {
  const names = t('botNames').split(',');
  const humans = c.mode === 'solo' ? [c.name.trim() || t('homeNameDefault')] : c.players.map(playerName);
  // This device's avatar goes to its player: the solo one, or the one at a shared table who has its name.
  const owner = rememberedName().toLocaleLowerCase();
  const ownerAt = c.mode === 'solo' ? 0 : humans.findIndex((h) => h.trim().toLocaleLowerCase() === owner);
  const mine = rememberedAvatar();
  return new LocalConnection({
    humans,
    avatars: humans.map((_, i) => (i === ownerAt ? mine : null)),
    bots: Array.from({ length: c.bots }, (_, i) => ({ name: names[i] ?? t('botName', { n: i + 1 }), level: c.level })),
    rules: rulesOf({ preset: c.preset, overrides: c.overrides }, MODE_DEFAULTS[c.mode]),
    ...(seed === undefined ? {} : { seed }),
    botPace: PACE_FACTOR[getSettings().botPace],
  });
}

/**
 * A solo game's table, so that its end can send a friend the same deal: the human first and the bots after, as
 * newGame seats them, which is challengeSeating's order (solo adds nothing to the rules: MODE_DEFAULTS.solo is empty).
 */
function soloTable(c: GameChoice, seed: number): ChallengeTable | null {
  if (c.mode !== 'solo' || Object.keys(MODE_DEFAULTS.solo).length > 0) return null;
  return { seed, rules: { preset: c.preset, overrides: c.overrides }, bots: c.bots, level: c.level };
}

/** A step of the solo path (ADR-0032): the step's rules and bots, the player first, a new deal at every try. */
export function newStepGame(step: Step, name: string): GameConnection {
  const names = t('botNames').split(',');
  return new LocalConnection({
    humans: [name],
    avatars: [rememberedAvatar()],
    bots: step.bots.map((b) => ({ name: names[b.name] ?? t('botName', { n: b.name + 1 }), level: b.level })),
    rules: rulesOf(step.rules),
    botPace: PACE_FACTOR[getSettings().botPace],
  });
}

interface Game {
  id: number;
  conn: GameConnection;
  choice: GameChoice;
  /** The path's step this game plays. */
  step?: Step;
  /** The table it was dealt from, when a friend can be sent it: the day's or a friend's is not replayed from its end. */
  challenge?: GameChallenge;
}

/** `#jour` (the link a shared result carries) opens the game on its home screen, where the day's tile is first. */
function dropDailyLink(): void {
  if (globalThis.location?.hash === '#jour') history.replaceState(null, '', location.pathname + location.search);
}

/** A friend's challenge just opened, counted (ADR-0024): whether this device had played that table already. */
function opened(c: FriendChallenge | null): FriendChallenge | null {
  if (c) reportUsage({ kind: 'challengeOpened', played: resultOn(playedGames(), tableId(c.table)) !== null });
  return c;
}

interface LessonGame {
  id: number;
  conn: LessonConnection;
}

/** A lesson opened by link (`#lesson=peekOwn`, the home page's), read once; the fragment is then dropped. */
function lessonFromLink(): string | null {
  const m = /^#lesson=(\w+)$/.exec(globalThis.location?.hash ?? '');
  if (!m?.[1] || !lessonById(m[1])) return null;
  history.replaceState(null, '', location.pathname + location.search);
  return m[1];
}

function newLesson(id: string): LessonGame | null {
  const lesson = lessonById(id);
  if (!lesson) return null;
  const you = rememberedName().trim() || t('homeNameDefault');
  return {
    id: Date.now(),
    conn: new LessonConnection(lesson, { you, malo: t('lessonBot'), avatar: rememberedAvatar() }),
  };
}

/** Rules carried by a shared link (`#rules=…`), read once; the fragment is then dropped from the address. */
function rulesFromLink(): RulesChoice | null {
  const m = /^#rules=([\w-]+)$/.exec(globalThis.location?.hash ?? '');
  if (!m?.[1]) return null;
  history.replaceState(null, '', location.pathname + location.search);
  return decodeRulesChoice(m[1]);
}

/**
 * The room an address names (`#room=ABCDE`): kept in the address while in the room, so a reload comes back. The QR
 * code's link adds `&via=qr`, read once for the usage statistics (how people come in) and dropped from the address.
 */
function roomFromLink(): { code: string; via: 'qr' | 'link' } | null {
  const m = /^#room=([\w-]+)(&via=qr)?$/.exec(globalThis.location?.hash ?? '');
  const code = m?.[1] ? normalizeRoomCode(m[1]) : null;
  if (!code) return null;
  if (m?.[2]) setRoomLink(code);
  return { code, via: m?.[2] ? 'qr' : 'link' };
}

function setRoomLink(code: string | null) {
  history.replaceState(null, '', location.pathname + location.search + (code ? `#room=${code}` : ''));
}

export function App() {
  const [game, setGame] = useState<Game | null>(null);
  // A lesson on the game's table (packages/lessons); the launch screen opens again on the lessons' list after one.
  const [lesson, setLesson] = useState<LessonGame | null>(() => {
    const id = lessonFromLink();
    return id ? newLesson(id) : null;
  });
  const [backToLessons, setBackToLessons] = useState(false);
  // The solo path's map (ADR-0032), and the step whose sheet it opens on.
  const [path, setPath] = useState<{ open?: string } | null>(null);
  // A lesson opened from the path's sheet goes back to the path.
  const [lessonFromPath, setLessonFromPath] = useState(false);
  const openLesson = useCallback((id: string | null, list = false) => {
    setLesson((prev) => {
      prev?.conn.dispose();
      return id ? newLesson(id) : null;
    });
    setBackToLessons(list);
    if (!id) setLessonFromPath(false);
  }, []);
  const lessonDone = useCallback(
    (list: boolean) => {
      if (lessonFromPath) setPath({});
      openLesson(null, list && !lessonFromPath);
    },
    [lessonFromPath, openLesson],
  );
  const [linked] = useState(rulesFromLink);
  useState(dropDailyLink);
  // A friend's challenge (`#defi=…`): the home screen opens on it.
  const [friend, setFriend] = useState<FriendChallenge | null>(() => opened(friendFromLink()));
  // A link followed while the game is already open (the installed game, a second tap) only changes the fragment.
  useEffect(() => {
    const read = () => {
      const c = opened(friendFromLink());
      if (c) setFriend(c);
    };
    addEventListener('hashchange', read);
    return () => removeEventListener('hashchange', read);
  }, []);
  // The icon's shortcut that opened the game, if any (ADR-0020): "Partie solo" deals at once with the remembered
  // setup, "À plusieurs" opens the home screen on pass-and-play.
  const [shortcut] = useState(readShortcut);
  const [room, setRoom] = useState<{ code: string; name?: string; via?: 'qr' | 'link'; gameId?: string } | null>(
    roomFromLink,
  );
  const [server, setServer] = useState<'online' | 'lan' | null>(null);
  // A language change draws everything again; games and rooms keep going.
  const [, setLang] = useState('');
  useEffect(() => onLangChange(setLang), []);
  const { updateReady } = usePwa();
  useEffect(() => {
    let live = true;
    serverMode().then((mode) => {
      // Usage statistics go to the online server only (ADR-0024): the LAN version counts nothing.
      setUsageAvailable(mode === 'online');
      if (live) setServer(mode);
    });
    return () => {
      live = false;
    };
  }, []);
  const enterRoom = useCallback((code: string, name?: string, made = false) => {
    setRoomLink(code);
    setRoom(name ? { code, name } : { code });
    if (name) reportUsage({ kind: 'roomJoined', via: made ? 'created' : 'code' });
  }, []);
  const exitRoom = useCallback(() => {
    setRoomLink(null);
    setRoom(null);
  }, []);
  // A ranked game against bots (ADR-0029): its own room, the seat already ours by token.
  const enterRanked = useCallback((code: string, gameId: string) => {
    setRoomLink(code);
    setRoom({ code, gameId });
  }, []);
  const rankedAgain = useCallback(() => {
    void startRanked().then((r) => (r.ok ? enterRanked(r.value.code, r.value.gameId) : exitRoom()));
  }, [enterRanked, exitRoom]);

  // The previous table is stopped when it is replaced, not in an effect: StrictMode runs effects twice in development,
  // and a cleanup there would stop the game that is still on screen.
  const replace = useCallback((next: Game | null) => {
    setGame((prev) => {
      prev?.conn.dispose();
      return next;
    });
  }, []);
  const play = useCallback(
    (choice: GameChoice) => {
      const seed = Math.floor(Math.random() * 2 ** 32);
      const table = soloTable(choice, seed);
      replace({ id: Date.now(), conn: newGame(choice, seed), choice, ...(table ? { challenge: { table } } : {}) });
      const humans = choice.mode === 'solo' ? 1 : choice.players.length;
      startGame(
        {
          mode: choice.mode === 'pass' ? 'pass' : 'solo',
          players: humans + choice.bots,
          humans,
          bots: choice.bots,
          level: choice.bots > 0 ? choice.level : null,
          preset: choice.preset,
          rulesChanged: Object.keys(choice.overrides).length > 0,
        },
        true,
      );
      trackEvent('game-started', {
        mode: choice.mode,
        bots: choice.bots,
        level: choice.level,
        preset: choice.preset,
        custom: Object.keys(choice.overrides).length > 0,
      });
    },
    [replace],
  );
  // The day's challenge, or a friend's: its own table under the player's name, not replayed from its end.
  const playChallenge = useCallback(
    (challenge: GameChallenge, name: string) => {
      const { table } = challenge;
      replace({ id: Date.now(), conn: newChallengeGame(table, name), choice: choiceFor('solo'), challenge });
      const custom = Object.keys(table.rules.overrides).length > 0;
      startGame(
        {
          mode: 'solo',
          players: 1 + table.bots,
          humans: 1,
          bots: table.bots,
          level: table.level,
          preset: table.rules.preset,
          rulesChanged: custom,
          challenge: challenge.friend ? 'friend' : 'daily',
        },
        true,
      );
      trackEvent('game-started', {
        mode: 'solo',
        bots: table.bots,
        level: table.level,
        preset: table.rules.preset,
        custom,
      });
    },
    [replace],
  );
  const playStep = useCallback(
    (step: Step) => {
      const choice = choiceFor('solo');
      replace({
        id: Date.now(),
        conn: newStepGame(step, rememberedName().trim() || t('homeNameDefault')),
        choice,
        step,
      });
      const level = step.bots[0]?.level ?? 'medium';
      startGame(
        {
          mode: 'solo',
          players: 1 + step.bots.length,
          humans: 1,
          bots: step.bots.length,
          level,
          preset: step.rules.preset,
          rulesChanged: true,
        },
        true,
      );
      trackEvent('game-started', {
        mode: 'solo',
        bots: step.bots.length,
        level,
        preset: step.rules.preset,
        custom: true,
      });
    },
    [replace],
  );
  const playDaily = useCallback(
    (daily: DailyChallenge, name: string) => playChallenge({ table: daily, daily }, name),
    [playChallenge],
  );
  const playFriend = useCallback(
    (c: FriendChallenge, name: string) => {
      setFriend(null);
      playChallenge({ table: c.table, friend: c }, name);
    },
    [playChallenge],
  );
  // One view per screen, never a room's code (ADR-0018): the game's home, a local game, a room.
  const screen = room ? 'room' : game ? 'game' : lesson ? 'lesson' : path ? 'path' : '';
  useEffect(() => trackView(`/play/${screen}`), [screen]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: once, on arrival (the shortcut left the address when read)
  useEffect(() => {
    if (shortcut === 'solo' && !room) play(choiceFor('solo'));
  }, []);

  // The player's cards (cards/deck.ts): every card on every screen is drawn in this style.
  const deck = usableDeck(useSettings().deck, usePathProgress());
  useHoloTilt(deck.effect !== 'none');

  return (
    // Animations follow the system's "reduce motion" setting.
    <MotionConfig reducedMotion="user">
      <DeckStyleContext.Provider value={deck}>
        {updateReady && !game && !room ? (
          <p className="banner update" role="status">
            <span>{t('updateReady')}</span>
            <button type="button" className="link" onClick={applyUpdate}>
              {t('updateReload')}
            </button>
            <button type="button" className="link muted" onClick={dismissUpdate}>
              {t('updateLater')}
            </button>
          </p>
        ) : null}
        {room ? (
          <OnlineScreen
            key={room.code}
            code={room.code}
            {...(room.name ? { name: room.name } : {})}
            {...(room.via ? { via: room.via } : {})}
            ranked={{ gameId: room.gameId, onAgain: rankedAgain }}
            onExit={exitRoom}
          />
        ) : game?.step ? (
          <GameScreen
            key={game.id}
            conn={game.conn}
            onQuit={() => {
              replace(null);
              setPath({});
            }}
            onReplay={() => game.step && playStep(game.step)}
            replayLabel={t('pathEndAgain')}
            ending={
              <StepEnd
                step={game.step}
                conn={game.conn}
                onNext={playStep}
                onReplay={() => game.step && playStep(game.step)}
                onMap={() => {
                  replace(null);
                  setPath({});
                }}
              />
            }
          />
        ) : game ? (
          <GameScreen
            key={game.id}
            conn={game.conn}
            onQuit={() => replace(null)}
            {...(game.challenge ? { challenge: game.challenge } : {})}
            {...(game.challenge?.daily || game.challenge?.friend ? {} : { onReplay: () => play(game.choice) })}
          />
        ) : lesson ? (
          <>
            <GameScreen key={lesson.id} conn={lesson.conn} onQuit={() => lessonDone(true)} />
            <LessonLayer
              key={`layer:${lesson.id}`}
              conn={lesson.conn}
              onLesson={(id) => openLesson(id)}
              onList={() => lessonDone(true)}
              onHome={() => lessonDone(false)}
            />
          </>
        ) : path ? (
          <PathScreen
            open={path.open}
            onBack={() => setPath(null)}
            onPlay={(step) => {
              setPath(null);
              playStep(step);
            }}
            onLesson={(id) => {
              setPath(null);
              openLesson(id);
              setLessonFromPath(true);
            }}
          />
        ) : (
          <HomeScreen
            onPlay={play}
            onDaily={playDaily}
            friend={friend}
            onFriend={playFriend}
            onFriendClose={() => setFriend(null)}
            linked={linked}
            online={server !== null}
            ranked={server === 'online'}
            onRanked={enterRanked}
            onRoom={enterRoom}
            onLesson={(id) => openLesson(id)}
            lessons={backToLessons}
            onPath={(open) => setPath(open ? { open } : {})}
            {...(shortcut === 'pass' ? { mode: 'pass' as const } : {})}
          />
        )}
      </DeckStyleContext.Provider>
    </MotionConfig>
  );
}
