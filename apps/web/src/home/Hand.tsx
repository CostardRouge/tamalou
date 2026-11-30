import { type KeyboardEvent, type ReactNode, type PointerEvent as RPointerEvent, useRef, useState } from 'react';
import { t } from '../i18n/index.ts';
import { cut, depth } from './offers.ts';

// The hand on the «Jouer» tab (the owner's picks on the 2026-11-30 canvas, ADR-0033): the games to play right now as
// cards held in a fan, the one on top offered first. A sideways swipe, a touch on a card behind, the dots or the arrow
// keys cut the hand: the top card flies off to the side and slips back under the others («la coupe», his pick among
// three animations), and the next one comes forward. Every card stays in the accessibility tree as a list item, so a
// screen reader and the Tab key reach every game; focusing a card behind brings it to the top.

export interface HandCard {
  id: string;
  /** The last game's card is filled with the accent; the others are plain. */
  tone: 'accent' | 'plain';
  /** An icon (a 24×24 path), or a small picture drawn by the card theme. */
  icon?: string;
  art?: ReactNode;
  kicker: string;
  title: string;
  text?: string;
  chips?: readonly string[];
  act: string;
  onAct: () => void;
}

/** How many cards show behind the top one; more stay in the hand, out of sight. */
const SHOWN = 3;
/** The fan: each card behind steps aside and turns about a pivot below the hand. */
const pose = (d: number) => `translateX(${Math.min(d, SHOWN) * 16}px) rotate(${Math.min(d, SHOWN) * 6}deg)`;
/** Where a card goes while it is cut: off to the left, turned, slightly raised. */
const AWAY = 'translate(-62%, -4%) rotate(-14deg)';
const CUT_MS = 640;
const SWIPE = 36;

const reducedMotion = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

export function Hand({ cards }: { cards: readonly HandCard[] }) {
  const ids = cards.map((c) => c.id).join(' ');
  const [state, setState] = useState({ ids, top: 0 });
  // A new set of cards (a game played, a lesson passed) starts the hand from its first card again.
  const top = state.ids === ids ? Math.min(state.top, Math.max(cards.length - 1, 0)) : 0;
  const els = useRef<(HTMLLIElement | null)[]>([]);
  const down = useRef<{ x: number; y: number } | null>(null);
  // A swipe ends with a click on whatever card is then under the finger: that click must not cut the hand again.
  const swiped = useRef(false);
  const count = cards.length;

  /** Puts card `to` on top; the card leaving the top (or arriving there, going back) is cut by hand. */
  const show = (to: number, dir: 1 | -1 = 1) => {
    if (to === top || count < 2) return;
    setState({ ids, top: to });
    if (reducedMotion()) return;
    // Forward: the old top card is cut to the back. Back: the card coming to the top is drawn from under the hand.
    const moving = els.current[dir > 0 ? top : to];
    const from = dir > 0 ? pose(0) : pose(depth(to, top, count));
    const end = dir > 0 ? pose(depth(top, to, count)) : pose(0);
    const [zFrom, zEnd] = dir > 0 ? [20, 0] : [0, 20];
    moving?.animate?.(
      [
        { transform: from, zIndex: zFrom },
        { transform: AWAY, zIndex: zFrom, offset: 0.45 },
        { transform: AWAY, zIndex: zEnd, offset: 0.5 },
        { transform: end, zIndex: zEnd },
      ],
      { duration: CUT_MS, easing: 'cubic-bezier(.45,.05,.3,1)' },
    );
  };
  const step = (dir: 1 | -1) => show(cut(top, dir, count), dir);

  const onPointerDown = (e: RPointerEvent) => {
    down.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: RPointerEvent) => {
    const from = down.current;
    down.current = null;
    if (!from) return;
    const dx = e.clientX - from.x;
    swiped.current = Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(e.clientY - from.y);
    if (swiped.current) step(dx < 0 ? 1 : -1);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
    else return;
    e.preventDefault();
  };

  if (!count) return null;
  return (
    <section className="fan" aria-label={t('handLabel')}>
      <ul
        className="fan-cards"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          down.current = null;
        }}
        onKeyDown={onKeyDown}
      >
        {cards.map((c, i) => {
          const d = depth(i, top, count);
          return (
            // biome-ignore lint/a11y/useKeyWithClickEvents: the keyboard reaches a card through its button (focus brings it up) and the arrow keys
            <li
              key={c.id}
              ref={(el) => {
                els.current[i] = el;
              }}
              className={`fan-card fan-${c.tone}${d ? ' fan-behind' : ''}${d > SHOWN ? ' fan-hidden' : ''}`}
              style={{ transform: pose(d), zIndex: 10 - Math.min(d, SHOWN + 1) }}
              data-offer={c.id}
              onClick={() => {
                if (swiped.current) swiped.current = false;
                else if (d) show(i, 1);
              }}
            >
              <div className="fan-head">
                {c.art ?? (
                  <span className="fan-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d={c.icon ?? ''} />
                    </svg>
                  </span>
                )}
                <p className="fan-kicker">{c.kicker}</p>
              </div>
              <h2 className="fan-title">{c.title}</h2>
              {c.text ? <p className="fan-text">{c.text}</p> : null}
              {c.chips?.length ? (
                <ul className="fan-chips">
                  {c.chips.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              ) : null}
              <button
                type="button"
                className="fan-act"
                onFocus={() => {
                  if (d) show(i, 1);
                }}
                onClick={(e) => {
                  // A card's button always plays it: a touch on the rest of a card behind only brings it up.
                  e.stopPropagation();
                  if (swiped.current) swiped.current = false;
                  else c.onAct();
                }}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 4.5v15l12-7.5z" />
                </svg>
                {c.act}
              </button>
            </li>
          );
        })}
      </ul>
      {count > 1 ? (
        <div className="fan-dots">
          {cards.map((c, i) => (
            <button
              key={c.id}
              type="button"
              className={i === top ? 'on' : ''}
              aria-label={t('handCardOf', { n: i + 1, total: count })}
              aria-current={i === top ? 'true' : undefined}
              onClick={() => show(i, depth(i, top, count) <= count / 2 ? 1 : -1)}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}
