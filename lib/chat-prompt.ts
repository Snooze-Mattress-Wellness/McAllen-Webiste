/* The GoHighLevel chat widget's greeting bubble on Shop pages (Travis's follow-up, December 11, 2026).
   On a phone the widget's prompt ("Not sure which mattress fits you? Chat with a Sleep Coach.", the CRM's "show
   prompt" setting) opens over the first row of product names (375 × 667: the bubble spans 473–569 px, the first title
   sits at 545 px). The widget is a Stencil element (<chat-widget>) whose `show-prompt` attribute / `showPrompt`
   property is live: false removes the prompt and keeps the chat bubble, which still opens on tap; true shows it
   again (verified on the live widget, December 11). So on Shop pages at phone widths the site collapses the prompt and,
   off Shop pages or on wider screens, restores the CRM's value. The widget's position, look and copy are untouched;
   the only other place to switch the greeting off is the CRM (Sites → Chat Widget → the widget → the prompt /
   avatar settings), which would do it on every page. Pure functions here; components/ChatWidget.tsx wires them. */

/** /shop and everything under it, English and Spanish */
export const SHOP_PATH = /^\/(?:es\/)?shop(?:\/|$)/;

/** phones: the shop's own phone breakpoint (its tiles become chips under 768 px) */
export const PHONE_QUERY = '(max-width: 767px)';

/** the attribute that remembers the CRM's value while the site has the prompt collapsed */
export const PROMPT_MARK = 'data-snz-prompt';

/** Shop product pages, English and Spanish */
export const PRODUCT_PATH = /^\/(?:es\/)?shop\/products\//;

/** How long a product page waits before the greeting may show, when the shopper has not scrolled past Add to cart
    (Travis's final fixes, December 14, 2026) */
export const PROMPT_DELAY_MS = 20000;

export type PromptContext = {
  /** the Add to cart button has scrolled out of the top of the viewport (the shopper is past the buy box) */
  pastBuyBox?: boolean;
  /** PROMPT_DELAY_MS has passed since the page loaded */
  waited?: boolean;
};

/** Whether the site keeps the greeting collapsed right now:
    - Shop pages on phones: always (the bubble covered the first row of product names);
    - Shop product pages at any width: until the shopper has scrolled past the Add to cart button or 20 s have passed
      (at ~1024–1280 px the greeting bubble sat over Add to cart);
    - everywhere else: never (the CRM's own setting). */
export function collapseChatPrompt(pathname: string | null | undefined, phone: boolean, ctx: PromptContext = {}): boolean {
  const path = pathname || '';
  if (phone && SHOP_PATH.test(path)) return true;
  if (PRODUCT_PATH.test(path)) return !(ctx.pastBuyBox || ctx.waited);
  return false;
}

/** the Add to cart button of a Shop product page */
export const BUY_BUTTON = '.snz-shop-buy__add';

/** true once the button's bottom edge is above the viewport (scrolled past) */
export const pastBuyBox = (button: { getBoundingClientRect(): { bottom: number } } | null): boolean => !!button && button.getBoundingClientRect().bottom < 0;

export type ChatWidgetElement = {
  getAttribute(name: string): string | null;
  setAttribute(name: string, value: string): void;
  removeAttribute(name: string): void;
  /** the Stencil property behind the `show-prompt` attribute (set by the loader from the CRM config) */
  showPrompt?: boolean;
};

/** Collapses the greeting (show-prompt="false", the CRM's value remembered in data-snz-prompt) or restores it. Safe
    to call repeatedly: a second collapse keeps the remembered value; a restore without a collapse changes nothing.
    Both the attribute and the property are set: the loader fills the widget's config through the property after the
    element has landed (on the visitor's first touch or scroll, or a few seconds later), which would otherwise re-show
    the greeting; the property is only written once the element exposes it as a boolean (after its upgrade). */
export function applyChatPrompt(widget: ChatWidgetElement, collapse: boolean): 'collapsed' | 'restored' | 'unchanged' {
  const remembered = widget.getAttribute(PROMPT_MARK);
  const upgraded = typeof widget.showPrompt === 'boolean';
  if (collapse) {
    if (remembered === null) widget.setAttribute(PROMPT_MARK, upgraded ? String(widget.showPrompt) : 'true');
    if (widget.getAttribute('show-prompt') !== 'false') widget.setAttribute('show-prompt', 'false');
    if (upgraded && widget.showPrompt !== false) widget.showPrompt = false;
    return 'collapsed';
  }
  if (remembered === null) return 'unchanged';
  widget.setAttribute('show-prompt', remembered);
  if (upgraded) widget.showPrompt = remembered === 'true';
  widget.removeAttribute(PROMPT_MARK);
  return 'restored';
}

/** Whether the widget is currently showing its greeting (the loader's prompt element inside the open shadow root). */
export function promptShown(widget: ChatWidgetElement & { shadowRoot?: ShadowRoot | null }): boolean {
  return !!widget.shadowRoot?.querySelector('.lc_text-widget--prompt');
}
