/**
 * The rules page's texts in French, the source of every language (ADR-0028; docs/plans/marketing.md, A2). The other
 * languages are typed against it (`RulebookText`) and kept in step by /translate (the `rulebook` catalog of
 * build/i18n.ts). Written into the page at build time by ../markup.ts; the page's script reads none of it. The rules
 * told are the Classique preset's, the RuleSet's defaults: test/rulebook.test.ts holds the numbers said here to them.
 * Inline markup (<b>) is inserted as is. French spacing (a no-break space before : ; ! ? » and after «) is set by
 * `frenchSpaces` below, so this source keeps plain spaces.
 */

export interface Power {
  /** The cards shown (rank-suit, as the quiz writes them): the same in every language. */
  cards: string[];
  t: string;
  p: string;
}

const fr = {
  title: 'Règles du Tamalou — le jeu de cartes expliqué simplement',
  description:
    'Les règles du Tamalou en clair : quatre cartes face cachée, la pioche et la défausse, les pouvoirs du 7 à la Dame, la défausse rapide et l’annonce « Tamalou ! ». Puis joue gratuitement, sans compte.',

  eyebrow: 'Règles du jeu',
  h1: 'Les règles du Tamalou',
  lead: 'Le Tamalou se joue de 2 à 10 joueurs avec un jeu de 52 cartes. Chacun garde quatre cartes face cachée, en regarde deux au départ, et cherche à finir la manche avec le plus petit total. Voici les règles classiques, telles qu’on les joue à la maison, puis ce que chaque table peut changer.',
  playNow: 'Jouer maintenant',
  learn: 'Apprendre en jouant une manche',
  playNote: 'Gratuit, sans compte, dans le navigateur.',

  tocAria: 'Sommaire',
  briefTitle: 'En bref',
  brief: [
    'Quatre cartes face cachée, deux regardées au départ.',
    'À ton tour, pioche une carte, puis garde-la ou jette-la.',
    'Jetées tout de suite, certaines cartes ont un pouvoir : regarder, échanger.',
    'Une carte du même rang que celle de la défausse se jette à tout moment.',
    'Annonce « Tamalou ! » quand tu crois avoir le plus petit total.',
  ],

  goalTitle: 'Le but du jeu',
  goal: 'Finir la manche avec le moins de points possible. On ne voit presque jamais ses propres cartes : il faut se souvenir de celles qu’on a vues, deviner les autres, et choisir le bon moment pour annoncer « Tamalou ! ».',

  setupTitle: 'La mise en place',
  setup1:
    'Chaque joueur reçoit quatre cartes face cachée, posées devant lui en carré de deux sur deux, sans les regarder. Le reste du paquet forme la pioche. On en retourne la première carte pour commencer la défausse.',
  setup2:
    'Au début de la manche, chacun regarde une seule fois ses deux cartes du bas, les plus proches de lui, puis les repose face cachée. Il faut s’en souvenir : on ne les reverra qu’avec un pouvoir.',
  setupFig: 'Ta main au départ : tu as vu les deux cartes du bas, pas celles du haut.',
  back: 'Une carte face cachée',

  valuesTitle: 'Ce que valent les cartes',
  values1:
    'L’As vaut 1 point, les cartes de 2 à 10 leur valeur, le Valet, la Dame et le Roi 10 points. Le <b>Roi rouge</b>, de cœur ou de carreau, vaut <b>0</b> : c’est la meilleure carte du jeu.',
  values2: 'Les jokers ne sont pas dans le paquet. Une table qui les ajoute leur donne −1 point.',
  valuesFig: 'Les points de quelques cartes.',

  turnTitle: 'Un tour de jeu',
  turn1:
    '<b>1. Piocher.</b> Prends la carte du dessus de la pioche, que toi seul regardes, ou celle du dessus de la défausse, visible de tous.',
  turn2:
    '<b>2. Garder ou jeter.</b> Garde la carte en l’échangeant avec une des tiennes : celle qu’elle remplace part face visible sur la défausse. Ou jette directement sur la défausse la carte que tu as piochée.',
  turn3: 'Une carte prise dans la défausse doit être gardée : on ne la rejette pas aussitôt.',
  turnFig: 'Tu pioches un 2 : tu le gardes à la place d’une Dame, qui part sur la défausse.',

  powersTitle: 'Les pouvoirs',
  powers1:
    'Une carte prise dans la pioche et jetée aussitôt sur la défausse donne un pouvoir. Une carte qui part sur la défausse après un échange n’en donne pas. On peut toujours refuser de s’en servir.',
  powers: [
    { cards: ['7-H', '8-S'], t: '7 et 8', p: 'Regarde une de tes cartes.' },
    { cards: ['9-D', '10-C'], t: '9 et 10', p: 'Regarde une carte d’un adversaire.' },
    {
      cards: ['J-S'],
      t: 'Valet',
      p: 'Échange une de tes cartes avec une carte d’un adversaire, sans regarder ni l’une ni l’autre.',
    },
    {
      cards: ['Q-H'],
      t: 'Dame',
      p: 'Regarde n’importe quelle carte, la tienne ou celle d’un adversaire, puis décide de l’échanger ou non.',
    },
    { cards: ['K-S'], t: 'Roi, As à 6', p: 'Pas de pouvoir.' },
  ] as Power[],

  quickTitle: 'La défausse rapide',
  quick1:
    'Dès qu’une carte tombe face visible sur la défausse, n’importe quel joueur, même hors de son tour, peut y jeter une de ses cartes du <b>même rang</b>. Il a une carte de moins, donc moins de points. Le premier qui le fait l’emporte ; les autres gardent leur carte, sans pénalité.',
  quick2:
    'Si la carte jetée n’est pas du même rang, elle reprend sa place et le joueur prend une carte de pénalité, face cachée, sans la regarder. Il ne peut plus retenter sa chance avant qu’une autre carte arrive sur la défausse.',
  quick3:
    'On peut aussi jeter la carte d’un adversaire quand on sait qu’elle correspond. On lui donne alors une de ses propres cartes, au choix.',
  quick4:
    'La défausse rapide reste ouverte jusqu’à ce que le joueur suivant pioche. Elle ne joue pas sur la carte retournée au début de la manche.',
  quickFig: 'Un 8 tombe sur la défausse : si tu sais où est ton 8, jette-le aussitôt.',

  callTitle: 'Annoncer « Tamalou ! »',
  call1:
    'Au début de ton tour, au lieu de jouer, tu peux annoncer « Tamalou ! » si tu crois avoir le plus petit total de la table. Chacun des autres joue alors un dernier tour.',
  call2:
    'Pendant ce dernier tour, tes cartes sont protégées : les pouvoirs des autres ne peuvent ni les regarder ni les échanger. Tu peux encore faire des défausses rapides.',
  call3:
    'On peut annoncer dès le premier tour. Un joueur qui n’a plus aucune carte compte 0 point et annonce « Tamalou ! » d’office.',
  callFig: 'Un Roi rouge et un As : 1 point. De quoi annoncer « Tamalou ! ».',

  scoreTitle: 'Le décompte et la fin de la partie',
  score1: 'Après le dernier tour, toutes les cartes sont retournées et chacun compte ses points.',
  score2:
    'Si celui qui a annoncé a le plus petit total, ou est à égalité avec le plus petit, son annonce est réussie. Sinon, il prend <b>10 points de pénalité</b> en plus de ses cartes.',
  score3:
    'Les points s’additionnent d’une manche à l’autre. Un joueur qui atteint <b>100 points</b> est éliminé, et le dernier encore en jeu gagne la partie.',
  score4: 'Si la pioche est vide, on mélange la défausse, sauf sa carte du dessus, pour en refaire une pioche.',

  variantsTitle: 'Les variantes',
  variants1:
    'Chaque table a ses habitudes. Dans le jeu, le maître de jeu règle tout avant de commencer, et chacun peut relire les règles pendant la partie :',
  variants: [
    'la valeur de chaque carte, et les jokers ;',
    'le pouvoir de chaque carte, et s’il marche aussi depuis la défausse ;',
    'le nombre de cartes en main, et celles qu’on regarde au départ ;',
    'la défausse rapide, sa pénalité, et la carte d’un adversaire ;',
    'la pénalité d’un Tamalou raté (+10 ou score doublé), l’égalité, un bonus au gagnant ;',
    'la fin de la partie : un seuil de points ou un nombre de manches ;',
    'deux paquets au-delà de quatre joueurs, un temps limité par tour.',
  ],
  variants2:
    'Trois préréglages sont prêts : <b>Classique</b>, les règles de cette page ; <b>Rapide</b>, éliminé à 50 et la partie s’arrête au premier éliminé ; <b>Débutant</b>, où les cartes déjà vues restent affichées, pour apprendre sans travailler sa mémoire.',

  faqTitle: 'Questions fréquentes',
  faq: [
    {
      q: 'À combien de joueurs se joue le Tamalou ?',
      a: 'De 2 à 10. Au-delà de quatre, on peut jouer avec deux paquets.',
    },
    {
      q: 'Peut-on annoncer « Tamalou ! » dès le premier tour ?',
      a: 'Oui, dans les règles classiques. Le maître de jeu peut exiger quelques tours avant la première annonce.',
    },
    {
      q: 'Que se passe-t-il en cas d’égalité ?',
      a: 'Si celui qui a annoncé est à égalité avec le plus petit total, son annonce est réussie. En fin de partie, les joueurs à égalité partagent la victoire.',
    },
    {
      q: 'Combien vaut le Roi rouge ?',
      a: '0 point. Les Rois de cœur et de carreau sont les meilleures cartes du jeu ; les Rois noirs valent 10.',
    },
    {
      q: 'Et si je me trompe pendant une défausse rapide ?',
      a: 'Ta carte reprend sa place et tu prends une carte de pénalité, face cachée, sans la regarder.',
    },
    {
      q: 'Peut-on jouer seul, ou sans internet ?',
      a: 'Oui. Le jeu se joue seul contre des bots ou à plusieurs sur un seul téléphone, même hors ligne une fois ouvert une première fois. En ligne, on rejoint une salle par un code ou un lien, sans compte.',
    },
  ],

  bandTitle: 'Prêt pour une partie ?',
  bandText:
    'Seul contre des bots, à plusieurs sur un seul appareil, en Wi-Fi ou en ligne. Les règles de cette page sont celles du jeu, et chacune se règle.',
  bandPlay: 'Jouer maintenant',
};

export type RulebookText = typeof fr;

/** French spacing: a no-break space before : ; ! ? » and after «, wherever the source has a plain one. */
export const frenchSpaces = (s: string) => s.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');

/** Every string of a dictionary passed through `f`, arrays and objects included. */
function mapStrings<T>(value: T, f: (s: string) => string): T {
  if (typeof value === 'string') return f(value) as T;
  if (Array.isArray(value)) return value.map((v) => mapStrings(v, f)) as T;
  if (value && typeof value === 'object')
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, mapStrings(v, f)])) as T;
  return value;
}

export default mapStrings(fr, frenchSpaces);
