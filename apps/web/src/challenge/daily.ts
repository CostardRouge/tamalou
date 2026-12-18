import { challengeFits, challengeSeating } from '@tamalou/room';
import {
  type ChallengeTable,
  type DailyChallenge,
  dailyChallenge,
  dayNumber,
  decodeFriendChallenge,
  encodeFriendChallenge,
  type FriendChallenge,
  localDay,
  readStripCode,
  stripEmoji,
} from '@tamalou/shared';
import { HUMAN_ID, LocalConnection } from '../connection/local.ts';
import { getSettings } from '../feedback/settings.ts';
import { PACE_FACTOR } from '../game/pace.ts';
import { currentLocale, ordinal, plural, t } from '../i18n/index.ts';
import { rememberedAvatar } from '../profile/avatar.ts';
import type { PlayedGame } from '../profile/history.ts';

// The «Partie du jour» in this browser (packages/shared challenge.ts): today's table on the device's own date, played
// through the same Table as any solo game, and the short text a player shares afterwards — their points, their place
// and the strip of their moves, never a card, so the text spoils nothing for a friend who has not played yet.

/** Today's challenge, on this device's date; none on a device whose clock says it comes before the first one. */
export function todayChallenge(now = new Date()): DailyChallenge | null {
  const day = localDay(now);
  return dayNumber(day) === null ? null : dailyChallenge(day);
}

/**
 * A challenge's table (the day's, a friend's, or a solo game that may be sent to one), seated as challengeSeating says
 * so that every device deals the same game, under this name.
 */
export function newChallengeGame(c: ChallengeTable, name: string): LocalConnection {
  const names = t('botNames').split(',');
  const seating = challengeSeating(c, { id: HUMAN_ID, name }, (i) => names[i] ?? t('botName', { n: i + 1 }));
  return new LocalConnection({
    humans: [name],
    avatars: [rememberedAvatar()],
    bots: seating.seats.flatMap((s) => (s.kind === 'bot' ? [{ name: s.name, level: s.level ?? 'medium' }] : [])),
    rules: seating.rules,
    seed: seating.seed,
    botPace: PACE_FACTOR[getSettings().botPace],
  });
}

/** The day's challenge, under this name. */
export const newDailyGame = (c: DailyChallenge, name: string) => newChallengeGame(c, name);

/** The address that opens the game on the day's challenge (`#jour`), from this page's own folder. */
export function dailyLink(): string {
  const loc = globalThis.location;
  return loc ? `${loc.origin}${loc.pathname}#jour` : '#jour';
}

/** «4 points · 1er sur 4», and how my Tamalou went if I called one. */
export function resultLine(g: PlayedGame): string {
  return [plural('points', g.total), resultDetail(g)].join(' · ');
}

/** The result line but the points: «1er sur 4 · Tamalou ! réussi», under the points the result screen shows large. */
export function resultDetail(g: PlayedGame): string {
  const parts = [t('dailyPlace', { place: ordinal(g.place), players: g.players })];
  if (g.called > 0) parts.push(t(g.made > 0 ? 'dailyMade' : 'dailyFailed'));
  return parts.join(' · ');
}

/** What «Partager» sends: the day's number, my result, my moves as squares, my streak from two days on, the link. */
export function shareText(g: PlayedGame, number: number, link = dailyLink(), streak = 0): string {
  const strip = stripEmoji(readStripCode(g.strip) ?? []);
  const days = streak >= 2 ? `🔥 ${plural('streakDays', streak)}` : '';
  return [t('dailyShareHead', { n: number }), resultLine(g), strip, days, link].filter(Boolean).join('\n');
}

export type ShareOutcome = 'shared' | 'copied' | 'none';

/** The phone's share sheet when it has one, else the clipboard. */
export async function shareResult(text: string): Promise<ShareOutcome> {
  try {
    if (navigator.share) {
      await navigator.share({ text });
      return 'shared';
    }
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch {
    // Sheet dismissed, or no clipboard: the text is on screen.
    return 'none';
  }
}

/** «vendredi 27 novembre», in the game's language. */
export function dayTitle(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  const date = new Date(y ?? 2026, (m ?? 1) - 1, d ?? 1);
  return new Intl.DateTimeFormat(currentLocale(), { weekday: 'long', day: 'numeric', month: 'long' }).format(date);
}

/** How long until the next challenge (the device's midnight), as «7 h 12». */
export function untilTomorrow(now = new Date()): string {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const minutes = Math.max(1, Math.ceil((next.getTime() - now.getTime()) / 60_000));
  return t('dailyIn', { h: Math.floor(minutes / 60), m: String(minutes % 60).padStart(2, '0') });
}

// ---------------------------------------------------------------- «Défie un ami»

/** What a game on this device was dealt from, when a friend can play the same deal. */
export interface GameChallenge {
  table: ChallengeTable;
  /** The day's challenge, when it is that. */
  daily?: DailyChallenge;
  /** The friend's challenge it answers, when it came from a link. */
  friend?: FriendChallenge;
}

/** The day a game counts for: the day's challenge, or a friend's link to today's. */
export function countsForDay(c: GameChallenge, now = new Date()): string | undefined {
  if (c.daily) return c.daily.day;
  return c.friend?.day && c.friend.day === localDay(now) ? c.friend.day : undefined;
}

/** A challenge a `#defi=` link carries, if it is one this device can deal; read once, then dropped from the address. */
export function friendFromLink(): FriendChallenge | null {
  const m = /^#defi=([\w-]+)$/.exec(globalThis.location?.hash ?? '');
  if (!m?.[1]) return null;
  history.replaceState(null, '', location.pathname + location.search);
  const c = decodeFriendChallenge(m[1]);
  return c && challengeFits(c.table) ? c : null;
}

/** My result on a table, as a challenge to send: the link a friend opens, from this page's own folder. */
export function friendLink(c: FriendChallenge): string {
  const loc = globalThis.location;
  const code = encodeFriendChallenge(c);
  return loc ? `${loc.origin}${loc.pathname}#defi=${code}` : `#defi=${code}`;
}

/** The challenge my game makes: its table, my name and avatar, my result. */
export function challengeOf(
  g: PlayedGame,
  table: ChallengeTable,
  me: { name: string | null; avatar: FriendChallenge['from']['avatar'] },
  day?: string,
): FriendChallenge {
  return {
    table,
    ...(day ? { day } : {}),
    from: me,
    score: { total: g.total, place: g.place, players: g.players },
  };
}

/** What «Défier un ami» sends: my result on the table, and the link that deals it. */
export function inviteText(c: FriendChallenge, g: PlayedGame): string {
  const result = resultLine(g);
  const n = c.day ? dayNumber(c.day) : null;
  const words = n ? t('friendInviteDaily', { n, result }) : t('friendInvite', { result });
  return `${words}\n${friendLink(c)}`;
}
