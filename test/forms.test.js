// The demo forms: native validation without JavaScript, own messages with it.
import { afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { read, templateDirs } from '../scripts/html-utils.mjs';

// Closing the windows stops their timers (the launch countdown), also after a failed test.
const opened = [];
afterEach(() => {
  while (opened.length) opened.pop().close();
});

/** Loads a template, optionally with its script.js running. */
function load(dir, { script }) {
  const dom = new JSDOM(read(`${dir}/index.html`), { url: 'https://example.com/', runScripts: 'outside-only' });
  const { window } = dom;
  window.matchMedia = () => ({ matches: false, addEventListener() {} });
  window.Element.prototype.scrollIntoView = () => {};
  opened.push(window);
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
  });

  test(`${dir}: a corrected field is no longer marked as invalid`, () => {
    const window = load(dir, { script: true });
    const { document, Event } = window;
    const form = document.querySelector('[data-demo-form]');
    const status = form.querySelector('[data-form-status]') ?? document.querySelector('[data-form-status]');
    const type = (field, value) => {
      field.value = value;
      field.dispatchEvent(new Event('input', { bubbles: true }));
    };
    form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    assert.notEqual(status.textContent, '');

    const email = form.querySelector('input[type="email"]');
    if (email) {
      type(email, 'not-an-address');
      assert.equal(email.getAttribute('aria-invalid'), 'true', 'still wrong, still marked');
    }
    const samples = { email: 'a@example.com', date: '2099-01-01', tel: '0300 1234567' };
    for (const field of form.querySelectorAll('[aria-invalid="true"]')) {
      assert.notEqual(status.textContent, '', 'the message stays while a field is wrong');
      type(field, samples[field.type] ?? 'Some text');
      assert.notEqual(field.getAttribute('aria-invalid'), 'true', `${field.name} is accepted`);
    }
    assert.equal(status.textContent, '', 'the message is gone');
  });
}

test('restaurant: the booking phone number must be a number that can be called', () => {
  const phone = load('restaurant', { script: true }).document.querySelector('input[type="tel"]');
  const accepts = (value) => {
    phone.value = value;
    return phone.checkValidity();
  };
  for (const value of ['0300 1234567', '+92 300 1234567', '(021) 111-000-000', '0300.1234567', '3456789']) {
    assert.ok(accepts(value), `${value} should be accepted`);
  }
  for (const value of ['call me', '12', '-------', '0300 abc 4567', '1234567890123456']) {
    assert.ok(!accepts(value), `${value} should be rejected`);
  }
});
