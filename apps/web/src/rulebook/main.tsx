import '@fontsource-variable/bricolage-grotesque/opsz.css';
import '@fontsource-variable/figtree/wght.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import '../styles/tokens.css';
import '../styles/lang.css';
import '../styles/cards.css';
import '../landing/landing.css';
import './rulebook.css';
import type { Rank, Suit } from '@tamalou/shared';
import { createRoot } from 'react-dom/client';
import { startAnalytics, trackPage } from '../audience.ts';
import { CardView } from '../cards/CardView.tsx';
import { setLang } from '../i18n/index.ts';
import { pageLang, startLanguageMenu, trackPlayLinks } from '../landing/menu.ts';

// The rules page's script: the page's view, the header's language menu, and the cards. The words are already in the
// page (markup.ts); each card box, named there in words, is drawn here by the card theme (ADR-0007).

startAnalytics();
trackPage();

const lang = pageLang();
startLanguageMenu(lang);
trackPlayLinks('rules');
// The cards' letters follow the page (V D R, J Q K, B D K…), without changing the language the game remembers.
await setLang(lang, false);

let id = 0;
for (const box of document.querySelectorAll<HTMLElement>('[data-card]')) {
  const spec = box.dataset.card ?? 'back';
  const label = box.getAttribute('aria-label') ?? '';
  const [rank, suit] = spec.split('-') as [Rank, Suit];
  const card = spec === 'back' ? null : { id: id++, rank, suit, deck: 0 };
  // The card names itself now: the box steps aside so a screen reader hears it once.
  box.removeAttribute('role');
  box.removeAttribute('aria-label');
  box.classList.add('rb-drawn');
  createRoot(box).render(<CardView card={card} label={label} />);
}
