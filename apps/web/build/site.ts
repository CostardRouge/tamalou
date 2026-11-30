import { language, legalDir, READY_LANGS, type ReadyLang } from '@tamalou/shared';

/**
 * Every fact about the site that its pages repeat (ADR-0017): where it lives, its pages and their languages (the list
 * is packages/shared languages.ts, ADR-0028). Read by the build (build/pages.ts) and by the tests; no secret here,
 * everything ends up in the pages.
 */

/** The canonical address; a build for another host sets VITE_SITE_URL. GitHub Pages serves a copy under /tamalou/. */
export const SITE_URL = 'https://tamalou.steevepommier.com/';

export const SOURCE_URL = 'https://github.com/CostardRouge/tamalou';
export const LICENSE_URL = `${SOURCE_URL}/blob/main/LICENSE`;
export const AUTHOR = { name: 'Steeve Pommier', url: 'https://steevepommier.com/' };

/** Where to write about the site, the legal notice, a takedown, a translation (a module of its own: the game reads it). */
export { CONTACT } from '../src/contact.ts';

/** Audience measurement (ADR-0018): the author's self-hosted Umami, the one Versus and steevepommier.com report to. */
export const ANALYTICS = {
  /** The tracker, named /insight on the instance (TRACKER_SCRIPT_NAME): /script.js is on the filter lists. */
  src: 'https://insight.steevepommier.com/insight',
  /** Tamalou's key in the Umami dashboard; VITE_UMAMI_WEBSITE_ID overrides it, empty turns measurement off. */
  websiteId: '73c51517-64a5-4a99-aa90-86a51dfa2dd5',
  /** Hosts allowed to report besides the canonical one: the GitHub Pages copy. A LAN server never reports. */
  domains: ['tamalou.steevepommier.com', 'costardrouge.github.io'],
};

/**
 * The light theme's tokens (src/styles/tokens.css) for what is drawn outside CSS: the theme-color tags and the social
 * cards (scripts/card.mjs). test/icons.test.ts holds them to the stylesheet.
 */
export const COLORS = {
  bg: '#eceef2',
  bgDark: '#0e1015',
  ink: '#13151b',
  muted: '#5a6072',
  a: '#2743f5',
  b: '#e4492a',
  cardFace: '#fffdf8',
  cardEdge: '#c9ced8',
  cardBackInk: '#dfe5ff',
} as const;

/** `moved`: an old address that sends its visitor on (the game was at jouer/ before play/). */
export type PageKind = 'home' | 'rules' | 'play' | 'legal' | 'moved';

export interface Page {
  /** The HTML file, relative to apps/web (Vite's root). */
  file: string;
  /** Its address on the site, relative to the root: '' for the home page, 'play/' for the game. */
  path: string;
  /** The language its words are in; the game (`play/`) is one page for every language and says French by default. */
  lang: ReadyLang;
  kind: PageKind;
}

/**
 * The rules page's folder in each language (docs/plans/marketing.md, A2): the language's own word where it is written
 * in Latin letters, `rules/` otherwise (an address stays ASCII). A word changed later breaks shared links: keep them.
 */
const RULES_WORD: Record<ReadyLang, string> = {
  fr: 'regles',
  en: 'rules',
  es: 'reglas',
  it: 'regole',
  pt: 'regras',
  de: 'regeln',
  ja: 'rules',
  'zh-Hans': 'rules',
  'zh-Hant': 'rules',
};
export const rulesDir = (lang: ReadyLang): string => `${language(lang).dir}${RULES_WORD[lang]}/`;

/**
 * A home page and a legal notice per ready language (`/`, `/en/`, `/es/`…; `/mentions-legales/`, `/en/legal/`,
 * `/es/legal/`…), each with its shell (`<dir>index.html`, whose `lang` the build sets), the one game and the old
 * address. A language made ready needs its three shells (home, rules, legal notice), copies of English's.
 */
export const PAGES: Page[] = [
  ...READY_LANGS.map(
    (lang): Page => ({ file: `${language(lang).dir}index.html`, path: language(lang).dir, lang, kind: 'home' }),
  ),
  ...READY_LANGS.map(
    (lang): Page => ({ file: `${rulesDir(lang)}index.html`, path: rulesDir(lang), lang, kind: 'rules' }),
  ),
  { file: 'play/index.html', path: 'play/', lang: 'fr', kind: 'play' },
  ...READY_LANGS.map(
    (lang): Page => ({ file: `${legalDir(lang)}index.html`, path: legalDir(lang), lang, kind: 'legal' }),
  ),
  { file: 'jouer/index.html', path: 'jouer/', lang: 'fr', kind: 'moved' },
];

/** The same page in every language (hreflang): the home pages, the rules, the legal notices; none for the game. */
export const versionsOf = (page: Page): Page[] =>
  page.kind === 'home' || page.kind === 'rules' || page.kind === 'legal'
    ? PAGES.filter((p) => p.kind === page.kind)
    : [];

/** The game's address from the root. */
export const PLAY_PATH = 'play/';

export interface SocialCard {
  /** The PNG in public/, drawn by scripts/card.mjs and committed. */
  path: string;
  width: number;
  height: number;
  /** What the card shows, for og:image:alt. */
  alt: string;
}

/**
 * The link preview of each language (COMMON-PROJECT-SPEC C17): a 1200×630 card, not the icon, named by the og:image
 * tags of every page of that language. A redrawn card takes a new file name: unfurlers cache a card by its URL.
 */
export const OG_IMAGES: Record<ReadyLang, SocialCard> = {
  fr: {
    path: 'og-v2.png',
    width: 1200,
    height: 630,
    alt: 'Tamalou : quatre cartes, de la mémoire et du bluff. Le jeu de cartes, seul contre des bots, à plusieurs sur un seul appareil ou en ligne.',
  },
  en: {
    path: 'og-en-v2.png',
    width: 1200,
    height: 630,
    alt: 'Tamalou: four cards, memory and bluff. The card game, solo against bots, around one device or online.',
  },
  es: {
    path: 'og-es-v2.png',
    width: 1200,
    height: 630,
    alt: 'Tamalou: cuatro cartas, memoria y farol. El juego de cartas, solo contra bots, varios en un solo dispositivo o en línea.',
  },
  it: {
    path: 'og-it-v2.png',
    width: 1200,
    height: 630,
    alt: 'Tamalou: quattro carte, memoria e bluff. Il gioco di carte, da solo contro i bot, in più persone su un solo dispositivo o online.',
  },
  pt: {
    path: 'og-pt-v2.png',
    width: 1200,
    height: 630,
    alt: 'Tamalou: quatro cartas, memória e blefe. O jogo de cartas, sozinho contra bots, em grupo num só aparelho ou on-line.',
  },
  de: {
    path: 'og-de-v2.png',
    width: 1200,
    height: 630,
    alt: 'Tamalou: vier Karten, Gedächtnis und Bluff. Das Kartenspiel, allein gegen Bots, zu mehreren an einem Gerät oder online.',
  },
  ja: {
    path: 'og-ja-v2.png',
    width: 1200,
    height: 630,
    alt: 'Tamalou：4枚のカード、記憶力とブラフ。ひとりでボットと、1台をみんなで、またはオンラインで遊べるトランプゲーム。',
  },
  'zh-Hans': {
    path: 'og-zh-hans-v2.png',
    width: 1200,
    height: 630,
    alt: 'Tamalou：四张牌，靠记忆和虚张声势。这款纸牌游戏可以单人对战机器人，多人共用一台设备，或者在线玩。',
  },
  'zh-Hant': {
    path: 'og-zh-hant-v2.png',
    width: 1200,
    height: 630,
    alt: 'Tamalou：四張牌，靠記憶和虛張聲勢。這款紙牌遊戲可以單人對戰機器人，多人共用一台裝置，或者線上玩。',
  },
};

/** What the card says, in the home page's own words (src/landing/text/<code>.ts): three short lines, a sentence, the button and its note. */
export const CARD_COPY: Record<
  ReadyLang,
  { lines: [string, string, string]; body: string; cta: string; note: string }
> = {
  fr: {
    lines: ['Quatre cartes,', 'de la mémoire', 'et du bluff.'],
    body: 'Le plus petit total gagne. Seul contre des bots, à plusieurs sur un appareil, en Wi-Fi ou en ligne.',
    cta: 'Jouer',
    note: 'Gratuit, sans compte',
  },
  en: {
    lines: ['Four cards,', 'memory', 'and bluff.'],
    body: 'The lowest total wins. Solo against bots, around one device, on your Wi-Fi or online.',
    cta: 'Play',
    note: 'Free, no account',
  },
  es: {
    lines: ['Cuatro cartas,', 'memoria', 'y farol.'],
    body: 'Gana el total más bajo. Solo contra bots, varios en un dispositivo, por wifi o en línea.',
    cta: 'Jugar',
    note: 'Gratis, sin cuenta',
  },
  it: {
    lines: ['Quattro carte,', 'memoria', 'e bluff.'],
    body: 'Vince il totale più basso. Da solo contro i bot, in più persone su un dispositivo, in Wi-Fi o online.',
    cta: 'Gioca',
    note: 'Gratis, senza account',
  },
  pt: {
    lines: ['Quatro cartas,', 'memória', 'e blefe.'],
    body: 'Ganha o menor total. Sozinho contra bots, em grupo num aparelho, no Wi-Fi ou on-line.',
    cta: 'Jogar',
    note: 'Grátis, sem cadastro',
  },
  de: {
    lines: ['Vier Karten,', 'Gedächtnis', 'und Bluff.'],
    body: 'Die kleinste Summe gewinnt. Gegen Bots, zu mehreren an einem Gerät, im WLAN oder online.',
    cta: 'Spielen',
    note: 'Kostenlos, ohne Konto',
  },
  ja: {
    lines: ['4枚のカード、', '記憶力と', 'ブラフ。'],
    body: '合計がいちばん少ない人の勝ち。ひとりでボットと、1\u2060台をみんなで、Wi-Fiでもオンラインでも。',
    cta: 'プレイ',
    note: '無料、アカウント不要',
  },
  'zh-Hans': {
    lines: ['四张牌，', '靠记忆，', '也靠虚张声势。'],
    body: '总分最低的人获胜。单人对战机器人，多人共用一台设\u2060备，局域网或在线都能玩。',
    cta: '开始',
    note: '免费，无需账号',
  },
  'zh-Hant': {
    lines: ['四張牌，', '靠記憶，', '也靠虛張聲勢。'],
    body: '總分最低的人獲勝。單人對戰機器人，多人共用一台裝\u2060置，區域網路或線上都能玩。',
    cta: '開始',
    note: '免費，不用帳號',
  },
};

/**
 * The colours the pages' `theme-color`, the manifest and the icons share: the values of src/styles/tokens.css
 * (Versus's, ADR-0007) copied here because a manifest is plain JSON read once at install.
 */
export const THEME = {
  /** Page background, light and dark (`--bg`). */
  bg: { light: COLORS.bg, dark: COLORS.bgDark },
  /** Cobalt (`--a`): the card back, the icon's ground. */
  accent: COLORS.a,
} as const;

/** What the installed app is called: the same name in every language (the word is never translated, ADR-0028). */
export const APP = { name: 'Tamalou' } as const;

/**
 * Shortcuts on the installed app's icon (a long press on Android, a right click on desktop). Each opens the game
 * with `?shortcut=<key>`, which the app reads once and drops from the address (src/pwa.ts). Their icons are drawn
 * by scripts/icons.mjs from `public/<icon>.svg`; like the other icons, a new drawing gets new file names. Their words
 * are each language's (`MANIFEST_TEXT`).
 */
export const SHORTCUTS = [
  { key: 'solo', icon: 'shortcut-solo' },
  { key: 'pass', icon: 'shortcut-pass' },
] as const;
export type ShortcutKey = (typeof SHORTCUTS)[number]['key'];
export const SHORTCUT_SIZES = [96, 192] as const;

/**
 * Screenshots in the manifest, for the richer install dialog (Chrome on Android shows the narrow ones, desktop the
 * wide ones). Taken from the real game by scripts/screenshots.ts, files committed in public/, never precached; like
 * the icons, new pictures get new file names. Each form factor keeps one size: the browser wants them alike,
 * between 320 and 3840 px, the long side at most 2.3 times the short one. The pictures are French's for every
 * language (docs/plans/languages.md § 2.8); their labels are each language's.
 */
export const SCREEN_SIZES = {
  narrow: { width: 390, height: 844, scale: 2 },
  wide: { width: 1280, height: 800, scale: 1 },
} as const;
export type ScreenForm = keyof typeof SCREEN_SIZES;
export type ScreenView = 'home' | 'table' | 'rules';
export interface Screenshot {
  file: string;
  form: ScreenForm;
  /** What the script puts on screen (scripts/screenshots.ts). */
  view: ScreenView;
}
export const SCREENSHOTS: Screenshot[] = [
  { file: 'screen-table-narrow.png', form: 'narrow', view: 'table' },
  { file: 'screen-hand-narrow.png', form: 'narrow', view: 'home' },
  { file: 'screen-rules-narrow.png', form: 'narrow', view: 'rules' },
  { file: 'screen-table-wide.png', form: 'wide', view: 'table' },
  { file: 'screen-hand-wide.png', form: 'wide', view: 'home' },
];

/** What the installed app says of itself in a language: its manifest (build/pwa.ts, one file per language). */
export interface ManifestText {
  description: string;
  shortcuts: Record<ShortcutKey, { name: string; short: string; description: string }>;
  /** The screenshots' labels, by what they show. */
  screens: Record<ScreenView, string>;
}

/**
 * The manifest's words per language (docs/plans/languages.md § 2.8): every manifest has the same `id` and start
 * address, so installing from any language is the same app; each home page links its own, and the game swaps the
 * link to the language on screen before an install (src/pwa.ts).
 */
export const MANIFEST_TEXT: Record<ReadyLang, ManifestText> = {
  fr: {
    description: 'Le jeu de cartes Tamalou : quatre cartes, de la mémoire et du bluff.',
    shortcuts: {
      solo: {
        name: 'Partie solo',
        short: 'Solo',
        description: 'Une partie contre les bots, avec tes derniers réglages',
      },
      pass: {
        name: 'À plusieurs, un seul appareil',
        short: 'À plusieurs',
        description: 'L’appareil passe de main en main autour de la table',
      },
    },
    screens: {
      table: 'La table : tes quatre cartes, la pioche et la défausse',
      home: 'Seul contre des bots, à plusieurs sur un seul appareil ou en ligne',
      rules: 'Les règles de la table, à feuilleter',
    },
  },
  en: {
    description: 'The Tamalou card game: four cards, memory and bluff.',
    shortcuts: {
      solo: { name: 'Solo game', short: 'Solo', description: 'A game against the bots, with your last settings' },
      pass: {
        name: 'Several players, one device',
        short: 'Together',
        description: 'The device goes from hand to hand around the table',
      },
    },
    screens: {
      table: 'The table: your four cards, the draw pile and the discard',
      home: 'Solo against bots, several players on one device, or online',
      rules: 'The table’s rules, to leaf through',
    },
  },
  es: {
    description: 'El juego de cartas Tamalou: cuatro cartas, memoria y farol.',
    shortcuts: {
      solo: {
        name: 'Partida en solitario',
        short: 'Solitario',
        description: 'Una partida contra los bots, con tus últimos ajustes',
      },
      pass: {
        name: 'Varios, un solo dispositivo',
        short: 'Varios',
        description: 'El dispositivo pasa de mano en mano alrededor de la mesa',
      },
    },
    screens: {
      table: 'La mesa: tus cuatro cartas, el mazo y el descarte',
      home: 'Solo contra bots, varios en un solo dispositivo o en línea',
      rules: 'Las reglas de la mesa, para hojear',
    },
  },
  it: {
    description: 'Il gioco di carte Tamalou: quattro carte, memoria e bluff.',
    shortcuts: {
      solo: {
        name: 'Partita in solitario',
        short: 'Solitario',
        description: 'Una partita contro i bot, con le tue ultime impostazioni',
      },
      pass: {
        name: 'In più persone, un solo dispositivo',
        short: 'In gruppo',
        description: 'Il dispositivo passa di mano in mano attorno al tavolo',
      },
    },
    screens: {
      table: 'Il tavolo: le tue quattro carte, il mazzo e gli scarti',
      home: 'Da solo contro i bot, in più persone su un solo dispositivo o online',
      rules: 'Le regole del tavolo, da sfogliare',
    },
  },
  pt: {
    description: 'O jogo de cartas Tamalou: quatro cartas, memória e blefe.',
    shortcuts: {
      solo: {
        name: 'Partida solo',
        short: 'Solo',
        description: 'Uma partida contra os bots, com suas últimas configurações',
      },
      pass: {
        name: 'Em grupo, um só aparelho',
        short: 'Em grupo',
        description: 'O aparelho passa de mão em mão ao redor da mesa',
      },
    },
    screens: {
      table: 'A mesa: suas quatro cartas, o monte e o descarte',
      home: 'Sozinho contra bots, em grupo num só aparelho ou on-line',
      rules: 'As regras da mesa, para folhear',
    },
  },
  de: {
    description: 'Das Kartenspiel Tamalou: vier Karten, Gedächtnis und Bluff.',
    shortcuts: {
      solo: {
        name: 'Solospiel',
        short: 'Solo',
        description: 'Ein Spiel gegen die Bots, mit deinen letzten Einstellungen',
      },
      pass: {
        name: 'Zu mehreren an einem Gerät',
        short: 'Zu mehreren',
        description: 'Das Gerät geht am Tisch von Hand zu Hand',
      },
    },
    screens: {
      table: 'Der Tisch: deine vier Karten, der Stapel und der Ablagestapel',
      home: 'Allein gegen Bots, zu mehreren an einem Gerät oder online',
      rules: 'Die Regeln des Tisches, zum Durchblättern',
    },
  },
  ja: {
    description: 'トランプゲームTamalou：4枚のカード、記憶力とブラフ。',
    shortcuts: {
      solo: { name: 'ソロプレイ', short: 'ソロ', description: '前回の設定で、ボットと対戦' },
      pass: { name: '1台をみんなで', short: 'みんなで', description: 'テーブルを囲んで、端末を順番に手渡して遊ぶ' },
    },
    screens: {
      table: 'テーブル：自分の4枚のカード、山札と捨て札',
      home: 'ひとりでボットと、1台をみんなで、またはオンラインで',
      rules: 'めくって読める、テーブルのルール',
    },
  },
  'zh-Hans': {
    description: 'Tamalou纸牌游戏：四张牌，靠记忆，也靠虚张声势。',
    shortcuts: {
      solo: { name: '单人游戏', short: '单人', description: '和机器人打一场，沿用你上次的设置' },
      pass: { name: '多人，一台设备', short: '多人', description: '设备在牌桌旁的大家手中轮流传递' },
    },
    screens: {
      table: '牌桌：你的四张牌、牌堆和弃牌堆',
      home: '单人对战机器人，多人共用一台设备，或者在线玩',
      rules: '牌桌的规则，一张张翻看',
    },
  },
  'zh-Hant': {
    description: 'Tamalou紙牌遊戲：四張牌，靠記憶，也靠虛張聲勢。',
    shortcuts: {
      solo: { name: '單人遊戲', short: '單人', description: '和機器人打一場，沿用你上次的設定' },
      pass: { name: '多人，一台裝置', short: '多人', description: '裝置在牌桌旁的大家手中輪流傳遞' },
    },
    screens: {
      table: '牌桌：你的四張牌、牌堆和棄牌堆',
      home: '單人對戰機器人，多人共用一台裝置，或者線上玩',
      rules: '牌桌的規則，一張張翻看',
    },
  },
};

/** A language's manifest at the site's root (the game reads the same rule to swap it). */
export { manifestFile } from '@tamalou/shared/languages';

/** The page a file is, from its path relative to apps/web (any separator). */
export function pageOf(file: string): Page | undefined {
  const f = file.replaceAll('\\', '/').replace(/^\/+/, '');
  return PAGES.find((p) => p.file === f);
}

/** From a page to the site's root: '' at the root, '../' one folder down. */
export const toRoot = (page: Page): string => '../'.repeat(page.path.split('/').filter(Boolean).length);

/** The canonical address of the build (VITE_SITE_URL, else SITE_URL), always ending in '/'. */
export function siteUrl(env: Record<string, string | undefined>): string {
  const raw = env.VITE_SITE_URL?.trim() || SITE_URL;
  try {
    const url = new URL(raw);
    if (url.protocol === 'https:' || url.protocol === 'http:')
      return url.href.endsWith('/') ? url.href : `${url.href}/`;
  } catch {
    /* an unusable address keeps the default */
  }
  return SITE_URL;
}
