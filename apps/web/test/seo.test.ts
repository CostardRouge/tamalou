import { READY_LANGS } from '@tamalou/shared/languages';
import { describe, expect, it } from 'vitest';
import { notFoundHtml, notFoundScript } from '../build/notfound.ts';
import { pageHead } from '../build/pages.ts';
import { precacheList } from '../build/pwa.ts';
import { contentSecurityPolicy, scriptHash } from '../build/security.ts';
import { GENERATED, generatedFiles, indexedPages, lastmod, llmsTxt, robotsTxt, sitemapXml } from '../build/seo.ts';
import { PAGES, PLAY_PATH, SITE_URL, SOURCE_URL, toRoot } from '../build/site.ts';
import { LANDING } from '../src/landing/text/index.ts';

// Findability (COMMON-PROJECT-SPEC C17): what a crawler or an answer engine reads, written at build time from
// build/site.ts and held here to the pages' own heads.

describe('findability', () => {
  it('lets every crawler in, keeps the rooms API out, and names the sitemap', () => {
    const robots = robotsTxt(SITE_URL);
    expect(robots).toContain('User-agent: *\nAllow: /\nDisallow: /api/');
    expect(robots).toContain(`Sitemap: ${SITE_URL}sitemap.xml`);
  });

  it('lists in the sitemap exactly the pages with a canonical address, never one that says noindex', () => {
    const xml = sitemapXml(SITE_URL, '2026-10-19');
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs).toEqual(indexedPages().map((p) => `${SITE_URL}${p.path}`));
    // A home page and a legal notice per ready language.
    expect(locs).toHaveLength(3 * READY_LANGS.length);
    for (const page of PAGES) {
      const listed = locs.includes(`${SITE_URL}${page.path}`);
      expect(listed, page.file).toBe(!pageHead(page, SITE_URL).includes('noindex'));
    }
    expect(xml).toContain('<lastmod>2026-10-19</lastmod>');
    // Each address lists its versions in every language, as its page's head does.
    expect(xml).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"');
    expect(xml.match(/<xhtml:link rel="alternate" hreflang="en" href="[^"]+en\/legal\/" \/>/g)).toHaveLength(
      READY_LANGS.length,
    );
    expect(xml.match(/hreflang="x-default"/g)).toHaveLength(locs.length);
  });

  it('writes llms.txt with the game and every address worth reading', () => {
    const txt = llmsTxt(SITE_URL);
    expect(txt.startsWith('# Tamalou\n')).toBe(true);
    // The game stands on its own name, never a commercial cousin's (docs/plans/marketing.md, § 2).
    expect(txt).not.toMatch(/Cabo|Golf/);
    for (const url of [
      SITE_URL,
      `${SITE_URL}en/`,
      `${SITE_URL}${PLAY_PATH}`,
      `${SITE_URL}mentions-legales/`,
      `${SITE_URL}en/legal/`,
      `${SITE_URL}regles/`,
      `${SITE_URL}de/regeln/`,
      `${SITE_URL}zh-hant/rules/`,
      SOURCE_URL,
    ])
      expect(txt).toContain(`](${url})`);
  });

  it('points at the sitemap and llms.txt from the indexed pages, relatively', () => {
    for (const page of PAGES) {
      const head = pageHead(page, SITE_URL);
      const indexed = indexedPages().includes(page);
      expect(head.includes(`href="${toRoot(page)}sitemap.xml"`), page.file).toBe(indexed);
      expect(head.includes(`href="${toRoot(page)}llms.txt"`), page.file).toBe(indexed);
    }
  });

  it('writes the generated files at the root with their types, and keeps them out of the offline cache', () => {
    const files = generatedFiles(SITE_URL, '2026-10-19');
    expect(Object.keys(files)).toEqual([...GENERATED]);
    expect(files['robots.txt']?.type).toBe('text/plain; charset=utf-8');
    expect(files['sitemap.xml']?.type).toBe('application/xml; charset=utf-8');
    expect(files['llms.txt']?.type).toBe('text/markdown; charset=utf-8');
    expect(precacheList(['robots.txt', 'index.html', 'sitemap.xml', 'llms.txt', '_headers'])).toEqual(['./']);
    expect(lastmod()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('the 404 page', () => {
  const html = notFoundHtml();

  it('is written at the root and served by every host, never stored for offline', () => {
    expect(generatedFiles(SITE_URL, '2026-10-23')['404.html']).toEqual({
      body: html,
      type: 'text/html; charset=utf-8',
    });
    expect(precacheList(['404.html', 'index.html'])).toEqual(['./']);
  });

  it('stands alone at any depth: no stylesheet, script or image to fetch, links from the root', () => {
    expect(html).toContain('<meta name="robots" content="noindex" />');
    expect(html).not.toMatch(/<link rel="stylesheet"|<script src=|<img /);
    expect(html).not.toMatch(/(?:href|src)="\.{0,2}\/?(?:assets|icon)/);
    expect(html).toContain('--bg: #eceef2');
    expect(html).toContain('<svg class="mark"');
    const hrefs = [...html.matchAll(/<a [^>]*href="([^"]*)"/g)].map((m) => m[1]);
    expect(hrefs).toEqual([`/${PLAY_PATH}`, '/', `/${PLAY_PATH}`, '/en/']);
    for (const m of html.matchAll(/<a [^>]*data-to="([^"]*)" href="([^"]*)"/g)) expect(m[2]).toBe(`/${m[1]}`);
  });

  it('speaks French first, then English, from the home page dictionary', () => {
    expect(html).toContain('<html lang="fr">');
    expect(html).toContain(`<title>${LANDING.fr.notFoundTitle}</title>`);
    expect(html).toContain(LANDING.fr.notFoundHeading);
    expect(html).toContain('<section class="other" lang="en">');
    expect(html).toContain(LANDING.en.notFoundHeading);
  });

  it('names its one inline script in the content security policy', () => {
    const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1] ?? '');
    expect(scripts).toEqual([notFoundScript()]);
    expect(contentSecurityPolicy()).toContain(scriptHash(notFoundScript()));
  });
});
