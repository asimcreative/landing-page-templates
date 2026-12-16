// Internal links and #anchors must resolve, and the gallery must list every template.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { join, normalize, posix } from 'node:path';
import { allPages, ids, isRemote, read, root, tags, templateDirs } from '../scripts/html-utils.mjs';

const LINK_ATTRS = ['href', 'src'];
const NON_NAVIGABLE = /^(mailto:|tel:|data:|javascript:)/i;

function resolveTarget(page, url) {
  const [pathPart, fragment = null] = url.split('#');
  if (pathPart === '') return { file: page, fragment };
  const target = posix.normalize(posix.join(posix.dirname(page), decodeURI(pathPart)));
  const file = target.endsWith('/') ? `${target}index.html` : target;
  return { file, fragment };
}

for (const page of allPages()) {
  const html = read(page);

  test(`${page}: every internal link, asset and #anchor resolves`, () => {
    const broken = [];
    for (const tag of tags(html)) {
      for (const attr of LINK_ATTRS) {
        const value = tag.attrs[attr];
        if (value === undefined || NON_NAVIGABLE.test(value) || isRemote(value)) continue;
        if (value === '#') continue; // "top of page", always valid
        const { file, fragment } = resolveTarget(page, value);
        const absolute = normalize(join(root, file));
        if (!absolute.startsWith(normalize(root))) {
          broken.push(`${tag.name}[${attr}]="${value}" points outside the repo`);
          continue;
        }
        if (!existsSync(absolute) || !statSync(absolute).isFile()) {
          broken.push(`${tag.name}[${attr}]="${value}" -> missing file ${file}`);
          continue;
        }
        if (fragment && !ids(read(file)).has(decodeURIComponent(fragment))) {
          broken.push(`${tag.name}[${attr}]="${value}" -> no element with id "${fragment}" in ${file}`);
        }
      }
    }
    assert.deepEqual(broken, []);
  });

  test(`${page}: ARIA and label references point at real ids`, () => {
    const pageIds = ids(html);
    const missing = [];
    for (const tag of tags(html)) {
      for (const attr of ['aria-controls', 'aria-labelledby', 'aria-describedby', 'for']) {
        const value = tag.attrs[attr];
        if (!value) continue;
        for (const id of value.split(/\s+/)) {
          if (!pageIds.has(id)) missing.push(`${tag.name}[${attr}]="${id}"`);
        }
      }
    }
    assert.deepEqual(missing, []);
  });
}

test('gallery links to and previews every template', () => {
  const html = read('index.html');
  const all = tags(html);
  for (const dir of templateDirs()) {
    const href = `${dir}/index.html`;
    assert.ok(all.some((t) => t.name === 'a' && t.attrs.href === href), `gallery links to ${href}`);
    const frame = all.find((t) => t.name === 'iframe' && t.attrs.src === href);
    assert.ok(frame, `gallery previews ${href}`);
    assert.ok(frame.attrs.title, 'preview iframe has a title');
    assert.equal(frame.attrs.tabindex, '-1', 'preview iframe is kept out of the tab order');
  }
});

test('templates link between sections only (no outbound links)', () => {
  for (const dir of templateDirs()) {
    const outbound = tags(read(`${dir}/index.html`))
      .filter((t) => t.name === 'a' && t.attrs.href && isRemote(t.attrs.href))
      .map((t) => t.attrs.href);
    assert.deepEqual(outbound, [], `${dir} has no outbound links to replace before shipping`);
  }
});

test('relative paths only, so the site works from any sub-folder', () => {
  for (const page of allPages()) {
    for (const tag of tags(read(page))) {
      for (const attr of LINK_ATTRS) {
        const value = tag.attrs[attr];
        if (value && value.startsWith('/') && !value.startsWith('//')) {
          assert.fail(`${page}: ${tag.name}[${attr}]="${value}" is root-relative`);
        }
      }
    }
  }
});
