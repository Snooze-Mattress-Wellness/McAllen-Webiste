/* Snooze McAllen — dataLayer events for GA4 key events (SEO audit, October 2026 — section 7b).
   Loaded by both root layouts after hydration. Pushes to window.dataLayer (read by the GTM container and gtag):
     phone_click            — a tel: link was clicked          { phone_number, link_text, page_path }
     directions_click       — a Google Maps link was clicked   { link_url, link_text, page_path }
     booking_confirmation   — the Dream Mapping booking confirmation page loaded (/dream/map/thank/you, /es/…)
     optin_submit           — the contact opt-in confirmation page loaded (/thank/you, /es/thank/you); the form
                              itself is a LeadConnector iframe, so the redirect to its thank-you page is the hook
     booking_widget_message — best effort: a confirmation-like postMessage from the LeadConnector booking widget
     sister_store_click     — a link to the sister store's site was clicked (the "Our Locations" dropdown, the mobile
                              drawer, the footer's "Visit Our Sister Store" block: a[data-sister-store])   { to }
                              (December 8, 2026; the Castle Rock site's event, same name and fields)
   Simpli.fi click-to-call (December 11, 2026, lib/simplifi.ts): a click or tap on ANY tel: link also injects the
   conversion tag https://tag.simpli.fi/sifitag/3677c5a0-… at click time (one async script element per click, with
   referrerpolicy="no-referrer-when-downgrade"; the endpoint is no-store, so every click is one request), through the
   same delegated listener, after the phone_click push; never on page load, and the call itself is never delayed
   (nothing is prevented or awaited). The guard below keeps a second copy of this file from adding a second listener.
   On a brand page (/tempur-pedic: data-snz-store-id on its wrapper) phone_click and directions_click also carry
   store_id. The Sleep Fit Quiz already pushes quiz_start, quiz_answer, quiz_lead_form_view, quiz_completed and
   quiz_results_revisit (public/sleep-fit-quiz.js). */
(function () {
  if (window.__snzEvents) return; window.__snzEvents = true;
  var dl = (window.dataLayer = window.dataLayer || []);
  var CALL_TAG = 'https://tag.simpli.fi/sifitag/3677c5a0-3e5c-4862-900b-ee3b4521bd99';
  function callTag() { var s = document.createElement('script'); s.async = true; s.referrerPolicy = 'no-referrer-when-downgrade'; s.setAttribute('referrerpolicy', 'no-referrer-when-downgrade'); s.setAttribute('data-snz-call-tag', ''); s.src = CALL_TAG; (document.head || document.body).appendChild(s); }
  var path = (location.pathname.replace(/\/+$/, '') || '/');
  function push(name, data) { var o = { event: name, page_path: path }; for (var k in data) if (Object.prototype.hasOwnProperty.call(data, k)) o[k] = data[k]; dl.push(o); }
  function text(a) { return (a.textContent || a.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 80); }
  function storeId() { var w = document.querySelector('[data-snz-store-id]'); return w ? w.getAttribute('data-snz-store-id') : null; }
  function withStore(o) { var s = storeId(); if (s) o.store_id = s; return o; }
  var MAPS = /(^|\/\/)(www\.)?(google\.[a-z.]+\/maps|maps\.google\.|maps\.app\.goo\.gl|goo\.gl\/maps)/i;
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var a = t.closest('a[href]'); if (!a) return;
    var href = a.getAttribute('href') || '';
    if (a.hasAttribute('data-sister-store')) { push('sister_store_click', { to: a.getAttribute('data-sister-store') }); return; }
    if (/^tel:/i.test(href)) { push('phone_click', withStore({ phone_number: href.replace(/^tel:/i, ''), link_text: text(a) })); callTag(); }
    else if (MAPS.test(href)) push('directions_click', withStore({ link_url: href, link_text: text(a) }));
  }, true);
  if (/^(\/es)?\/dream\/map\/thank\/you$/.test(path)) push('booking_confirmation', {});
  if (/^(\/es)?\/thank\/you$/.test(path)) push('optin_submit', {});
  window.addEventListener('message', function (e) {
    var d = e.data; if (!d) return;
    var s = typeof d === 'string' ? d : (d.type || d.event || d.action || '');
    if (typeof s !== 'string' || !s) return;
    if (/booking|appointment|calendar/i.test(s) && /confirm|success|booked|complete|submitted/i.test(s)) push('booking_widget_message', { message_type: s.slice(0, 80) });
  });
})();
