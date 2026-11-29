import { nameText } from '@tamalou/ranking';
import { currentLang } from '../i18n/index.ts';

/** A generated name, as stored, in the reader's language (French words where a language has none yet). */
export const rankedName = (key: string) => nameText(key, currentLang() === 'en' ? 'en' : 'fr');
