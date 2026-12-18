/* Blog route bodies shared by the English (/blog) and Spanish (/es/blog) routes. */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BlogArticle, BlogCta, BlogShell, Divider, PostCard } from '@/components/blog/BlogLayout';
import { plain } from '@/components/blog/Rich';
import { PageSchema } from '@/components/PageSchema';
import { BLOG_AUTHOR } from '@/lib/blog-author';
import styles from '@/components/blog/blog.module.css';
import { altBlogPath, getPost, postsFor, relatedPosts, type BlogCategory, type BlogPost } from '@/lib/blog-posts';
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

export function blogIndexMetadata(locale: Locale): Metadata {
  const t = ui(locale).blog;
  const posts = postsFor(locale);
  return {
    title: t.indexMetaTitle,
    description: t.indexMetaDesc,
    alternates: alternates('/blog', locale),
    openGraph: { type: 'website', title: t.indexMetaTitle, description: t.ogDesc, url: localizeHref('/blog', locale), locale: OG_LOCALE[locale], images: [posts[0].featured.src] },
    twitter: { card: 'summary_large_image', images: [posts[0].featured.src] },
    icons: { icon: FAVICON },
  };
}

export function BlogIndexPage({ locale }: { locale: Locale }) {
  const t = ui(locale).blog;
  const posts = [...postsFor(locale)].sort((a, b) => (a.datePublished < b.datePublished ? 1 : -1));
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
        {(Object.keys(t.categories) as BlogCategory[]).map((c) => {
          const group = posts.filter((p) => p.category === c);
          return group.length ? (
            <section key={c} className={styles.group} aria-labelledby={`blog-cat-${c}`}>
              <h2 id={`blog-cat-${c}`} className={styles.h2}>{t.categories[c]}</h2>
              <div className={`${styles.cards} ${styles.groupCards}`}>
                {group.map((p) => <PostCard key={p.slug} post={p} headingLevel="h3" locale={locale} />)}
              </div>
            </section>
          ) : null;
        })}
        <BlogCta locale={locale} />
        <div style={{ height: 'clamp(48px, 6vw, 80px)' }} />
      </main>
    </BlogShell>
  );
}

export function postMetadata(slug: string, locale: Locale): Metadata {
  const post = getPost(slug, locale);
  if (!post) return {};
  const t = ui(locale).blog;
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
  };
}

export function PostPage({ slug, locale }: { slug: string; locale: Locale }) {
  const post = getPost(slug, locale);
  if (!post) notFound();
  const t = ui(locale).blog;
  const related = relatedPosts(post.slug, locale);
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
