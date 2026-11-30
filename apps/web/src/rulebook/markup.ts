import { cardValue } from '@tamalou/engine';
import { parseRules, type Rank, type ReadyLang, type Suit } from '@tamalou/shared';
import { footer, type HomeLinks, header } from '../landing/markup.ts';
import { LANDING } from '../landing/text/index.ts';
import { cardWords } from '../landing/words.ts';
import { RULEBOOK } from './text/index.ts';

/**
 * The rules page's markup, written at build time into each language's rules folder (build/site.ts `rulesDir`,
 * build/pages.ts, ADR-0017): every word is in the static HTML, for search engines and for a reader without JavaScript. The cards are boxes (`data-card`) named
 * in words; the script (main.tsx) draws them with the card theme (ADR-0007), as the home page's quiz does. The points
 * under the cards are the Classique rules' own (the RuleSet's defaults), never typed here. Pure strings, no DOM.
 */

type Lang = ReadyLang;

/** The sections' anchors (they show in a shared address): French words on the French page, English ones elsewhere. */
const IDS = {
  fr: [
    'but',
    'mise-en-place',
    'valeurs',
    'tour',
    'pouvoirs',
    'defausse-rapide',
    'tamalou',
    'decompte',
    'variantes',
    'questions',
  ],
  other: ['goal', 'setup', 'values', 'turn', 'powers', 'quick-discard', 'tamalou', 'scoring', 'variants', 'questions'],
};

const RULES = parseRules({});

/** A card's points in the Classique rules, as the engine counts them. */
export const classicPoints = (rank: Rank, suit: Suit): number => cardValue({ rank, suit }, RULES);

const parse = (spec: string) => {
  const [rank, suit] = spec.split('-') as [Rank, Suit];
  return { rank, suit };
};

/** One card: its name in words, drawn by the script; 'back' is a face-down card. */
function card(lang: Lang, spec: string): string {
  const label = spec === 'back' ? RULEBOOK[lang].back : cardWords(LANDING[lang], parse(spec));
  return `<div class="rb-card" data-card="${spec}" role="img" aria-label="${label}"><span>${label}</span></div>`;
}

const row = (lang: Lang, specs: string[], cls = '') =>
  `<div class="rb-row${cls ? ` ${cls}` : ''}">${specs.map((s) => (s === '→' ? '<span class="rb-arrow" aria-hidden="true">→</span>' : card(lang, s))).join('')}</div>`;

const figure = (body: string, caption: string) =>
  `<figure class="rb-fig">${body}<figcaption>${caption}</figcaption></figure>`;

export function rulebookBody(lang: Lang, links: HomeLinks & { home: string }): string {
  const t = RULEBOOK[lang];
  const [goal, setup, values, turn, powers, quick, call, score, variants, faq] = lang === 'fr' ? IDS.fr : IDS.other;
  const p = (s: string) => `<p>${s}</p>`;
  const valueCards = ['A-S', '5-H', '10-C', 'J-D', 'Q-S', 'K-C', 'K-H'];
  const sections: Array<[string | undefined, string, string]> = [
    [goal, t.goalTitle, p(t.goal)],
    [
      setup,
      t.setupTitle,
      p(t.setup1) +
        p(t.setup2) +
        figure(
          `<div class="rb-grid">${['back', 'back', '6-H', '2-C'].map((s) => card(lang, s)).join('')}</div>`,
          t.setupFig,
        ),
    ],
    [
      values,
      t.valuesTitle,
      p(t.values1) +
        figure(
          `<ul class="rb-values">${valueCards
            .map((s) => {
              const c = parse(s);
              return `<li>${card(lang, s)}<span class="rb-value">${classicPoints(c.rank, c.suit)}</span></li>`;
            })
            .join('')}</ul>`,
          t.valuesFig,
        ) +
        p(t.values2),
    ],
    [turn, t.turnTitle, p(t.turn1) + p(t.turn2) + p(t.turn3) + figure(row(lang, ['2-H', '→', 'Q-C']), t.turnFig)],
    [
      powers,
      t.powersTitle,
      p(t.powers1) +
        `<ul class="rb-powers">${t.powers
          .map((w) => `<li>${row(lang, w.cards, 'rb-row-sm')}<div><h3>${w.t}</h3><p>${w.p}</p></div></li>`)
          .join('')}</ul>`,
    ],
    [
      quick,
      t.quickTitle,
      p(t.quick1) + figure(row(lang, ['8-D', '8-S']), t.quickFig) + p(t.quick2) + p(t.quick3) + p(t.quick4),
    ],
    [call, t.callTitle, p(t.call1) + p(t.call2) + figure(row(lang, ['K-H', 'A-C']), t.callFig) + p(t.call3)],
    [score, t.scoreTitle, p(t.score1) + p(t.score2) + p(t.score3) + p(t.score4)],
    [
      variants,
      t.variantsTitle,
      `${p(t.variants1)}<ul class="rb-list">${t.variants.map((v) => `<li>${v}</li>`).join('')}</ul>${p(t.variants2)}`,
    ],
    [
      faq,
      t.faqTitle,
      t.faq.map((f) => `<details class="rb-faq"><summary>${f.q}</summary><p>${f.a}</p></details>`).join(''),
    ],
  ];
  const cta = `<div class="rb-cta"><a class="btn btn-a" href="${links.play}">${t.playNow}</a><a class="btn btn-ghost" href="${links.home}#manche">${t.learn}</a></div>`;
  return `${header(lang, { ...links, rules: undefined }, false)}
<main class="rulebook wrap" data-lang="${lang}">
<p class="eyebrow">${t.eyebrow}</p>
<h1 class="h1">${t.h1}</h1>
<p class="lead">${t.lead}</p>
${cta}
<p class="rb-note">${t.playNote}</p>
<aside class="rb-brief" aria-labelledby="rb-brief">
<h2 id="rb-brief">${t.briefTitle}</h2>
<ol>${t.brief.map((b) => `<li>${b}</li>`).join('')}</ol>
</aside>
<nav class="toc" aria-label="${t.tocAria}"><ul>${sections.map(([id, title]) => `<li><a href="#${id}">${title}</a></li>`).join('')}</ul></nav>
${sections.map(([id, title, body]) => `<section id="${id}">\n<h2>${title}</h2>\n${body}\n</section>`).join('\n')}
<div class="band">
<div>
<h2 class="h2">${t.bandTitle}</h2>
<p>${t.bandText}</p>
</div>
<a class="btn btn-light" href="${links.play}">${t.bandPlay}</a>
</div>
</main>
${footer(lang, links)}`;
}
