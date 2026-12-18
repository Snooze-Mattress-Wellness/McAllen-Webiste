/* The Spanish Sales page, /es/mattress-sales (Travis, December 18, 2026: "Spanish offers go live").

   The same page as /mattress-sales, made by the same shared renderer (lib/snooze/snooze-sales.js, Travis's file,
   unchanged), so the layout, sections, offer cards and CTAs can't drift apart:
   1. Offer text: the feed's Spanish fields with Travis's per-field fallback to English (lib/feed-es.ts spanishFeed).
      Brand names, prices, amounts, phone, address, dates and offer ids are the feed's / the site's own.
   2. The renderer's own words are English, written into its code. They are swapped here for Spanish (formal usted),
      by exact match of what the renderer writes for this model, so nothing else in the page can change. A build guard
      (scripts/check-es-sales.mjs) fails the build if any of its English is left (a new renderer version, say).
   3. SEO, FAQ and the JSON-LD: the renderer's structure, in Spanish.
   The offer detail line under each amount is cut the Spanish way ("$300 de descuento en juegos X" → "Juegos X"),
   the English way when the text fell back to English. Analytics attributes stay as on the English page
   (data-snz-cta / -section unchanged; data-snz-promo-name is the offer's English text), so reports don't split by
   language. Every new Spanish string here is listed for Travis's approval (QA report es-sales-2026-12-18). */
import Sales from './snooze-sales.js';
import { alwaysOnEs, spanishFeed } from '../feed-es.ts';
import { LOCATION } from '../location.ts';

export const ES_SALES_PATH = '/es/mattress-sales';
export const EN_SALES_PATH = '/mattress-sales';

/* ---------------- dates ---------------- */
const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MESES_CORTOS = ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sept.', 'oct.', 'nov.', 'dic.'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const DAY_ES: Record<string, string> = { Monday: 'lunes', Tuesday: 'martes', Wednesday: 'miércoles', Thursday: 'jueves', Friday: 'viernes', Saturday: 'sábado', Sunday: 'domingo' };

const parts = (ymd: string) => ymd.split('-').map(Number);
const toUTC = (ymd: string) => { const [y, m, d] = parts(ymd); return Date.UTC(y, m - 1, d); };
const daysBetween = (a: string, b: string) => Math.round((toUTC(b) - toUTC(a)) / 86400000);
/* the renderer's own English dates (snooze-sales.js longDate / shortDate), to find them */
const longDateEn = (ymd: string) => `${MONTHS_EN[parts(ymd)[1] - 1]} ${parts(ymd)[2]}`;
const shortDateEn = (ymd: string) => `${MONTHS_EN[parts(ymd)[1] - 1].slice(0, 3)} ${parts(ymd)[2]}`;
/** "2027-01-05" → "5 de enero" */
export const longDateEs = (ymd: string) => `${parts(ymd)[2]} de ${MESES[parts(ymd)[1] - 1]}`;
/** "2027-01-05" → "5 ene." */
export const shortDateEs = (ymd: string) => `${parts(ymd)[2]} ${MESES_CORTOS[parts(ymd)[1] - 1]}`;
/** "Termina hoy" / "Termina mañana" / "Termina el martes 5 de enero" (the renderer: "Ends today" / "Ends tomorrow" / "Ends Tue, 1/5") */
export function endLabelEs(end: string, today: string): string {
  const n = daysBetween(today, end);
  if (n <= 0) return 'Termina hoy';
  if (n === 1) return 'Termina mañana';
  return `Termina el ${DIAS[new Date(toUTC(end)).getUTCDay()]} ${longDateEs(end)}`;
}

/* ---------------- text helpers ---------------- */
/* the renderer's escaping, to match what it writes */
const esc = (s: unknown) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const reEsc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
/** "a, b y c" */
const listEs = (a: string[]) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} y ${a[a.length - 1]}`);
const dollars = (amount: string) => { const m = /\$([\d,]+)/.exec(amount || ''); return m ? Number(m[1].replace(/,/g, '')) : 0; };

/* "$300 de descuento en juegos X" / "Ahorra hasta $900 en juegos X" / "20% de descuento en todos los colchones Helix":
   the part after the amount, when the card's big amount shows that same figure */
const AMT = '(\\$[\\d,]+|\\d+\\s?%)';
const LEADS = [
  new RegExp(`^ahorr[ae]\\s+hasta\\s+${AMT}\\s+(?:de\\s+descuento\\s+)?en\\s+`, 'i'),
  new RegExp(`^ahorr[ae]\\s+${AMT}\\s+(?:de\\s+descuento\\s+)?en\\s+`, 'i'),
  new RegExp(`^hasta\\s+${AMT}\\s+(?:de\\s+descuento\\s+)?en\\s+`, 'i'),
  new RegExp(`^${AMT}\\s+de\\s+descuento\\s+en\\s+`, 'i'),
];
/** The offer's detail line under its big amount, Spanish rule first, then the renderer's English one. */
export function detailEs(text: string, amount: string): string {
  const t = String(text || '').trim();
  const a = String(amount || '').replace(/\s/g, '');
  for (const re of LEADS) {
    const m = re.exec(t);
    if (m && a && a.includes(m[1].replace(/\s/g, ''))) return cap(t.slice(m[0].length));
  }
  return Sales.splitOfferText(t, amount).detail;
}

/* ---------------- location ---------------- */
type Loc = Record<string, any> & { city: string; state: string; site_url: string; store_id: string; links: Record<string, string> };
type Hours = readonly { days: readonly string[]; opens: string; closes: string }[];

/** McAllen's local intro (lib/location.ts local_intro), in Spanish. */
export const LOCAL_INTRO_ES = 'Snooze Mattress, en North 10th Street, atiende a todo el Valle del Río Grande, incluidos Edinburg, Mission, Pharr y Weslaco. Con las noches calurosas del Valle, el ajuste correcto y la frescura importan: comience con Dream Mapping gratis y deje que un Sleep Coach le recomiende la mejor oferta de este mes.';

const clock = (hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); return { h: `${h % 12 || 12}${m ? `:${String(m).padStart(2, '0')}` : ''}`, ampm: h < 12 ? 'AM' : 'PM' }; };
/** "de lunes a sábado de 10 AM a 7 PM y el domingo de 12 a 6 PM" (lib/location.ts hoursSentence, in Spanish) */
export function hoursSentenceEs(openingHours: Hours): string {
  return openingHours.map(({ days, opens, closes }) => {
    const d = days.length > 1 ? `de ${DAY_ES[days[0]]} a ${DAY_ES[days[days.length - 1]]}` : `el ${DAY_ES[days[0]]}`;
    const o = clock(opens), c = clock(closes);
    return `${d} ${o.ampm === c.ampm ? `de ${o.h} a ${c.h} ${c.ampm}` : `de ${o.h} ${o.ampm} a ${c.h} ${c.ampm}`}`;
  }).join(' y ');
}

/** The store settings for the Spanish page: its own path, Spanish intro, hours and booking link. Clearance and the brand
    pages are English-only pages: their links stay. */
export function spanishLocation<L extends Loc>(loc: L): L {
  return {
    ...loc,
    sales_path: ES_SALES_PATH,
    local_intro: LOCAL_INTRO_ES,
    hours_lines: [...LOCATION.hours.es],
    hours_sentence: hoursSentenceEs(LOCATION.openingHours),
    links: { ...loc.links, booking: `/es${loc.links.booking}` },
  };
}

/* ---------------- model ---------------- */
/** The renderer's model for the Spanish page: the Spanish feed, the Spanish store settings, the Spanish detail lines. */
export function spanishSalesModel(feed: any, loc: Loc, opts: { today?: string; clearance?: any[] } = {}) {
  const m = Sales.buildSalesModel(spanishFeed(feed), spanishLocation(loc), opts);
  for (const o of m.offers) o.detail = detailEs(o.text, o.amount); // the same objects sit in m.groups and m.ending
  return m;
}

/* ---------------- SEO, summary, FAQ ---------------- */
const SALES_ES = 'Ofertas en colchones';

/** Head tags and H1, as the renderer's salesSEO() in Spanish. The title stays the same all year. */
export function salesSEOEs(m: any) {
  const loc = m.loc, cs = `${loc.city}, ${loc.state}`;
  let title = `${SALES_ES} en ${cs} | Snooze Mattress`;
  if (title.length > 60) title = `${SALES_ES} en ${cs}`;
  const h1 = m.event ? `${m.event.name}: ${SALES_ES} en ${cs}` : `${SALES_ES} en ${cs}`;
  let desc = '';
  if (m.offers.length) {
    const names: string[] = m.groups.slice(0, 3).map((g: any) => g.name);
    for (let n = names.length; n >= 0; n--) {
      const b = names.slice(0, n);
      desc = `${m.event ? `${m.event.name} en ` : `${SALES_ES} en `}${cs}: ${plural(m.offers.length, 'oferta', 'ofertas')} en colchones` +
        (b.length ? ` de ${m.groups.length > b.length ? `${b.join(', ')} y más` : listEs(b)}` : '') +
        `. Dream Mapping gratis para todo presupuesto. Termina el ${longDateEs(m.through)}.`;
      if (desc.length <= 158) break;
    }
  } else {
    desc = `${SALES_ES}, financiamiento especial y Dream Mapping gratis en Snooze Mattress en ${cs}. El colchón para su cuerpo y su presupuesto.`;
  }
  return {
    title,
    description: desc,
    og_title: m.event ? `${m.event.name} en Snooze Mattress en ${loc.city}` : title,
    og_description: desc,
    h1,
    canonical: loc.site_url + ES_SALES_PATH,
    robots: 'index, follow, max-image-preview:large',
  };
}

/** The renderer's summarySentence() in Spanish. */
export function summaryEs(m: any): string {
  const c = m.loc.city;
  if (!m.offers.length) return `Snooze Mattress en ${c} ofrece Dream Mapping gratis, financiamiento especial y una Garantía de Sueño de 365 Noches todos los días. Pregunte en la tienda por las ofertas de este mes.`;
  const picks = m.offers.slice().sort((a: any, b: any) => dollars(b.amount) - dollars(a.amount) || a.order - b.order)
    .slice(0, 3).map((o: any) => (/^(Ahorr[ae]|Gratis|Hasta)\b/.test(o.text) ? o.text.charAt(0).toLowerCase() + o.text.slice(1) : o.text));
  let s = `Hasta el ${longDateEs(m.through)}, Snooze Mattress en ${c} tiene ${plural(m.offers.length, 'oferta', 'ofertas')} de ${plural(m.groups.length, 'marca', 'marcas')}, entre ellas: ${listEs(picks)}.`;
  const w = m.glance.endingWeek;
  if (w) s += ` ${w === 1 ? '1 oferta termina' : `${w} ofertas terminan`} esta semana.`;
  return `${s} El Dream Mapping siempre es gratis.`;
}

/* "la Venta de Fiestas y Fin de Año"; other names as "el evento …" */
const theEvent = (name: string) => (/^(venta|oferta|promoción|liquidación|temporada|rebaja)\b/i.test(name) ? `la ${name}` : `el evento ${name}`);

/** The renderer's salesFAQ() in Spanish: the same questions, in the same order. The always-on FAQ is the feed's (its
    "{brand}" placeholder filled the Spanish way, or the renderer's way when the text fell back to English). */
export function salesFAQEs(m: any): { q: string; a: string }[] {
  const c = m.loc.city, out: { q: string; a: string }[] = [];
  if (m.event) {
    const ev = theEvent(m.event.name);
    out.push({ q: `¿Cuándo termina ${ev} en Snooze Mattress en ${c}?`, a: `${cap(ev)} dura hasta el ${longDateEs(m.event.end)}. La oferta de cada marca tiene su propia fecha de término, indicada en esta página.` });
  }
  out.push({ q: '¿El Dream Mapping es gratis durante las ofertas?', a: 'Sí. El Dream Mapping siempre es gratis y no requiere compra. Todos nuestros clientes reciben la misma evaluación, sin importar cuánto piensen gastar.' });
  for (const o of m.alwaysOn) {
    if (!o.faq) continue;
    const es = alwaysOnEs(o);
    out.push({
      q: es.faq_q ? o.faq.q.replace(/\s*\{brand\}/g, ' en oferta') : o.faq.q.replace(/\{brand\}\s*/g, 'sale '),
      a: es.faq_a ? o.faq.a.replace(/\s*\{brand\}/g, '') : o.faq.a.replace(/\{brand\}\s*/g, ''),
    });
  }
  if (m.loc.address_line1) out.push({ q: `¿Dónde está Snooze Mattress en ${c}?`, a: `Estamos en ${m.loc.address_line1}, ${m.loc.address_line2}${m.loc.hours_sentence ? `, abiertos ${m.loc.hours_sentence}` : ''}.` });
  return out;
}

/* ---------------- HTML ---------------- */
const ARROW = ' <span aria-hidden="true">→</span>';

/** The renderer's fixed English for this model → Spanish, as exact pairs (the renderer's HTML around each, so only
    that spot can match). */
function swaps(m: any): [string, string][] {
  const loc = m.loc, g = m.glance, city = esc(loc.city), state = esc(loc.state);
  const seoEn = Sales.salesSEO(m);
  const out: [string, string][] = [];
  const add = (en: string, es: string) => out.push([en, es]);
  // hero
  if (m.event) add(`${esc(m.event.name)} · Through ${esc(longDateEn(m.event.end))}</p>`, `${esc(m.event.name)} · Hasta el ${esc(longDateEs(m.event.end))}</p>`);
  else add('>Mattress deals at Snooze Mattress</p>', `>${SALES_ES} en Snooze Mattress</p>`);
  const h1En = esc(seoEn.h1).replace('Mattress Deals', '<span class="snz-s-hl">Mattress Deals</span>').replace('Mattress Sales', '<span class="snz-s-hl">Mattress Sales</span>');
  add(`<h1 class="snz-s-h1">${h1En}</h1>`, `<h1 class="snz-s-h1">${m.event ? `${esc(m.event.name)}: ` : ''}<span class="snz-s-hl">${SALES_ES}</span> en ${city}, ${state}</h1>`);
  if (m.offers.length) {
    add(`${g.offers} offer${g.offers === 1 ? '' : 's'} from ${g.brands} brand${g.brands === 1 ? '' : 's'} at Snooze Mattress in ${city}. Get fitted free first, then save on the mattress that fits your body.`,
      `${plural(g.offers, 'oferta', 'ofertas')} de ${plural(g.brands, 'marca', 'marcas')} en Snooze Mattress en ${city}. Primero hágase su evaluación gratis y luego ahorre en el colchón que se adapta a su cuerpo.`);
  } else {
    add(`Free Dream Mapping, special financing and a 365-Night Sleep Guarantee, every day at Snooze Mattress in ${city}.`, `Dream Mapping gratis, financiamiento especial y Garantía de Sueño de 365 Noches, todos los días en Snooze Mattress en ${city}.`);
  }
  add('aria-label="This month at a glance"', 'aria-label="Este mes de un vistazo"');
  add('This month at a glance</p>', 'Este mes de un vistazo</p>');
  for (const [en, es] of [['brands on sale', 'marcas en oferta'], ['brand on sale', 'marca en oferta'], ['offers live today', 'ofertas vigentes hoy'], ['offer live today', 'oferta vigente hoy'], ['top savings this month', 'mayor ahorro este mes'], ['ending this week', 'terminan esta semana'], ['offers run through', 'ofertas vigentes hasta']]) {
    add(`<div class="snz-s-stat-l">${en}</div>`, `<div class="snz-s-stat-l">${es}</div>`);
  }
  if (m.offers.length && m.through) add(`<div class="snz-s-stat-n">${esc(shortDateEn(m.through))}</div>`, `<div class="snz-s-stat-n">${esc(shortDateEs(m.through))}</div>`);
  add('<p class="snz-s-pre">Ending next</p>', '<p class="snz-s-pre">Próxima en terminar</p>');
  add(`See everything ending soon${ARROW}`, `Ver todo lo que termina pronto${ARROW}`);
  add('>Book your Dream Mapping</a>', '>Reserve su Dream Mapping</a>');
  add('>See all deals</a>', '>Ver todas las ofertas</a>');
  // intro + summary
  add(`>Mattress sales at Snooze Mattress in ${city}, ${state}</h2>`, `>${SALES_ES} en Snooze Mattress en ${city}, ${state}</h2>`);
  add(`Sale summary · updated ${esc(longDateEn(m.updated))}</p>`, `Resumen de ofertas · actualizado el ${esc(longDateEs(m.updated))}</p>`);
  add(`<p>${esc(Sales.summarySentence(m))}</p>`, `<p>${esc(summaryEs(m))}</p>`);
  // ending soon
  add('>Last chance</p>', '>Última oportunidad</p>');
  add('<h2 class="snz-s-h2">Ending <strong>soon</strong></h2>', '<h2 class="snz-s-h2">Terminan <strong>pronto</strong></h2>');
  add('<p class="snz-s-note">Flash = an offer that runs 7 days or less.</p>', '<p class="snz-s-note">Relámpago = una oferta que dura 7 días o menos.</p>');
  // deals by brand
  add(">This month's offers</p>", '>Ofertas de este mes</p>');
  add('<h2 class="snz-s-h2">Mattress deals by <strong>brand</strong></h2>', `<h2 class="snz-s-h2">${SALES_ES} por <strong>marca</strong></h2>`);
  // clearance
  add('>Only at this store</p>', '>Solo en esta tienda</p>');
  add(`>Floor model &amp; <strong>clearance</strong> deals in ${city}</h2>`, `>Modelos de exhibición y <strong>liquidación</strong> en ${city}</h2>`);
  add(`>See all clearance in ${city}${ARROW}`, `>Ver toda la liquidación en ${city}${ARROW}`);
  add('<span class="snz-s-badge">Floor model</span>', '<span class="snz-s-badge">Modelo de exhibición</span>');
  add('<span class="snz-s-badge">Clearance</span>', '<span class="snz-s-badge">Liquidación</span>');
  // every day
  add('Every day at Snooze Mattress</p>', 'Todos los días en Snooze Mattress</p>');
  add('>Better Sleep. For Every Body. For Every <span class="snz-s-hl">Budget.</span></h2>', '>Mejor descanso. Para cada cuerpo. Para cada <span class="snz-s-hl">presupuesto.</span></h2>');
  add("<p class=\"snz-s-always-sub\">On top of this month's deals, every guest gets these, every day.</p>", '<p class="snz-s-always-sub">Además de las ofertas de este mes, todos nuestros clientes reciben estos beneficios, todos los días.</p>');
  // Dream Mapping + visit
  add('>Free Dream Mapping</p>', '>Dream Mapping gratis</p>');
  add('>Not Every Mattress Fits Every <span class="snz-s-ul">Body.</span></h2>', '>No todos los colchones se adaptan a todos los <span class="snz-s-ul">cuerpos.</span></h2>');
  add('<p>Before you pick a deal, find out what your body needs. Dream Mapping, our pressure mapping technology, shows exactly where you need support, and a Sleep Coach matches you to the offer that fits.</p>',
    '<p>Antes de elegir una oferta, descubra lo que su cuerpo necesita. Dream Mapping, nuestra tecnología de mapeo de presión, muestra exactamente dónde necesita soporte, y un Sleep Coach le recomienda la oferta adecuada para usted.</p>');
  add('</span>Better Sleep</li>', '</span>Mejor descanso</li>');
  add(`Visit Snooze Mattress in <span class="snz-s-hl">${city}</span></h2>`, `Visite Snooze Mattress en <span class="snz-s-hl">${city}</span></h2>`);
  add('>Get directions</a>', '>Cómo llegar</a>');
  add('>Call the store</a>', '>Llame a la tienda</a>');
  // FAQ: the renderer's questions, one for one
  add('>Mattress sale <strong>questions</strong></h2>', '>Preguntas sobre las <strong>ofertas</strong></h2>');
  const en = Sales.salesFAQ(m) as { q: string; a: string }[], es = salesFAQEs(m);
  en.forEach((f, i) => add(`<summary>${esc(f.q)}</summary><p>${esc(f.a)}</p>`, `<summary>${esc(es[i].q)}</summary><p>${esc(es[i].a)}</p>`));
  return out;
}

/** The finished Spanish page body: the shared renderer's HTML for the Spanish model, its own words in Spanish.
    enNames: offer id → the offer's English text, for data-snz-promo-name (analytics as on the English page). */
export function renderSalesHTMLEs(m: any, opts: { assetBase?: string; dreamImage?: { src: string; alt: string; w: number; h: number }; enNames?: Map<string, string> } = {}): string {
  const { enNames, ...renderOpts } = opts;
  let html: string = Sales.renderSalesHTML(m, renderOpts);
  for (const [en, es] of swaps(m)) html = html.split(en).join(es);
  html = html
    .replace(/<span class="snz-s-sr">([^<]*) deals<\/span>/g, '<span class="snz-s-sr">Ofertas de $1</span>')
    .replace(/<span class="snz-s-count">(\d+) offers?<\/span>/g, (_, n) => `<span class="snz-s-count">${plural(Number(n), 'oferta', 'ofertas')}</span>`)
    .replace(/<summary>\+(\d+) more<\/summary>/g, '<summary>+$1 más</summary>')
    .replace(/>Explore ([^<]*) <span aria-hidden="true">→<\/span>/g, `>Explorar $1${ARROW}`)
    .replace(/>Try ([^<]*) in store <span aria-hidden="true">→<\/span>/g, `>Pruebe $1 en la tienda${ARROW}`)
    .replace(/<span class="snz-s-badge snz-s-badge--o">Save (\d+)%<\/span>/g, '<span class="snz-s-badge snz-s-badge--o">Ahorre $1%</span>')
    .replace(/<p class="snz-s-cqty">Only (\d+) left at this store<\/p>/g, (_, n) => `<p class="snz-s-cqty">${n === '1' ? 'Solo queda 1' : `Solo quedan ${n}`} en esta tienda</p>`)
    .replace(/<span class="snz-s-flash">Flash<\/span>/g, '<span class="snz-s-flash">Relámpago</span>')
    .replace(/ · Flash</g, ' · Relámpago<');
  // the end-date lines ("Ends Tue, 1/5"), longest first so "Ends Fri, 1/1" can't cut into "Ends Fri, 1/15"
  const labels = new Map<string, string>();
  for (const o of m.offers) labels.set(Sales.endLabel(o.end, m.today), endLabelEs(o.end, m.today));
  for (const [en, es] of [...labels].sort((a, b) => b[0].length - a[0].length)) html = html.replace(new RegExp(`${reEsc(esc(en))}(?=<| · )`, 'g'), esc(es));
  if (enNames) {
    html = html.replace(/data-snz-promo-id="([^"]*)" data-snz-promo-name="[^"]*"/g, (all, id) => {
      const name = enNames.get(id);
      return name === undefined ? all : `data-snz-promo-id="${id}" data-snz-promo-name="${esc(name)}"`;
    });
  }
  return html;
}

/* ---------------- JSON-LD ---------------- */
/** The renderer's JSON-LD (WebPage, BreadcrumbList, FAQPage, ItemList of Offers) for the Spanish page, in Spanish.
    The page still runs it through withoutBareProducts() like the English page. */
export function salesJsonLdEs(m: any) {
  const ld = Sales.salesJsonLd(m) as { '@graph': any[] } & Record<string, unknown>;
  const seo = salesSEOEs(m), site = m.loc.site_url;
  for (const n of ld['@graph']) {
    const t = n['@type'];
    if (t === 'WebPage') Object.assign(n, { name: seo.title, description: seo.description, inLanguage: 'es-US' });
    else if (t === 'BreadcrumbList') {
      const [home, page] = n.itemListElement;
      n.itemListElement = [{ ...home, name: 'Inicio', item: `${site}/es` }, { ...page, name: SALES_ES }];
    } else if (t === 'FAQPage') n.mainEntity = salesFAQEs(m).map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }));
    else if (t === 'ItemList') n.name = `${SALES_ES} en Snooze Mattress en ${m.loc.city}`;
  }
  return ld;
}

/* ---------------- the page ---------------- */
export const DREAM_IMAGE_ES = { src: '/brands/shared/img/dream-mapping.webp', alt: 'Un Sleep Coach con el uniforme Snooze Blues revisa en pantalla los resultados del Dream Mapping de un cliente', w: 1000, h: 666 };

/** Everything the Spanish page renders, from the feed (with this site's live brand links already applied), the store
    settings and the clearance items. */
export function spanishSalesPage(feed: any, loc: Loc, opts: { today?: string; clearance?: any[] } = {}) {
  const model = spanishSalesModel(feed, loc, opts);
  const enNames = new Map<string, string>((Sales.selectSalesOffers(feed, { storeId: loc.store_id, today: model.today }) as any[]).map((o) => [esc(o.id), o.text]));
  return {
    model,
    seo: salesSEOEs(model),
    html: renderSalesHTMLEs(model, { assetBase: '/brands/', dreamImage: DREAM_IMAGE_ES, enNames }),
    jsonld: salesJsonLdEs(model),
  };
}
