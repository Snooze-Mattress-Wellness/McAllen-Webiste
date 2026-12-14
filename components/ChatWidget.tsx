'use client';
/**
 * The client's GoHighLevel chat widget (LeadConnector), one per page in the page's language: the English widget on every
 * page under app/(en), the Spanish one on every page under app/es. The snippet is the client's, verbatim (loader.js with
 * data-resources-url and data-widget-id); it is appended to the end of <body> once the page has loaded and the browser is
 * idle, so it adds nothing to the critical path, the main-thread work before load, or hydration (it lands after
 * #snz-app, where React never looks). Once per page view: the root layout stays mounted across client-side navigations
 * within a language, so the widget keeps running instead of loading again. Switching language is a full page load (the
 * EN | ES links in the top bar and the mobile menu are plain <a> elements, and each language has its own root layout),
 * so every page starts with only its own language's widget. The site does not style the widget: its position, look,
 * copy and hours are managed in the client's CRM.
 *
 * Shop pages on phones (Travis's follow-up, December 11, 2026): the greeting bubble covered the first row of product
 * names, so there the widget starts collapsed to its chat bubble (the element's own `show-prompt` property, see
 * lib/chat-prompt.ts) and the CRM's setting comes back on any other page or on a wider screen. The chat itself works as
 * before. The element lands after load + idle and takes its config a moment later, so the setting is applied when it
 * appears and re-applied shortly after.
 */
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { applyChatPrompt, collapseChatPrompt, pastBuyBox, promptShown, BUY_BUTTON, PHONE_QUERY, PRODUCT_PATH, PROMPT_DELAY_MS, type ChatWidgetElement } from '@/lib/chat-prompt';

const WIDGET_IDS = { en: '6ada7129c5fa6117307c554f', es: '6ada73894325b023027e7371' } as const;
const SCRIPT_ID = 'snz-chat-widget';

export function ChatWidget({ locale }: { locale: 'en' | 'es' }) {
  const pathname = usePathname();

  useEffect(() => {
    if (document.getElementById(SCRIPT_ID)) return;
    let idle = 0;
    let timer = 0;
    const add = () => {
      if (document.getElementById(SCRIPT_ID)) return;
      const s = document.createElement('script');
      s.id = SCRIPT_ID;
      s.src = 'https://widgets.leadconnectorhq.com/loader.js';
      s.setAttribute('data-resources-url', 'https://widgets.leadconnectorhq.com/chat-widget/loader.js');
      s.setAttribute('data-widget-id', WIDGET_IDS[locale]);
      document.body.appendChild(s);
    };
    const schedule = () => {
      if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(add, { timeout: 4000 });
      else timer = window.setTimeout(add, 1500);
    };
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });
    return () => {
      window.removeEventListener('load', schedule);
      if (idle) window.cancelIdleCallback(idle);
      if (timer) window.clearTimeout(timer);
    };
  }, [locale]);

  // the greeting: collapsed on Shop pages at phone widths; on Shop product pages at any width until the shopper has
  // scrolled past Add to cart or 20 s have passed (the bubble sat over the button at ~1024–1280 px; Travis's final
  // fixes, December 14, 2026); the CRM's value everywhere else
  useEffect(() => {
    const phone = window.matchMedia(PHONE_QUERY);
    const productPage = PRODUCT_PATH.test(pathname || '');
    const ctx = { pastBuyBox: false, waited: false };
    let inner: MutationObserver | null = null;
    const apply = () => {
      const widget = document.querySelector<HTMLElement & ChatWidgetElement>('chat-widget');
      if (!widget) return;
      const collapse = collapseChatPrompt(pathname, phone.matches, ctx);
      applyChatPrompt(widget, collapse);
      // the loader fills the widget's config after it has landed (on the first touch or scroll, or a few seconds
      // later) and that re-shows the greeting: while collapsed, watch the widget's own (open) shadow tree and put the
      // greeting away again the moment it is rendered
      if (collapse && !inner && widget.shadowRoot) {
        inner = new MutationObserver(() => { if (promptShown(widget)) applyChatPrompt(widget, true); });
        inner.observe(widget.shadowRoot, { childList: true, subtree: true });
      } else if (!collapse && inner) {
        inner.disconnect();
        inner = null;
      }
    };
    apply();
    // the element is appended to <body> after load + idle: apply when it lands, then again a little later
    const outer = new MutationObserver(apply);
    outer.observe(document.body, { childList: true });
    const timers = [400, 1500, 4000, 9000].map((ms) => window.setTimeout(apply, ms));
    phone.addEventListener('change', apply);
    // product pages: watch the buy box leave the top of the viewport, and the 20 s clock
    let onScroll: (() => void) | null = null;
    let delay = 0;
    if (productPage) {
      onScroll = () => { if (!ctx.pastBuyBox && pastBuyBox(document.querySelector(BUY_BUTTON))) { ctx.pastBuyBox = true; apply(); } };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
      delay = window.setTimeout(() => { ctx.waited = true; apply(); }, PROMPT_DELAY_MS);
    }
    return () => {
      outer.disconnect();
      inner?.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
      phone.removeEventListener('change', apply);
      if (onScroll) window.removeEventListener('scroll', onScroll);
      if (delay) window.clearTimeout(delay);
    };
  }, [pathname]);

  return null;
}
