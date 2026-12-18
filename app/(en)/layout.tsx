import type { Metadata } from 'next';
import Script from 'next/script';
import { BlogTopBar, BlogSiteHeader } from '@/components/blog/BlogChrome';
import { SiteFooter } from '@/components/SiteFooter';
import { PageLoader } from '@/components/PageLoader';
import { TrackingHead, TrackingBody } from '@/components/Tracking';
import MetaPixel from '@/components/MetaPixel';
import { ChatWidget } from '@/components/ChatWidget';
import { GHL_SHIM } from '@/lib/ghl-shim';
import { BODY_GUARD } from '@/lib/body-guard';
import { CRM_PARAMS } from '@/lib/crm-params';
import { shop } from '@/lib/shop';
import { Poppins } from 'next/font/google';
import '../../overrides/global.css';
import '@snooze-mattress-wellness/shop/site.css';

/* The site typeface. next/font downloads the Google Fonts files at build time and serves them from this origin (no
   request to fonts.googleapis.com / fonts.gstatic.com at runtime), emits the @font-face rules with font-display: swap,
   preloads the files and generates a metric-matched fallback face so the swap causes no layout shift. Weights: 400 body,
   500 medium copy, 600 buttons / navigation, 700 bold text, 800 headings. The latin subset covers every English and
   Spanish character (accents and ñ are in U+00C0-00FF), so only five files are preloaded. Exposed as --font-poppins; overrides/global.css
   builds --font-poppins-stack from it. Declared in the root layout itself: Next only registers a font for preloading when
   the call sits in a layout or page module. */
const poppins = Poppins({ weight: ['400', '500', '600', '700', '800'], subsets: ['latin'], display: 'swap', variable: '--font-poppins', preload: true });

export const metadata: Metadata = {
  metadataBase: new URL("https://mcallen.snoozemattresscompany.com"),
};

/* `bar`: the strip under the header, a parallel-route slot (app/(en)/@bar): the announcement ticker on every page, the
   Shop tab's online-offers bar on /shop and under it (Shop tab brief, December 2026). */
export default function RootLayout({ children, bar }: { children: React.ReactNode; bar: React.ReactNode }) {
  return (
    <html lang="en" className={poppins.variable}>
      <head>
        {/* keeps elements that tags append to <body> before the React wrapper exists from breaking hydration (lib/body-guard.ts) */}
        <script dangerouslySetInnerHTML={{ __html: BODY_GUARD }} />
        {/* tracking first, high in <head>, in the client's order (components/Tracking.tsx) */}
        <TrackingHead />
        <link rel="preconnect" href="https://www.googletagmanager.com" />
        <link rel="preconnect" href="https://link.snoozesleep.com" />
        <link rel="dns-prefetch" href="https://reputationhub.site" />
        <link rel="dns-prefetch" href="https://tag.simpli.fi" />
        {/* Safety net: rewrites any asset URL the GHL runtime still builds against the original CDNs to the
            local copies, provides window.__ghlOnReady for the site's own DOMContentLoaded scripts, and filters the
            review widget's height messages. A plain parser-blocking script on purpose: next/script's
            "beforeInteractive" runs after the page's own inline scripts (the review-widget.js embed among them),
            and the message filter must register before the vendor's listener. Inlined (lib/ghl-shim.ts, generated
            with public/ghl-offline-shim.js) so it costs no extra request on the critical path. */}
        <script dangerouslySetInnerHTML={{ __html: GHL_SHIM }} />
        {/* hidden CRM fields for the LeadConnector widgets: keeps a gclid for 90 days and appends ga_client_id + gclid to the
            booking calendar's and the contact form's iframe src before they load (lib/crm-params.ts) */}
        <script dangerouslySetInnerHTML={{ __html: CRM_PARAMS }} />
      </head>
      <body>
        <TrackingBody />
        {/* Meta Pixel (the one id in lib/meta-pixel.ts) on every page: base code, noscript image and events (components/MetaPixel.tsx) */}
        <MetaPixel />
        {/* Everything React renders in <body> sits in this one element (display: contents, so it adds no box and changes no
            layout). Tags fired by Google Tag Manager append elements to <body> while a long page is still streaming;
            with this wrapper they land after it, at the end of <body>, where React's hydration ignores them, instead of
            between React-rendered siblings (React error #418, a full client re-render). Keeps GTM at parse time safe. */}
        <div id="snz-app" style={{ display: 'contents' }}>
        <PageLoader locale="en" />
        {/* slim NAP + language strip above the sticky header, on every page (components/TopBar.tsx) */}
        <BlogTopBar locale="en" />
        {/* the header's BLOG ▾ dropdown and the language switch read the Blog Manager's merged post list (components/blog/BlogChrome.tsx) */}
        <BlogSiteHeader locale="en" shop={shop.enabled} />
        {/* announcement ticker directly under the sticky header, on every page (lib/announcements.ts, app/(en)/@bar/default.tsx);
            on the Shop tab's pages (/shop and under it, while SHOP_ENABLED is true) the online-offers bar takes its place
            (app/(en)/@bar/shop/*): the ticker's in-store offers never reach a Shop page, not even its payload */}
        {bar}
        {children}
        <SiteFooter locale="en" shop={shop.enabled} />
        <Script src="/snz-motion.js?v=mv2keep" strategy="afterInteractive" />
        {/* dataLayer events for GA4 key events: phone / directions clicks, booking and opt-in confirmations (SEO audit 7b) */}
        <Script src="/snz-events.js?v=ev4" strategy="afterInteractive" />
        {/* the GoHighLevel chat widget in this language, added after the page has loaded (components/ChatWidget.tsx) */}
        <ChatWidget locale="en" />
        </div>
      </body>
    </html>
  );
}
