// The chat widget's greeting on Shop pages (December 11, 2026): collapsed to the bubble on phones, the CRM's value
// restored elsewhere. Pure functions (lib/chat-prompt.ts) against a fake <chat-widget>; the live check is in the QA
// folder (chat-shots.mjs). `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { applyChatPrompt, collapseChatPrompt, pastBuyBox, BUY_BUTTON, PHONE_QUERY, PRODUCT_PATH, PROMPT_DELAY_MS, PROMPT_MARK, SHOP_PATH } from '../lib/chat-prompt.ts';

const fakeWidget = (showPrompt?: boolean) => {
  const attrs = new Map<string, string>();
  return { attrs, showPrompt, getAttribute: (n: string) => attrs.get(n) ?? null, setAttribute: (n: string, v: string) => { attrs.set(n, v); }, removeAttribute: (n: string) => { attrs.delete(n); } };
};

test('only Shop pages on phones collapse the prompt: /shop and everything under it, EN + ES', () => {
  for (const p of ['/shop', '/shop/', '/es/shop', '/shop/collections/mattresses', '/es/shop/products/x', '/shop/cart', '/shop/search']) {
    assert.ok(SHOP_PATH.test(p), p);
    assert.equal(collapseChatPrompt(p, true), true, p);
    if (!PRODUCT_PATH.test(p)) assert.equal(collapseChatPrompt(p, false), false, `${p} on a wide screen`);
  }
  for (const p of ['/', '/mattresses', '/shopping-guide', '/es', '/es/mattresses', '/blog/shop-tips', null, undefined]) assert.equal(collapseChatPrompt(p, true), false, String(p));
  assert.equal(PHONE_QUERY, '(max-width: 767px)');
});

test('collapse: show-prompt="false" (attribute + property), the CRM value remembered once; restore puts it back and forgets', () => {
  const w = fakeWidget(true);
  assert.equal(applyChatPrompt(w, true), 'collapsed');
  assert.deepEqual([...w.attrs], [[PROMPT_MARK, 'true'], ['show-prompt', 'false']]);
  assert.equal(w.showPrompt, false);
  w.showPrompt = true; // the loader re-set the property from its config: a re-apply puts it back, the memory stays
  assert.equal(applyChatPrompt(w, true), 'collapsed');
  assert.equal(w.showPrompt, false);
  assert.equal(w.attrs.get(PROMPT_MARK), 'true');
  assert.equal(applyChatPrompt(w, false), 'restored');
  assert.deepEqual([...w.attrs], [['show-prompt', 'true']]);
  assert.equal(w.showPrompt, true);
  assert.equal(applyChatPrompt(w, false), 'unchanged');
});

test('a CRM that already hides the prompt stays hidden after a restore; before the upgrade only the attribute is written', () => {
  const off = fakeWidget(false);
  applyChatPrompt(off, true);
  applyChatPrompt(off, false);
  assert.equal(off.attrs.get('show-prompt'), 'false');
  assert.equal(off.showPrompt, false);
  const unset = fakeWidget(undefined);
  applyChatPrompt(unset, true);
  assert.equal(unset.attrs.get(PROMPT_MARK), 'true');
  assert.equal(unset.showPrompt, undefined, 'no own property is created before the element is upgraded');
});

test('components/ChatWidget.tsx wires it: the path + phone query, the widget element, no styling of the widget', () => {
  const src = readFileSync(new URL('../components/ChatWidget.tsx', import.meta.url), 'utf8');
  assert.match(src, /from '@\/lib\/chat-prompt'/);
  assert.match(src, /usePathname/);
  assert.match(src, /matchMedia\(PHONE_QUERY\)/);
  assert.match(src, /querySelector(?:<[^>]+>)?\('chat-widget'\)/);
  assert.doesNotMatch(src, /\.style\.|insertRule|<style/);
});

test('Shop product pages at any width: the greeting waits until the shopper is past Add to cart or 20 s have passed (December 14, 2026)', () => {
  for (const p of ['/shop/products/tempur-breeze-tempur-probreeze-medium-mattress', '/es/shop/products/x']) {
    assert.ok(PRODUCT_PATH.test(p), p);
    assert.equal(collapseChatPrompt(p, false), true, `${p}: collapsed at first`);
    assert.equal(collapseChatPrompt(p, false, { pastBuyBox: true }), false, `${p}: past the buy box`);
    assert.equal(collapseChatPrompt(p, false, { waited: true }), false, `${p}: after the delay`);
    assert.equal(collapseChatPrompt(p, true, { pastBuyBox: true, waited: true }), true, `${p}: phones stay collapsed`);
  }
  assert.equal(collapseChatPrompt('/shop/collections/mattresses', false, {}), false, 'a collection page on a wide screen: the CRM value');
  assert.equal(PROMPT_DELAY_MS, 20000);
  assert.equal(BUY_BUTTON, '.snz-shop-buy__add');
  assert.equal(pastBuyBox({ getBoundingClientRect: () => ({ bottom: -1 }) }), true);
  assert.equal(pastBuyBox({ getBoundingClientRect: () => ({ bottom: 300 }) }), false);
  assert.equal(pastBuyBox(null), false);
  const src = readFileSync(new URL('../components/ChatWidget.tsx', import.meta.url), 'utf8');
  assert.match(src, /PROMPT_DELAY_MS/);
  assert.match(src, /addEventListener\('scroll', onScroll, \{ passive: true \}\)/);
});
