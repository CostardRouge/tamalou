import type { ReadyLang } from '@tamalou/shared';
import de from './de.ts';
import en from './en.ts';
import es from './es.ts';
import fr, { type LegalText } from './fr.ts';
import it from './it.ts';
import pt from './pt.ts';

export type { LegalText } from './fr.ts';

/** The legal notice of every language that has pages, for the build (src/legal/markup.ts) and the tests. */
export const LEGAL: Record<ReadyLang, LegalText> = { fr, en, es, it, pt, de };
