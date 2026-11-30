import { relative } from 'node:path';
import { language } from '@tamalou/shared';
import type { Plugin } from 'vite';
import { homeBody } from '../src/landing/markup.ts';
import { LANDING } from '../src/landing/text/index.ts';
import { legalBody } from '../src/legal/markup.ts';
import { LEGAL } from '../src/legal/text/index.ts';
import { rulebookBody } from '../src/rulebook/markup.ts';
import { RULEBOOK } from '../src/rulebook/text/index.ts';
import { type AnalyticsConfig, analyticsConfig, analyticsTag } from './analytics.ts';
import { notFoundScript } from './notfound.ts';
import {
  APP,
  AUTHOR,
  CONTACT,
  LICENSE_URL,
  manifestFile,
  OG_IMAGES,
  PAGES,
  type Page,
  PLAY_PATH,
  pageOf,
  SOURCE_URL,
  siteUrl,
  THEME,
  toRoot,
  versionsOf,
} from './site.ts';

/**
 * Fills each page's shell (ADR-0017): the head (title, description, canonical address, languages, icons, manifest,
 * audience measurement's settings, ADR-0018) and, for the static pages, the body, written from build/site.ts and the dictionaries. Runs after Vite's own work on
 * the HTML, so what it writes is left exactly as written: relative links that work at a domain's root and under
 * GitHub Pages' /tamalou/ alike.
 */

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** The address of a page from another one: relative, and never empty (an empty href is the page itself). */
export const link = (from: Page, path: string) => `${toRoot(from)}${path}` || './';

const PLAY_HEAD = {
  title: 'Tamalou',
  description:
    'Le jeu de cartes Tamalou : quatre cartes, de la mémoire et du bluff. Seul contre des bots, à plusieurs sur un seul appareil, en ligne ou sur le réseau local.',
};

/**
 * Sends an old link to the game: a shared room or rules link from before the game moved off the root (`#room=…`,
 * `#rules=…`), and the app installed on a phone back then, whose start address is still the root. An installed app
 * is sent on only when it was just launched (no referrer): the game's own link to this page (HomeScreen.tsx) must
 * land here, in the installed window too. The script's body, written between its tags exactly as returned: the
 * content security policy names it by hash (build/security.ts).
 */
const redirectScript = (play: string) =>
  `(function(){var h=location.hash;if(/^#(room|rules)=/.test(h)||(!document.referrer&&window.matchMedia&&matchMedia('(display-mode: standalone)').matches))location.replace(${JSON.stringify(play)}+h)})()`;

/** The game's old address (jouer/, until the owner asked for play/): it forwards everything, the room or rules
 * fragment included, before anything is drawn. The script's body, named by hash like the one above. */
const movedScript = (to: string) => `location.replace(${JSON.stringify(to)}+location.search+location.hash)`;

const moved = (to: string) =>
  `<meta http-equiv="refresh" content="0; url=${to}" />\n    <script>${movedScript(to)}</script>`;

/** Every inline script the pages write, the 404 page's included, as the policy's hashes must name them (build/security.ts). */
export function inlineScripts(): string[] {
  return [
    ...PAGES.flatMap((page) => {
      if (page.kind === 'home') return [redirectScript(link(page, PLAY_PATH))];
      if (page.kind === 'moved') return [movedScript(link(page, PLAY_PATH))];
      return [];
    }),
    notFoundScript(),
  ];
}

const headText = (page: Page) => {
  if (page.kind === 'home') return LANDING[page.lang];
  if (page.kind === 'rules') return RULEBOOK[page.lang];
  if (page.kind === 'legal') return { ...LEGAL[page.lang], title: `${LEGAL[page.lang].title} — Tamalou` };
  return PLAY_HEAD;
};

export function pageHead(page: Page, site: string, analytics: AnalyticsConfig | null = null): string {
  const root = toRoot(page);
  const t = headText(page);
  const lines = [`<title>${t.title}</title>`, `<meta name="description" content="${esc(t.description)}" />`];
  if (page.kind === 'play' || page.kind === 'moved') {
    // The home pages carry the words; the game screen is not a page to find.
    lines.push('<meta name="robots" content="noindex" />');
    if (page.kind === 'moved') lines.push(moved(link(page, PLAY_PATH)));
  } else {
    lines.push(
      `<link rel="canonical" href="${site}${page.path}" />`,
      // What build/seo.ts writes at the root, from any folder.
      `<link rel="sitemap" type="application/xml" href="${root}sitemap.xml" />`,
      `<link rel="alternate" type="text/markdown" href="${root}llms.txt" title="Tamalou in Markdown" />`,
    );
    // Every version of the page, itself included, and the French one for a visitor whose language has none.
    const versions = versionsOf(page);
    lines.push(
      ...versions.map(
        (v) => `<link rel="alternate" hreflang="${language(v.lang).hreflang}" href="${site}${v.path}" />`,
      ),
      `<link rel="alternate" hreflang="x-default" href="${site}${versions.find((v) => v.lang === 'fr')?.path ?? ''}" />`,
    );
    // The link preview: the language's card (C17), with its size so unfurlers lay it out before fetching it.
    const card = OG_IMAGES[page.lang];
    lines.push(
      '<meta property="og:type" content="website" />',
      '<meta property="og:site_name" content="Tamalou" />',
      `<meta property="og:title" content="${esc(t.title)}" />`,
      `<meta property="og:description" content="${esc(t.description)}" />`,
      `<meta property="og:url" content="${site}${page.path}" />`,
      `<meta property="og:locale" content="${language(page.lang).ogLocale}" />`,
      ...versionsOf(page)
        .filter((v) => v.lang !== page.lang)
        .map((v) => `<meta property="og:locale:alternate" content="${language(v.lang).ogLocale}" />`),
      `<meta property="og:image" content="${site}${card.path}" />`,
      '<meta property="og:image:type" content="image/png" />',
      `<meta property="og:image:width" content="${card.width}" />`,
      `<meta property="og:image:height" content="${card.height}" />`,
      `<meta property="og:image:alt" content="${esc(card.alt)}" />`,
      '<meta name="twitter:card" content="summary_large_image" />',
      `<meta name="twitter:image" content="${site}${card.path}" />`,
      `<meta name="twitter:image:alt" content="${esc(card.alt)}" />`,
    );
  }
  lines.push(
    `<meta name="theme-color" content="${THEME.bg.light}" media="(prefers-color-scheme: light)" />`,
    `<meta name="theme-color" content="${THEME.bg.dark}" media="(prefers-color-scheme: dark)" />`,
    // The installed game on iPhone and iPad: the name under the icon, a window of its own, the status bar in its colours.
    `<meta name="apple-mobile-web-app-title" content="${APP.name}" />`,
    '<meta name="mobile-web-app-capable" content="yes" />',
    '<meta name="apple-mobile-web-app-status-bar-style" content="default" />',
    `<link rel="icon" href="${root}icon.svg" type="image/svg+xml" />`,
    `<link rel="icon" href="${root}favicon-32.png" sizes="32x32" type="image/png" />`,
    `<link rel="icon" href="${root}favicon-16.png" sizes="16x16" type="image/png" />`,
    `<link rel="apple-touch-icon" href="${root}apple-touch-icon.png" />`,
    // The installed app's words in the page's language; the game swaps it for the language on screen (src/pwa.ts).
    `<link rel="manifest" href="${root}${manifestFile(page.lang)}" />`,
  );
  if (page.kind === 'home') lines.push(`<script>${redirectScript(link(page, PLAY_PATH))}</script>`);
  if (analytics) lines.push(analyticsTag(analytics, page.path));
  return lines.join('\n    ');
}

export function pageBody(page: Page): string {
  if (page.kind === 'play') return '';
  if (page.kind === 'moved') return `<p class="wrap"><a href="${link(page, PLAY_PATH)}">Tamalou</a></p>`;
  const home = PAGES.find((p) => p.kind === 'home' && p.lang === page.lang);
  const legal = PAGES.find((p) => p.kind === 'legal' && p.lang === page.lang);
  const rules = PAGES.find((p) => p.kind === 'rules' && p.lang === page.lang);
  const rulesLink = link(page, rules?.path ?? '');
  const links = {
    home: link(page, home?.path ?? ''),
    play: link(page, PLAY_PATH),
    rules: rulesLink,
    versions: versionsOf(page).map((v) => ({ lang: v.lang, href: link(page, v.path) })),
    source: SOURCE_URL,
    author: AUTHOR,
    footer: [
      `<a href="${rulesLink}">${LANDING[page.lang].footRules}</a>`,
      `<a href="${link(page, legal?.path ?? '')}">${LANDING[page.lang].footLegal}</a>`,
    ],
  };
  if (page.kind === 'rules') return rulebookBody(page.lang, links);
  if (page.kind === 'legal') return legalBody(page.lang, { ...links, email: CONTACT, license: LICENSE_URL });
  return homeBody(page.lang, links);
}

export function pages(): Plugin {
  let root = '';
  let site = '';
  let analytics: AnalyticsConfig | null = null;
  return {
    name: 'tamalou-pages',
    configResolved(config) {
      root = config.root;
      site = siteUrl(config.env);
      analytics = analyticsConfig(config.env, { production: config.isProduction, url: site });
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const page = pageOf(relative(root, ctx.filename));
        if (!page) throw new Error(`No page in build/site.ts for ${ctx.filename}`);
        return html
          .replace(/<html lang="[^"]*">/, `<html lang="${language(page.lang).html}">`)
          .replace('<!-- page:head -->', pageHead(page, site, analytics))
          .replace('<!-- page:body -->', pageBody(page));
      },
    },
  };
}

/** Vite's inputs: every page of build/site.ts. */
export const inputs = (root: string) =>
  Object.fromEntries(PAGES.map((p) => [p.path.replace(/\/$/, '').replaceAll('/', '-') || 'home', `${root}/${p.file}`]));
