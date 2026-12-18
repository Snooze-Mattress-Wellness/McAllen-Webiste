// app/es/mattress-sales/page.tsx – the Sales page in Spanish (Travis, December 18, 2026: "Spanish offers go live").
// The twin of app/(en)/mattress-sales/page.tsx: the same feed, store settings, clearance items, live brand links,
// renderer, styles, fonts and tracking script. lib/snooze/sales-es.ts gives it the feed's Spanish fields (per-field
// fallback to English), the renderer's own words in Spanish, and the Spanish SEO, FAQ and JSON-LD. The shared files
// (lib/snooze/snooze-sales.js, lib/snooze/feed.ts) are unchanged. Offers start and end by themselves, as in English.
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Script from "next/script";
import { getPromoFeed } from "@/lib/snooze/feed";
import { BRAND_LOCATION as location } from "@/lib/brand-pages/site";
import { getClearanceItems, withLiveBrandLinks, withoutBareProducts } from "@/lib/snooze/sales-site";
import { EN_SALES_PATH, ES_SALES_PATH, spanishSalesPage } from "@/lib/snooze/sales-es";
import { PageSchema, type JsonLd } from "@/components/PageSchema";
import { montserrat } from "@/components/brand-pages/tempur-pedic/font";
import "@/styles/snooze-sales.css";

const fonts = { "--snz-head-font": "var(--font-poppins)", "--snz-body-font": "var(--font-montserrat)" } as CSSProperties;

export const revalidate = 3600; // hourly, like the English page

async function getPage() {
  const [feed, clearance] = await Promise.all([getPromoFeed(), getClearanceItems().catch(() => [])]);
  return spanishSalesPage(withLiveBrandLinks(feed), location, { clearance });
}

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getPage();
  return {
    title: { absolute: seo.title },                       // "Ofertas en colchones en McAllen, TX | Snooze Mattress", all year
    description: seo.description,                         // the live event, <= 158 characters
    alternates: { canonical: seo.canonical, languages: { "en-US": EN_SALES_PATH, "es-US": ES_SALES_PATH, "x-default": EN_SALES_PATH } },
    robots: { index: true, follow: true, "max-image-preview": "large" },
    openGraph: { type: "website", title: seo.og_title, description: seo.og_description, url: seo.canonical, siteName: location.site_name, locale: "es_US",
      images: [{ url: "/brands/shared/img/sales-og.jpg", width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image" },
    icons: { icon: location.site_icon },                  // the site's tab icon (the English page's layout.tsx sets it there): no /favicon.ico 404
  };
}

export default async function MattressSalesPageEs() {
  const { html, jsonld } = await getPage();
  return (
    <>
      <PageSchema items={[withoutBareProducts(jsonld) as JsonLd]} locale="es" />
      <div className={montserrat.variable} style={fonts} dangerouslySetInnerHTML={{ __html: html }} />
      <Script src="/brands/shared/js/snooze-sales-track.js" strategy="afterInteractive" />
    </>
  );
}
