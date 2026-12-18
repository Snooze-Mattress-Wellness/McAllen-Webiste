/* Spanish copy in the Offer Calendar feed (Travis, December 18, 2026). The feed (lib/snooze/feed.ts, Travis's file)
   carries a Spanish field next to each shopper-visible English one, named the English key + "_es":
     promotions   event_es, headline_es, amount_es, fine_print_es
     items        text_es, amount_es, fine_print_es
     events       name_es, headline_es
     always_on    title_es, body_es, fine_print_es, faq.q_es / faq.a_es (inside the faq object)
   Older spellings are read only when that name is missing or blank: the sheet column + "_es" (web_title_es,
   web_text_es, web_faq_q_es …) and faq_es { q, a } on the row. Empty, blank or missing = no Spanish.

   Travis's rule: a blank Spanish field falls back to the English field, per field (not per offer), and every offer
   shows on the Spanish pages. spanishFeed() gives a copy of the feed whose English keys hold that text, so the shared
   renderers (lib/snooze/snooze-sales.js, lib/brand-pages/snooze-promo.js) render Spanish without a change; every
   other key, the "_es" ones included, is kept as it is. Pure and import-free (unit tests, any runtime). */

export type Es = string | null;

/** The Spanish field names in the feed, per row type (Travis, December 18, 2026). */
export const SPANISH_FIELDS = {
  promotions: ['event_es', 'headline_es', 'amount_es', 'fine_print_es'],
  items: ['text_es', 'amount_es', 'fine_print_es'],
  events: ['name_es', 'headline_es'],
  always_on: ['title_es', 'body_es', 'fine_print_es', 'faq.q_es', 'faq.a_es'],
} as const;

/* the older spellings (the Offer Calendar column + "_es"), read only when the feed's own name is missing or blank */
export const ALWAYS_ON_COLUMNS = { title: 'web_title', body: 'web_body', fine_print: 'web_fine_print', faq_q: 'web_faq_q', faq_a: 'web_faq_a' } as const;
export const PROMOTION_COLUMNS = { headline: 'web_text', amount: 'web_amount', fine_print: 'web_fine_print', event: 'event' } as const;
export const ITEM_COLUMNS = { text: 'web_text', amount: 'web_amount', fine_print: 'web_fine_print' } as const;
export const EVENT_COLUMNS = { name: 'event', headline: 'web_text' } as const;

type Row = Record<string, unknown> | null | undefined;
const isRow = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

const text = (v: unknown): Es => {
  if (typeof v !== 'string' && typeof v !== 'number') return null;
  const s = String(v).trim();
  return s ? s : null;
};

/** The Spanish of one field of a feed row: `<key>_es`, else `<sheet column>_es`; null when empty or missing. */
export function esText(row: Row, key: string, column?: string): Es {
  if (!isRow(row)) return null;
  return text(row[`${key}_es`]) ?? (column ? text(row[`${column}_es`]) : null);
}

/** The English field as the renderers get it (any non-string becomes ''). */
const enOf = (row: Row, key: string): string => (isRow(row) && typeof row[key] === 'string' ? (row[key] as string) : isRow(row) && typeof row[key] === 'number' ? String(row[key]) : '');

/** Spanish when the feed has it, else the English field: one field at a time. */
export function esOr(row: Row, key: string, column?: string): string {
  return esText(row, key, column) ?? enOf(row, key);
}

/** The Spanish fields of an always-on row (null where the feed has none). */
export function alwaysOnEs(row: Row) {
  const faq = isRow(row) && isRow(row.faq) ? row.faq : null;
  const faqEs = isRow(row) && isRow(row.faq_es) ? row.faq_es : null;
  return {
    title: esText(row, 'title', ALWAYS_ON_COLUMNS.title),
    body: esText(row, 'body', ALWAYS_ON_COLUMNS.body),
    fine_print: esText(row, 'fine_print', ALWAYS_ON_COLUMNS.fine_print),
    faq_q: esText(faq, 'q') ?? text(faqEs?.q) ?? esText(row, 'faq_q', ALWAYS_ON_COLUMNS.faq_q),
    faq_a: esText(faq, 'a') ?? text(faqEs?.a) ?? esText(row, 'faq_a', ALWAYS_ON_COLUMNS.faq_a),
  };
}

/** The Spanish fields of a promotion block and of each of its items (null where the feed has none). */
export function promotionEs(block: Row) {
  const items = isRow(block) && Array.isArray(block.items) ? (block.items as Row[]) : [];
  return {
    event: esText(block, 'event', PROMOTION_COLUMNS.event),
    headline: esText(block, 'headline', PROMOTION_COLUMNS.headline),
    amount: esText(block, 'amount', PROMOTION_COLUMNS.amount),
    fine_print: esText(block, 'fine_print', PROMOTION_COLUMNS.fine_print),
    items: items.map((i) => ({ text: esText(i, 'text', ITEM_COLUMNS.text), amount: esText(i, 'amount', ITEM_COLUMNS.amount), fine_print: esText(i, 'fine_print', ITEM_COLUMNS.fine_print) })),
  };
}

/** The Spanish fields of an event (null where the feed has none). */
export function eventEs(ev: Row) {
  return { name: esText(ev, 'name', EVENT_COLUMNS.name), headline: esText(ev, 'headline', EVENT_COLUMNS.headline) };
}

/* Every Spanish view below keeps the row's other keys (ids, dates, stores, the "_es" fields) and replaces only the
   English text keys, each with its Spanish or, when that is blank, its own English. Never null for a row: every
   offer shows. */

/** An always-on tile in Spanish (per-field fallback). */
export function spanishAlwaysOn<T extends Row>(row: T): T {
  if (!isRow(row)) return row;
  const es = alwaysOnEs(row);
  const faq = isRow(row.faq) ? row.faq : null;
  return {
    ...row,
    title: es.title ?? enOf(row, 'title'),
    body: es.body ?? enOf(row, 'body'),
    fine_print: es.fine_print ?? enOf(row, 'fine_print'),
    ...(faq ? { faq: { ...faq, q: es.faq_q ?? enOf(faq, 'q'), a: es.faq_a ?? enOf(faq, 'a') } } : {}),
  } as T;
}

/** A promotion block and its items in Spanish (per-field fallback; every item kept). */
export function spanishPromotion<T extends Row>(block: T): T {
  if (!isRow(block)) return block;
  const out: Record<string, unknown> = {
    ...block,
    event: esOr(block, 'event', PROMOTION_COLUMNS.event),
    headline: esOr(block, 'headline', PROMOTION_COLUMNS.headline),
    amount: esOr(block, 'amount', PROMOTION_COLUMNS.amount),
    fine_print: esOr(block, 'fine_print', PROMOTION_COLUMNS.fine_print),
  };
  if (Array.isArray(block.items)) {
    out.items = (block.items as Row[]).map((i) => (isRow(i) ? { ...i, text: esOr(i, 'text', ITEM_COLUMNS.text), amount: esOr(i, 'amount', ITEM_COLUMNS.amount), fine_print: esOr(i, 'fine_print', ITEM_COLUMNS.fine_print) } : i));
  }
  return out as T;
}

/** An event in Spanish (per-field fallback). */
export function spanishEvent<T extends Row>(ev: T): T {
  if (!isRow(ev)) return ev;
  return { ...ev, name: esOr(ev, 'name', EVENT_COLUMNS.name), headline: esOr(ev, 'headline', EVENT_COLUMNS.headline) } as T;
}

/** A copy of the whole feed in Spanish: promotions (and their items), events and always-on rows; stores and brands
    unchanged. A missing list stays missing. */
export function spanishFeed<F extends { promotions?: unknown; events?: unknown; always_on?: unknown }>(feed: F): F {
  const map = <R extends Row>(v: unknown, f: (r: R) => R) => (Array.isArray(v) ? (v as R[]).map(f) : v);
  return {
    ...feed,
    ...('promotions' in feed ? { promotions: map(feed.promotions, spanishPromotion) } : {}),
    ...('events' in feed ? { events: map(feed.events, spanishEvent) } : {}),
    ...('always_on' in feed ? { always_on: map(feed.always_on, spanishAlwaysOn) } : {}),
  };
}

/** Which shown fields of a row fell back to English: the field names whose English is non-empty and whose Spanish is
    blank (the report's "_es filled?" column). */
export function fallbacks(kind: 'promotion' | 'item' | 'event' | 'always_on', row: Row): string[] {
  if (!isRow(row)) return [];
  const has = (k: string) => !!text(row[k]);
  const out: string[] = [];
  if (kind === 'always_on') {
    const es = alwaysOnEs(row);
    for (const k of ['title', 'body', 'fine_print'] as const) if (has(k) && !es[k]) out.push(`${k}_es`);
    const faq = isRow(row.faq) ? row.faq : null;
    if (faq && text(faq.q) && !es.faq_q) out.push('faq.q_es');
    if (faq && text(faq.a) && !es.faq_a) out.push('faq.a_es');
    return out;
  }
  const es: Record<string, unknown> = kind === 'promotion' ? promotionEs(row) : kind === 'event' ? eventEs(row) : { text: esText(row, 'text', ITEM_COLUMNS.text), amount: esText(row, 'amount', ITEM_COLUMNS.amount), fine_print: esText(row, 'fine_print', ITEM_COLUMNS.fine_print) };
  const keys = kind === 'promotion' ? ['event', 'headline', 'amount', 'fine_print'] : kind === 'event' ? ['name', 'headline'] : ['text', 'amount', 'fine_print'];
  for (const k of keys) if (has(k) && !es[k]) out.push(`${k}_es`);
  return out;
}
