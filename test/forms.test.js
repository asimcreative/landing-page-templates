// The demo forms: native validation without JavaScript, own messages with it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { read, templateDirs } from '../scripts/html-utils.mjs';

/** Loads a template, optionally with its script.js running. */
function load(dir, { script }) {
  const dom = new JSDOM(read(`${dir}/index.html`), { url: 'https://example.com/', runScripts: 'outside-only' });
  const { window } = dom;
  window.matchMedia = () => ({ matches: false, addEventListener() {} });
  window.Element.prototype.scrollIntoView = () => {};
  if (script) window.eval(read(`${dir}/script.js`));
  return window;
}

const withForms = templateDirs().filter((dir) => read(`${dir}/index.html`).includes('data-demo-form'));

test('five of the templates have a demo form', () => {
  assert.deepEqual(withForms, ['agency', 'portfolio', 'product-launch', 'restaurant', 'saas']);
});

for (const dir of withForms) {
  test(`${dir}: the browser validates the form when the script does not run`, () => {
    for (const form of load(dir, { script: false }).document.querySelectorAll('[data-demo-form]')) {
      assert.equal(form.noValidate, false);
    }
  });

  test(`${dir}: the script replaces the browser messages with its own`, () => {
    const window = load(dir, { script: true });
    for (const form of window.document.querySelectorAll('[data-demo-form]')) {
      assert.equal(form.noValidate, true);
      form.dispatchEvent(new window.Event('submit', { cancelable: true, bubbles: true }));
      const invalid = form.querySelector('[aria-invalid="true"]');
      assert.ok(invalid, 'the empty form is rejected');
      assert.equal(window.document.activeElement, invalid, 'focus moves to the first invalid field');
    }
    window.close();
  });
}
