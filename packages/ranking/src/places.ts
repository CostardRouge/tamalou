import type { PlayerId } from '@tamalou/shared';

// A ranked game's final order (ADR-0029): the winners first, then the others by total (the lowest wins), equal
// totals sharing a place; a player who left and was away at the end is last, whatever their stand-in scored.

export interface FinalSeat {
  id: PlayerId;
  total: number;
  /** Left the table (away when the game ended): counted last. */
  away: boolean;
}

/** Each seat's place, 1 the best; tied seats share the better place. */
export function placesOf(seats: readonly FinalSeat[], winners: readonly PlayerId[]): Map<PlayerId, number> {
  const playing = seats.filter((s) => !s.away);
  const key = (s: FinalSeat) => (winners.includes(s.id) ? Number.NEGATIVE_INFINITY : s.total);
  const out = new Map<PlayerId, number>();
  for (const s of playing) out.set(s.id, 1 + playing.filter((o) => key(o) < key(s)).length);
  for (const s of seats) if (s.away) out.set(s.id, seats.length);
  return out;
}

/**
 * The player's place and the bots' from a ranked table's end (the player's seat first, then the bots' in the order
 * the game was opened with), as the ladder rates them.
 */
export function rankedPlaces(
  seats: readonly (FinalSeat & { kind: 'human' | 'bot' })[],
  winners: readonly PlayerId[],
): { place: number; botPlaces: number[] } {
  const places = placesOf(seats, winners);
  const human = seats.find((s) => s.kind === 'human');
  return {
    place: (human && places.get(human.id)) || seats.length,
    botPlaces: seats.filter((s) => s.kind === 'bot').map((s) => places.get(s.id) ?? 1),
  };
}
