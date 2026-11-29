import { NAME_LANGS, type NameLang, nameText } from '@tamalou/ranking';
import { currentLang } from '../i18n/index.ts';

/** A generated name, as stored, in the reader's language (French words where a language has none yet). */
export const rankedName = (key: string) => {
  const lang = currentLang();
  return nameText(key, (NAME_LANGS as string[]).includes(lang) ? (lang as NameLang) : 'fr');
};
