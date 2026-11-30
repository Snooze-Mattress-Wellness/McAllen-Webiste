// The January 2027 giveaway's official rules (/giveaway-rules), English then Spanish on one page: the source text word
// for word (rules.ts). Client brief, December 1, 2026: plain text in the site's own theme, no form, not in the navigation,
// footer, sitemap or llms.txt, never linked from another page, noindex. Its one added text is the "Español ↓" jump link.
// /es/giveaway-rules 308s here (next.config.ts); the header's ES switch jumps to the Spanish section (lib/i18n.ts
// alternateHref). No structured data, no hreflang alternates.
import type { Metadata } from 'next';
import { LOCATION } from '@/lib/location';
import { BRAND_LOCATION } from '@/lib/brand-pages/site';
import cp from '@/components/ContentPage.module.css';
import s from './GiveawayRules.module.css';
import { RULES_EN, RULES_ES, type GiveawayRules } from './rules';

/* the notice line in sentence case: "No purchase necessary to enter or win. A purchase will not increase your chances of winning." */
const sentenceCase = (t: string) => t.toLowerCase().replace(/(^|[.!?]\s+)([a-z])/g, (_m, p: string, c: string) => p + c.toUpperCase());

export const metadata: Metadata = {
  title: { absolute: `${RULES_EN.title} | Snooze Mattress in ${LOCATION.city}` },
  description: sentenceCase(RULES_EN.notice),
  robots: { index: false, follow: true },
  alternates: { canonical: '/giveaway-rules' },
  icons: { icon: BRAND_LOCATION.site_icon },
};

/* Rule 1 names the sponsor with the store's phone number: that number, and only it, is a tel: link. */
function withPhoneLink(text: string) {
  const at = text.indexOf(LOCATION.phone);
  if (at < 0) return text;
  return <>{text.slice(0, at)}<a href={LOCATION.phoneHref}>{LOCATION.phone}</a>{text.slice(at + LOCATION.phone.length)}</>;
}

function Rules({ data }: { data: GiveawayRules }) {
  return (
    <>
      <p className={s.notice}><strong>{data.notice}</strong></p>
      <ol className={s.rules}>
        {data.rules.map((r, i) => (
          <li key={i}><strong>{r.name}</strong> {i === 0 ? withPhoneLink(r.text) : r.text}</li>
        ))}
      </ol>
    </>
  );
}

export default function GiveawayRulesPage() {
  return (
    <main className={`${cp.page} ${s.body}`}>
      <div className={cp.container}>
        <p className={s.jump}><a href="#es" lang="es">Español ↓</a></p>
        <h1 className={cp.title}>{RULES_EN.title}</h1>
        <Rules data={RULES_EN} />
        <hr className={s.divider} />
        <section lang="es" aria-labelledby="es">
          <h2 id="es" className={`${cp.h2} ${s.esTitle}`}>{RULES_ES.title}</h2>
          <Rules data={RULES_ES} />
        </section>
      </div>
    </main>
  );
}
