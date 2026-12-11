import { LESSONS } from '@tamalou/lessons';
import { language, type ReadyLang } from '@tamalou/shared/languages';
import { lessonHref, lessonsSection } from './lessons.ts';
import { LANDING } from './text/index.ts';

/**
 * The home page's markup, written at build time into index.html and en/index.html (build/pages.ts, ADR-0017): every
 * word is in the static HTML for search engines and for a visitor without JavaScript. The script (main.tsx) then
 * brings in what moves, into the boxes left here: the first round (#tutorial, whose static text is its first step) and
 * the hand quiz (#quiz), their cards drawn by the card theme like everywhere else (ADR-0007). Pure strings, no DOM,
 * no React: the Vite config imports it.
 */

type Lang = ReadyLang;

const ICONS: Record<string, string> = {
  bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M9 14h.01M15 14h.01"/>',
  phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M3 9l-1 3 1 3M21 9l1 3-1 3"/>',
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M8.5 15a5 5 0 0 1 7 0M10.5 17.5a2 2 0 0 1 3 0"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
};

const icon = (name: string) =>
  `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] ?? ''}</svg>`;

export interface HomeLinks {
  /** The game. */
  play: string;
  /** The rules page, from every static page but itself. */
  rules?: string | undefined;
  /** The same page in every language, this one included (build/site.ts `versionsOf`). */
  versions: Array<{ lang: Lang; href: string }>;
  source: string;
  author: { name: string; url: string };
  /** Extra links for the footer (the legal notice), already as <a> tags. */
  footer?: string[];
}

/** The language switch's globe (the owner, 2026-11-27: «EN» alone read poorly; flags name countries, not languages). */
const GLOBE =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>';

/**
 * The language menu (ADR-0028): a pill, the globe and this page's language named in itself, which opens the list of
 * the page's versions, each named in itself and in its own writing so its reader recognises it. A <details>: it opens
 * without a script; the pages' scripts close it on a touch elsewhere (landing/menu.ts).
 */
export function languageMenu(lang: Lang, versions: HomeLinks['versions']): string {
  const t = LANDING[lang];
  const here = language(lang);
  const items = versions.map((v) => {
    const l = language(v.lang);
    const current = v.lang === lang ? ' aria-current="page"' : '';
    return `<li><a href="${v.href}" hreflang="${l.hreflang}" lang="${l.html}" data-lang="${l.code}"${current}>${l.name}</a></li>`;
  });
  return `<details class="lang-menu">
<summary class="lang-switch" aria-label="${t.langMenu.replace('{lang}', here.name)}">${GLOBE}<span>${here.name}</span></summary>
<ul>${items.join('')}</ul>
</details>`;
}

/** The brand and the navigation, shared by the home page and the other static pages. */
export function header(
  lang: Lang,
  links: { home: string; play: string; versions: HomeLinks['versions']; rules?: string | undefined },
  sections = true,
): string {
  const t = LANDING[lang];
  return `<header class="nav wrap">
<a class="brand" href="${links.home}"><span class="brand-mark" aria-hidden="true">T</span>Tamalou</a>
<nav class="nav-links" aria-label="${t.navAria}">
${
  sections
    ? [
        ['manche', t.navRound],
        ['valeurs', t.navValues],
        ['lecons', t.navLessons],
        ['modes', t.navModes],
      ]
        .map(([id, label]) => `<a class="hide-s" href="#${id}">${label}</a>\n`)
        .join('')
    : ''
}${links.rules ? `<a class="hide-s nav-rules" href="${links.rules}">${t.navRules}</a>\n` : ''}${languageMenu(lang, links.versions)}
<a class="btn btn-a btn-sm" href="${links.play}">${t.navPlay}</a>
</nav>
</header>`;
}

export function footer(lang: Lang, links: HomeLinks): string {
  const t = LANDING[lang];
  const by = t.footBy.replace('{url}', links.author.url).replace('{name}', links.author.name);
  const items = [...(links.footer ?? []), `<a href="${links.source}">${t.footSource}</a>`];
  return `<footer class="foot wrap">
<span>${by}</span>
<nav aria-label="${t.footAria}">${items.join('')}</nav>
</footer>`;
}

export function homeBody(lang: Lang, links: HomeLinks & { home: string }): string {
  const t = LANDING[lang];
  const tile = (m: { icon: string; t: string; p: string }) =>
    `<div class="tile"><span class="ico">${icon(m.icon)}</span><h3>${m.t}</h3><p>${m.p}</p></div>`;
  return `${header(lang, links)}
<main>
<section class="head wrap">
<p class="eyebrow">${t.eyebrow}</p>
<h1 class="h1">${t.heroTitle}</h1>
<p class="lead">${t.heroLead}</p>
${links.rules ? `<p class="head-more">${t.rulesLine.replace('{rules}', links.rules)}</p>\n` : ''}</section>

<section class="game wrap" id="manche" aria-label="${t.roundAria}" data-play="${links.play}" data-lessons="${lessonHref(links.play, LESSONS[0]?.id ?? '')}">
<div class="coach">
<span class="coach-tag">${t.tagTurn.replace('{n}', '1')}</span>
<h2>${t.peekTitle}</h2>
<p>${t.peekText}</p>
</div>
</section>

<section class="sec wrap" id="valeurs">
<div class="quiz">
<div>
<p class="kicker">${t.quizKicker}</p>
<h2 class="h2">${t.quizTitle}</h2>
<p class="sub">${t.quizSub}</p>
</div>
<div class="quiz-box" id="quiz"></div>
</div>
</section>

${lessonsSection(lang, links.play)}

<section class="wrap" id="defi">
<div class="daily-band">
<div>
<p class="kicker">${t.dailyKicker}</p>
<h2 class="h2">${t.dailyTitle}</h2>
<p>${t.dailyText}</p>
</div>
<a class="btn btn-a" href="${links.play}#jour">${t.dailyPlay}</a>
</div>
</section>

<section class="sec wrap" id="modes">
<h2 class="h2">${t.modesTitle}</h2>
<p class="sub">${t.modesSub}</p>
<div class="grid4">${t.modes.map(tile).join('')}</div>
</section>

<section class="wrap">
<div class="band">
<div>
<h2 class="h2">${t.bandTitle}</h2>
<p>${t.bandText}</p>
</div>
<a class="btn btn-light" href="${links.play}">${t.bandPlay}</a>
</div>
</section>
</main>
${footer(lang, links)}`;
}
