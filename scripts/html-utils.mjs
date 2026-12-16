// Small, dependency-free helpers used by the tests to read the templates.
// They are deliberately simple: the pages are hand-written, well-formed HTML
// (html-validate checks that separately), so a tag scanner is enough here.

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('..', import.meta.url));

const IGNORED_DIRS = new Set(['node_modules', 'scripts', 'test', '.git']);

/** Folders at the repo root that contain an index.html, i.e. the templates. */
export function templateDirs() {
  return readdirSync(root)
    .filter((name) => !name.startsWith('.') && !IGNORED_DIRS.has(name))
    .filter((name) => statSync(join(root, name)).isDirectory())
    .filter((name) => {
      try {
        return statSync(join(root, name, 'index.html')).isFile();
      } catch {
        return false;
      }
    })
    .sort();
}

/** Every page: the gallery plus one index.html per template, as repo-relative paths. */
export function allPages() {
  return ['index.html', ...templateDirs().map((dir) => `${dir}/index.html`)];
}

export function read(relativePath) {
  return readFileSync(join(root, relativePath), 'utf8');
}

/** Remove comments and the bodies of <script> and <style> so their text is not scanned as markup. */
export function stripNonMarkup(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/(<script\b[^>]*>)[\s\S]*?(<\/script>)/gi, '$1$2')
    .replace(/(<style\b[^>]*>)[\s\S]*?(<\/style>)/gi, '$1$2');
}

const TAG_RE = /<([a-zA-Z][\w:-]*)(\s[^<>]*?)?\/?>/g;
const ATTR_RE = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

export function parseAttributes(source = '') {
  const attrs = {};
  for (const match of source.matchAll(ATTR_RE)) {
    const name = match[1].toLowerCase();
    attrs[name] = match[2] ?? match[3] ?? match[4] ?? '';
  }
  return attrs;
}

/** All start tags in document order: [{ name, attrs }]. */
export function tags(html) {
  const out = [];
  for (const match of stripNonMarkup(html).matchAll(TAG_RE)) {
    out.push({ name: match[1].toLowerCase(), attrs: parseAttributes(match[2]) });
  }
  return out;
}

export function ids(html) {
  return new Set(tags(html).map((tag) => tag.attrs.id).filter(Boolean));
}

export function decodeEntities(text) {
  return text
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&rsquo;|&lsquo;/g, "'")
    .replace(/&ndash;|&mdash;/g, '-');
}

export function textOf(html, tagName) {
  const match = html.match(new RegExp(`<${tagName}\\b[^>]*>([\\s\\S]*?)</${tagName}>`, 'i'));
  return match ? decodeEntities(match[1].replace(/<[^>]+>/g, '')).trim() : null;
}

export function metaContent(html, key) {
  const tag = tags(html).find(
    (t) => t.name === 'meta' && (t.attrs.name === key || t.attrs.property === key),
  );
  return tag ? tag.attrs.content : undefined;
}

/** True for URLs that would make the browser contact another host. */
export function isRemote(url) {
  return /^(?:[a-z][a-z\d+.-]*:)?\/\//i.test(url.trim());
}
