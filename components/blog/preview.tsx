/* The preview page's body (content contract §8): the DRAFT of a Blog Manager post in this site's real design, with a
   visible "Preview – not published" bar. Shown only when draft mode is on (set by app/api/blog-preview) AND the token
   is valid for this store, post and language; the draft is read with no cache (lib/blog-cms.ts getPreviewPost). No
   structured data. Anything else: 404. */
import { draftMode } from 'next/headers';
import { notFound } from 'next/navigation';
import { CmsPostView } from '@/components/blog/pages';
import styles from '@/components/blog/blog.module.css';
import { getBlogState, getPreviewPost } from '@/lib/blog-cms';
import { verifyPreviewToken } from '@/lib/blog-hmac';
import { blogPosts, cmsCard, relatedCards } from '@/lib/blog-list';
import type { Locale } from '@/lib/i18n';

const BAR: Record<Locale, string> = { en: 'Preview – not published', es: 'Vista previa – no publicado' };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || '';

export async function BlogPreview({ locale, params }: { locale: Locale; params: Record<string, string | string[] | undefined> }) {
  if (!(await draftMode()).isEnabled) notFound();
  const post = one(params.post);
  const lang = one(params.lang);
  const token = one(params.token);
  if (lang !== locale) notFound();
  const check = verifyPreviewToken(token, { post, lang, store: process.env.BLOG_STORE_KEY || '' }, process.env.BLOG_WEBHOOK_SECRET || '');
  if (!check.ok) notFound();
  const draft = await getPreviewPost(token);
  if (!draft || draft.lang !== locale || (draft.post_id && draft.post_id !== post)) notFound();
  // a draft that was never published has no dates yet: show today's
  const today = new Date().toISOString().slice(0, 10);
  const row = { ...draft, published_date: draft.published_date || today, modified_date: draft.modified_date || draft.published_date || today };
  const card = cmsCard(row);
  const state = await getBlogState();
  const notice = <div className={styles.previewBar} role="status">{BAR[locale]}</div>;
  return <CmsPostView card={card} row={row} locale={locale} related={relatedCards(blogPosts(locale, state), card.slug)} notice={notice} schema={false} />;
}
