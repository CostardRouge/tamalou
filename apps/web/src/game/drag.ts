import type { Action, PlayerView, SlotRef } from '@tamalou/shared';
import type { Key } from '../i18n/index.ts';
import { type Place, slotPlace } from './flights.ts';
import type { Interaction } from './interaction.ts';

// Everything by hand (the owner's design D, "physique souple", and design C of the quick discard, 2026-10-17): what
// a card picked up can be dropped on, and what each drop does. Derived from the legal moves like every touch
// (interaction.ts): a drop the engine would refuse is never offered. Taps and buttons keep working; dragging is a
// second way to play the same moves.

export type DragSource = { kind: 'deck' } | { kind: 'discard' } | { kind: 'drawn' } | { kind: 'slot'; ref: SlotRef };

export interface Drop {
  /** Where it lands: a card's place, or `zone:mine` (anywhere in my grid's box). */
  place: Place;
  send: Action;
  /** Sent once the first move is through: drawing onto one of my cards swaps it there. */
  followUp?: Action;
  /** What the question says when a drop could mean two things (`player` is named by the table). */
  label: { key: Key; n?: number; player?: string };
}

export const MY_ZONE: Place = 'zone:mine';

export function dropsFor(source: DragSource, ui: Interaction, view: PlayerView): Drop[] {
  const me = view.me;
  const mine = view.players.find((p) => p.id === me);
  const mySlots = mine ? mine.slots.filter((s) => s.filled).map((s) => s.slot) : [];
  const swapAfter = (send: Action, from: 'deck' | 'discard'): Drop[] => [
    ...mySlots.map(
      (slot): Drop => ({
        place: slotPlace({ player: me, slot }),
        send,
        followUp: { type: 'swap', by: me, slot },
        label: { key: from === 'deck' ? 'dropDrawSwap' : 'dropTakeSwap', n: slot + 1 },
      }),
    ),
    { place: MY_ZONE, send, label: { key: from === 'deck' ? 'dropDraw' : 'dropTake' } },
  ];
  switch (source.kind) {
    case 'deck': {
      const draw = ui.find('draw', (a) => a.from === 'deck');
      return draw ? swapAfter(draw, 'deck') : [];
    }
    case 'discard': {
      const take = ui.find('draw', (a) => a.from === 'discard');
      return take ? swapAfter(take, 'discard') : [];
    }
    case 'drawn': {
      const out: Drop[] = [];
      for (const slot of mySlots) {
        const swap = ui.find('swap', (a) => a.slot === slot);
        if (swap)
          out.push({ place: slotPlace({ player: me, slot }), send: swap, label: { key: 'dropSwap', n: slot + 1 } });
      }
      const discard = ui.find('discardDrawn');
      if (discard) out.push({ place: 'discard', send: discard, label: { key: 'dropDiscard' } });
      return out;
    }
    case 'slot': {
      const { ref } = source;
      const quick = ui.legal.find(
        (a) => a.type === 'quickDiscard' && a.target.player === ref.player && a.target.slot === ref.slot,
      );
      // An opponent's card I know (allowOpponentCards): onto the discard, and I give one of mine once it has gone.
      if (ref.player !== me) {
        return quick
          ? [{ place: 'discard', send: quick, label: { key: 'dropQuickOther', n: ref.slot + 1, player: ref.player } }]
          : [];
      }
      const out: Drop[] = [];
      // A card I owe: onto the slot my claim emptied.
      const give = ui.find('giveCard', (a) => a.slot === ref.slot);
      if (give && view.owedGive) {
        out.push({ place: slotPlace(view.owedGive.to), send: give, label: { key: 'dropGive', n: ref.slot + 1 } });
      }
      // My card onto the discard at my draw: the instinctive way to take the discard in its place (the owner's table,
      // 2026-12-20). When a quick discard is open too, the drop asks which one is meant (a wrong claim costs a card).
      const take = ui.find('draw', (a) => a.from === 'discard');
      if (take) {
        out.push({
          place: 'discard',
          send: take,
          followUp: { type: 'swap', by: me, slot: ref.slot },
          label: { key: 'dropTakeSwap', n: ref.slot + 1 },
        });
      }
      if (quick) out.push({ place: 'discard', send: quick, label: { key: 'dropQuick', n: ref.slot + 1 } });
      else {
        // During my own power: let it go, then the quick discard.
        const through = ui.quickThrough(ref.slot);
        if (through) {
          out.push({ place: 'discard', ...through, label: { key: 'dropQuick', n: ref.slot + 1 } });
        }
      }
      for (const a of ui.legal) {
        if (a.type !== 'usePower') continue;
        const [own, other] = a.targets;
        if (!own || !other || own.player !== me || own.slot !== ref.slot) continue;
        out.push({
          place: slotPlace(other),
          send: a,
          label: { key: 'dropBlind', n: other.slot + 1, player: other.player },
        });
      }
      return out;
    }
  }
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

const inside = (b: Box, x: number, y: number, pad: number) =>
  x >= b.x - pad && x <= b.x + b.w + pad && y >= b.y - pad && y <= b.y + b.h + pad;

const distance = (b: Box, x: number, y: number) => Math.hypot(b.x + b.w / 2 - x, b.y + b.h / 2 - y);

/**
 * The drop a release means: the card under the finger (a card wins over my grid's box; where cards overlap, in a line
 * that closes up or a fan, the one whose middle is nearest); when the finger is between
 * two cards, every card it is close to, so the table can ask; a quick flick towards the discard counts as a drop on
 * it ("un lancer rapide suffit").
 */
export function resolveDrop(
  drops: readonly Drop[],
  boxes: ReadonlyMap<Place, Box>,
  point: { x: number; y: number },
  velocity: { x: number; y: number },
): Drop[] {
  const hit = (pad: number) =>
    drops.filter(
      (d) => d.place !== MY_ZONE && boxes.get(d.place) && inside(boxes.get(d.place) as Box, point.x, point.y, pad),
    );
  const direct = hit(0);
  if (direct.length > 0) {
    const at = (d: Drop) => distance(boxes.get(d.place) as Box, point.x, point.y);
    const best = direct.reduce((b, d) => (at(d) < at(b) ? d : b));
    // Two moves on the same card (taking the discard or a quick discard onto it): the table asks.
    return direct.filter((d) => d.place === best.place);
  }
  const near = hit(22);
  if (near.length > 0) return near;
  const toDiscard = drops.find((d) => d.place === 'discard');
  const discard = boxes.get('discard');
  const speed = Math.hypot(velocity.x, velocity.y);
  if (toDiscard && discard && speed > 900) {
    const dx = discard.x + discard.w / 2 - point.x;
    const dy = discard.y + discard.h / 2 - point.y;
    const cos = (dx * velocity.x + dy * velocity.y) / (Math.hypot(dx, dy) * speed || 1);
    if (cos > 0.9) return drops.filter((d) => d.place === 'discard');
  }
  const zone = drops.find((d) => d.place === MY_ZONE);
  const zoneBox = boxes.get(MY_ZONE);
  if (zone && zoneBox && inside(zoneBox, point.x, point.y, 0)) return [zone];
  return [];
}
