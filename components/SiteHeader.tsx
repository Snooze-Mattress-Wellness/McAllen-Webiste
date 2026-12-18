'use client';

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { usePathname } from 'next/navigation';
import styles from './SiteHeader.module.css';
import { SITE } from './site-config';
import { BLOG_INDEX, blogNav } from '@/lib/blog-nav';
import type { BlogNavData } from '@/lib/blog-list';
import { BRAND_PAGE_PATHS, LIVE_BRANDS } from '@/lib/brand-pages/brand-list';
import { alternateHref, localizeHref, splitLocale, ui, MENU_INFO_GROUPS, PRODUCT_KEYS, type Locale } from '@/lib/i18n';
import { LOCATION, SISTER_STORE } from '@/lib/location';
import { SHOP_NAV_COLORS, SHOP_NAV_STYLE } from '@/lib/nav-config';
import { CartIcon } from '@snooze-mattress-wellness/shop/client';

type MenuKey = 'about' | 'products' | 'sales' | 'blog';
type NavItem = { label: string; href: string; prefix?: string; menu?: MenuKey; noLocale?: boolean; pill?: boolean }; // noLocale: one URL for both languages (no /es twin); prefix: active for the path and everything under it; pill: the Shop item (lib/nav-config.ts)
type MenuLink = { label: string; href: string; desc?: string; icon: keyof typeof ICONS; noLocale?: boolean }; // noLocale: English page linked from both languages; desc: shown in the Blog dropdown only

/* The Locations group of the About dropdown (navigation v3, December 10, 2026; from December 8 until then the top-level
   "Locations" item; the Castle Rock site's item, there for Parker): this store and its sister store (lib/location.ts
   SISTER_STORE). The first row is this store (text, marked as current), the second links to the sister store's site
   (its /es home page from the Spanish pages) — a plain <a>, a full page load to another origin, rel="noopener";
   data-sister-store carries the city for the sister_store_click dataLayer event (public/snz-events.js). The same rows
   in the desktop About panel (storeRows) and the drawer's About section (mobileStoreRows). */
const STORE_ROWS = {
  here: { label: `${LOCATION.name} — ${LOCATION.city}`, addr: `${LOCATION.street}, ${LOCATION.city}, ${LOCATION.region} ${LOCATION.postalCode}` },
  sister: { label: `${SISTER_STORE.name} — ${SISTER_STORE.city}`, addr: `${SISTER_STORE.street}, ${SISTER_STORE.city}, ${SISTER_STORE.region} ${SISTER_STORE.postalCode}` },
};


const PRODUCT_HREFS: Record<(typeof PRODUCT_KEYS)[number], { href: string; icon: keyof typeof ICONS }> = {
  mattresses: { href: '/mattresses', icon: 'bed' },
  bases: { href: '/adjustable-mattress-bases', icon: 'base' },
  chairs: { href: '/massage-chairs', icon: 'chair' },
  pillows: { href: '/pillows', icon: 'pillow' },
  protectors: { href: '/mattress-protectors', icon: 'shield' },
  sheets: { href: '/premium-sheets', icon: 'sheets' },
  recliner: { href: '/sleep-recliner', icon: 'recliner' },
  kit: { href: '/at-home-sleep-test-kit-by-sleepcorner', icon: 'kit' },
};

/* Navigation tables per locale. Hrefs are English paths; the component localizes them for /es.
   Navigation v3 (December 10, 2026, client-approved): About ▾ · Products & Brands ▾ · Financing · Sales ▾ · Blog ▾ ·
   Sleep Quiz · Shop.
   - About: the label links to /about-us; its dropdown holds the Locations group (the two stores) and four pages
     (ABOUT_ITEMS); the drawer's About section starts with "About Us" (the About page itself).
   - Sales: a button only (no page of its own); its dropdown holds Current Sales and Clearance (SALES_ITEMS).
   - Sleep Quiz is back in the desktop nav (it was hidden while the Shop tab was on), after Blog.
   - Shop (`shop`: SHOP_ENABLED, passed by the root layout): the last item, a pill (lib/nav-config.ts), active on /shop
     and everything under it.
   No "Home" item since December 9, 2026 (client request): the logo (desktop bar and drawer head) is the home link. */
const ABOUT_ITEMS = [['dreamMapping', '/dream-mapping', 'map'], ['howToChoose', '/how-to-choose-a-mattress', 'bed'], ['faq', '/faq', 'help'], ['contact', '/contact-us', 'mail']] as const;
// Current Sales has its Spanish page (/es/mattress-sales, December 18, 2026); Clearance is English only (/es/clearance 308s
// to it): one URL for both languages (noLocale)
const SALES_ITEMS = [['currentSales', '/mattress-sales', 'tag', false], ['clearance', '/clearance', 'percent', true]] as const;
/* blog: the BLOG ▾ dropdown from the root layout (lib/blog-list.ts blogNavData: the merged repo + Blog Manager posts with
   the Blog Manager's hide / menu / blog-off settings, December 19, 2026); without it, the site's fixed list. A blog
   switched off in the Blog Manager drops the Blog item from the bar and the drawer. */
function navTables(locale: Locale, shop: boolean, blog?: BlogNavData) {
  const t = ui(locale);
  const blogOn = blog ? blog.enabled : true;
  const PRIMARY: NavItem[] = [
    { label: t.nav.about, href: '/about-us', menu: 'about' },
    { label: t.nav.products, href: '/mattresses', menu: 'products' }, // not a link any more (client request, November 25, 2026): the desktop button and the mobile toggle only open the menu; href kept for the active-state fallback
    { label: t.nav.financing, href: '/mattress-financing' },
    { label: t.nav.sales, href: '/mattress-sales', menu: 'sales' }, // a button since December 10, 2026 (no page of its own); href kept for the active-state fallback
    ...(blogOn ? [{ label: t.nav.blog, href: BLOG_INDEX.href, menu: 'blog' as const }] : []),
    { label: t.nav.quiz, href: '/sleep-quiz' },
    ...(shop ? [{ label: t.nav.shop, href: '/shop', prefix: '/shop', pill: true }] : []), // the Shop tab (December 2026; EN + ES routes)
  ];
  const ABOUT_LINKS: MenuLink[] = ABOUT_ITEMS.map(([k, href, icon]) => ({ label: t.nav[k], href, icon }));
  const SALES_LINKS: MenuLink[] = SALES_ITEMS.map(([k, href, icon, noLocale]) => ({ label: t.nav[k], href, icon, noLocale }));
  const item = (key: (typeof PRODUCT_KEYS)[number]): MenuLink => ({ label: t.products[key].label, desc: t.products[key].desc, href: PRODUCT_HREFS[key].href, icon: PRODUCT_HREFS[key].icon });
  /* the mobile menu keeps its two untitled runs of product links; the desktop column lists all eight under "Products" */
  const PRODUCT_GROUPS: { title: string; items: MenuLink[] }[] = [
    { title: t.menu.products, items: (['mattresses', 'bases', 'chairs', 'pillows'] as const).map(item) },
    { title: t.menu.accessories, items: (['protectors', 'sheets', 'recliner', 'kit'] as const).map(item) },
  ];
  const PRODUCT_ITEMS: MenuLink[] = PRODUCT_KEYS.map(item);
  /* Brands column of the desktop menu: one logo tile per live brand, registry order (lib/brand-pages/brand-list.ts);
     a brand with no logo file shows its name */
  const BRAND_TILES = LIVE_BRANDS.map((b) => ({ name: b.name, href: b.path, logo: 'logo' in b ? b.logo : undefined }));
  const BLOG_GROUP: { title: string; items: MenuLink[] } = {
    title: t.menu.latest,
    items: blog ? blog.items.map((p) => ({ label: p.label, href: p.href, ...(p.desc ? { desc: p.desc } : {}), icon: 'article' as const })) : blogNav(locale).map((p) => ({ label: p.label, href: p.href, desc: p.blurb, icon: 'article' as const })),
  };
  /* Brands: the live brand pages (lib/brand-pages/brand-list.ts), in their order, built like the info groups below;
     the pages are English only, so both languages link the same URL (noLocale; /es/<brand> 308s there). No live brand =
     no group. */
  const BRAND_GROUP: { title: string; items: MenuLink[] } = {
    title: t.menu.brands,
    items: LIVE_BRANDS.map((b) => ({ label: b.name, href: b.path, desc: '', icon: 'bed' as const, noLocale: true })),
  };
  /* Mattress Info by Size / by Type: the size/type pages (section E; t.menu.sizeLinks, same text and URLs) split into two
     compact rows under the product groups (lib/i18n.ts MENU_INFO_GROUPS) */
  const sizeLink = (href: string): MenuLink => {
    const found = t.menu.sizeLinks.find(([, h]) => h === href);
    if (!found) throw new Error(`MENU_INFO_GROUPS: ${href} is not in menu.sizeLinks`);
    return { label: found[0], href, desc: '', icon: 'bed' as const };
  };
  const INFO_GROUPS: { title: string; items: MenuLink[] }[] = [
    { title: t.menu.infoBySize, items: MENU_INFO_GROUPS.size.map(sizeLink) },
    { title: t.menu.infoByType, items: MENU_INFO_GROUPS.type.map(sizeLink) },
  ];
  return { t, PRIMARY, ABOUT_LINKS, SALES_LINKS, PRODUCT_GROUPS, PRODUCT_ITEMS, BRAND_GROUP, BRAND_TILES, INFO_GROUPS, BLOG_GROUP, blogOn, blogIndex: { label: t.nav.allArticles, href: BLOG_INDEX.href } };
}

/* Minimal line icons (24px grid, stroke inherits currentColor) */
const ICONS = {
  bed: <path d="M3 18V8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10M3 13h18M3 18h18M7 13V9.5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 12 9.5V13m0 0V9.5A1.5 1.5 0 0 1 13.5 8h2A1.5 1.5 0 0 1 17 9.5V13" />,
  base: <path d="M4 15.5 12 11l8 4.5M4 15.5V18h16v-2.5M6 18v2M18 18v2M12 11V6" />,
  chair: <path d="M6 20v-3M18 20v-3M5 17V10a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v7H5ZM8 13h8" />,
  pillow: <path d="M4.5 7.5c2.5-1 12.5-1 15 0 .7 2.9.7 6.1 0 9-2.5 1-12.5 1-15 0-.7-2.9-.7-6.1 0-9ZM8 10.5c1.5 1.3 6.5 1.3 8 0" />,
  shield: <path d="M12 3 5 6v5c0 4.5 3 8.3 7 9.5 4-1.2 7-5 7-9.5V6l-7-3ZM9.5 12l1.8 1.8L14.5 10" />,
  sheets: <path d="M3 9.5 12 5l9 4.5-9 4.5-9-4.5ZM3 13.5l9 4.5 9-4.5M3 17l9 4.5 9-4.5" />,
  recliner: <path d="M6 20v-2M18 20v-2M5 18v-5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v5H5ZM8 11V6.5A1.5 1.5 0 0 1 9.5 5h5A1.5 1.5 0 0 1 16 6.5V11" />,
  kit: <path d="M8 4h8M9 4v3.5L5.5 15a2.5 2.5 0 0 0 2.2 3.5h8.6a2.5 2.5 0 0 0 2.2-3.5L15 7.5V4M8.5 13h7" />,
  article: <path d="M6 3h9l4 4v14H6V3ZM14 3v5h5M9 12h6M9 16h6M9 8h2" />,
  pin: <path d="M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10ZM12 13.3a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6Z" />,
  info: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11v5.5M12 7.8h.01" />,
  map: <path d="M9 4.5 3.5 6.8v12.7L9 17.2l6 2.3 5.5-2.3V4.5L15 6.8 9 4.5ZM9 4.5v12.7M15 6.8v12.7" />,
  help: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM9.7 9.4a2.4 2.4 0 0 1 4.6.9c0 1.6-2.3 2.1-2.3 3.6M12 17h.01" />,
  mail: <path d="M4 6.5h16v11H4v-11ZM4.5 7l7.5 6 7.5-6" />,
  tag: <path d="M3.5 12.5v-8a1 1 0 0 1 1-1h8l8 8a1.5 1.5 0 0 1 0 2.1l-6.9 6.9a1.5 1.5 0 0 1-2.1 0l-8-8ZM8 8h.01" />,
  percent: <path d="M18.5 5.5l-13 13M7.5 9.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM16.5 18.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />,
};

const Icon = ({ name }: { name: keyof typeof ICONS }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {ICONS[name]}
  </svg>
);
const Chevron = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m6 9 6 6 6-6" />
  </svg>
);
const Phone = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
  </svg>
);
const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14m-6-6 6 6-6 6" />
  </svg>
);
const CalendarIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="5" width="18" height="16" rx="3" />
    <path d="M3 10h18M8 3v4M16 3v4M8 14h3M13 14h3M8 18h3" />
  </svg>
);
const QuizIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="5" y="4.5" width="14" height="16.5" rx="2.5" />
    <path d="M9 3.5h6v2.5H9zM8.5 12.5l2.2 2.2 4.8-4.8M8.5 17.5h7" />
  </svg>
);
const Close = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

const normalize = (p: string) => (p.length > 1 ? p.replace(/\/+$/, '') : p);
const PRODUCT_PATHS = [...Object.values(PRODUCT_HREFS).map((i) => i.href), ...BRAND_PAGE_PATHS];
const ABOUT_PATHS: string[] = ['/about-us', ...ABOUT_ITEMS.map(([, h]) => h)];
const SALES_PATHS: string[] = SALES_ITEMS.map(([, h]) => h);
/* a dropdown's top-level item is marked active on any page of its menu (the About link's aria-current stays on /about-us) */
const menuActive = (key: MenuKey, pathname: string) =>
  key === 'products' ? PRODUCT_PATHS.includes(pathname)
  : key === 'blog' ? pathname === BLOG_INDEX.href || pathname.startsWith(`${BLOG_INDEX.href}/`)
  : key === 'about' ? ABOUT_PATHS.includes(pathname)
  : SALES_PATHS.includes(pathname);
const PANEL_CLASS: Record<MenuKey, string> = { about: `${styles.panelSmall} ${styles.panelAbout}`, products: styles.panelMega, sales: `${styles.panelSmall} ${styles.panelSales}`, blog: styles.panelSmall };
/* the Shop pill's colours (lib/nav-config.ts), as CSS variables on the header */
const SHOP_NAV_VARS = { '--snz-shop-bg': SHOP_NAV_COLORS[SHOP_NAV_STYLE].bg, '--snz-shop-bg-hover': SHOP_NAV_COLORS[SHOP_NAV_STYLE].hover, '--snz-shop-fg': SHOP_NAV_COLORS[SHOP_NAV_STYLE].text } as React.CSSProperties;

/* blogAlt: the language switch's targets for Blog Manager posts (lib/blog-list.ts blogAltPaths) */
export function SiteHeader({ locale = 'en', shop = false, blog, blogAlt }: { locale?: Locale; shop?: boolean; blog?: BlogNavData; blogAlt?: Record<string, string> }) {
  const rawPath = normalize(usePathname() || '/');
  const pathname = splitLocale(rawPath).path; // English path used for the active states
  const { t, PRIMARY, ABOUT_LINKS, SALES_LINKS, PRODUCT_GROUPS, PRODUCT_ITEMS, BRAND_GROUP, BRAND_TILES, INFO_GROUPS, BLOG_GROUP, blogOn, blogIndex } = navTables(locale, shop, blog);
  const L = (href: string) => localizeHref(href, locale);
  const hrefOf = (item: NavItem) => (item.noLocale ? item.href : L(item.href));
  const langSwitch = (cls: string) => (
    <div className={cls} role="group" aria-label={t.menu.switchTo}>
      {(['en', 'es'] as const).map((l) => (
        <a key={l} href={alternateHref(rawPath, l, blogAlt)} hrefLang={l} lang={l} className={`${styles.langLink} ${l === locale ? styles.langOn : ''}`} aria-current={l === locale ? 'true' : undefined} aria-label={`${l.toUpperCase()}, ${l === 'en' ? 'English' : 'Español'}`}>
          {l.toUpperCase()}
        </a>
      ))}
    </div>
  );
  const idBase = useId();
  const panelIds: Record<MenuKey, string> = { about: `${idBase}-about`, products: `${idBase}-products`, sales: `${idBase}-sales`, blog: `${idBase}-blog` };
  const drawerId = `${idBase}-drawer`;

  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openAcc, setOpenAcc] = useState<MenuKey | null>((['about', 'products', 'sales', 'blog'] as const).find((k) => menuActive(k, pathname)) ?? null); // the drawer opens with the current page's section expanded
  const [scrolled, setScrolled] = useState(false);

  const itemRefs = useRef<Record<MenuKey, HTMLLIElement | null>>({ about: null, products: null, sales: null, blog: null });
  const triggerRefs = useRef<Record<MenuKey, HTMLButtonElement | null>>({ about: null, products: null, sales: null, blog: null });
  const panelRefs = useRef<Record<MenuKey, HTMLDivElement | null>>({ about: null, products: null, sales: null, blog: null });
  const burgerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const hoverTimer = useRef<number | null>(null);

  const isActive = (item: NavItem) => (item.prefix ? pathname === item.prefix || pathname.startsWith(`${item.prefix}/`) : item.menu ? menuActive(item.menu, pathname) : pathname === item.href);

  /* header shadow once the page is scrolled */
  /* + desktop scroll effects (CSS limits them to >= 1025px): compact "pill" header past ~96px with a hysteresis band
     (compact on above 96, off again below 56, so it never flickers at the boundary) and a top progress line driven by
     scaleX from a rAF-throttled scroll handler (no re-render per frame: the bar is updated through a ref). */
  const [compact, setCompact] = useState(false);
  const compactRef = useRef(false);
  const progressRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      setScrolled(y > 4);
      const next = compactRef.current ? y > 56 : y > 96;
      if (next !== compactRef.current) { compactRef.current = next; setCompact(next); }
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      if (progressRef.current) progressRef.current.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    };
    const onScroll = () => { if (!raf) raf = window.requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); if (raf) window.cancelAnimationFrame(raf); };
  }, []);

  /* dropdown menus: close on outside click / Escape; hover intent on desktop */
  const clearHover = () => { if (hoverTimer.current) { window.clearTimeout(hoverTimer.current); hoverTimer.current = null; } };
  const open = useCallback((key: MenuKey) => { clearHover(); setOpenMenu(key); }, []);
  const close = useCallback(() => { clearHover(); setOpenMenu(null); }, []);
  const onEnter = (key: MenuKey) => { clearHover(); hoverTimer.current = window.setTimeout(() => setOpenMenu(key), 90); };
  const onLeave = () => { clearHover(); hoverTimer.current = window.setTimeout(() => setOpenMenu(null), 160); };

  useEffect(() => {
    if (!openMenu) return;
    const key = openMenu;
    const onPointer = (e: PointerEvent) => { const li = itemRefs.current[key]; if (li && !li.contains(e.target as Node)) close(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { close(); triggerRefs.current[key]?.focus(); } };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onPointer); document.removeEventListener('keydown', onKey); };
  }, [openMenu, close]);

  const onTriggerKey = (key: MenuKey) => (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown' || ((e.key === 'Enter' || e.key === ' ') && openMenu !== key)) {
      e.preventDefault();
      open(key);
      window.setTimeout(() => panelRefs.current[key]?.querySelector<HTMLElement>('a')?.focus(), 30);
    }
  };
  /* the "Products & Brands" and "Sales" buttons: ArrowDown opens the menu and moves focus to its first link; Enter and
     Space are the button's own click (toggle), focus stays on the button and Tab then moves into the menu */
  const onButtonKey = (key: MenuKey) => (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      open(key);
      window.setTimeout(() => panelRefs.current[key]?.querySelector<HTMLElement>('a')?.focus(), 30);
    }
  };
  const onItemBlur = (e: React.FocusEvent<HTMLLIElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) close();
  };

  /* The Products panel is centred on the header bar (its nav item is position: static on desktop, so the wide panel
     can never run off the viewport); its pointer arrow is placed under the nav item: the item's centre as an offset
     from the panel's left edge, in a CSS variable, measured when the menu opens and on resize. The same for every
     dropdown (the About panel opens from its item's left edge, so its arrow is not at the panel's centre). */
  useEffect(() => {
    if (!openMenu) return;
    const key = openMenu;
    const place = () => {
      const item = itemRefs.current[key], panel = panelRefs.current[key];
      if (!item || !panel) return;
      const i = item.getBoundingClientRect(), p = panel.getBoundingClientRect();
      panel.style.setProperty('--mm-arrow', `${Math.round(i.left + i.width / 2 - p.left)}px`);
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [openMenu]);

  /* mobile drawer: scroll lock, Escape, focus management, simple focus trap */
  const openMobile = () => setMobileOpen(true);
  const closeMobile = useCallback(() => { setMobileOpen(false); burgerRef.current?.focus(); }, []);
  useEffect(() => {
    if (!mobileOpen) return;
    /* iOS Safari ignores overflow:hidden on body, so the page is pinned in place instead (and restored on close) */
    const scrollY = window.scrollY;
    const prev = { position: document.body.style.position, top: document.body.style.top, width: document.body.style.width, overflow: document.body.style.overflow };
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';
    /* cancelled on close: otherwise closing within 60ms of opening moved focus into the closing drawer, and it fell to <body>
       once the drawer hid, instead of staying on the menu button */
    const focusTimer = window.setTimeout(() => closeBtnRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); closeMobile(); return; }
      if (e.key !== 'Tab' || !drawerRef.current) return;
      const focusable = drawerRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.position = prev.position; document.body.style.top = prev.top; document.body.style.width = prev.width; document.body.style.overflow = prev.overflow;
      window.scrollTo({ top: scrollY, behavior: 'instant' }); // position restore after the drawer's body lock must not animate
      document.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen, closeMobile]);

  /* swipe right to close: the drawer follows the finger and snaps back after a short swipe */
  const drag = useRef({ x: 0, y: 0, dx: 0, active: false, t: 0 });
  const [dragX, setDragX] = useState<number | null>(null);
  const onTouchStart = (e: React.TouchEvent) => { if (e.touches.length !== 1) return; drag.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0, active: false, t: Date.now() }; };
  const onTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    const mx = e.touches[0].clientX - drag.current.x, my = e.touches[0].clientY - drag.current.y;
    if (!drag.current.active) { if (Math.abs(mx) < 8 || Math.abs(mx) < Math.abs(my)) return; drag.current.active = true; }
    drag.current.dx = Math.max(0, mx);
    setDragX(drag.current.dx);
  };
  const onTouchEnd = () => {
    if (!drag.current.active) return;
    const width = drawerRef.current?.offsetWidth || 320;
    const fast = drag.current.dx > 40 && Date.now() - drag.current.t < 250;
    drag.current.active = false;
    setDragX(null);
    if (drag.current.dx > width * 0.35 || fast) closeMobile();
  };

  /* close everything when the viewport crosses the mobile breakpoint */
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1025px)');
    const onChange = () => { if (mq.matches) setMobileOpen(false); else setOpenMenu(null); };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  /* the two stores (STORE_ROWS): the desktop About panel and the drawer's About section */
  const storeRows = () => (
    <ul className={styles.groupList}>
      <li>
        <div className={`${styles.menuLink} ${styles.menuCurrent}`} aria-current="true">
          <span className={styles.menuIcon}><Icon name="pin" /></span>
          <span className={styles.menuText}>
            <span className={styles.menuLabel}>{STORE_ROWS.here.label}</span>
            <span className={styles.menuDesc}>{STORE_ROWS.here.addr}</span>
          </span>
          <span className={styles.hereBadge}>{t.menu.thisStore}</span>
        </div>
      </li>
      <li>
        <a href={SISTER_STORE.url[locale]} rel="noopener" className={styles.menuLink} data-sister-store={SISTER_STORE.city}>
          <span className={styles.menuIcon}><Icon name="pin" /></span>
          <span className={styles.menuText}>
            <span className={styles.menuLabel}>{STORE_ROWS.sister.label}</span>
            <span className={styles.menuDesc}>{STORE_ROWS.sister.addr}</span>
          </span>
          <span className={styles.menuGo}><Arrow /></span>
        </a>
      </li>
    </ul>
  );
  const mobileStoreRows = () => (
    <div>
      <div className={`${styles.mSubLink} ${styles.mStore} ${styles.mStoreHere}`} aria-current="true">
        <Icon name="pin" />
        <span className={styles.mStoreText}>
          <span>{STORE_ROWS.here.label}</span>
          <span className={styles.mStoreNote}>{t.menu.thisStore}</span>
        </span>
      </div>
      <a href={SISTER_STORE.url[locale]} rel="noopener" className={`${styles.mSubLink} ${styles.mStore}`} data-sister-store={SISTER_STORE.city} onClick={closeMobile}>
        <Icon name="pin" />
        <span className={styles.mStoreText}>
          <span>{STORE_ROWS.sister.label}</span>
          <span className={styles.mStoreNote}>{STORE_ROWS.sister.addr}</span>
        </span>
      </a>
    </div>
  );

  const renderGroup = (group: { title: string; items: MenuLink[] }) => (
    <div key={group.title} className={styles.group}>
      {group.title === BLOG_GROUP.title && <p className={styles.groupTitle}>{group.title}</p>}
      <ul className={styles.groupList}>
        {group.items.map((p) => (
          <li key={p.href}>
            <a href={p.noLocale ? p.href : L(p.href)} className={`${styles.menuLink} ${pathname === p.href ? styles.activeMenuLink : ''}`} aria-current={pathname === p.href ? 'page' : undefined}>
              <span className={styles.menuIcon}><Icon name={p.icon} /></span>
              <span className={styles.menuText}>
                <span className={styles.menuLabel}>{p.label}</span>
                {p.desc && <span className={styles.menuDesc}>{p.desc}</span>}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );

  const renderMobileLinks = (items: MenuLink[]) =>
    items.map((p) => (
      <a key={p.href} href={p.noLocale ? p.href : L(p.href)} className={`${styles.mSubLink} ${pathname === p.href ? styles.mActive : ''}`} aria-current={pathname === p.href ? 'page' : undefined} onClick={closeMobile}>
        <Icon name={p.icon} />
        {p.label}
      </a>
    ));

  return (
    <header className={`${styles.header} ${scrolled ? styles.scrolled : ''} ${compact ? styles.compact : ''} ${mobileOpen ? styles.menuOpen : ''}`} data-site-header="" data-locale={locale} data-shop={shop ? '' : undefined} data-noblog={blogOn ? undefined : ''} data-shop-style={SHOP_NAV_STYLE} style={SHOP_NAV_VARS}>
      <div ref={progressRef} className={styles.progress} aria-hidden="true" />
      <div className={styles.bar}>
        <a href={L('/')} className={styles.logo} aria-label={t.menu.homeAria}>
          <img src={SITE.logo} alt={SITE.logoAlt} width={156} height={44} />
        </a>

        <nav className={styles.nav} aria-label={locale === 'es' ? 'Principal' : 'Primary'}>
          <ul className={styles.list}>
            {PRIMARY.map((item) =>
              item.menu ? (
                <li
                  key={item.label}
                  ref={(el) => { itemRefs.current[item.menu as MenuKey] = el; }}
                  className={`${styles.item} ${item.menu === 'products' ? styles.itemMega : ''} ${openMenu === item.menu ? styles.open : ''}`}
                  onMouseEnter={() => onEnter(item.menu as MenuKey)}
                  onMouseLeave={onLeave}
                  onBlur={onItemBlur}
                >
                  {item.menu === 'products' || item.menu === 'sales' ? (
                    /* "Products & Brands" (client request, November 25, 2026) and "Sales" (navigation v3, December 10,
                       2026): not links, one button each that only opens and closes its menu, dressed as the other
                       top-level items with the chevron inside; hover intent, outside click and Escape (focus back
                       here) as before */
                    <button
                      ref={(el) => { triggerRefs.current[item.menu as MenuKey] = el; }}
                      type="button"
                      className={`${styles.link} ${styles.navButton} ${isActive(item) ? styles.active : ''}`}
                      aria-expanded={openMenu === item.menu}
                      aria-controls={panelIds[item.menu]}
                      onClick={() => (openMenu === item.menu ? close() : open(item.menu as MenuKey))}
                      onKeyDown={onButtonKey(item.menu)}
                    >
                      <span className={styles.navLabel}>{item.label}</span>
                      <span className={styles.navChevron}><Chevron /></span>
                    </button>
                  ) : (
                    /* About and Blog: the label is a link to the page (About: aria-current on /about-us only), the
                       chevron a separate button for keyboard and touch */
                    <>
                      <a href={hrefOf(item)} className={`${styles.link} ${isActive(item) ? styles.active : ''}`} aria-current={(item.menu === 'about' ? pathname === item.href : isActive(item)) ? 'page' : undefined}>
                        {item.label}
                      </a>
                      <button
                        ref={(el) => { triggerRefs.current[item.menu as MenuKey] = el; }}
                        type="button"
                        className={styles.chevron}
                        aria-expanded={openMenu === item.menu}
                        aria-controls={panelIds[item.menu]}
                        aria-label={openMenu === item.menu ? t.menu.closeMenu(item.label) : t.menu.openMenu(item.label)}
                        onClick={() => (openMenu === item.menu ? close() : open(item.menu as MenuKey))}
                        onKeyDown={onTriggerKey(item.menu)}
                      >
                        <Chevron />
                      </button>
                    </>
                  )}
                  <div
                    id={panelIds[item.menu]}
                    ref={(el) => { panelRefs.current[item.menu as MenuKey] = el; }}
                    className={`${styles.panel} ${PANEL_CLASS[item.menu]}`}
                    aria-label={item.label}
                    inert={openMenu !== item.menu}
                  >
                    {item.menu === 'products' ? (
                      /* Four columns (the approved layout, November 24, 2026), in tab order: Products, Brands,
                         Mattress Info by Size + by Type, then the Dream Mapping card with the Sleep Fit Quiz under it.
                         Every label is one line (white-space: nowrap; the columns take their width from the longest
                         label); plain <a href> links in the server HTML. */
                      <>
                        <div className={styles.col}>
                          <p className={styles.colTitle} id={`${panelIds.products}-h1`}>{t.menu.products}</p>
                          <ul className={styles.productList} aria-labelledby={`${panelIds.products}-h1`}>
                            {PRODUCT_ITEMS.map((p) => (
                              <li key={p.href}>
                                <a href={L(p.href)} className={`${styles.productLink} ${pathname === p.href ? styles.activeMenuLink : ''}`} aria-current={pathname === p.href ? 'page' : undefined}>
                                  <span className={styles.menuIcon}><Icon name={p.icon} /></span>
                                  <span className={styles.menuLabel}>{p.label}</span>
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>
                        {BRAND_TILES.length > 0 && (
                          <div className={styles.col}>
                            <p className={styles.colTitle} id={`${panelIds.products}-h2`}>{BRAND_GROUP.title}</p>
                            {/* logo tiles, two per row, as many rows as there are live brands; the English brand pages are linked from both languages */}
                            <ul className={styles.brandGrid} aria-labelledby={`${panelIds.products}-h2`}>
                              {BRAND_TILES.map((b) => (
                                <li key={b.href}>
                                  <a href={b.href} className={`${styles.brandTile} ${pathname === b.href ? styles.brandTileActive : ''}`} aria-current={pathname === b.href ? 'page' : undefined} title={b.name}>
                                    {b.logo ? <img src={b.logo} alt={b.name} loading="lazy" decoding="async" /> : <span className={styles.brandName}>{b.name}</span>}
                                  </a>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        <div className={styles.col}>
                          {INFO_GROUPS.map((group, gi) => (
                            <div key={group.title} className={styles.infoGroup}>
                              <p className={styles.colTitle} id={`${panelIds.products}-h${3 + gi}`}>{group.title}</p>
                              <ul className={styles.infoList} aria-labelledby={`${panelIds.products}-h${3 + gi}`}>
                                {group.items.map((p) => (
                                  <li key={p.href}>
                                    <a href={L(p.href)} className={`${styles.infoLink} ${pathname === p.href ? styles.infoLinkActive : ''}`} aria-current={pathname === p.href ? 'page' : undefined}>{p.label}</a>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                        <div className={styles.aside}>
                          <a href={L('/booking')} className={styles.feature}>
                            <img src={SITE.featureImage} alt={t.feature.imgAlt} loading="lazy" />
                            <span className={styles.featureEyebrow}>{t.feature.eyebrow}</span>
                            <span className={styles.featureTitle}>{t.feature.title}</span>
                            <span className={styles.featureCta}>{t.feature.cta} <Arrow /></span>
                          </a>
                          {/* Sleep Fit Quiz: a compact card under the Dream Mapping card (the top-level nav item is hidden where it cannot fit) */}
                          <a href={L('/sleep-quiz')} className={styles.quizCard}>
                            <span className={styles.quizRowIcon}><QuizIcon /></span>
                            <span className={styles.quizRowTitle}>{t.quizCard.title}</span>
                            <span className={styles.quizRowCta}>{t.quizCard.cta} <Arrow /></span>
                          </a>
                        </div>
                      </>
                    ) : item.menu === 'about' ? (
                      /* About (navigation v3): the Locations group (the two stores, as the old Locations dropdown
                         showed them), then Dream Mapping, How to Choose a Mattress, FAQ, Get in Touch */
                      <>
                        <p className={styles.groupTitle}>{t.nav.locations}</p>
                        {storeRows()}
                        <div className={styles.menuSep} aria-hidden="true" />
                        {renderGroup({ title: t.nav.about, items: ABOUT_LINKS })}
                      </>
                    ) : item.menu === 'sales' ? (
                      renderGroup({ title: t.nav.sales, items: SALES_LINKS })
                    ) : (
                      <>
                        {renderGroup(BLOG_GROUP)}
                        <a href={L(blogIndex.href)} className={styles.panelAll}>{blogIndex.label} <Arrow /></a>
                      </>
                    )}
                  </div>
                </li>
              ) : item.pill ? (
                /* Shop (navigation v3, December 10, 2026): the last item, a pill in the configured colours
                   (lib/nav-config.ts, --snz-shop-bg on the header); the link keeps the item spacing, the pill is inside */
                <li key={item.label} className={`${styles.item} ${styles.shopItem}`}>
                  <a href={hrefOf(item)} className={`${styles.link} ${styles.shopLink} ${isActive(item) ? styles.active : ''}`} aria-current={isActive(item) ? 'page' : undefined}>
                    <span className={styles.shopPill}>{item.label}</span>
                  </a>
                </li>
              ) : (
                <li key={item.label} className={item.href === '/sleep-quiz' ? `${styles.item} ${styles.quizItem}` : styles.item}>
                  <a href={hrefOf(item)} className={`${styles.link} ${isActive(item) ? styles.active : ''}`} aria-current={isActive(item) ? 'page' : undefined}>
                    {item.label}
                  </a>
                </li>
              ),
            )}
          </ul>
        </nav>

        {/* the Shop tab's cart icon with its count (mockup: before the phone button; next to the menu button on phones),
            only while SHOP_ENABLED is true; the count comes from a cookie, no request (@snooze-mattress-wellness/shop) */}
        {shop && <CartIcon locale={locale} className={styles.cart} />}
        {/* the EN | ES toggle sits in the top bar above (components/TopBar.tsx); the drawer keeps its own copy */}
        <a href={SITE.phoneHref} className={styles.cta} aria-label={t.menu.call(SITE.phone)}>
          <span className={styles.ctaIcon}><Phone /></span>
          <span className={styles.ctaText}>
            <span className={styles.ctaNumber}>{SITE.phone}</span>
          </span>
        </a>
        <a href={SITE.phoneHref} className={styles.phoneMini} aria-label={t.menu.call(SITE.phone)}><Phone /></a>
        <button
          ref={burgerRef}
          type="button"
          className={`${styles.burger} ${mobileOpen ? styles.burgerOpen : ''}`}
          aria-expanded={mobileOpen}
          aria-controls={drawerId}
          aria-label={mobileOpen ? t.menu.closeSite : t.menu.openSite}
          onClick={() => (mobileOpen ? closeMobile() : openMobile())}
        >
          <span /><span /><span />
        </button>
      </div>

      <div className={`${styles.overlay} ${mobileOpen ? styles.overlayShow : ''}`} onClick={closeMobile} aria-hidden="true" style={dragX !== null ? { opacity: Math.max(0, 1 - dragX / (drawerRef.current?.offsetWidth || 320)) } : undefined} />
      <aside
        id={drawerId}
        ref={drawerRef}
        className={`${styles.drawer} ${mobileOpen ? styles.drawerShow : ''} ${dragX !== null ? styles.drawerDragging : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={t.menu.siteMenu}
        style={dragX !== null ? { transform: `translateX(${dragX}px)` } : undefined}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchEnd}
      >
        <div className={styles.drawerHead}>
          <a href={L('/')} aria-label={t.menu.homeAria}><img src={SITE.logo} alt={SITE.logoAlt} width={132} height={37} /></a>
          <button ref={closeBtnRef} type="button" className={styles.close} aria-label={t.menu.closeSite} onClick={closeMobile}><Close /></button>
        </div>
        <div className={styles.drawerBody}>
          <div className={styles.mLangRow}>
            <span className={styles.mLangLabel}>{locale === 'es' ? 'Idioma' : 'Language'}</span>
            {langSwitch(styles.mLang)}
          </div>
          <ul className={styles.mList}>
            {PRIMARY.map((item, index) =>
              item.menu ? (
                <li key={item.label} className={styles.mItem} style={{ '--i': index } as React.CSSProperties}>
                  <button
                    type="button"
                    className={`${styles.mToggle} ${openAcc === item.menu ? styles.mToggleOpen : ''} ${isActive(item) ? styles.mActive : ''}`}
                    aria-expanded={openAcc === item.menu}
                    onClick={() => setOpenAcc((v) => (v === item.menu ? null : (item.menu as MenuKey)))}
                  >
                    {item.label}
                    <Chevron />
                  </button>
                  <div className={`${styles.mSub} ${openAcc === item.menu ? styles.mSubOpen : ''}`}>
                    <div className={styles.mSubInner}>
                      {item.menu === 'about' ? (
                        <div>
                          {/* About (navigation v3): the About page itself first, then the desktop dropdown's items: the
                              Locations group (the two stores), Dream Mapping, How to Choose a Mattress, FAQ, Get in Touch */}
                          {renderMobileLinks([{ label: t.nav.aboutUs, href: '/about-us', icon: 'info' }])}
                          <p className={styles.mGroupTitle}>{t.nav.locations}</p>
                          {mobileStoreRows()}
                          <div className={styles.mSep} aria-hidden="true" />
                          {renderMobileLinks(ABOUT_LINKS)}
                        </div>
                      ) : item.menu === 'sales' ? (
                        <div>{renderMobileLinks(SALES_LINKS)}</div>
                      ) : item.menu === 'products' ? (
                        <>
                          {/* the same four groups as the desktop columns, as text links: Products, Brands, Info by Size, Info by Type */}
                          <p className={styles.mGroupTitle}>{t.menu.products}</p>
                          {PRODUCT_GROUPS.map((group) => (
                            <div key={group.title}>
                              {renderMobileLinks(group.items)}
                            </div>
                          ))}
                          {BRAND_GROUP.items.length > 0 && (
                            <div>
                              <p className={styles.mGroupTitle}>{BRAND_GROUP.title}</p>
                              {renderMobileLinks(BRAND_GROUP.items)}
                            </div>
                          )}
                          {INFO_GROUPS.map((group) => (
                            <div key={group.title}>
                              <p className={styles.mGroupTitle}>{group.title}</p>
                              {renderMobileLinks(group.items)}
                            </div>
                          ))}
                        </>
                      ) : (
                        <div>
                          <a href={L(blogIndex.href)} className={`${styles.mSubLink} ${pathname === blogIndex.href ? styles.mActive : ''}`} aria-current={pathname === blogIndex.href ? 'page' : undefined} onClick={closeMobile}>
                            <Icon name="article" />
                            {blogIndex.label}
                          </a>
                          <p className={styles.mGroupTitle}>{BLOG_GROUP.title}</p>
                          {renderMobileLinks(BLOG_GROUP.items)}
                        </div>
                      )}
                      <div className={styles.mSubPad} />
                    </div>
                  </div>
                </li>
              ) : (
                <li key={item.label} className={styles.mItem} style={{ '--i': index } as React.CSSProperties}>
                  <a href={hrefOf(item)} className={`${styles.mLink} ${item.pill ? styles.mShopLink : ''} ${isActive(item) ? styles.mActive : ''}`} aria-current={isActive(item) ? 'page' : undefined} onClick={closeMobile}>{item.pill ? <span className={styles.mShopPill}>{item.label}</span> : item.label}</a>
                </li>
              ),
            )}
          </ul>
        </div>
        <div className={styles.drawerFoot}>
          <a href={SITE.phoneHref} className={styles.mCta}><Phone />{SITE.phone}</a>
          <a href={L('/booking')} className={styles.mBook}><CalendarIcon />{t.drawerBook}</a>
          <a href={L('/sleep-quiz')} className={styles.mQuiz}><QuizIcon />{t.drawerQuiz}</a>
        </div>
      </aside>
    </header>
  );
}
