/* Blog route bodies shared by the English (/blog) and Spanish (/es/blog) routes.
   Since December 19, 2026 the blog shows the site's own posts (lib/blog-posts.ts) AND the posts published in the Snooze
   Blog Manager (lib/blog-cms.ts, content contract), merged into one list (lib/blog-list.ts) with the Blog Manager's
   hide / blog on-off settings applied. A Blog Manager post renders in the same design: title, byline, date, read time,
   featured image, its Markdown body (components/blog/Markdown.tsx), the FAQ accordion, the CTAs and related posts. */
import type { Metadata } from 'next';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { BlogArticle, BlogCta, BlogShell, Divider, PostCard, type ArticlePost } from '@/components/blog/BlogLayout';
import { Markdown, wordCount } from '@/components/blog/Markdown';
import { plain } from '@/components/blog/Rich';
import { PageSchema, type JsonLd } from '@/components/PageSchema';
import { BLOG_AUTHOR } from '@/lib/blog-author';
import styles from '@/components/blog/blog.module.css';
import { getBlogState, getCmsPost, getCmsRedirects, type BlogState, type CmsPost } from '@/lib/blog-cms';
import { blogPosts, blogPostsInOrder, cmsCard, postLanguages, relatedCards, type BlogCard } from '@/lib/blog-list';
import { isHidden, isNoindex } from '@/lib/blog-rules';
import { altBlogPath, getPost, type BlogCategory, type BlogPost } from '@/lib/blog-posts';
import { localizeHref, ui, type Locale } from '@/lib/i18n';
import { ORG_ID } from '@/lib/schema';

const SITE_URL = 'https://mcallen.snoozemattresscompany.com';
const FAVICON = '/assets/filesafe/qR8peonBlnjGI3ZuLHQP/media/695b9e7d17768458ae206a19.png';
const OG_LOCALE: Record<Locale, string> = { en: 'en_US', es: 'es_US' };
const LANG: Record<Locale, string> = { en: 'en-US', es: 'es-US' };

const alternates = (path: string, locale: Locale) => ({
  canonical: localizeHref(path, locale),
  languages: { 'en-US': localizeHref(path, 'en'), 'es-US': localizeHref(path, 'es'), 'x-default': localizeHref(path, 'en') },
});
/* a post's alternates: its own path as canonical, the English and Spanish paths (which differ for the October 2026
   posts, BlogPost.altSlug) as en-US / es-US, the English one as x-default */
const postAlternates = (post: BlogPost, locale: Locale) => {
  const own = `/blog/${post.slug}`; const other = altBlogPath(post);
  const en = locale === 'en' ? own : other; const es = localizeHref(locale === 'es' ? own : other, 'es');
  return { canonical: localizeHref(own, locale), languages: { 'en-US': en, 'es-US': es, 'x-default': en } };
};

/** The [slug] routes' static params: the live posts of that language (repo + Blog Manager) at build time; any other
    slug is rendered on its first request (dynamicParams), so a post published later needs no deploy. */
export async function blogStaticParams(locale: Locale): Promise<{ slug: string }[]> {
  const state = await getBlogState();
  return blogPostsInOrder(locale, state).map((c) => ({ slug: c.slug }));
}

export async function blogIndexMetadata(locale: Locale): Promise<Metadata> {
  const t = ui(locale).blog;
  const state = await getBlogState();
  const first = blogPostsInOrder(locale, state)[0];
  const image = first?.image?.src;
  return {
    title: t.indexMetaTitle,
    description: t.indexMetaDesc,
    alternates: alternates('/blog', locale),
    // the blog switched off in the Blog Manager: the middleware sends /blog home (307); never indexed meanwhile
    ...(state.settings.blog_enabled ? {} : { robots: { index: false, follow: true } }),
    openGraph: { type: 'website', title: t.indexMetaTitle, description: t.ogDesc, url: localizeHref('/blog', locale), locale: OG_LOCALE[locale], ...(image ? { images: [image] } : {}) },
    twitter: { card: 'summary_large_image', ...(image ? { images: [image] } : {}) },
    icons: { icon: FAVICON },
  };
}

export async function BlogIndexPage({ locale }: { locale: Locale }) {
  const t = ui(locale).blog;
  const state = await getBlogState();
  const posts = [...blogPostsInOrder(locale, state)].sort((a, b) => (a.datePublished < b.datePublished ? 1 : -1));
  // a post without a category (a Blog Manager row with none) leads the index under "Latest articles" (the menu's own
  // heading); a Blog Manager post with one (its category column, December 24, 2026) joins that section like the repo posts
  const latest = posts.filter((p) => !p.category);
  const group = (key: string, title: string, items: BlogCard[]) => (
    <section key={key} className={styles.group} aria-labelledby={`blog-cat-${key}`}>
      <h2 id={`blog-cat-${key}`} className={styles.h2}>{title}</h2>
      <div className={`${styles.cards} ${styles.groupCards}`}>
        {items.map((p) => <PostCard key={p.path} post={p} headingLevel="h3" locale={locale} />)}
      </div>
    </section>
  );
  return (
    <BlogShell>
      <PageSchema items={[]} locale={locale} />
      <header className={styles.indexHero}>
        <div className={styles.container}>
          <p className={styles.eyebrow}>{t.eyebrow}</p>
          <h1 className={styles.title}>{t.indexTitle}</h1>
          <p className={styles.indexIntro}>{t.indexIntro}</p>
          <Divider />
        </div>
      </header>
      <main className={`${styles.container} ${styles.indexGrid}`}>
        {latest.length ? group('latest', ui(locale).menu.latest, latest) : null}
        {(Object.keys(t.categories) as BlogCategory[]).map((c) => {
          const items = posts.filter((p) => p.category === c);
          return items.length ? group(c, t.categories[c], items) : null;
        })}
        <BlogCta locale={locale} />
        <div style={{ height: 'clamp(48px, 6vw, 80px)' }} />
      </main>
    </BlogShell>
  );
}

/* What a post URL is right now. */
type Resolved =
  | { kind: 'repo'; post: BlogPost; state: BlogState }
  | { kind: 'cms'; row: CmsPost; card: BlogCard; state: BlogState }
  | { kind: 'off'; state: BlogState }
  | { kind: 'hidden'; state: BlogState }
  | { kind: 'none'; state: BlogState }
  | { kind: 'moved'; to: string; state: BlogState };

async function resolvePost(slug: string, locale: Locale): Promise<Resolved> {
  const state = await getBlogState();
  if (!state.settings.blog_enabled) return { kind: 'off', state };
  // the Blog Manager's post wins on the same slug
  const row = state.cms[locale].find((r) => r.slug === slug) ?? (state.connected ? await getCmsPost(locale, slug) : null);
  if (row) return { kind: 'cms', row, card: cmsCard(row, getPost(slug, locale)?.category), state };
  // hidden, repo or Blog Manager post alike (the database already leaves a hidden Blog Manager post out of the rows)
  if (isHidden(state.vis, { lang: locale, slug })) return { kind: 'hidden', state };
  const post = getPost(slug, locale);
  if (post) return { kind: 'repo', post, state };
  // a gone URL (slug change, unpublished or deleted post): the middleware answers it with a 301 first (lib/blog-rules.ts
  // blogMovedTo, from settings it reads at most once a minute); this 308 covers a request it let through
  if (state.connected) {
    const path = localizeHref(`/blog/${slug}`, locale);
    const moved = (await getCmsRedirects()).find((r) => r.from_path.replace(/\/+$/, '') === path);
    if (moved && moved.to_path && moved.to_path !== path) return { kind: 'moved', to: moved.to_path, state };
  }
  return { kind: 'none', state };
}

/** A Blog Manager post (or a preview draft) in the article's shape. */
export function cmsArticle(card: BlogCard, row: CmsPost): ArticlePost {
  return {
    slug: card.slug,
    ...(row.alt_slug ? { altSlug: row.alt_slug } : {}),
    category: card.category ?? 'choosing',
    title: row.title,
    metaTitle: row.meta_title || row.title,
    metaDescription: row.meta_description || row.excerpt || '',
    keywords: [],
    datePublished: card.datePublished,
    ...(card.dateModified ? { dateModified: card.dateModified } : {}),
    dateDisplay: card.dateDisplay,
    readTime: card.readTime,
    featured: card.image,
    excerpt: card.excerpt,
    sections: [],
    faqs: (Array.isArray(row.faq) ? row.faq : []).filter((f) => f && f.q && f.a).map((f) => ({ question: String(f.q), answer: String(f.a) })),
  };
}

/** The structured data of a Blog Manager post (content contract §6): BlogPosting + FAQPage (when it has a FAQ) +
    BreadcrumbList, every @id the page's own URL + a fragment; author the Organization named in the post, publisher the
    site's #organization node (in the same graph, lib/schema.ts). mainEntityOfPage is the page's plain URL, as on the
    repo posts: an {"@id": url} would point at a WebPage this page doesn't define (scripts/check-jsonld-ids.mjs). */
export function cmsJsonLd(card: BlogCard, row: CmsPost, locale: Locale): JsonLd[] {
  const t = ui(locale).blog;
  const url = `${SITE_URL}${card.path}`;
  const home = `${SITE_URL}${localizeHref('/', locale)}`;
  const faqs = Array.isArray(row.faq) ? row.faq.filter((f) => f && f.q && f.a) : [];
  return [
    {
      '@type': 'BlogPosting',
      '@id': `${url}#post`,
      mainEntityOfPage: url,
      url,
      headline: row.title,
      description: row.meta_description || row.excerpt || '',
      ...(card.image ? { image: { '@type': 'ImageObject', url: card.image.src, width: card.image.width, height: card.image.height } } : {}),
      datePublished: card.datePublished,
      dateModified: card.dateModified || card.datePublished,
      inLanguage: LANG[locale],
      wordCount: wordCount(row.body_md),
      author: { '@type': 'Organization', name: card.byline || BLOG_AUTHOR.name, url: BLOG_AUTHOR.url },
      publisher: { '@id': ORG_ID },
    },
    ...(faqs.length
      ? [{
          '@type': 'FAQPage',
          '@id': `${url}#faq`,
          inLanguage: LANG[locale],
          mainEntity: faqs.map((f) => ({ '@type': 'Question', name: String(f.q), acceptedAnswer: { '@type': 'Answer', text: String(f.a) } })),
        }]
      : []),
    {
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: t.home, item: home },
        { '@type': 'ListItem', position: 2, name: t.blogCrumb, item: `${SITE_URL}${localizeHref('/blog', locale)}` },
        { '@type': 'ListItem', position: 3, name: row.title, item: url },
      ],
    },
  ];
}

/** A Blog Manager post's page body (published post or preview draft). */
export function CmsPostView({ card, row, locale, related, notice, schema = true }: { card: BlogCard; row: CmsPost; locale: Locale; related: BlogCard[]; notice?: ReactNode; schema?: boolean }) {
  return (
    <>
      {/* a preview carries no structured data at all (not even the site's base graph) */}
      {schema && <PageSchema items={cmsJsonLd(card, row, locale)} locale={locale} />}
      {notice}
      <BlogArticle post={cmsArticle(card, row)} related={related} locale={locale} body={<Markdown text={row.body_md} />} byline={card.byline} faqPlain />
    </>
  );
}

export async function postMetadata(slug: string, locale: Locale): Promise<Metadata> {
  const r = await resolvePost(slug, locale);
  if (r.kind === 'cms') {
    const { card, row } = r;
    const title = row.meta_title || row.title;
    const description = row.meta_description || row.excerpt || '';
    return {
      title,
      description,
      alternates: { canonical: card.path, languages: postLanguages(card) },
      openGraph: {
        type: 'article',
        title,
        description,
        url: card.path,
        locale: OG_LOCALE[locale],
        siteName: 'Snooze Mattress + Wellness',
        publishedTime: card.datePublished,
        modifiedTime: card.dateModified || card.datePublished,
        authors: [card.byline],
        ...(card.image ? { images: [{ url: card.image.src, width: card.image.width, height: card.image.height, alt: card.image.alt }] } : {}),
      },
      twitter: { card: 'summary_large_image', title, description, ...(card.image ? { images: [card.image.src] } : {}) },
      icons: { icon: FAVICON },
      // marked noindex in the Blog Manager (contract c7622d2 §10): <meta name="robots" content="noindex">; the middleware adds the header
      ...(isNoindex(r.state.vis, { lang: locale, slug, postId: row.post_id }) ? { robots: 'noindex' } : {}),
    };
  }
  if (r.kind !== 'repo') return r.kind === 'none' ? {} : { robots: { index: false, follow: true } };
  const post = r.post;
  const path = `/blog/${post.slug}`;
  const url = localizeHref(path, locale);
  return {
    title: post.metaTitle,
    description: post.metaDescription,
    keywords: post.keywords,
    alternates: postAlternates(post, locale),
    openGraph: {
      type: 'article',
      title: post.metaTitle,
      description: post.metaDescription,
      url,
      locale: OG_LOCALE[locale],
      siteName: 'Snooze Mattress + Wellness',
      publishedTime: post.datePublished,
      modifiedTime: post.dateModified || post.datePublished,
      authors: [BLOG_AUTHOR.name],
      images: [{ url: post.featured.src, width: post.featured.width, height: post.featured.height, alt: post.featured.alt }],
    },
    twitter: { card: 'summary_large_image', title: post.metaTitle, description: post.metaDescription, images: [post.featured.src] },
    icons: { icon: FAVICON },
    // a repo post marked noindex in the Blog Manager (contract c7622d2 §10)
    ...(isNoindex(r.state.vis, { lang: locale, slug }) ? { robots: 'noindex' } : {}),
  };
}

export async function PostPage({ slug, locale }: { slug: string; locale: Locale }) {
  const r = await resolvePost(slug, locale);
  // the middleware answers these first (307 + noindex); kept here too for a request it let through
  if (r.kind === 'off') return redirect(localizeHref('/', locale));
  if (r.kind === 'hidden') return redirect(localizeHref('/blog', locale));
  if (r.kind === 'moved') return permanentRedirect(r.to);
  if (r.kind === 'none') return notFound();
  const all = blogPosts(locale, r.state);
  if (r.kind === 'cms') return <CmsPostView card={r.card} row={r.row} locale={locale} related={relatedCards(all, r.card.slug)} />;

  const post = r.post;
  const t = ui(locale).blog;
  const related = relatedCards(all, post.slug);
  const url = `${SITE_URL}${localizeHref(`/blog/${post.slug}`, locale)}`;
  const home = `${SITE_URL}${localizeHref('/', locale)}`;
  const wordCount = post.sections.flatMap((s) => s.paragraphs).map(plain).join(' ').split(/\s+/).length;

  const graph = {
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `${url}#post`,
        /* the page's URL (a plain URL, December 18, 2026): a {"@type":"WebPage","@id":url} node pointed at a WebPage that
           this page's JSON-LD doesn't define (scripts/check-jsonld-ids.mjs) */
        mainEntityOfPage: url,
        url,
        headline: post.title,
        description: post.metaDescription,
        image: { '@type': 'ImageObject', url: `${SITE_URL}${post.featured.src}`, width: post.featured.width, height: post.featured.height },
        datePublished: post.datePublished,
        dateModified: post.dateModified || post.datePublished,
        author: { '@type': 'Organization', name: BLOG_AUTHOR.name, url: BLOG_AUTHOR.url },
        /* author: the Organization the client named for the blog (November 4, 2026; its name and url are in
           lib/blog-author.ts); publisher: the site's #organization node */
        publisher: { '@id': ORG_ID },
        keywords: post.keywords.join(', '),
        wordCount,
        articleSection: t.section,
        inLanguage: LANG[locale],
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        inLanguage: LANG[locale],
        mainEntity: post.faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: plain(f.answer) } })),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.home, item: home },
          { '@type': 'ListItem', position: 2, name: t.blogCrumb, item: `${SITE_URL}${localizeHref('/blog', locale)}` },
          { '@type': 'ListItem', position: 3, name: post.title, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <PageSchema items={graph['@graph']} locale={locale} />
      <BlogArticle post={post} related={related} locale={locale} />
    </>
  );
}

