import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { language, READY_LANGS } from '@tamalou/shared';
import { describe, expect, it } from 'vitest';
import { inputs, link, pageBody, pageHead } from '../build/pages.ts';
import { CONTACT, OG_IMAGES, PAGES, PLAY_PATH, pageOf, SITE_URL, siteUrl, toRoot, versionsOf } from '../build/site.ts';
import { LANDING } from '../src/landing/text/index.ts';
import { LEGAL } from '../src/legal/text/index.ts';

// The site's pages (ADR-0017): every page has its shell, the home pages carry their words in the static HTML, links
// stay relative (the same build serves a domain's root and GitHub Pages' /tamalou/). The first round and the quiz have
// their own tests (landing.test.ts).

const root = resolve(import.meta.dirname, '..');
const home = PAGES.find((p) => p.file === 'index.html');
const homeEn = PAGES.find((p) => p.file === 'en/index.html');
const play = PAGES.find((p) => p.kind === 'play');

describe('pages', () => {
  it('has a shell with both placeholders for every page, and an input for Vite', () => {
    for (const page of PAGES) {
      const shell = readFileSync(resolve(root, page.file), 'utf8');
      expect(shell, page.file).toContain('<!-- page:head -->');
      if (page.kind !== 'play') expect(shell, page.file).toContain('<!-- page:body -->');
      expect(shell, page.file).toMatch(/<html lang="[^"]+">/);
      expect(pageOf(page.file)).toBe(page);
    }
    expect(Object.values(inputs(root)).every((f) => existsSync(f))).toBe(true);
  });

  it('links relatively from any folder', () => {
    if (!home || !homeEn || !play) throw new Error('pages missing');
    expect(toRoot(home)).toBe('');
    expect(toRoot(homeEn)).toBe('../');
    expect(link(home, '')).toBe('./');
    expect(link(home, PLAY_PATH)).toBe('play/');
    expect(link(homeEn, PLAY_PATH)).toBe('../play/');
    expect(link(homeEn, '')).toBe('../');
  });

  it('writes every word of the home page into its HTML', () => {
    for (const page of [home, homeEn]) {
      if (!page) throw new Error('page missing');
      const t = LANDING[page.lang];
      const body = pageBody(page);
      for (const text of [
        t.heroTitle,
        t.heroLead,
        t.peekTitle,
        t.peekText,
        t.quizTitle,
        t.quizSub,
        t.modesTitle,
        t.bandText,
      ])
        expect(body).toContain(text);
      for (const m of t.modes) expect(body).toContain(m.t);
      expect(body).toContain(`href="${link(page, PLAY_PATH)}"`);
      expect(body).not.toMatch(/href="\/[^/]/);
    }
  });

  it('gives every ready language its home page, rules and legal notice, each declaring all its versions both ways', () => {
    for (const kind of ['home', 'rules', 'legal'] as const)
      expect(PAGES.filter((p) => p.kind === kind).map((p) => p.lang)).toEqual(READY_LANGS);
    const declared = (head: string) =>
      [...head.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)" \/>/g)].map((m) => `${m[1]} ${m[2]}`);
    for (const page of PAGES.filter((p) => p.kind === 'home' || p.kind === 'rules' || p.kind === 'legal')) {
      const head = pageHead(page, SITE_URL);
      const versions = versionsOf(page);
      const fr = versions.find((v) => v.lang === 'fr');
      expect(declared(head), page.file).toEqual([
        ...versions.map((v) => `${language(v.lang).hreflang} ${SITE_URL}${v.path}`),
        `x-default ${SITE_URL}${fr?.path}`,
      ]);
      // Each version it names names it back.
      for (const v of versions)
        expect(declared(pageHead(v, SITE_URL))).toContain(`${language(page.lang).hreflang} ${SITE_URL}${page.path}`);
      expect(head).toContain(`<meta property="og:locale" content="${language(page.lang).ogLocale}" />`);
      expect(head).toContain(`content="${SITE_URL}${OG_IMAGES[page.lang].path}"`);
      // The language menu lists every version, each named in itself, the page's own marked as current.
      const body = pageBody(page);
      for (const v of versions)
        expect(body).toContain(
          `hreflang="${language(v.lang).hreflang}" lang="${language(v.lang).html}" data-lang="${v.lang}"`,
        );
      expect(body).toContain(`aria-current="page">${language(page.lang).name}</a>`);
    }
    const game = PAGES.find((p) => p.kind === 'play');
    if (game) expect(versionsOf(game)).toEqual([]);
  });

  it('names the other language and the canonical address in the head', () => {
    if (!home || !play) throw new Error('pages missing');
    const head = pageHead(home, SITE_URL);
    expect(head).toContain(`<link rel="canonical" href="${SITE_URL}" />`);
    expect(head).toContain(`hreflang="en" href="${SITE_URL}en/"`);
    expect(head).toContain(`hreflang="x-default" href="${SITE_URL}"`);
    // Old room and rules links, and an app installed when the game was at the root, land on the game.
    expect(head).toContain('location.replace("play/"+h)');
    const game = pageHead(play, SITE_URL);
    expect(game).toContain('noindex');
    expect(game).not.toContain('location.replace');
  });

  it('sends the game’s old address, jouer/, on to play/ with its room or rules link', () => {
    const old = PAGES.find((p) => p.kind === 'moved');
    if (!old) throw new Error('page missing');
    expect(old.path).toBe('jouer/');
    const head = pageHead(old, SITE_URL);
    expect(head).toContain('noindex');
    expect(head).toContain('content="0; url=../play/"');
    expect(head).toContain('location.replace("../play/"+location.search+location.hash)');
    expect(pageBody(old)).toContain('href="../play/"');
  });

  it('reads the canonical address from the build', () => {
    expect(siteUrl({})).toBe(SITE_URL);
    expect(siteUrl({ VITE_SITE_URL: 'https://example.org/tamalou' })).toBe('https://example.org/tamalou/');
    expect(siteUrl({ VITE_SITE_URL: 'javascript:alert(1)' })).toBe(SITE_URL);
  });

  it('sends an installed app on to the game only when it was just launched, so the game can link back', () => {
    if (!home) throw new Error('pages missing');
    const head = pageHead(home, SITE_URL);
    const script = /<script>(.*?)<\/script>/.exec(head)?.[1] ?? '';
    expect(script).toContain("matchMedia('(display-mode: standalone)')");
    expect(script).toContain('!document.referrer&&');
    // Old room and rules links are sent on whatever the referrer.
    expect(script).toContain('/^#(room|rules)=/.test(h)||');
  });

  it('writes the legal notice in both languages, linked from every static page', () => {
    for (const page of PAGES.filter((p) => p.kind === 'legal')) {
      const t = LEGAL[page.lang];
      const body = pageBody(page);
      for (const title of [
        t.pubTitle,
        t.hostTitle,
        t.privTitle,
        t.roomsTitle,
        t.countTitle,
        t.rightsTitle,
        t.liabTitle,
      ])
        expect(body).toContain(title);
      expect(body).toContain(`mailto:${CONTACT}`);
      expect(body).not.toMatch(/\{(email|source|license)\}/);
      for (const state of ['on', 'off', 'signal', 'none']) expect(body).toContain(`data-when="${state}"`);
      expect(pageHead(page, SITE_URL)).toContain(`<link rel="canonical" href="${SITE_URL}${page.path}" />`);
    }
    for (const page of PAGES.filter((p) => p.kind === 'home' || p.kind === 'rules' || p.kind === 'legal')) {
      const legal = PAGES.find((p) => p.kind === 'legal' && p.lang === page.lang);
      expect(pageBody(page)).toContain(`href="${link(page, legal?.path ?? '')}">${LANDING[page.lang].footLegal}</a>`);
    }
  });

  it('measures only what the legal notice lists', () => {
    // Every event the code sends. A new one is described in every src/legal/text/<code>.ts (count2) before it joins this list.
    const sent = new Set<string>();
    const walk = (dir: string) => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const f = resolve(dir, e.name);
        if (e.isDirectory()) walk(f);
        else for (const m of readFileSync(f, 'utf8').matchAll(/trackEvent\('([\w-]+)'/g)) sent.add(m[1] ?? '');
      }
    };
    walk(resolve(root, 'src'));
    expect([...sent].sort()).toEqual([
      'app-installed',
      'game-over',
      'game-started',
      'lesson-finished',
      'play-opened',
      'quiz-answered',
      'room-created',
      'rules-shared',
      'tutorial-finished',
    ]);
    expect(LEGAL.fr.count2).toContain('une installation');
    expect(LEGAL.fr.count2).toContain('une leçon réussie');
    expect(LEGAL.fr.count2).toContain('le passage d’une page du site au jeu');
    expect(LEGAL.en.count2).toContain('a lesson passed');
    expect(LEGAL.en.count3).toContain('a room’s code');
  });
});
