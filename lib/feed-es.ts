/* Spanish copy in the Offer Calendar feed (Travis, December 18, 2026). Travis is adding Spanish columns to the Offer
   Calendar: the exact English column name + "_es". This module reads them, optional, from the feed that
   lib/snooze/feed.ts returns (that file and the renderers are Travis's shared files: they pass the feed's rows through
   untouched and ignore any key they don't know, so nothing rendered changes until a page asks for Spanish here).

   Where each Spanish text sits in the feed: next to its English key with "_es" added (title_es, headline_es,
   items[].text_es, faq_es { q, a }), or under the sheet column's own name + "_es" (web_title_es, web_text_es,
   web_faq_q_es): either spelling is read. The feed only carries a column the Apps Script exports
   (Packages/snooze-local-pages-v4/feed/apps-script/promo-feed.gs), so a new sheet column shows up here once that
   script copies it. Empty, blank or missing = null.

   Nothing visible uses this yet except the Spanish ticker line (lib/ticker-offer.ts). The Spanish Sales page and the
   Spanish home promo wait for "BUILD ES SALES": they will take an offer only through spanishAlwaysOn /
   spanishPromotion / spanishEvent, which give null (hide it) when any text the English version shows has no Spanish,
   so a page never mixes languages. */

export type Es = string | null;

/* the sheet columns behind each feed key (promo-feed.gs): Always-On Offers tab, Vendor Promotions tab */
export const ALWAYS_ON_COLUMNS = { title: 'web_title', body: 'web_body', fine_print: 'web_fine_print', faq_q: 'web_faq_q', faq_a: 'web_faq_a' } as const;
export const PROMOTION_COLUMNS = { headline: 'web_text', amount: 'web_amount', fine_print: 'web_fine_print', event: 'event' } as const;
export const ITEM_COLUMNS = { text: 'web_text', amount: 'web_amount', fine_print: 'web_fine_print' } as const;
export const EVENT_COLUMNS = { name: 'event', headline: 'web_text' } as const;

/** The Spanish column names to add, per Offer Calendar tab: every shopper-visible English column + "_es". */
export const SPANISH_COLUMNS = {
  'Always-On Offers': Object.values(ALWAYS_ON_COLUMNS).map((c) => `${c}_es`),
  'Vendor Promotions': [...new Set([...Object.values(PROMOTION_COLUMNS), ...Object.values(ITEM_COLUMNS)])].map((c) => `${c}_es`),
};

type Row = Record<string, unknown> | null | undefined;

const text = (v: unknown): Es => {
  if (typeof v !== 'string' && typeof v !== 'number') return null;
  const s = String(v).trim();
  return s ? s : null;
};

/** The Spanish of one field of a feed row: `<key>_es`, else `<sheet column>_es`; null when empty or missing. */
export function esText(row: Row, key: string, column?: string): Es {
  if (!row || typeof row !== 'object') return null;
  return text(row[`${key}_es`]) ?? (column ? text(row[`${column}_es`]) : null);
}

const en = (row: Row, key: string): Es => (row && typeof row === 'object' ? text(row[key]) : null);

/** The Spanish fields of an always-on row (all null when the feed has none). */
export function alwaysOnEs(row: Row) {
  const faqEs = row && typeof row === 'object' && row.faq_es && typeof row.faq_es === 'object' ? (row.faq_es as Row) : null;
  return {
    title: esText(row, 'title', ALWAYS_ON_COLUMNS.title),
    body: esText(row, 'body', ALWAYS_ON_COLUMNS.body),
    fine_print: esText(row, 'fine_print', ALWAYS_ON_COLUMNS.fine_print),
    faq_q: en(faqEs, 'q') ?? esText(row, 'faq_q', ALWAYS_ON_COLUMNS.faq_q),
    faq_a: en(faqEs, 'a') ?? esText(row, 'faq_a', ALWAYS_ON_COLUMNS.faq_a),
  };
}

/** The Spanish fields of a promotion block and of each of its items. */
export function promotionEs(block: Row) {
  const items = block && Array.isArray(block.items) ? (block.items as Row[]) : [];
  return {
    headline: esText(block, 'headline', PROMOTION_COLUMNS.headline),
    amount: esText(block, 'amount', PROMOTION_COLUMNS.amount),
    fine_print: esText(block, 'fine_print', PROMOTION_COLUMNS.fine_print),
    event: esText(block, 'event', PROMOTION_COLUMNS.event),
    items: items.map((i) => ({ text: esText(i, 'text', ITEM_COLUMNS.text), amount: esText(i, 'amount', ITEM_COLUMNS.amount), fine_print: esText(i, 'fine_print', ITEM_COLUMNS.fine_print) })),
  };
}

/** The Spanish fields of an event (the Sales page hero). */
export function eventEs(ev: Row) {
  return { name: esText(ev, 'name', EVENT_COLUMNS.name), headline: esText(ev, 'headline', EVENT_COLUMNS.headline) };
}

/* complete or nothing: every field the English row shows (non-empty) needs its Spanish */
function complete<K extends string>(row: Row, es: Record<K, Es>, keys: readonly K[], enOf: (k: K) => Es = (k) => en(row, k)): Record<K, string> | null {
  const out = {} as Record<K, string>;
  for (const k of keys) {
    if (!enOf(k)) { out[k] = ''; continue; }
    const s = es[k];
    if (!s) return null;
    out[k] = s;
  }
  return out;
}

/** An always-on tile in Spanish, or null (hide it) when any text it shows in English has no Spanish. */
export function spanishAlwaysOn(row: Row) {
  if (!row || typeof row !== 'object') return null;
  const faq = row.faq && typeof row.faq === 'object' ? (row.faq as Row) : null;
  const enOf = (k: 'title' | 'body' | 'fine_print' | 'faq_q' | 'faq_a') => (k === 'faq_q' ? en(faq, 'q') : k === 'faq_a' ? en(faq, 'a') : en(row, k));
  const es = complete(row, alwaysOnEs(row), ['title', 'body', 'fine_print', 'faq_q', 'faq_a'] as const, enOf);
  if (!es) return null;
  return { id: String(row.id ?? ''), title: es.title, body: es.body, fine_print: es.fine_print, faq: faq ? { q: es.faq_q, a: es.faq_a } : null };
}

/** A promotion block in Spanish with only its fully translated items, or null (hide it) when the block's own text has
    no Spanish or none of its items is left. */
export function spanishPromotion(block: Row) {
  if (!block || typeof block !== 'object') return null;
  const es = promotionEs(block);
  const own = complete(block, es, ['headline', 'amount', 'fine_print', 'event'] as const);
  if (!own) return null;
  const enItems = Array.isArray(block.items) ? (block.items as Row[]) : [];
  const items = enItems
    .map((item, i) => { const s = complete(item, es.items[i], ['text', 'amount', 'fine_print'] as const); return s && item ? { ...item, ...s } : null; })
    .filter((x): x is NonNullable<typeof x> => x !== null);
  if (enItems.length && !items.length && !own.headline) return null;
  return { ...block, ...own, items };
}

/** An event in Spanish, or null when its name (or the headline it shows) has no Spanish. */
export function spanishEvent(ev: Row) {
  if (!ev || typeof ev !== 'object') return null;
  const es = complete(ev, eventEs(ev), ['name', 'headline'] as const);
  return es ? { ...ev, ...es } : null;
}
