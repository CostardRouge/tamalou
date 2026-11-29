import { challengeSeating } from '@tamalou/room';
import { type DailyChallenge, dailyChallenge, dayNumber, localDay, readStripCode, stripEmoji } from '@tamalou/shared';
import { HUMAN_ID, LocalConnection } from '../connection/local.ts';
import { getSettings } from '../feedback/settings.ts';
import { PACE_FACTOR } from '../game/pace.ts';
import { currentLang, ordinal, plural, t } from '../i18n/index.ts';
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

/** The day's table, seated as challengeSeating says (so every device deals the same game), under this name. */
export function newDailyGame(c: DailyChallenge, name: string): LocalConnection {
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

/** The address that opens the game on the day's challenge (`#jour`), from this page's own folder. */
export function dailyLink(): string {
  const loc = globalThis.location;
  return loc ? `${loc.origin}${loc.pathname}#jour` : '#jour';
}

/** «4 points · 1er sur 4», and how my Tamalou went if I called one. */
export function resultLine(g: PlayedGame): string {
  const parts = [plural('dailyPoints', g.total), t('dailyPlace', { place: ordinal(g.place), players: g.players })];
  if (g.called > 0) parts.push(t(g.made > 0 ? 'dailyMade' : 'dailyFailed'));
  return parts.join(' · ');
}

/** What «Partager» sends: the day's number, my result, my moves as squares and the link. */
export function shareText(g: PlayedGame, number: number, link = dailyLink()): string {
  const strip = stripEmoji(readStripCode(g.strip) ?? []);
  return [t('dailyShareHead', { n: number }), resultLine(g), strip, link].filter(Boolean).join('\n');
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
  return new Intl.DateTimeFormat(currentLang(), { weekday: 'long', day: 'numeric', month: 'long' }).format(date);
}

/** How long until the next challenge (the device's midnight), as «7 h 12». */
export function untilTomorrow(now = new Date()): string {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const minutes = Math.max(1, Math.ceil((next.getTime() - now.getTime()) / 60_000));
  return t('dailyIn', { h: Math.floor(minutes / 60), m: String(minutes % 60).padStart(2, '0') });
}
