// The names strangers see (ADR-0029): drawn by the server, never typed, so nothing a player writes reaches someone they
// do not know and there is nothing to moderate. A name is stored as three numbers (a card, an adjective, 0–999) and
// written in the reader's language: «Dame Rusée 057», "Sly Queen 057". A new language adds its words here.

export interface NameWords {
  /** The thirteen cards, Deux to As, with the gender the adjective agrees with. */
  cards: readonly (readonly [word: string, gender: 'm' | 'f'])[];
  /** The adjectives, masculine then feminine. */
  adjectives: readonly (readonly [m: string, f: string])[];
  /** Where each part goes. */
  pattern: string;
}

const fr: NameWords = {
  cards: [
    ['Deux', 'm'],
    ['Trois', 'm'],
    ['Quatre', 'm'],
    ['Cinq', 'm'],
    ['Six', 'm'],
    ['Sept', 'm'],
    ['Huit', 'm'],
    ['Neuf', 'm'],
    ['Dix', 'm'],
    ['Valet', 'm'],
    ['Dame', 'f'],
    ['Roi', 'm'],
    ['As', 'm'],
  ],
  adjectives: [
    ['Rusé', 'Rusée'],
    ['Malin', 'Maligne'],
    ['Pressé', 'Pressée'],
    ['Discret', 'Discrète'],
    ['Tranquille', 'Tranquille'],
    ['Vif', 'Vive'],
    ['Futé', 'Futée'],
    ['Calme', 'Calme'],
    ['Hardi', 'Hardie'],
    ['Patient', 'Patiente'],
    ['Audacieux', 'Audacieuse'],
    ['Prudent', 'Prudente'],
    ['Joueur', 'Joueuse'],
    ['Rêveur', 'Rêveuse'],
    ['Fier', 'Fière'],
    ['Taquin', 'Taquine'],
  ],
  pattern: '{card} {adj} {num}',
};

const en: NameWords = {
  cards: [
    ['Two', 'm'],
    ['Three', 'm'],
    ['Four', 'm'],
    ['Five', 'm'],
    ['Six', 'm'],
    ['Seven', 'm'],
    ['Eight', 'm'],
    ['Nine', 'm'],
    ['Ten', 'm'],
    ['Jack', 'm'],
    ['Queen', 'f'],
    ['King', 'm'],
    ['Ace', 'm'],
  ],
  adjectives: [
    ['Sly', 'Sly'],
    ['Clever', 'Clever'],
    ['Hasty', 'Hasty'],
    ['Quiet', 'Quiet'],
    ['Calm', 'Calm'],
    ['Quick', 'Quick'],
    ['Canny', 'Canny'],
    ['Steady', 'Steady'],
    ['Bold', 'Bold'],
    ['Patient', 'Patient'],
    ['Daring', 'Daring'],
    ['Careful', 'Careful'],
    ['Playful', 'Playful'],
    ['Dreamy', 'Dreamy'],
    ['Proud', 'Proud'],
    ['Cheeky', 'Cheeky'],
  ],
  pattern: '{adj} {card} {num}',
};

const es: NameWords = {
  cards: [
    ['Dos', 'm'],
    ['Tres', 'm'],
    ['Cuatro', 'm'],
    ['Cinco', 'm'],
    ['Seis', 'm'],
    ['Siete', 'm'],
    ['Ocho', 'm'],
    ['Nueve', 'm'],
    ['Diez', 'm'],
    ['Jota', 'f'],
    ['Reina', 'f'],
    ['Rey', 'm'],
    ['As', 'm'],
  ],
  adjectives: [
    ['Astuto', 'Astuta'],
    ['Pícaro', 'Pícara'],
    ['Apurado', 'Apurada'],
    ['Discreto', 'Discreta'],
    ['Tranquilo', 'Tranquila'],
    ['Veloz', 'Veloz'],
    ['Listo', 'Lista'],
    ['Sereno', 'Serena'],
    ['Osado', 'Osada'],
    ['Paciente', 'Paciente'],
    ['Audaz', 'Audaz'],
    ['Prudente', 'Prudente'],
    ['Juguetón', 'Juguetona'],
    ['Soñador', 'Soñadora'],
    ['Orgulloso', 'Orgullosa'],
    ['Bromista', 'Bromista'],
  ],
  pattern: '{card} {adj} {num}',
};

const it: NameWords = {
  cards: [
    ['Due', 'm'],
    ['Tre', 'm'],
    ['Quattro', 'm'],
    ['Cinque', 'm'],
    ['Sei', 'm'],
    ['Sette', 'm'],
    ['Otto', 'm'],
    ['Nove', 'm'],
    ['Dieci', 'm'],
    ['Fante', 'm'],
    ['Regina', 'f'],
    ['Re', 'm'],
    ['Asso', 'm'],
  ],
  adjectives: [
    ['Astuto', 'Astuta'],
    ['Furbo', 'Furba'],
    ['Frettoloso', 'Frettolosa'],
    ['Discreto', 'Discreta'],
    ['Tranquillo', 'Tranquilla'],
    ['Vivace', 'Vivace'],
    ['Scaltro', 'Scaltra'],
    ['Calmo', 'Calma'],
    ['Ardito', 'Ardita'],
    ['Paziente', 'Paziente'],
    ['Audace', 'Audace'],
    ['Prudente', 'Prudente'],
    ['Giocherellone', 'Giocherellona'],
    ['Sognatore', 'Sognatrice'],
    ['Fiero', 'Fiera'],
    ['Burlone', 'Burlona'],
  ],
  pattern: '{card} {adj} {num}',
};

const pt: NameWords = {
  cards: [
    ['Dois', 'm'],
    ['Três', 'm'],
    ['Quatro', 'm'],
    ['Cinco', 'm'],
    ['Seis', 'm'],
    ['Sete', 'm'],
    ['Oito', 'm'],
    ['Nove', 'm'],
    ['Dez', 'm'],
    ['Valete', 'm'],
    ['Dama', 'f'],
    ['Rei', 'm'],
    ['Ás', 'm'],
  ],
  adjectives: [
    ['Astuto', 'Astuta'],
    ['Esperto', 'Esperta'],
    ['Apressado', 'Apressada'],
    ['Discreto', 'Discreta'],
    ['Tranquilo', 'Tranquila'],
    ['Ligeiro', 'Ligeira'],
    ['Sabido', 'Sabida'],
    ['Calmo', 'Calma'],
    ['Ousado', 'Ousada'],
    ['Paciente', 'Paciente'],
    ['Destemido', 'Destemida'],
    ['Prudente', 'Prudente'],
    ['Brincalhão', 'Brincalhona'],
    ['Sonhador', 'Sonhadora'],
    ['Altivo', 'Altiva'],
    ['Arteiro', 'Arteira'],
  ],
  pattern: '{card} {adj} {num}',
};

const de: NameWords = {
  cards: [
    ['Zwei', 'f'],
    ['Drei', 'f'],
    ['Vier', 'f'],
    ['Fünf', 'f'],
    ['Sechs', 'f'],
    ['Sieben', 'f'],
    ['Acht', 'f'],
    ['Neun', 'f'],
    ['Zehn', 'f'],
    ['Bube', 'm'],
    ['Dame', 'f'],
    ['König', 'm'],
    ['Ass', 'm'],
  ],
  adjectives: [
    ['Listig', 'Listig'],
    ['Schlau', 'Schlau'],
    ['Eilig', 'Eilig'],
    ['Diskret', 'Diskret'],
    ['Gelassen', 'Gelassen'],
    ['Flink', 'Flink'],
    ['Pfiffig', 'Pfiffig'],
    ['Ruhig', 'Ruhig'],
    ['Kühn', 'Kühn'],
    ['Geduldig', 'Geduldig'],
    ['Verwegen', 'Verwegen'],
    ['Vorsichtig', 'Vorsichtig'],
    ['Verspielt', 'Verspielt'],
    ['Verträumt', 'Verträumt'],
    ['Stolz', 'Stolz'],
    ['Frech', 'Frech'],
  ],
  pattern: '{card} {adj} {num}',
};

const ja: NameWords = {
  cards: [
    ['ツー', 'm'],
    ['スリー', 'm'],
    ['フォー', 'm'],
    ['ファイブ', 'm'],
    ['シックス', 'm'],
    ['セブン', 'm'],
    ['エイト', 'm'],
    ['ナイン', 'm'],
    ['テン', 'm'],
    ['ジャック', 'm'],
    ['クイーン', 'm'],
    ['キング', 'm'],
    ['エース', 'm'],
  ],
  adjectives: [
    ['ずる賢い', 'ずる賢い'],
    ['抜け目ない', '抜け目ない'],
    ['せっかちな', 'せっかちな'],
    ['控えめな', '控えめな'],
    ['のんびりした', 'のんびりした'],
    ['すばしこい', 'すばしこい'],
    ['機転のきく', '機転のきく'],
    ['物静かな', '物静かな'],
    ['勇ましい', '勇ましい'],
    ['辛抱強い', '辛抱強い'],
    ['向こう見ずな', '向こう見ずな'],
    ['用心深い', '用心深い'],
    ['遊び好きな', '遊び好きな'],
    ['夢見がちな', '夢見がちな'],
    ['誇り高い', '誇り高い'],
    ['いたずら好きな', 'いたずら好きな'],
  ],
  pattern: '{adj}{card} {num}',
};

const zhHans: NameWords = {
  cards: [
    ['二', 'm'],
    ['三', 'm'],
    ['四', 'm'],
    ['五', 'm'],
    ['六', 'm'],
    ['七', 'm'],
    ['八', 'm'],
    ['九', 'm'],
    ['十', 'm'],
    ['J', 'm'],
    ['Q', 'm'],
    ['K', 'm'],
    ['A', 'm'],
  ],
  adjectives: [
    ['狡黠', '狡黠'],
    ['机灵', '机灵'],
    ['心急', '心急'],
    ['低调', '低调'],
    ['淡定', '淡定'],
    ['敏捷', '敏捷'],
    ['精明', '精明'],
    ['沉着', '沉着'],
    ['大胆', '大胆'],
    ['耐心', '耐心'],
    ['敢拼', '敢拼'],
    ['谨慎', '谨慎'],
    ['爱玩', '爱玩'],
    ['爱做梦', '爱做梦'],
    ['骄傲', '骄傲'],
    ['调皮', '调皮'],
  ],
  pattern: '{adj}的{card} {num}',
};

const zhHant: NameWords = {
  cards: [
    ['二', 'm'],
    ['三', 'm'],
    ['四', 'm'],
    ['五', 'm'],
    ['六', 'm'],
    ['七', 'm'],
    ['八', 'm'],
    ['九', 'm'],
    ['十', 'm'],
    ['J', 'm'],
    ['Q', 'm'],
    ['K', 'm'],
    ['A', 'm'],
  ],
  adjectives: [
    ['狡黠', '狡黠'],
    ['機靈', '機靈'],
    ['心急', '心急'],
    ['低調', '低調'],
    ['淡定', '淡定'],
    ['敏捷', '敏捷'],
    ['精明', '精明'],
    ['沉著', '沉著'],
    ['大膽', '大膽'],
    ['耐心', '耐心'],
    ['敢拚', '敢拚'],
    ['謹慎', '謹慎'],
    ['愛玩', '愛玩'],
    ['愛做夢', '愛做夢'],
    ['驕傲', '驕傲'],
    ['調皮', '調皮'],
  ],
  pattern: '{adj}的{card} {num}',
};

export const NAME_WORDS = { fr, en, es, it, pt, de, ja, 'zh-Hans': zhHans, 'zh-Hant': zhHant } as const;
export type NameLang = keyof typeof NAME_WORDS;
export const NAME_LANGS = Object.keys(NAME_WORDS) as NameLang[];

const CARDS = fr.cards.length;
const ADJECTIVES = fr.adjectives.length;

export interface RankedName {
  card: number;
  adj: number;
  num: number;
}

const pick = (random: () => number, n: number) => Math.min(n - 1, Math.floor(random() * n));

/** A new name, as stored: "card.adjective.number". */
export function drawName(random: () => number = Math.random): string {
  return `${pick(random, CARDS)}.${pick(random, ADJECTIVES)}.${pick(random, 1000)}`;
}

/** A stored name's parts, or null when it is not one. */
export function parseName(key: string): RankedName | null {
  const m = /^(\d{1,2})\.(\d{1,2})\.(\d{1,3})$/.exec(key);
  if (!m) return null;
  const [card, adj, num] = [Number(m[1]), Number(m[2]), Number(m[3])];
  return card < CARDS && adj < ADJECTIVES ? { card, adj, num } : null;
}

/** A stored name in a language; the key itself when it does not read (it never should). */
export function nameText(key: string, lang: NameLang = 'fr'): string {
  const n = parseName(key);
  const words = NAME_WORDS[lang];
  const card = n && words.cards[n.card];
  const adj = n && words.adjectives[n.adj];
  if (!n || !card || !adj) return key;
  return words.pattern
    .replace('{card}', card[0])
    .replace('{adj}', card[1] === 'f' ? adj[1] : adj[0])
    .replace('{num}', String(n.num).padStart(3, '0'));
}
