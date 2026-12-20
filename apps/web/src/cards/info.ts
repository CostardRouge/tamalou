import type { Card } from '@tamalou/shared';
import { createContext, type ReactNode, useContext } from 'react';

// What a face-up card is worth in this game, drawn over its corner (the owner's table, 2026-12-20: «afficher le nombre
// de points et les pouvoirs sur les cartes»). The game provides it from the table's rules while the device's setting
// is on; anywhere else (the home page, the launch screen) there is none and a card shows its face alone. A card theme
// never draws it: it sits over any deck.

export type CardInfo = (card: Card) => ReactNode;

export const CardInfoContext = createContext<CardInfo | null>(null);
export const useCardInfo = () => useContext(CardInfoContext);
