import { MAX_PLAYERS, MIN_PLAYERS } from '@tamalou/engine';
import { language, PRESETS, parseRules, READY_LANGS, rulesFromPreset } from '@tamalou/shared';
import { describe, expect, it } from 'vitest';
import { link, pageBody, pageHead } from '../build/pages.ts';
import { sitemapXml } from '../build/seo.ts';
import { PAGES, rulesDir, SITE_URL } from '../build/site.ts';
import { LANDING } from '../src/landing/text/index.ts';
import { classicPoints } from '../src/rulebook/markup.ts';
import { frenchSpaces } from '../src/rulebook/text/fr.ts';
import { RULEBOOK } from '../src/rulebook/text/index.ts';

// The rules page (docs/plans/marketing.md, A2): one per ready language, every word in the static HTML, linked from
// every static page, listed for crawlers, and telling the Classique rules as the RuleSet's defaults have them.

const rulesPages = PAGES.filter((p) => p.kind === 'rules');

/** Every string of a dictionary, nested ones included. */
const strings = (v: unknown): string[] =>
  typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [];

describe('the rules page', () => {
  it('exists in every ready language, each naming all the others', () => {
    expect(rulesPages.map((p) => p.lang)).toEqual(READY_LANGS);
    expect(rulesPages.map((p) => p.path)).toEqual([
      'regles/',
      'en/rules/',
      'es/reglas/',
      'it/regole/',
      'pt/regras/',
      'de/regeln/',
      'ja/rules/',
      'zh-hans/rules/',
      'zh-hant/rules/',
    ]);
    for (const page of rulesPages) {
      expect(page.path).toBe(rulesDir(page.lang));
      const head = pageHead(page, SITE_URL);
      expect(head).toContain(`<link rel="canonical" href="${SITE_URL}${page.path}" />`);
      for (const other of rulesPages)
        expect(head).toContain(`hreflang="${language(other.lang).hreflang}" href="${SITE_URL}${other.path}"`);
      expect(head).toContain(`hreflang="x-default" href="${SITE_URL}regles/"`);
      expect(head).toContain(`<title>${RULEBOOK[page.lang].title}</title>`);
      expect(head).not.toContain('noindex');
    }
    const xml = sitemapXml(SITE_URL, '2026-11-30');
    for (const page of rulesPages) expect(xml).toContain(`<loc>${SITE_URL}${page.path}</loc>`);
  });

  it('writes every word into its HTML, with the game a link away', () => {
    for (const page of rulesPages) {
      const t = RULEBOOK[page.lang];
      const body = pageBody(page);
      const cards = new Set(t.powers.flatMap((w) => w.cards));
      for (const w of strings(t).filter((w) => w !== t.title && w !== t.description && !cards.has(w)))
        expect(body, `${page.lang}: ${w}`).toContain(w);
      expect(body).toContain(`href="${link(page, 'play/')}"`);
      expect(body).not.toMatch(/href="\/[^/]/);
      // Each card is named in words before the script draws it.
      expect(body).toContain('data-card="K-H" role="img" aria-label="');
    }
  });

  it('is linked from every static page, and links back to its home page', () => {
    for (const page of PAGES.filter((p) => p.kind === 'home' || p.kind === 'rules' || p.kind === 'legal')) {
      const rules = rulesPages.find((p) => p.lang === page.lang);
      expect(pageBody(page), page.file).toContain(
        `<a href="${link(page, rules?.path ?? '')}">${LANDING[page.lang].footRules}</a>`,
      );
    }
    for (const page of PAGES.filter((p) => p.kind === 'home'))
      expect(pageBody(page), page.file).toContain(`href="${link(page, rulesDir(page.lang))}"`);
    const fr = rulesPages[0];
    if (!fr) throw new Error('page missing');
    expect(pageBody(fr)).toContain('href="../#manche"');
  });

  it('tells the Classique rules as the RuleSet has them', () => {
    const r = parseRules({});
    expect([MIN_PLAYERS, MAX_PLAYERS]).toEqual([2, 10]);
    expect([r.deck.count, r.deck.jokers, r.values.byRank.JOKER]).toEqual([1, false, -1]);
    expect(classicPoints('A', 'S')).toBe(1);
    expect(classicPoints('7', 'D')).toBe(7);
    for (const rank of ['J', 'Q'] as const) expect(classicPoints(rank, 'H')).toBe(10);
    expect([
      classicPoints('K', 'C'),
      classicPoints('K', 'S'),
      classicPoints('K', 'H'),
      classicPoints('K', 'D'),
    ]).toEqual([10, 10, 0, 0]);
    expect(r.hand).toMatchObject({ size: 4, columns: 2, initialPeek: { mode: 'fixed', count: 2, slots: [2, 3] } });
    expect(r.powers.activation).toBe('drawPile');
    expect(r.powers.byRank).toMatchObject({
      A: 'none',
      '2': 'none',
      '6': 'none',
      '7': 'peekOwn',
      '8': 'peekOwn',
      '9': 'peekOther',
      '10': 'peekOther',
      J: 'blindSwap',
      Q: 'peekThenSwap',
      K: 'none',
    });
    expect(r.discardPickup.mustSwap).toBe(true);
    expect(r.quickDiscard).toMatchObject({
      enabled: true,
      penaltyCards: 1,
      allowOpponentCards: true,
      onDealtCard: false,
    });
    expect(r.tamalou).toMatchObject({
      timing: 'startOfTurn',
      lockCallerCards: true,
      onTie: 'made',
      failPenalty: { mode: 'add', amount: 10 },
      winBonus: 'none',
      minTurnsBeforeCall: 0,
    });
    expect(r.round.emptyHand).toBe('callsTamalou');
    expect(r.gameEnd).toMatchObject({ mode: 'threshold', threshold: 100, thresholdEnd: 'lastStanding' });
    // The presets the page names, and what it says of them.
    expect(PRESETS.map((p) => p.id)).toEqual(['classic', 'quick', 'beginner']);
    expect(rulesFromPreset('quick').gameEnd).toMatchObject({ threshold: 50, thresholdEnd: 'firstElimination' });
    expect(rulesFromPreset('beginner').assist.showKnownCards).toBe(true);
  });

  it('spaces French punctuation without a plain space', () => {
    expect(frenchSpaces('« Tamalou ! » : oui ; non ?')).toBe('« Tamalou ! » : oui ; non ?');
    expect(RULEBOOK.fr.callTitle).toBe('Annoncer « Tamalou ! »');
    expect(JSON.stringify(RULEBOOK.fr)).not.toMatch(/ [:;!?»]|« /);
  });
});
