import { LESSONS } from '@tamalou/lessons';
import { language, parseRules, RANKS, type ReadyLang } from '@tamalou/shared';
import { de } from '../i18n/de.ts';
import { en } from '../i18n/en.ts';
import { es } from '../i18n/es.ts';
import { fr, type Messages } from '../i18n/fr.ts';
import { it } from '../i18n/it.ts';
import { ja } from '../i18n/ja.ts';
import { pt } from '../i18n/pt.ts';
import { zhHans } from '../i18n/zh-Hans.ts';
import { zhHant } from '../i18n/zh-Hant.ts';
import { LANDING } from './text/index.ts';

/**
 * The home page's way into the lessons (ADR-0030, step 2; the owner's pick C: the lessons live in the game, the home
 * page leads to them): after the quiz, the eight lessons, each a link that opens it straight on the game's table
 * (`play/#lesson=<id>`). Written at build time like the rest of the page. Their titles and lines are the game's own
 * words, and the ranks of a power are read from the default rules, as in the game: nothing here repeats them.
 */

/** The game's dictionary of every language that has pages: a language made ready without one fails the typecheck. */
const GAME: Record<ReadyLang, Messages> = { fr, en, es, it, pt, de, ja, 'zh-Hans': zhHans, 'zh-Hant': zhHant };

const fill = (s: string, values: Record<string, string>) => s.replace(/\{(\w+)\}/g, (m, k: string) => values[k] ?? m);

/** A lesson's title and its line, in the game's words for this language. */
export function lessonWords(lang: ReadyLang, id: string): { title: string; sub: string } {
  const g = GAME[lang] as Record<string, string>;
  const lesson = LESSONS.find((l) => l.id === id);
  const title = g[`lessonTitle_${id}`] ?? id;
  const own = g[`lessonSub_${id}`];
  if (own || !lesson?.power) return { title, sub: own ?? '' };
  const rules = parseRules();
  const names = RANKS.filter((r) => rules.powers.byRank[r] === lesson.power).map((r) => g[`rank_${r}`] ?? r);
  const ranks = new Intl.ListFormat(language(lang).locale, { type: 'disjunction' }).format(names);
  return { title, sub: fill(g.lessonSubPower ?? '', { ranks }) };
}

/** The link that opens a lesson in the game. */
export const lessonHref = (play: string, id: string) => `${play}#lesson=${id}`;

export function lessonsSection(lang: ReadyLang, play: string): string {
  const t = LANDING[lang];
  const first = LESSONS[0]?.id ?? '';
  const items = LESSONS.map((l, i) => {
    const w = lessonWords(lang, l.id);
    return `<li><a class="lesson-link" href="${lessonHref(play, l.id)}"><span class="lesson-n" aria-hidden="true">${i + 1}</span><span><b>${w.title}</b><small>${w.sub}</small></span></a></li>`;
  });
  return `<section class="sec wrap" id="lecons">
<div class="lessons-head">
<div>
<p class="kicker">${t.lessonsKicker}</p>
<h2 class="h2">${t.lessonsTitle}</h2>
<p class="sub">${t.lessonsSub}</p>
</div>
<a class="btn btn-a" href="${lessonHref(play, first)}">${t.lessonsGo}</a>
</div>
<ol class="lessons-grid">${items.join('')}</ol>
</section>`;
}
