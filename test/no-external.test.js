// The templates must not make a single request to another host:
// no CDN, no web fonts, no analytics, no remote images.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { allPages, isRemote, read, root, tags, templateDirs } from '../scripts/html-utils.mjs';

// Attributes that make the browser fetch something, per element.
const FETCHING = {
  script: ['src'],
  link: ['href'],
  img: ['src', 'srcset'],
  source: ['src', 'srcset'],
  iframe: ['src'],
  video: ['src', 'poster'],
  audio: ['src'],
  track: ['src'],
  embed: ['src'],
  object: ['data'],
  input: ['src'],
  image: ['href', 'xlink:href'],
  use: ['href', 'xlink:href'],
  form: ['action'],
};

// <link rel="canonical"> only names the page's own address; nothing is downloaded.
const NON_FETCHING_LINK_RELS = new Set(['canonical']);

function remoteUrlsInSrcset(value) {
  return value.split(',').map((part) => part.trim().split(/\s+/)[0]).filter((url) => url && isRemote(url));
}

function remoteCssUrls(css) {
  const found = [];
  for (const match of css.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi)) {
    if (isRemote(match[2])) found.push(match[2]);
  }
  for (const match of css.matchAll(/@import\s+(?:url\()?\s*['"]?([^'");\s]+)/gi)) {
    found.push(`@import ${match[1]}`);
  }
  return found;
}

for (const page of allPages()) {
  const html = read(page);

  test(`${page}: loads nothing from another host`, () => {
    const remote = [];
    for (const tag of tags(html)) {
      const attrs = FETCHING[tag.name];
      if (!attrs) continue;
      if (tag.name === 'link' && NON_FETCHING_LINK_RELS.has(tag.attrs.rel)) continue;
      for (const attr of attrs) {
        const value = tag.attrs[attr];
        if (!value) continue;
        const urls = attr === 'srcset' ? remoteUrlsInSrcset(value) : isRemote(value) ? [value] : [];
        for (const url of urls) remote.push(`<${tag.name} ${attr}="${url}">`);
      }
      if (tag.attrs.style) remote.push(...remoteCssUrls(tag.attrs.style));
    }
    for (const block of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
      remote.push(...remoteCssUrls(block[1]));
    }
    assert.deepEqual(remote, []);
  });

  test(`${page}: no resource hints or http-equiv tricks that contact other hosts`, () => {
    for (const tag of tags(html)) {
      if (tag.name === 'link') {
        assert.ok(!/preconnect|dns-prefetch|prefetch|prerender/i.test(tag.attrs.rel ?? ''), `link rel="${tag.attrs.rel}"`);
      }
      if (tag.name === 'meta') {
        assert.notEqual((tag.attrs['http-equiv'] ?? '').toLowerCase(), 'refresh');
      }
    }
  });
}

const cssAndJs = ['gallery.css', 'gallery.js'];
for (const dir of templateDirs()) {
  for (const file of readdirSync(join(root, dir))) {
    if (/\.(css|js)$/.test(file)) cssAndJs.push(`${dir}/${file}`);
  }
}

for (const file of cssAndJs) {
  const source = read(file);

  if (file.endsWith('.css')) {
    test(`${file}: no remote url() or @import`, () => {
      assert.deepEqual(remoteCssUrls(source), []);
    });

    test(`${file}: smooth scrolling is gated behind prefers-reduced-motion`, () => {
      const smooth = source.indexOf('scroll-behavior: smooth');
      if (smooth === -1) return;
      const before = source.slice(0, smooth);
      const lastMedia = before.lastIndexOf('@media');
      assert.ok(lastMedia !== -1, 'scroll-behavior: smooth sits inside a media query');
      assert.match(before.slice(lastMedia), /@media\s*\(prefers-reduced-motion:\s*no-preference\)/);
      assert.match(source, /prefers-reduced-motion:\s*reduce/, 'has a reduced-motion override');
    });
  }

  if (file.endsWith('.js')) {
    test(`${file}: makes no network calls`, () => {
      assert.doesNotMatch(source, /https?:\/\//, 'no absolute URLs');
      assert.doesNotMatch(source, /\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|\bimport\s*\(/);
    });
  }
}
