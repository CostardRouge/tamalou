import { BOT_LEVELS, type BotLevel } from '@tamalou/bots';
import { LESSONS } from '@tamalou/lessons';
import {
  countStars,
  currentStep,
  FEATS,
  featById,
  MAX_STARS,
  pathDone,
  STEPS,
  starsOf,
  totalStars,
} from '@tamalou/path';
import {
  type Avatar as AvatarValue,
  type Card,
  type DailyChallenge,
  type FriendChallenge,
  PRESETS,
  type RuleSetInput,
  type RulesChoice,
  rulesFromPreset,
} from '@tamalou/shared';
import { type KeyboardEvent, type ReactNode, useState } from 'react';
import { CardView } from '../cards/CardView.tsx';
import { DailyTile } from '../challenge/Daily.tsx';
import { dayTitle, resultLine, todayChallenge } from '../challenge/daily.ts';
import { FriendInvite } from '../challenge/Friend.tsx';
import { Overlay } from '../game/Overlay.tsx';
import { type Key, plural, presetText, sitePaths, t } from '../i18n/index.ts';
import { LessonsPanel } from '../lessons/LessonsPanel.tsx';
import { doneCount, markLessonsOffered, nextLesson, useLessonProgress } from '../lessons/progress.ts';
import { FeatsScreen } from '../path/Feats.tsx';
import { usePathProgress } from '../path/store.ts';
import { botsLine, chapterName, stepKicker, stepTitle } from '../path/words.ts';
import { Avatar } from '../profile/Avatar.tsx';
import { refreshProfile, useProfile } from '../profile/avatar.ts';
import { HistoryScreen } from '../profile/HistoryScreen.tsx';
import { dailyResult, summarize, useHistory } from '../profile/history.ts';
import { ProfileEditor } from '../profile/ProfileEditor.tsx';
import { RankedScreen } from '../ranked/RankedScreen.tsx';
import { useRankedSecret } from '../ranked/store.ts';
import { countChanges, RulesEditor } from '../rules/RulesEditor.tsx';
import { BUILD } from '../version.ts';
import { Hand, type HandCard } from './Hand.tsx';
import { fitsTable, MAX_SEATS, MODE_DEFAULTS, type Mode } from './modes.ts';
import { rememberedName, rememberName } from './name.ts';
import {
  type Facts,
  isNewPlayer,
  type Offer,
  offers,
  PATH_AFTER,
  pathOpen,
  RANKED_AFTER,
  rankedOpen,
} from './offers.ts';
import { Settings } from './Settings.tsx';
import { MODE_KEY, SetupSheet, titleOf } from './Setup.tsx';

// The launch screen (the owner's picks on the 2026-11-30 canvases, ADR-0033): four tabs at the bottom, Jouer · Défis ·
// Progrès · Moi, each a calm page of sections in lists. «Jouer» opens on the hand (Hand.tsx): the games to play right
// now as a fan of cards, the day's challenge on top while it waits, then the last game; under it, «Nouvelle partie», one
// row per way to play, each opening its panel with the table to set (Setup.tsx). The path and «Classé» open as the
// player plays (offers.ts), greyed with their condition until then. The last setup is remembered on this device (a
// convenience only: a private window simply starts from the defaults); rules received by link replace it.

export { playerName } from './Setup.tsx';

export interface GameChoice {
  mode: Mode;
  /** Solo: the player's name. */
  name: string;
  /** Pass-and-play: the players' names, in seat order. */
  players: string[];
  bots: number;
  level: BotLevel;
  preset: string;
  overrides: RuleSetInput;
}

const KEY = 'tamalou-solo';
const DEFAULT: GameChoice = {
  mode: 'solo',
  name: '',
  players: ['', ''],
  bots: 2,
  level: 'medium',
  preset: 'classic',
  overrides: {},
};

/** Stored overrides are kept only if they still make valid rules with their preset (a schema may have moved). */
function validOverrides(preset: string, overrides: unknown): RuleSetInput {
  if (!overrides || typeof overrides !== 'object' || Array.isArray(overrides)) return {};
  try {
    rulesFromPreset(preset, overrides as RuleSetInput);
    return overrides as RuleSetInput;
  } catch {
    return {};
  }
}

/** A setup was remembered: the launch screen offers it as the last game rather than as the first. */
function hasChoice(): boolean {
  try {
    return Boolean(globalThis.localStorage?.getItem(KEY));
  } catch {
    return false;
  }
}

export function loadChoice(): GameChoice {
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    if (!raw) return { ...DEFAULT, name: rememberedName() };
    const c = JSON.parse(raw) as Partial<GameChoice>;
    const mode: Mode = c.mode === 'pass' || c.mode === 'online' ? c.mode : 'solo';
    const players = Array.isArray(c.players)
      ? c.players.filter((p): p is string => typeof p === 'string').map((p) => p.slice(0, 20))
      : DEFAULT.players;
    const preset = PRESETS.some((p) => p.id === c.preset) ? (c.preset as string) : DEFAULT.preset;
    const choice: GameChoice = {
      mode,
      name: (typeof c.name === 'string' && c.name.trim() ? c.name : rememberedName()).slice(0, 20),
      players: players.length >= 2 && players.length <= MAX_SEATS ? players : DEFAULT.players,
      bots: typeof c.bots === 'number' && c.bots >= 0 && c.bots < MAX_SEATS ? c.bots : DEFAULT.bots,
      level: BOT_LEVELS.includes(c.level as BotLevel) ? (c.level as BotLevel) : DEFAULT.level,
      preset,
      overrides: {},
    };
    return fit({ ...choice, overrides: validOverrides(preset, c.overrides) });
  } catch {
    return DEFAULT;
  }
}

function saveChoice(c: GameChoice) {
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(c));
  } catch {
    // Storage refused: nothing to remember, nothing breaks.
  }
}

/** Keeps the table playable: solo needs a bot, and nobody plays at more than MAX_SEATS. */
function fit(c: GameChoice): GameChoice {
  if (c.mode === 'solo') return { ...c, bots: Math.min(Math.max(c.bots, 1), MAX_SEATS - 1) };
  return { ...c, bots: Math.min(c.bots, MAX_SEATS - c.players.length) };
}

/** The remembered setup, in the given mode (the icon's shortcuts, ADR-0020): solo keeps at least one bot. */
export const choiceFor = (mode: Mode): GameChoice => fit({ ...loadChoice(), mode });

const MODES: Mode[] = ['solo', 'pass', 'online'];
const MODE_TEXT: Record<Mode, Key> = {
  solo: 'homeModeSoloText',
  pass: 'homeModePassText',
  online: 'homeModeOnlineText',
};

/** The rows' and the hand's icons, 24×24 paths drawn with a stroke. */
const ICON = {
  solo: 'M12 3v3M8 6h8a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3zM9.5 11h.01M14.5 11h.01M9.5 15h5',
  pass: 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2',
  online: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18',
  join: 'M7 11a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM10 13 20 3M16 7l3 3',
  learn: 'M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5M12 6.5c2-1.5 5-2 8-1.5v13c-3-.5-6 0-8 1.5M12 6.5v13',
  ranked: 'M4 20h16M5 20v-6h5v6M10 20V9h4v11M14 20v-8h5v8M12 3v3M10.5 4.5h3',
  path: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14',
  medal: 'M8 2h8l-2 6h-4zM12 9.5a6 6 0 1 0 0 12 6 6 0 0 0 0-12z',
  day: 'M4 6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM4 10h16M9 3v4M15 3v4',
  friend: 'M4 12 20 4l-6 16-3-7z',
  games: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  site: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v6M12 7h.01',
  legal: 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5',
  lock: 'M6 11h12v10H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  play: 'M12 4 4 11v9h5v-6h6v6h5v-9z',
  challenges: 'M4 6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM4 10h16M9 3v4M15 3v4',
  progress: 'M4 20h16M6 20v-5M11 20v-9M16 20V6',
  me: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21a8 8 0 0 1 16 0',
} as const;
type IconName = keyof typeof ICON;

const LEVEL_CHIP: Record<BotLevel, Key> = {
  easy: 'levelChip_easy',
  medium: 'levelChip_medium',
  hard: 'levelChip_hard',
};
/** Before the player picks: the avatar a table would give the first seat. */
const MY_FALLBACK: AvatarValue = { color: 'blue', icon: 'star' };
const LESSON_COUNT = LESSONS.length;
const KING: Card = { id: -2, rank: 'K', suit: 'H', deck: 0 };

type Tab = 'play' | 'challenges' | 'progress' | 'me';
const TABS: { id: Tab; key: Key; icon: IconName }[] = [
  { id: 'play', key: 'tabPlay', icon: 'play' },
  { id: 'challenges', key: 'tabChallenges', icon: 'challenges' },
  { id: 'progress', key: 'tabProgress', icon: 'progress' },
  { id: 'me', key: 'tabMe', icon: 'me' },
];

interface Props {
  onPlay: (c: GameChoice) => void;
  /** Play the day's challenge under this name. */
  onDaily?: (c: DailyChallenge, name: string) => void;
  /** A friend's challenge a link brought: shown first, played under this name, or put aside. */
  friend?: FriendChallenge | null;
  onFriend?: (c: FriendChallenge, name: string) => void;
  onFriendClose?: () => void;
  /** Rules opened from a shared link. */
  linked?: RulesChoice | null;
  /** This page's server hosts rooms (LAN server, online): the online mode is offered. */
  online?: boolean;
  /** This page's server is the online Worker, which keeps the ranked ladder (ADR-0029): «Classé» is offered. */
  ranked?: boolean;
  /** Enter the room of a ranked game just opened (ADR-0029). */
  onRanked?: (code: string, gameId: string) => void;
  /** Enter a room (made or typed here) under this name. */
  onRoom?: (code: string, name: string, made?: boolean) => void;
  /** Open on this mode's panel rather than on the last game (the icon's shortcuts). */
  mode?: Mode;
  /** Play a lesson (packages/lessons) on the game's table. */
  onLesson?: (id: string) => void;
  /** Open with the lessons' list (back from a lesson's end card). */
  lessons?: boolean;
  /** Open the solo path's map (ADR-0032), on a step's sheet when one is named. */
  onPath?: (step?: string) => void;
}

type Panel = 'profile' | 'history' | 'ranked' | 'feats' | 'lessons' | 'settings' | null;

export function HomeScreen({
  onPlay,
  onDaily,
  friend,
  onFriend,
  onFriendClose,
  linked,
  online = false,
  ranked = false,
  onRanked,
  onRoom,
  mode,
  onLesson,
  lessons = false,
  onPath,
}: Props) {
  const withLink = (c: GameChoice) => (linked ? { ...c, preset: linked.preset, overrides: linked.overrides } : c);
  // The last game, as remembered: what "Rejouer" plays. The panel edits a copy, kept when it is played.
  const [saved, setSaved] = useState<GameChoice>(() => withLink(loadChoice()));
  const [first, setFirst] = useState(() => !hasChoice());
  const [stored, setC] = useState<GameChoice>(() => withLink(mode ? choiceFor(mode) : loadChoice()));
  // A remembered online choice on a page without rooms (GitHub Pages) falls back to solo.
  const c = stored.mode === 'online' && !online ? { ...stored, mode: 'solo' as const } : stored;
  // Rules received by link open the panel on them: the player came for that table.
  const [sheet, setSheet] = useState<'setup' | 'join' | null>(mode || linked ? 'setup' : null);
  const [editing, setEditing] = useState(false);
  const [tab, setTab] = useState<Tab>(lessons ? 'progress' : 'play');
  const [panel, setPanel] = useState<Panel>(lessons && onLesson ? 'lessons' : null);
  const profile = useProfile();
  const history = useHistory();
  const played = summarize(history);
  const daily = todayChallenge();
  const learned = useLessonProgress();
  const path = usePathProgress();
  const rankedSecret = useRankedSecret();
  const close = () => setPanel(null);
  const openLesson = (id: string) => {
    markLessonsOffered();
    onLesson?.(id);
  };
  const set = (patch: Partial<GameChoice>) => setC((prev) => fit({ ...prev, ...patch }));
  const start = (choice: GameChoice) => {
    // A table the rules cannot deal opens its panel, which says why, instead of a game that cannot start.
    if (!fitsTable(choice)) {
      setC(choice);
      setSheet('setup');
      return;
    }
    saveChoice(choice);
    if (choice.mode === 'solo') {
      rememberName(choice.name);
      refreshProfile();
    }
    setSaved(choice);
    setFirst(false);
    onPlay(choice);
  };
  const openSheet = (m: Mode, how: 'setup' | 'join' = 'setup') => {
    setC(fit({ ...withLink(saved), mode: m }));
    setSheet(how);
  };

  if (editing) {
    return (
      <RulesEditor
        choice={{ preset: c.preset, overrides: c.overrides }}
        base={MODE_DEFAULTS[c.mode]}
        onChange={(r) => set({ preset: r.preset, overrides: r.overrides })}
        onDone={() => setEditing(false)}
      />
    );
  }

  const done = new Set(Object.keys(learned.done));
  const step = currentStep(path);
  const dailyDone = daily ? dailyResult(history, daily.day) : null;
  const facts: Facts = {
    games: played.games,
    hasLast: !first,
    lastOnline: saved.mode === 'online',
    lessonsDone: doneCount(learned),
    lessonsTotal: LESSON_COUNT,
    pathStarted: Object.keys(path.stars).length > 0 || path.days.length > 0,
    pathFinished: pathDone(path),
    rankedProfile: rankedSecret !== null,
    daily: daily && onDaily ? (dailyDone ? 'played' : 'toPlay') : 'none',
    hasPath: Boolean(onPath),
    hasRanked: ranked,
    hasLessons: Boolean(onLesson),
  };
  const fresh = isNewPlayer(facts);
  const lessonsLeft = LESSON_COUNT - facts.lessonsDone;
  const chips = (x: GameChoice) => {
    const preset = PRESETS.find((p) => p.id === x.preset);
    const changes = countChanges(x.overrides);
    return [
      ...(x.bots > 0 ? [t(LEVEL_CHIP[x.level])] : []),
      ...(preset ? [presetText(preset.id, preset).name] : []),
      ...(changes > 0 ? [plural('editorModified', changes)] : []),
    ];
  };
  const cardArt = (
    <span className="fan-art" aria-hidden="true">
      <CardView card={null} label="" size="sm" />
      <CardView card={null} label="" size="sm" />
      <CardView card={KING} label="" size="sm" />
    </span>
  );
  const pathLeft = 3 - countStars(starsOf(path, step, done));
  const pathFresh = STEPS.every((s) => countStars(starsOf(path, s, done)) === 0);
  const card: Record<Offer, () => HandCard> = {
    lessons: () => ({
      id: 'lessons',
      tone: 'plain',
      icon: ICON.learn,
      kicker: t('lessonsTitle'),
      title: fresh && !facts.lessonsDone ? t('lessonsOfferTitle') : plural('handLessonsLeft', lessonsLeft),
      text: t('lessonsOfferText'),
      act: t(facts.lessonsDone ? 'pathContinue' : 'lessonsOfferGo'),
      onAct: () => openLesson(nextLesson(learned) ?? 'peekOwn'),
    }),
    first: () => ({
      id: 'first',
      tone: 'accent',
      art: cardArt,
      kicker: t('heroFirst'),
      title: titleOf(saved),
      chips: chips(saved),
      act: t('homePlay'),
      onAct: () => start(saved),
    }),
    again: () => ({
      id: 'again',
      tone: 'accent',
      art: cardArt,
      kicker: t('heroLast'),
      title: titleOf(saved),
      chips: chips(saved),
      act: t('heroReplay'),
      onAct: () => start(saved),
    }),
    daily: () => ({
      id: 'daily',
      tone: 'plain',
      icon: ICON.day,
      kicker: t('dailyKicker', { n: daily?.number ?? 0 }),
      title: daily ? dayTitle(daily.day) : '',
      text: t('dailyText'),
      act: t('dailyPlay'),
      onAct: () => {
        if (daily) onDaily?.(daily, profile.name || t('homeNameDefault'));
      },
    }),
    path: () => ({
      id: 'path',
      tone: 'plain',
      icon: ICON.path,
      kicker: t('pathCardKicker', { n: step.chapter, name: chapterName(step.chapter) }),
      title: stepTitle(step),
      text: `${botsLine(step)} · ${pathLeft > 0 ? plural('pathCardLeft', pathLeft) : t('pathCardAll')}`,
      act: t(pathFresh ? 'pathStart' : 'pathContinue'),
      onAct: () => onPath?.(step.id),
    }),
    ranked: () => ({
      id: 'ranked',
      tone: 'plain',
      icon: ICON.ranked,
      kicker: t('homeModeRanked'),
      title: t('rankedIntroTitle'),
      text: t('rankedPointSoon'),
      act: t('handRankedGo'),
      onAct: () => setPanel('ranked'),
    }),
  };
  const hand = offers(facts).map((o) => card[o]());
  const modes = online ? MODES : MODES.slice(0, 2);
  const greeting = profile.name ? t('helloName', { name: profile.name }) : t('helloNobody');

  const pages: Record<Tab, ReactNode> = {
    play: (
      <>
        <header className="home-bar">
          <h1>{t('appName')}</h1>
          <p className="home-hello">{greeting}</p>
        </header>
        <Hand cards={hand} />
        <Section title={t('homeNewGame')}>
          {modes.map((m) => (
            <Row key={m} icon={m} tone={m} title={t(MODE_KEY[m])} text={t(MODE_TEXT[m])} onClick={() => openSheet(m)} />
          ))}
          {online ? (
            <Row
              icon="join"
              tone="online"
              title={t('homeJoin')}
              text={t('homeJoinText')}
              onClick={() => openSheet('online', 'join')}
            />
          ) : null}
        </Section>
      </>
    ),
    challenges: (
      <>
        <h1 className="home-title">{t('tabChallenges')}</h1>
        {daily && onDaily ? (
          <DailyTile
            challenge={daily}
            result={dailyDone}
            onPlay={() => onDaily(daily, profile.name || t('homeNameDefault'))}
          />
        ) : null}
        <Section title={t('challengesDays')}>
          {history.some((g) => g.daily) ? (
            history
              .filter((g) => g.daily)
              .slice(0, 7)
              .map((g) => (
                <Row key={g.at} icon="day" tone="plain" title={g.daily ? dayTitle(g.daily) : ''} text={resultLine(g)} />
              ))
          ) : (
            <p className="home-note">{t('challengesDaysNone')}</p>
          )}
        </Section>
        <Section title={t('challengesFriends')}>
          <Row icon="friend" tone="plain" title={t('friendChallenge')} text={t('challengesFriendsText')} />
        </Section>
      </>
    ),
    progress: (
      <>
        <h1 className="home-title">{t('tabProgress')}</h1>
        {onLesson ? (
          <Section title={t('lessonsTitle')}>
            <Row
              icon="learn"
              tone="learn"
              title={t('lessonsRow')}
              text={
                nextLesson(learned)
                  ? t('lessonsTileText', { done: facts.lessonsDone, total: LESSON_COUNT })
                  : t('lessonsTileDone')
              }
              onClick={() => setPanel('lessons')}
            />
          </Section>
        ) : null}
        {onPath ? (
          <Section title={t('pathTitle')}>
            {pathOpen(facts) ? (
              <Row
                icon="path"
                tone="path"
                title={facts.pathFinished ? t('pathAllDone') : stepTitle(step)}
                text={facts.pathFinished ? t('pathTitle') : stepKicker(step)}
                value={`★ ${totalStars(path, done)}/${MAX_STARS}`}
                onClick={() => onPath()}
              />
            ) : (
              <Row
                icon="path"
                tone="path"
                title={t('pathTitle')}
                text={t('lockedPath', { n: PATH_AFTER, played: facts.games })}
                locked
              />
            )}
            {/* The medals are won in every mode, the path open or not. */}
            <Row
              icon="medal"
              tone="path"
              title={t('featsTitle')}
              text={t('featsRow')}
              value={`${Object.keys(path.feats).filter((id) => featById(id)).length}/${FEATS.length}`}
              onClick={() => setPanel('feats')}
            />
          </Section>
        ) : null}
        {ranked ? (
          <Section title={t('homeModeRanked')}>
            {rankedOpen(facts) ? (
              <Row
                icon="ranked"
                tone="ranked"
                title={t('homeModeRanked')}
                text={t('homeModeRankedText')}
                onClick={() => setPanel('ranked')}
              />
            ) : (
              <Row
                icon="ranked"
                tone="ranked"
                title={t('homeModeRanked')}
                text={t('lockedRanked', { n: RANKED_AFTER, played: facts.games })}
                locked
              />
            )}
          </Section>
        ) : null}
      </>
    ),
    me: (
      <>
        <h1 className="home-title">{t('tabMe')}</h1>
        <button type="button" className="me-card" onClick={() => setPanel('profile')}>
          <Avatar avatar={profile.avatar ?? MY_FALLBACK} size="lg" />
          <span className="me-words">
            <b>{greeting}</b>
            <small>{t('helloPick')}</small>
          </span>
          <span className="me-edit">{t('helloEdit')}</span>
        </button>
        <Section>
          <Row
            icon="games"
            tone="plain"
            title={t('helloGames')}
            text={played.games ? plural('helloGamesCount', played.games, { won: played.won }) : t('helloNoGames')}
            onClick={() => setPanel('history')}
          />
          <Row
            icon="settings"
            tone="plain"
            title={t('settings')}
            text={t('settingsRow')}
            onClick={() => setPanel('settings')}
          />
        </Section>
        <Section title={t('meAbout')}>
          {/* The site's home page (ADR-0017): what the game is, a first round, the rules; in this language. */}
          <Row icon="site" tone="plain" title={t('siteLink')} href={sitePaths().home} />
          <Row icon="legal" tone="plain" title={t('legalLink')} href={sitePaths().legal} />
        </Section>
        <p className="version mono">{BUILD}</p>
      </>
    ),
  };

  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const at = TABS.findIndex((x) => x.id === tab);
    const to = e.key === 'ArrowRight' ? at + 1 : e.key === 'ArrowLeft' ? at - 1 : -2;
    if (to === -2) return;
    const next = TABS[(to + TABS.length) % TABS.length];
    if (!next) return;
    e.preventDefault();
    setTab(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  };

  return (
    <main className="home home-tabbed">
      <div className={`home-page page-${tab}`} role="tabpanel" id={`page-${tab}`} aria-labelledby={`tab-${tab}`}>
        {pages[tab]}
      </div>

      <div className="tabbar" role="tablist" aria-label={t('tabsLabel')} onKeyDown={onTabKey}>
        {TABS.map((x) => (
          <button
            key={x.id}
            id={`tab-${x.id}`}
            type="button"
            role="tab"
            aria-selected={tab === x.id}
            aria-controls={`page-${x.id}`}
            tabIndex={tab === x.id ? 0 : -1}
            className={tab === x.id ? 'on' : ''}
            onClick={() => setTab(x.id)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={ICON[x.icon]} />
            </svg>
            {t(x.key)}
            {x.id === 'challenges' && facts.daily === 'toPlay' ? (
              <span className="tab-dot">
                <span className="sr-only">{t('tabDailyWaits')}</span>
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {sheet ? (
        <SetupSheet
          c={c}
          set={set}
          linked={Boolean(linked)}
          changes={countChanges(c.overrides)}
          join={sheet === 'join'}
          onClose={() => setSheet(null)}
          onPlay={() => start(c)}
          onEdit={() => setEditing(true)}
          onRoom={(code, name, made) => {
            saveChoice(c);
            rememberName(name);
            refreshProfile();
            onRoom?.(code, name, made);
          }}
        />
      ) : null}

      {panel === 'profile' ? (
        <Overlay labelledBy="profile-title" onClose={close}>
          <div className="panel profile-panel">
            <ProfileEditor
              profile={profile}
              fallback={MY_FALLBACK}
              onClose={close}
              onSaved={(name) => {
                // The last game's setup plays under the new name too.
                const renamed = (x: GameChoice) => ({ ...x, name });
                if (hasChoice()) saveChoice(renamed(loadChoice()));
                setSaved(renamed);
                setC(renamed);
              }}
            />
          </div>
        </Overlay>
      ) : null}

      {friend && onFriend ? (
        <Overlay labelledBy="friend-title" onClose={() => onFriendClose?.()}>
          <FriendInvite
            c={friend}
            onPlay={() => onFriend(friend, profile.name || t('homeNameDefault'))}
            onClose={() => onFriendClose?.()}
          />
        </Overlay>
      ) : null}

      {panel === 'history' ? (
        <Overlay labelledBy="history-title" onClose={close}>
          <div className="panel history-panel">
            <HistoryScreen avatar={profile.avatar ?? MY_FALLBACK} onClose={close} />
          </div>
        </Overlay>
      ) : null}

      {panel === 'ranked' ? (
        <Overlay labelledBy="ranked-title" onClose={close}>
          <div className="panel ranked-panel">
            <RankedScreen
              avatar={profile.avatar ?? MY_FALLBACK}
              onClose={close}
              onPlay={(code, gameId) => onRanked?.(code, gameId)}
            />
          </div>
        </Overlay>
      ) : null}

      {panel === 'feats' ? (
        <Overlay labelledBy="feats-title" onClose={close}>
          <div className="panel feats-panel">
            <FeatsScreen onClose={close} />
          </div>
        </Overlay>
      ) : null}

      {panel === 'lessons' && onLesson ? (
        <Overlay labelledBy="lessons-title" onClose={close}>
          <div className="panel lessons-panel">
            <LessonsPanel onLesson={openLesson} onClose={close} />
          </div>
        </Overlay>
      ) : null}

      {panel === 'settings' ? (
        <Overlay labelledBy="settings-title" onClose={close}>
          <div className="panel settings-panel">
            <Settings onClose={close} />
          </div>
        </Overlay>
      ) : null}
    </main>
  );
}

/** A section of a tab: its title (when the rows need one), then its rows in one rounded list. */
function Section({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="home-section">
      {title ? <h2>{title}</h2> : null}
      <div className="home-list">{children}</div>
    </section>
  );
}

/**
 * One row of a list: an icon, a title and a line under it, a value or a chevron at the end. A button when it does
 * something, a link when it leads off the game, plain when it only says something; greyed with a lock while it is not
 * open yet (the owner's pick: show what is coming and what opens it).
 */
function Row({
  icon,
  tone,
  title,
  text,
  value,
  onClick,
  href,
  locked = false,
}: {
  icon: IconName;
  tone: string;
  title: string;
  text?: string;
  value?: string;
  onClick?: () => void;
  href?: string;
  locked?: boolean;
}) {
  const inner = (
    <>
      <span className={`row-icon tone-${tone}`} aria-hidden="true">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={ICON[icon]} />
        </svg>
      </span>
      <span className="row-words">
        <b>{title}</b>
        {text ? <small>{text}</small> : null}
      </span>
      {value ? <span className="row-value mono">{value}</span> : null}
      {locked || onClick || href ? (
        <svg className="row-end" viewBox="0 0 24 24" aria-hidden="true">
          <path d={locked ? ICON.lock : 'M9 6l6 6-6 6'} />
        </svg>
      ) : null}
    </>
  );
  if (href)
    return (
      <a className="home-row" href={href}>
        {inner}
      </a>
    );
  if (onClick && !locked)
    return (
      <button type="button" className="home-row" onClick={onClick}>
        {inner}
      </button>
    );
  return <div className={`home-row${locked ? ' row-locked' : ''}`}>{inner}</div>;
}
