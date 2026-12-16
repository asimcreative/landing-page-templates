// Every page needs the basics for SEO, sharing and accessibility.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { allPages, metaContent, read, root, tags, templateDirs, textOf, ids } from '../scripts/html-utils.mjs';

const EXPECTED_TEMPLATES = ['agency', 'app', 'portfolio', 'product-launch', 'restaurant', 'saas'];

test('the repo ships exactly the six documented templates', () => {
  assert.deepEqual(templateDirs(), EXPECTED_TEMPLATES);
});

for (const page of allPages()) {
  const html = read(page);
  const all = tags(html);

  test(`${page}: has doctype, lang, charset and viewport`, () => {
    assert.match(html, /^<!DOCTYPE html>/i, 'starts with a doctype');
    const htmlTag = all.find((t) => t.name === 'html');
    assert.ok(htmlTag?.attrs.lang, '<html> has a lang attribute');
    assert.ok(all.some((t) => t.name === 'meta' && /utf-8/i.test(t.attrs.charset ?? '')), 'declares utf-8');
    assert.match(metaContent(html, 'viewport') ?? '', /width=device-width/, 'responsive viewport meta');
  });

  test(`${page}: has a useful title and meta description`, () => {
    const title = textOf(html, 'title');
    assert.ok(title, 'title is present');
    assert.ok(title.length >= 10 && title.length <= 70, `title length is 10-70 characters (got ${title.length})`);
    const description = metaContent(html, 'description');
    assert.ok(description, 'meta description is present');
    assert.ok(
      description.length >= 50 && description.length <= 200,
      `description length is 50-200 characters (got ${description.length})`,
    );
  });

  test(`${page}: has exactly one h1 and a main landmark`, () => {
    assert.equal(all.filter((t) => t.name === 'h1').length, 1);
    assert.equal(all.filter((t) => t.name === 'main').length, 1);
  });

  test(`${page}: has a working skip link as the first link in the body`, () => {
    const bodyIndex = all.findIndex((t) => t.name === 'body');
    const firstLink = all.slice(bodyIndex).find((t) => t.name === 'a');
    assert.ok(firstLink, 'there is a link');
    assert.match(firstLink.attrs.class ?? '', /skip-link/, 'first link is the skip link');
    assert.ok(ids(html).has(firstLink.attrs.href.slice(1)), 'skip link target exists');
  });

  test(`${page}: inline SVGs reserve their size (width, height, viewBox)`, () => {
    for (const svg of all.filter((t) => t.name === 'svg')) {
      assert.ok(svg.attrs.width && svg.attrs.height, `svg has width and height: ${JSON.stringify(svg.attrs)}`);
      assert.ok(svg.attrs.viewbox, 'svg has a viewBox');
    }
    for (const img of all.filter((t) => t.name === 'img')) {
      assert.ok(img.attrs.width && img.attrs.height, 'img has width and height');
      assert.ok('alt' in img.attrs, 'img has alt');
    }
  });

  test(`${page}: informative SVGs (role="img") have an accessible name`, () => {
    const pageIds = ids(html);
    for (const svg of all.filter((t) => t.name === 'svg' && t.attrs.role === 'img')) {
      const labelledBy = svg.attrs['aria-labelledby'];
      assert.ok(svg.attrs['aria-label'] || (labelledBy && pageIds.has(labelledBy)), 'svg is labelled');
    }
  });
}

for (const dir of EXPECTED_TEMPLATES) {
  const page = `${dir}/index.html`;
  const html = read(page);
  const all = tags(html);

  test(`${page}: has canonical, Open Graph and Twitter card placeholders`, () => {
    assert.ok(all.some((t) => t.name === 'link' && t.attrs.rel === 'canonical' && t.attrs.href), 'canonical link');
    for (const key of ['og:type', 'og:title', 'og:description', 'og:url', 'og:image', 'twitter:card', 'twitter:title', 'twitter:image']) {
      assert.ok(metaContent(html, key), `${key} is set`);
    }
    assert.ok(metaContent(html, 'theme-color'), 'theme-color is set');
    assert.ok(metaContent(html, 'color-scheme'), 'color-scheme is set');
  });

  test(`${page}: is self-contained (own stylesheet and script in the folder)`, () => {
    const styles = all.filter((t) => t.name === 'link' && t.attrs.rel === 'stylesheet').map((t) => t.attrs.href);
    const scripts = all.filter((t) => t.name === 'script' && t.attrs.src).map((t) => t.attrs.src);
    assert.deepEqual(styles, ['style.css']);
    assert.deepEqual(scripts, ['script.js']);
    assert.ok(existsSync(join(root, dir, 'style.css')));
    assert.ok(existsSync(join(root, dir, 'script.js')));
    assert.ok(all.find((t) => t.name === 'script' && t.attrs.src)?.attrs.defer !== undefined, 'script is deferred');
  });

  test(`${page}: mobile menu button is wired with aria-expanded and aria-controls`, () => {
    const toggle = all.find((t) => t.name === 'button' && 'data-menu-toggle' in t.attrs);
    assert.ok(toggle, 'menu toggle exists');
    assert.equal(toggle.attrs['aria-expanded'], 'false');
    assert.ok(ids(html).has(toggle.attrs['aria-controls']), 'aria-controls points at the menu');
    const menu = all.find((t) => t.attrs.id === toggle.attrs['aria-controls']);
    assert.ok('data-menu' in menu.attrs, 'controlled element is the menu');
  });

  test(`${page}: forms never post to another site`, () => {
    for (const form of all.filter((t) => t.name === 'form')) {
      assert.equal(form.attrs.action, '#', 'demo forms use action="#" until wired up');
    }
  });
}
