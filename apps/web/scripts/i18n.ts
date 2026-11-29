// The translations' commands (ADR-0028, docs/plans/languages.md § 3.2), from the repository's root:
//
//   pnpm i18n:status [code…]   what each language lacks: missing, stale (French changed since), unstamped, same as French
//   pnpm i18n:stamp <code>     records that the language's keys are translated from today's French (lock.json)
//   pnpm i18n:shots <code>     screenshots of the game's screens in that language (scripts/shots.ts)
//   pnpm i18n:review <code> <dir> [--all | key…]
//                              the texts to back-translate (the /translate skill's review): <dir>/<code>.json holds the
//                              language's texts only, <dir>/fr.json the French of the same keys, kept apart so the
//                              reviewer translates back before it sees the source. By default the keys not stamped
//                              yet or stale (what was just translated); `--all` for every key; keys as catalog.key.
//
// `status` exits 1 when a language with files is behind, as the tests do.

import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { isLang, LANGUAGES, type Lang } from '@tamalou/shared/languages';
import { CATALOGS, type Catalog, type CatalogStatus, readCatalog, stamp, status } from '../build/i18n.ts';

const [command, ...args] = process.argv.slice(2);

const list = (title: string, keys: string[]) =>
  keys.length ? `    ${title} (${keys.length}): ${keys.slice(0, 12).join(', ')}${keys.length > 12 ? ', …' : ''}` : null;

async function showStatus(codes: Lang[]): Promise<boolean> {
  let behind = false;
  for (const lang of codes) {
    if (lang === 'fr') continue;
    const s = await status(lang);
    const ready = LANGUAGES.find((l) => l.code === lang)?.ready ? 'ready' : 'not ready';
    const lines: string[] = [];
    for (const catalog of Object.keys(CATALOGS) as Catalog[]) {
      const c: CatalogStatus = s[catalog];
      if (c.absent) {
        lines.push(`  ${catalog}: no file (${CATALOGS[catalog]}/${lang}.ts)`);
        continue;
      }
      const detail = [
        list('missing', c.missing),
        list('stale', c.stale),
        list('unstamped', c.unstamped),
        list('same as French', c.same),
      ].filter(Boolean);
      if (detail.length) behind = true;
      lines.push(detail.length ? `  ${catalog}:\n${detail.join('\n')}` : `  ${catalog}: up to date`);
    }
    console.log(`${lang} (${ready})\n${lines.join('\n')}`);
  }
  return !behind;
}

if (command === 'status') {
  const codes = args.length ? args.filter(isLang) : LANGUAGES.map((l) => l.code);
  process.exit((await showStatus(codes)) ? 0 : 1);
} else if (command === 'stamp') {
  const [code, ...keys] = args;
  if (!isLang(code) || code === 'fr') {
    console.error('usage: pnpm i18n:stamp <code> [key…]   (a language other than fr)');
    process.exit(2);
  }
  const count = await stamp(code, keys.length ? keys : undefined);
  console.log(`${code}: ${count} keys stamped in apps/web/src/i18n/lock.json`);
} else if (command === 'review') {
  const [code, dir, ...rest] = args;
  if (!isLang(code) || code === 'fr' || !dir) {
    console.error('usage: pnpm i18n:review <code> <dir> [--all | catalog.key…]');
    process.exit(2);
  }
  const s = await status(code);
  const own: Record<string, string> = {};
  const french: Record<string, string> = {};
  for (const catalog of Object.keys(CATALOGS) as Catalog[]) {
    const source = (await readCatalog(catalog, 'fr')) ?? {};
    const texts = (await readCatalog(catalog, code)) ?? {};
    const fresh = new Set([...s[catalog].unstamped, ...s[catalog].stale]);
    for (const [key, text] of Object.entries(texts)) {
      const id = `${catalog}.${key}`;
      const wanted = rest.includes('--all') || (rest.length ? rest.includes(id) : fresh.has(key));
      if (!wanted || text === '') continue;
      own[id] = text;
      french[id] = source[key] ?? '';
    }
  }
  const out = resolve(process.cwd(), dir);
  mkdirSync(out, { recursive: true });
  writeFileSync(resolve(out, `${code}.json`), `${JSON.stringify(own, null, 2)}\n`);
  writeFileSync(resolve(out, 'fr.json'), `${JSON.stringify(french, null, 2)}\n`);
  console.log(`${code}: ${Object.keys(own).length} texts to review in ${out}/${code}.json (French in fr.json)`);
} else {
  console.error('usage: node apps/web/scripts/i18n.ts status [code…] | stamp <code> [key…] | review <code> <dir> […]');
  process.exit(2);
}
