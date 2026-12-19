import type { Lang, Tally, UsageGame, UsageSummary } from '@tamalou/shared';

// The admin pages (ADR-0024): the anonymous usage statistics of a period, a day and its games, one game; drawn as
// plain HTML by the Worker (the owner's picks on the 2026-11-24 canvas). They are the owner's alone, signed in through
// Sésame, so they speak French only. No script: periods, days and games are links, signing out a form; the styles are
// one inline sheet, which the pages' own Content-Security-Policy allows (apps/worker).

const esc = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

/** What each value is called on the page; a value with no name here is shown as it is. */
const NAMES: Record<string, string> = {
  solo: 'Seul contre des bots',
  pass: 'Un appareil à plusieurs',
  online: 'En ligne',
  bots: 'Contre des bots',
  humans: 'Entre humains',
  mixed: 'Humains et bots',
  easy: 'Facile',
  novice: 'Apprenti (parcours)',
  medium: 'Moyen',
  hard: 'Fort',
  qr: 'QR code',
  link: 'Lien partagé',
  code: 'Code tapé',
  created: 'Salle créée',
  phone: 'Téléphone',
  tablet: 'Tablette',
  desktop: 'Ordinateur',
  portrait: 'Portrait',
  landscape: 'Paysage',
  true: 'Oui',
  false: 'Non',
  unknown: 'Inconnue',
  classic: 'Classique',
  daily: 'Partie du jour',
  friend: 'Défi d’un ami',
  result: 'Résultat du jour',
  invite: 'Ami défié',
  reply: 'Score renvoyé',
};

/** The challenges (ADR-0031): the games of the day's and of a friends', what was shared, the friends' links opened. */
function challengeCard(c: UsageSummary['challenges']): string {
  const games = tallyCard('Défis joués', [
    { value: 'daily', count: c.daily },
    { value: 'friend', count: c.friend },
  ]);
  const opened =
    c.opened === 0
      ? '<p class="empty">Aucun lien de défi ouvert.</p>'
      : `<p>${c.opened} lien${c.opened > 1 ? 's' : ''} de défi ouvert${c.opened > 1 ? 's' : ''}, dont ${c.openedPlayed} par quelqu’un qui avait déjà joué la donne.</p>`;
  return `${games}${tallyCard('Défis partagés', c.shared)}<section class="card"><h3>Liens de défi</h3>${opened}</section>`;
}

/** Every language of the list (packages/shared languages.ts), in French: a new one must be named here to compile. */
const LANG_NAMES: Record<Lang, string> = {
  fr: 'Français',
  en: 'Anglais',
  es: 'Espagnol',
  it: 'Italien',
  pt: 'Portugais (Brésil)',
  de: 'Allemand',
  ja: 'Japonais',
  'zh-Hans': 'Chinois simplifié',
  'zh-Hant': 'Chinois traditionnel',
};

/** A device setting's values, named as the game's settings name them (apps/web i18n). */
const SETTING_NAMES: Partial<Record<keyof UsageSummary['context'], Record<string, string>>> = {
  lang: LANG_NAMES,
  hand: { grid: 'Grille', row: 'Ligne', flat: 'Posée', arc: 'Arc', fan: 'Éventail', carousel: 'Carrousel' },
  drawView: { held: 'En main', big: 'En grand' },
  botPace: { fast: 'Vif', normal: 'Normal', slow: 'Posé' },
  cardSpeed: { fast: 'Rapide', normal: 'Normale', soft: 'Douce' },
};

const CONTEXT_TITLES: Record<keyof UsageSummary['context'], string> = {
  device: 'Appareil',
  orientation: 'Orientation',
  connection: 'Connexion',
  installed: 'Jeu installé',
  lang: 'Langue',
  sound: 'Son',
  haptics: 'Vibrations',
  hand: 'Disposition de la main',
  drawView: 'Carte piochée',
  botPace: 'Rythme des bots',
  cardSpeed: 'Vitesse des cartes',
};

export const PERIODS = [7, 30, 90, 365] as const;

const percent = (x: number) => `${Math.round(x * 100)} %`;
const one = (x: number) => (Math.round(x * 10) / 10).toLocaleString('fr-FR');

function tallyCard(title: string, t: Tally, names: Record<string, string> = {}): string {
  const total = t.reduce((a, v) => a + v.count, 0);
  const rows =
    total === 0
      ? '<p class="empty">Rien sur la période.</p>'
      : `<ul class="tally">${t
          .map(
            (v) =>
              `<li><span class="lab">${esc(names[v.value] ?? NAMES[v.value] ?? v.value)}</span><span class="bar"><i style="width:${(
                (v.count / total) * 100
              ).toFixed(1)}%"></i></span><span class="num">${v.count}</span></li>`,
          )
          .join('')}</ul>`;
  return `<section class="card"><h3>${esc(title)}</h3>${rows}</section>`;
}

const longDay = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const shortDay = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', timeZone: 'UTC' });
/** "lundi 24 novembre", "24 nov." for a YYYY-MM-DD day. */
const dayName = (day: string, short = false) => (short ? shortDay : longDay).format(new Date(`${day}T12:00:00Z`));
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const plural = (n: number, one: string, many: string) => `${n} ${n > 1 ? many : one}`;

/** A game in a few words: "Seul contre 3 bots", "En ligne, 4 humains + 1 bot". */
export function gameTitle(g: UsageGame): string {
  const bots = g.bots > 0 ? plural(g.bots, 'bot', 'bots') : '';
  if (g.mode === 'solo') return `Seul contre ${bots || 'personne'}`;
  const people = g.mode === 'pass' ? plural(g.humans, 'joueur', 'joueurs') : plural(g.humans, 'humain', 'humains');
  return `${g.mode === 'pass' ? 'Un appareil' : 'En ligne'}, ${people}${bots ? ` + ${bots}` : ''}`;
}

/** How it ended: won or lost (solo), its rounds, or not finished. */
function outcome(g: UsageGame): { text: string; tone: 'won' | 'plain' } {
  if (!g.end) return { text: 'Pas finie', tone: 'plain' };
  if (g.end.won === true) return { text: 'Gagnée', tone: 'won' };
  if (g.end.won === false) return { text: 'Perdue', tone: 'plain' };
  return { text: plural(g.end.rounds, 'manche', 'manches'), tone: 'plain' };
}

function gameRow(g: UsageGame, withDay: boolean): string {
  const o = outcome(g);
  const bits = [
    withDay ? dayName(g.day, true) : '',
    g.level && g.bots > 0 ? (NAMES[g.level] ?? g.level) : '',
    NAMES[g.preset] ?? g.preset,
    g.rulesChanged ? 'règles changées' : '',
    g.end ? `${g.end.minutes} min` : '',
  ].filter(Boolean);
  const inner = `<span class="t">${esc(g.start ?? '—')}</span><span class="d">${esc(gameTitle(g))}<small>${esc(
    bits.join(' · '),
  )}</small></span><span class="pill ${o.tone}">${esc(o.text)}</span>`;
  return `<li>${g.id ? `<a class="game" href="?game=${esc(g.id)}">${inner}</a>` : `<div class="game">${inner}</div>`}</li>`;
}

function gameList(games: readonly UsageGame[], withDay: boolean): string {
  return games.length === 0
    ? '<p class="empty">Aucune partie.</p>'
    : `<ul class="games">${games.map((g) => gameRow(g, withDay)).join('')}</ul>`;
}

/** The way back, and out: the site's home, the game, the statistics, signing out. */
function nav(who: string, back?: { href: string; label: string }): string {
  return `<nav class="nav" aria-label="Aller">${back ? `<a href="${esc(back.href)}">← ${esc(back.label)}</a>` : ''}<a href="/">Accueil</a><a href="/play/">Jouer</a><form method="post" action="logout"><span class="who">${esc(who)}</span><button type="submit">Se déconnecter</button></form></nav>`;
}

function dayChart(s: UsageSummary): string {
  const max = Math.max(1, ...s.days.map((d) => d.started));
  const bars = s.days
    .map((d) => {
      const h = ((d.started / max) * 100).toFixed(1);
      const label = `${dayName(d.day)} : ${d.started} lancées, ${d.ended} terminées, ${d.rooms} salles, ${d.joins} arrivées`;
      return `<li><a href="?day=${d.day}" title="${esc(label)}"><i style="height:${h}%"></i><span class="sr">${esc(label)}</span></a></li>`;
    })
    .join('');
  const first = s.days[0]?.day;
  const last = s.days.at(-1)?.day;
  return `<section class="card wide"><h3>Parties lancées par jour</h3><p class="note">Touche une barre pour voir les parties de ce jour.</p><ol class="chart">${bars}</ol><p class="axis"><span>${first ? esc(dayName(first, true)) : ''}</span><span>${last ? esc(dayName(last, true)) : ''}</span></p></section>`;
}

const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

/** When people play: the hours of the day (Paris time) and the days of the week. */
function whenCard(s: UsageSummary): string {
  const hmax = Math.max(1, ...s.hours);
  const timed = s.hours.reduce((a, b) => a + b, 0);
  const hours = s.hours
    .map(
      (n, h) => `<i style="opacity:${n === 0 ? 0.08 : (0.2 + (0.8 * n) / hmax).toFixed(2)}" title="${h} h : ${n}"></i>`,
    )
    .join('');
  const wmax = Math.max(1, ...s.weekdays);
  const week = s.weekdays
    .map(
      (n, i) =>
        `<div title="${WEEKDAYS[i]} : ${n}"><i style="height:${((n / wmax) * 100).toFixed(1)}%"></i><span>${WEEKDAYS[i]}</span></div>`,
    )
    .join('');
  return `<section class="card wide"><h3>Quand on joue</h3>${
    timed === 0
      ? '<p class="note">Les heures arrivent avec les parties lancées depuis le 24 novembre.</p>'
      : `<div class="hours">${hours}</div><p class="axis"><span>0 h</span><span>6 h</span><span>12 h</span><span>18 h</span><span>23 h</span></p>`
  }<div class="week">${week}</div></section>`;
}

/** The ranked ladder as the admin page shows it (ADR-0029): how many players, and when it was last exported. */
export interface LadderSummary {
  players: number;
  lastExport: string | null;
}

/** The export the owner downloads every week: past this, the page asks for one. */
export const EXPORT_EVERY_DAYS = 7;

/** Whether the ladder holds players and has not been exported for a week (or ever). */
export function exportDue(l: LadderSummary, now: number): boolean {
  return l.players > 0 && (!l.lastExport || now - Date.parse(l.lastExport) > EXPORT_EVERY_DAYS * 86_400_000);
}

const exportTime = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Paris',
});

/** The ladder's card: its players, its last export, the download, and a way to read an export back. */
function ladderCard(l: LadderSummary, now: number): string {
  const last = l.lastExport ? `le ${exportTime.format(new Date(l.lastExport))}` : 'jamais';
  const due = exportDue(l, now)
    ? `<p class="alert">Export à faire&#160;: le dernier date de plus de ${EXPORT_EVERY_DAYS} jours (${esc(last)}).</p>`
    : '';
  return `<section class="card wide ladder"><h3>Classement</h3>
<div class="kpis"><div class="kpi"><b>${l.players}</b><span>${l.players > 1 ? 'joueurs classés' : 'joueur classé'}</span></div><div class="kpi"><b>${esc(last)}</b><span>dernier export</span></div></div>
${due}<p class="note">Le seul fichier à sauvegarder du projet&#160;: Cloudflare garde 30 jours de retour en arrière, cet export garde le reste. Une fois par semaine, télécharge-le et range-le hors de Cloudflare.</p>
<p><a class="button" href="ladder.json">Télécharger l’export</a></p>
<details><summary>Restaurer un export</summary><form method="post" action="ladder/import" enctype="multipart/form-data" class="import"><input type="file" name="file" accept="application/json,.json" required><button type="submit">Ajouter les joueurs absents</button></form><p class="note">Seuls les joueurs que le classement n’a plus sont ajoutés&#160;: personne n’est écrasé.</p></details></section>`;
}

export interface AdminPageInput {
  summary: UsageSummary;
  days: number;
  who: string;
  version: string;
  /** The ranked ladder, when the Worker has one. */
  ladder?: LadderSummary;
  now?: number;
}

export function adminPage({ summary: s, days, who, version, ladder, now = Date.now() }: AdminPageInput): string {
  const kpi = (n: number | string, label: string) =>
    `<div class="kpi"><b>${esc(String(n))}</b><span>${esc(label)}</span></div>`;
  const periods = PERIODS.map((d) =>
    d === days ? `<b aria-current="page">${d} j</b>` : `<a href="?days=${d}">${d} j</a>`,
  ).join('');
  const context = (Object.keys(CONTEXT_TITLES) as (keyof UsageSummary['context'])[])
    .map((k) => tallyCard(CONTEXT_TITLES[k], s.context[k], SETTING_NAMES[k]))
    .join('');
  return shell(
    'Statistiques',
    `${nav(who)}
<header><p class="kicker">Tamalou · administration</p><h1>Statistiques</h1></header>
<nav class="periods" aria-label="Période">${periods}</nav>
<div class="kpis">
${kpi(s.totals.started, 'parties lancées')}
${kpi(s.totals.ended, 'parties terminées')}
${kpi(s.totals.rooms, 'salles créées')}
${kpi(s.totals.joins, 'arrivées en salle')}
${kpi(one(s.rounds), 'manches par partie')}
${kpi(one(s.minutes), 'minutes par partie')}
${kpi(s.winRate === null ? '—' : percent(s.winRate), 'parties gagnées en solo')}
${kpi(percent(s.rulesChanged), 'parties aux règles changées')}
${kpi(s.devices.seen, 'appareils reconnus')}
${kpi(s.devices.returning, 'revenus un autre jour')}
</div>
<p class="note">Appareils&#160;: ceux qui envoient leur numéro tiré au hasard, depuis le 27 novembre 2026 (un joueur peut l’arrêter dans les réglages).</p>
${ladder ? ladderCard(ladder, now) : ''}
${dayChart(s)}
${whenCard(s)}
<section class="card wide"><h3>Dernières parties</h3>${gameList(s.games.slice(0, 8), true)}</section>
<h2>Les parties</h2>
<div class="grid">
${tallyCard('Mode', s.modes)}
${tallyCard('Adversaires', s.opponents)}
${tallyCard('Joueurs à la table', s.players)}
${tallyCard('Niveau des bots', s.levels)}
${tallyCard('Règles de départ', s.presets)}
${tallyCard('Arrivée dans une salle', s.joins)}
</div>
<h2>Les défis</h2>
<div class="grid">${challengeCard(s.challenges)}</div>
<h2>Les appareils</h2>
<p class="note">Compté sur tous les événements de la période : un appareil qui joue souvent pèse davantage.</p>
<div class="grid">${context}</div>
<footer><p>Statistiques anonymes : aucun prénom, aucun code de salle, aucune adresse ; gardées 13 mois. v${esc(version)}</p></footer>`,
  );
}

export interface DayPageInput {
  day: string;
  /** The day's figures and games (summarizeUsage over that one day). */
  summary: UsageSummary;
  /** The days before and after, when they are in the kept months and not in the future. */
  prev: string | null;
  next: string | null;
  who: string;
}

/** One day: its figures, then each of its games in order. */
export function dayPage({ day, summary: s, prev, next, who }: DayPageInput): string {
  const kpi = (n: number | string, label: string) =>
    `<div class="kpi"><b>${esc(String(n))}</b><span>${esc(label)}</span></div>`;
  const step = (to: string | null, label: string, sign: string) =>
    to
      ? `<a class="step" href="?day=${to}" aria-label="${label}">${sign}</a>`
      : `<span class="step off">${sign}</span>`;
  return shell(
    capital(dayName(day)),
    `${nav(who, { href: '/admin/', label: 'Statistiques' })}
<header class="day">${step(prev, 'Jour précédent', '‹')}<h1>${esc(capital(dayName(day)))}<small>${esc(
      `${plural(s.totals.started, 'partie', 'parties')} · ${plural(s.totals.rooms, 'salle', 'salles')}`,
    )}</small></h1>${step(next, 'Jour suivant', '›')}</header>
<div class="kpis">
${kpi(s.totals.started, 'lancées')}
${kpi(s.totals.ended, 'terminées')}
${kpi(s.totals.ended === 0 ? '—' : `${one(s.minutes)} min`, 'en moyenne')}
${kpi(s.totals.joins, 'arrivées en salle')}
${kpi(s.devices.seen, 'appareils reconnus')}
</div>
<section class="card wide"><h3>Les parties du jour</h3>${gameList([...s.games].reverse(), false)}</section>`,
  );
}

/** One game: when, how long, the table, the device. */
export function gamePage({
  game: g,
  device = null,
  who,
}: {
  game: UsageGame;
  /** The games its device told in the kept months, when it sent its number (deviceGames). */
  device?: { count: number; since: string } | null;
  who: string;
}): string {
  const o = outcome(g);
  const row = (k: string, v: string) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`;
  const c = g.ctx;
  const yes = (b: boolean) => (b ? 'oui' : 'non');
  const setting = (k: keyof typeof SETTING_NAMES, v: string) => SETTING_NAMES[k]?.[v] ?? v;
  const when = g.start
    ? `Lancée à ${g.start}${g.end?.time ? `, finie à ${g.end.time}${g.end.day !== g.day ? ` le ${dayName(g.end.day)}` : ''}` : ''}`
    : 'Heure inconnue (partie d’avant le 24 novembre)';
  return shell(
    gameTitle(g),
    `${nav(who, { href: `?day=${g.day}`, label: capital(dayName(g.day)) })}
<section class="card hero"><p class="kicker">Partie</p><h1>${esc(gameTitle(g))}</h1><p>${esc(when)}</p><span class="pill ${o.tone}">${esc(o.text)}</span></section>
<div class="kpis">
<div class="kpi"><b>${g.end ? `${g.end.minutes} min` : '—'}</b><span>durée</span></div>
<div class="kpi"><b>${g.end ? g.end.rounds : '—'}</b><span>manches</span></div>
<div class="kpi"><b>${g.players}</b><span>à la table</span></div>
</div>
<div class="grid">
<section class="card"><h3>La table</h3><dl>
${row('Mode', NAMES[g.mode] ?? g.mode)}
${row('Joueurs', `${plural(g.humans, 'humain', 'humains')}, ${plural(g.bots, 'bot', 'bots')}`)}
${row('Niveau des bots', g.level && g.bots > 0 ? (NAMES[g.level] ?? g.level) : '—')}
${row('Règles', `${NAMES[g.preset] ?? g.preset}, ${g.rulesChanged ? 'changées' : 'non changées'}`)}
</dl></section>
<section class="card"><h3>L’appareil</h3><dl>
${row('Appareil', `${NAMES[c.device] ?? c.device}, ${(NAMES[c.orientation] ?? c.orientation).toLowerCase()}`)}
${row('Connexion', NAMES[c.connection] ?? c.connection)}
${row('Jeu installé', yes(c.installed))}
${row('Son, vibrations', `${yes(c.sound)}, ${yes(c.haptics)}`)}
${row('Main', setting('hand', c.hand))}
${row('Carte piochée', setting('drawView', c.drawView))}
${row('Rythme, vitesse', `${setting('botPace', c.botPace)}, ${setting('cardSpeed', c.cardSpeed).toLowerCase()}`)}
${row('Langue', LANG_NAMES[c.lang])}
${row(
  'Reconnu',
  device
    ? `${plural(device.count, 'partie', 'parties')} depuis le ${dayName(device.since)}`
    : 'non (numéro coupé, ou partie d’avant le 27 novembre)',
)}
</dl></section>
</div>`,
  );
}

/** A short page: not signed in, refused, not set up. */
// « Se connecter avec Sésame », the button every app of the house shows to send someone to Sésame — COPIED from
// Sésame's reference (/brand on Sésame, its src/lib/signin-button.ts and docs/sign-in-button.md), with the French
// words the reference gives for an app that speaks French; never redrawn here, never loaded from Sésame. Its CSS is the
// `.sesame-button` lines of STYLE, copied the same way. To change it, change Sésame's reference first, then copy again.
const ARCH =
  '<svg class="sesame-arch" viewBox="14 14 36 36" width="22" height="22" aria-hidden="true"><path d="M22 46V30a10 10 0 0 1 20 0v16" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="38" r="4" fill="#d9442a"/></svg>';

/**
 * What the admin says when the round trip to Sésame comes back badly: the house's sentences, copied from Sésame's
 * reference (SIGN_IN_MESSAGES_FR in its src/lib/signin-button.ts), never reworded — only the pronoun and its verb
 * changed, as the reference allows, because these pages say « tu ». Its `refused` has no use here: Sésame's own
 * refusal comes back as an error the callback cannot tell from `failed`, and a member without the `admin` role is
 * this page's own case, said in its own words.
 */
export const SESAME_FAILURES = {
  expired: 'La connexion avec Sésame a pris trop de temps, ou a commencé dans un autre onglet. Réessaie.',
  failed: 'Sésame n’a pas pu être joint, ou sa réponse n’a pas pu être vérifiée. Réessaie dans un instant.',
} as const;

/** The house's Sésame button, large and full width, to `href` (the admin's own route to Sésame). */
export function sesameButton(href: string): string {
  return `<a class="sesame-button lg wide" href="${esc(href)}">${ARCH}<span>Se connecter avec Sésame</span></a>`;
}

/**
 * A page of its own for what went wrong, or for signing out. `action` is a plain button, or `{ sesame }`: the house's
 * Sésame button to that route — the house's pattern A (Sésame alone): the admin goes straight to Sésame, and this
 * page only shows after a sign-out or a round trip that came back badly.
 */
export function messagePage(
  title: string,
  text: string,
  action?: { href: string; label: string } | { sesame: string },
): string {
  const act = !action
    ? ''
    : 'sesame' in action
      ? `<p>${sesameButton(action.sesame)}</p>`
      : `<p><a class="button" href="${esc(action.href)}">${esc(action.label)}</a></p>`;
  return shell(title, `<section class="card message"><h1>${esc(title)}</h1><p>${esc(text)}</p>${act}</section>`);
}

function shell(title: string, body: string): string {
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${esc(title)} · Tamalou</title>
${ICONS}
<style>${STYLE}</style>
</head>
<body><main>${body}</main></body>
</html>`;
}

// The game's own icons (apps/web/public, at the root of the Worker's assets). Absolute: the admin lives at /admin/
// on the Worker's origin, never under a base path. Without these a browser asks for /favicon.ico, which is no file.
// The Worker's CSP allows them with img-src 'self' (apps/worker/src/admin.ts).
const ICONS = [
  '<link rel="icon" href="/icon.svg" type="image/svg+xml">',
  '<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">',
  '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
].join('\n');

// Versus's tokens (ADR-0007), light and dark.
const STYLE = `
:root{--bg:#eceef2;--surface:#fafbfd;--ink:#13151b;--muted:#5a6072;--line:#d2d6df;--a:#2743f5;--b:#e4492a;color-scheme:light dark}
@media (prefers-color-scheme:dark){:root{--bg:#0e1015;--surface:#161920;--ink:#eceef3;--muted:#9298a8;--line:#2a2f3a;--a:#7089ff;--b:#ff7a58}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:1100px;margin:0 auto;padding:20px 16px 40px;display:grid;gap:18px}
h1{margin:0;font-size:1.8rem;line-height:1.1}
h2{margin:12px 0 0;font-size:1.1rem}
h3{margin:0 0 10px;font-size:.95rem}
.kicker{margin:0 0 4px;font-size:.75rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
.nav{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
.nav>a{display:inline-flex;align-items:center;min-height:40px;padding:0 14px;border-radius:999px;background:var(--surface);color:var(--ink);text-decoration:none;font-weight:700}
.nav form{display:flex;align-items:center;gap:10px;margin-left:auto}
.who{color:var(--muted);font-size:.9rem}
button,.button{min-height:40px;padding:0 16px;border-radius:999px;border:2px solid var(--line);background:var(--surface);color:var(--ink);font:inherit;font-weight:700;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
.button{background:var(--a);border-color:var(--a);color:#fff}
.periods{display:flex;gap:6px;flex-wrap:wrap}
.periods a,.periods b{padding:6px 14px;border-radius:999px;background:var(--surface);color:var(--ink);text-decoration:none;font-weight:600}
.periods b{background:var(--a);color:#fff}
.kpis{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.kpi{background:var(--surface);border-radius:16px;padding:14px;display:grid;gap:2px}
.kpi b{font-size:1.7rem;line-height:1.1}
.kpi span{color:var(--muted);font-size:.85rem}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:10px}
.card{background:var(--surface);border-radius:16px;padding:16px}
.card.wide{grid-column:1/-1}
.tally{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.tally li{display:grid;grid-template-columns:minmax(0,9rem) 1fr auto;align-items:center;gap:10px;font-size:.9rem}
.lab{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bar{height:10px;border-radius:999px;background:var(--line);overflow:hidden}
.bar i{display:block;height:100%;background:var(--a);border-radius:999px}
.num{font-variant-numeric:tabular-nums;color:var(--muted)}
.chart{list-style:none;margin:0;padding:0;height:160px;display:flex;align-items:flex-end;gap:3px}
.chart li{flex:1;height:100%}
.chart a{display:flex;align-items:flex-end;height:100%}
.chart a:hover i,.chart a:focus-visible i{background:var(--b)}
.chart i{display:block;width:100%;min-height:2px;background:var(--a);border-radius:4px 4px 0 0}
.hours{display:grid;grid-template-columns:repeat(24,minmax(0,1fr));gap:2px}
.hours i{display:block;height:30px;border-radius:3px;background:var(--a)}
.week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;height:90px;margin-top:12px}
.week div{display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px;font-size:.75rem;color:var(--muted)}
.week i{display:block;width:100%;min-height:2px;background:var(--a);border-radius:3px}
.games{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.game{display:grid;grid-template-columns:3.4rem 1fr auto;gap:10px;align-items:center;padding:10px 12px;border-radius:12px;background:var(--bg);color:var(--ink);text-decoration:none}
a.game:hover{outline:2px solid var(--a)}
.game .t{font-weight:800;font-variant-numeric:tabular-nums}
.game .d{font-weight:600;font-size:.92rem}
.game small{display:block;font-weight:400;color:var(--muted);font-size:.8rem}
.pill{font-size:.78rem;font-weight:700;padding:3px 9px;border-radius:999px;background:var(--line);color:var(--ink);white-space:nowrap}
.pill.won{background:#16855a;color:#fff}
.day{display:flex;align-items:center;justify-content:space-between;gap:10px}
.day h1{text-align:center}
.day small{display:block;font-size:.85rem;font-weight:600;color:var(--muted);margin-top:4px}
.step{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:999px;background:var(--surface);color:var(--ink);text-decoration:none;font-size:1.4rem;font-weight:700}
.step.off{opacity:.3}
.hero{display:grid;gap:6px;justify-items:start}
.hero p{margin:0;color:var(--muted)}
dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:6px 12px}
dt{color:var(--muted)}
dd{margin:0;font-weight:600;text-align:right}
.axis{display:flex;justify-content:space-between;margin:6px 0 0;color:var(--muted);font-size:.8rem}
.note,.empty{margin:0 0 8px;color:var(--muted);font-size:.85rem}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.message{max-width:420px;margin:15vh auto 0;text-align:center}
.alert{margin:0 0 8px;padding:10px 12px;border-radius:12px;background:var(--b);color:#fff;font-weight:700}
.ladder .kpis{margin-bottom:10px}
.ladder .kpi{background:var(--bg)}
details{margin-top:8px}
summary{cursor:pointer;font-weight:700}
.import{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}
footer{color:var(--muted);font-size:.8rem}
.sesame-button { display: inline-flex; align-items: center; justify-content: center; gap: 10px; box-sizing: border-box; min-height: 44px; padding: 0 18px 0 14px; border: 1.5px solid #1b1813; border-radius: 10px; background: #1b1813; color: #f4f0e7; font: inherit; font-size: 15px; font-weight: 600; line-height: 1.2; text-decoration: none; white-space: nowrap; cursor: pointer; }
.sesame-button:hover { background: #2e2a23; border-color: #2e2a23; }
.sesame-button:focus-visible { outline: 2px solid #d9442a; outline-offset: 2px; }
.sesame-button .sesame-arch { width: 22px; height: 22px; flex: none; }
.sesame-button.paper { background: #f4f0e7; border-color: #f4f0e7; color: #1b1813; }
.sesame-button.paper:hover { background: #e7e0d1; border-color: #e7e0d1; }
.sesame-button.outline { background: transparent; border-color: currentColor; color: inherit; }
.sesame-button.outline:hover { background: rgba(127, 127, 127, 0.12); }
.sesame-button.lg { min-height: 52px; font-size: 16px; }
.sesame-button.wide { width: 100%; }
@media (prefers-color-scheme:dark){.sesame-button:not(.outline){background:#f4f0e7;border-color:#f4f0e7;color:#1b1813}.sesame-button:not(.outline):hover{background:#e7e0d1;border-color:#e7e0d1}}
`;
