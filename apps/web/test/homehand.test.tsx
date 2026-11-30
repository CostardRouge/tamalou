// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Hand, type HandCard } from '../src/home/Hand.tsx';

// The launch screen's hand (home/Hand.tsx, ADR-0033): every card reachable, the top one first, cut by a swipe, the
// dots or the arrow keys.

afterEach(cleanup);

const card = (id: string, act: string, onAct = () => {}): HandCard => ({
  id,
  tone: 'plain',
  icon: 'M0 0',
  kicker: id,
  title: `Carte ${id}`,
  act,
  onAct,
});
const tops = () =>
  [...document.querySelectorAll('.fan-card')]
    .filter((el) => !el.classList.contains('fan-behind'))
    .map((el) => el.getAttribute('data-offer'));

describe('the hand', () => {
  it('lists every card, the first on top, and plays any of them from its button', () => {
    const again = vi.fn();
    render(<Hand cards={[card('daily', 'Jouer le défi'), card('again', 'Rejouer', again)]} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(tops()).toEqual(['daily']);
    fireEvent.click(screen.getByRole('button', { name: 'Rejouer' }));
    expect(again).toHaveBeenCalledOnce();
  });

  it('is cut by a sideways swipe, both ways, and the click that ends the swipe does nothing more', () => {
    render(<Hand cards={[card('a', 'A'), card('b', 'B'), card('c', 'C')]} />);
    const list = document.querySelector('.fan-cards') as HTMLElement;
    fireEvent.pointerDown(list, { clientX: 200, clientY: 100 });
    fireEvent.pointerUp(list, { clientX: 100, clientY: 110 });
    fireEvent.click(document.querySelector('[data-offer="a"]') as HTMLElement);
    expect(tops()).toEqual(['b']);
    fireEvent.pointerDown(list, { clientX: 100, clientY: 100 });
    fireEvent.pointerUp(list, { clientX: 220, clientY: 100 });
    expect(tops()).toEqual(['a']);
    // A small move is a touch, not a swipe; a scroll goes up and down.
    fireEvent.pointerDown(list, { clientX: 100, clientY: 100 });
    fireEvent.pointerUp(list, { clientX: 80, clientY: 300 });
    expect(tops()).toEqual(['a']);
  });

  it('brings a card up from a touch on it, a dot, an arrow key or the focus on its button', () => {
    render(<Hand cards={[card('a', 'A'), card('b', 'B'), card('c', 'C')]} />);
    fireEvent.click(document.querySelector('[data-offer="c"]') as HTMLElement);
    expect(tops()).toEqual(['c']);
    fireEvent.click(screen.getByRole('button', { name: 'Carte 2 sur 3' }));
    expect(tops()).toEqual(['b']);
    expect(screen.getByRole('button', { name: 'Carte 2 sur 3' }).getAttribute('aria-current')).toBe('true');
    fireEvent.keyDown(document.querySelector('.fan-cards') as HTMLElement, { key: 'ArrowRight' });
    expect(tops()).toEqual(['c']);
    fireEvent.focus(screen.getByRole('button', { name: 'A' }));
    expect(tops()).toEqual(['a']);
  });

  it('shows no dots for a single card, and nothing at all for none', () => {
    const { rerender } = render(<Hand cards={[card('a', 'A')]} />);
    expect(screen.queryByRole('button', { name: /sur/ })).toBeNull();
    rerender(<Hand cards={[]} />);
    expect(document.querySelector('.fan')).toBeNull();
  });
});
