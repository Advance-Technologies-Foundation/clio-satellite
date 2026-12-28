import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

const ROOT = resolve(import.meta.dirname, '..');

function readFile(rel) {
  return readFileSync(resolve(ROOT, rel), 'utf8');
}

describe('Extension packaging', () => {
  it('all HTML pages referenced in the extension exist on disk', () => {
    const manifest = JSON.parse(readFile('manifest.json'));
    const background = readFile('background.js');

    const referenced = new Set();

    // options_page in manifest
    if (manifest.options_page) referenced.add(manifest.options_page);

    // chrome.runtime.getURL('...') calls in background.js
    for (const [, file] of background.matchAll(/getURL\(['"]([^'"]+\.html)['"]\)/g)) {
      referenced.add(file);
    }

    for (const file of referenced) {
      expect(existsSync(resolve(ROOT, file)), `${file} is referenced but does not exist`).toBe(true);
    }
  });

  it('all referenced HTML pages are explicitly included in the release ZIP', () => {
    const manifest = JSON.parse(readFile('manifest.json'));
    const background = readFile('background.js');
    const workflow = readFile('.github/workflows/release.yml');

    // The workflow excludes *.html globally, then re-adds specific files via "zip -uj"
    const zipUjLine = workflow.match(/zip -uj[^\n]+/)?.[0] ?? '';

    const referenced = new Set();
    if (manifest.options_page) referenced.add(manifest.options_page);
    for (const [, file] of background.matchAll(/getURL\(['"]([^'"]+\.html)['"]\)/g)) {
      referenced.add(file);
    }

    for (const file of referenced) {
      expect(zipUjLine, `${file} is excluded by *.html but not re-added in the release workflow`).toContain(file);
    }
  });

  it('scripts loaded by the service worker exist and are not excluded from the release ZIP', () => {
    const background = readFile('background.js');
    const workflow = readFile('.github/workflows/release.yml');
    const excluded = [...workflow.matchAll(/-x "([^"]+)"/g)].map(m => m[1]);
    const imported = [...background.matchAll(/importScripts\(['"]([^'"]+)['"]\)/g)].map(m => m[1]);
    expect(imported).toEqual(expect.arrayContaining(['news/newsFetcher.js', 'analytics/config.js', 'analytics/analytics.js', 'profiles/profileStore.js']));
    for (const file of imported) {
      expect(existsSync(resolve(ROOT, file)), `${file} is imported but does not exist`).toBe(true);
      const dir = file.split('/')[0] + '/*';
      expect(excluded, `${file} would be left out of the release ZIP`).not.toContain(dir);
    }
  });

  it('the analytics config in git has no GA4 property: only the release workflow fills it', () => {
    const config = readFile('analytics/config.js');
    expect(config).toMatch(/measurementId: ''/);
    expect(config).toMatch(/apiSecret: ''/);
    expect(readFile('.github/workflows/release.yml')).toMatch(/secrets\.GA_MEASUREMENT_ID/);
  });

  it('news styles are injected on login and Shell pages', () => {
    const manifest = JSON.parse(readFile('manifest.json'));
    for (const script of manifest.content_scripts) {
      expect(script.css).toContain('styles/news.css');
    }
  });

  it('every content script, style and page script exists', () => {
    const manifest = JSON.parse(readFile('manifest.json'));
    // content.js is built from src/
    const files = manifest.content_scripts.flatMap(s => [...s.js, ...s.css]).filter(f => f !== 'content.js');
    for (const page of ['options.html', 'environments.html']) {
      files.push(...[...readFile(page).matchAll(/<script src="([^"]+)"/g)].map(m => m[1]));
    }
    expect(files).toContain('profiles/profileStore.js');
    for (const file of files) expect(existsSync(resolve(ROOT, file)), `${file} does not exist`).toBe(true);
  });
});
