/* The body of a Blog Manager post (content contract §3): the Markdown subset only, rendered with react-markdown +
   remark-gfm, NO raw HTML (no rehype-raw): HTML in the text stays text. Anything outside the subset is unwrapped to its
   text. Elements take the blog's own styles (the repo posts' h2, paragraphs, lists, table box and figures).
   - Links: https, a site path (/…, through next/link), #anchor, mailto: and tel:. Any other link is shown as its text.
   - Images: only from the Blog Manager's public bucket, always alone in their paragraph (rendered as a figure, the size
     read from the file name "-1600x900.webp"); any other image is dropped.
   Server component: no client JavaScript. */
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { isBlogImage, linkKind, sizeFromName } from '@/lib/blog-md';
export { wordCount } from '@/lib/blog-md';
import styles from './blog.module.css';

/* react-markdown's own URL filter blanks tel: links (it keeps http(s), mailto, irc, xmpp); this one keeps exactly the
   contract's link kinds and the bucket's https images, and blanks everything else (then shown as text / dropped). */
const keepUrl = (url: string) => (linkKind(url) ? url : '');

const ALLOWED = ['h2', 'h3', 'p', 'strong', 'em', 'ul', 'ol', 'li', 'a', 'img', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'blockquote', 'br'];

function BodyImage({ src, alt }: { src?: unknown; alt?: string }) {
  if (!isBlogImage(src)) return null;
  const size = sizeFromName(src);
  if (!size) return null;
  return (
    <figure className={styles.figure}>
      <Image src={src} alt={alt || ''} width={size.width} height={size.height} sizes="(max-width: 820px) 100vw, 780px" loading="lazy" />
    </figure>
  );
}

export function Markdown({ text }: { text: string }) {
  const components: Components = {
    h2: ({ children }) => <h2 className={styles.h2}>{children}</h2>,
    h3: ({ children }) => <h3 className={styles.h3}>{children}</h3>,
    p: ({ node, children }) => {
      const kids = (node?.children || []).filter((c) => !(c.type === 'text' && !c.value.trim()));
      // an image alone in its paragraph: a figure, not a figure inside a <p>
      if (kids.length === 1 && kids[0].type === 'element' && kids[0].tagName === 'img') return <>{children}</>;
      return <p className={styles.p}>{children}</p>;
    },
    ul: ({ children }) => <ul className={styles.list}>{children}</ul>,
    ol: ({ children }) => <ol className={styles.list}>{children}</ol>,
    blockquote: ({ children }) => <blockquote className={styles.quote}>{children}</blockquote>,
    table: ({ children }) => <div className={styles.tableWrap}><table className={`${styles.table} ${styles.tableMd}`}>{children}</table></div>,
    img: ({ src, alt }) => <BodyImage src={src} alt={alt} />,
    a: ({ href, children }) => {
      const kind = linkKind(href);
      if (!kind || !href) return <>{children}</>;
      if (kind === 'internal') return <Link href={href}>{children}</Link>; // already the full path (checked against the live sitemap at publish)
      if (kind === 'external') return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
      return <a href={href}>{children}</a>;
    },
  };
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} allowedElements={ALLOWED} unwrapDisallowed urlTransform={keepUrl} components={components}>
      {text || ''}
    </ReactMarkdown>
  );
}

/** A FAQ answer (plain text, contract §3): escaped by React; a blank line starts a new paragraph. */
export function PlainParagraphs({ text }: { text: string }): ReactNode {
  return String(text || '').split(/\n\s*\n/).map((para, i) => <p key={i}>{para}</p>);
}
