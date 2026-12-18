/* Pure helpers for Blog Manager post bodies (components/blog/Markdown.tsx; content contract §3 and §4), kept apart so
   the node tests can run them. */

/** width × height from a blog-images file name: …/<uuid>-1600x900.webp */
export const sizeFromName = (src: string) => {
  const m = /-(\d{2,5})x(\d{2,5})\.(?:webp|png|jpe?g)$/i.exec(src.split('?')[0]);
  return m ? { width: Number(m[1]), height: Number(m[2]) } : null;
};

/** What an href may be in a post: https://…, /path, #anchor, mailto:, tel:. Anything else (javascript:, data:, http:,
    //host, relative paths) is null and shown as plain text. */
export const linkKind = (href: string | undefined): 'internal' | 'anchor' | 'external' | 'mail' | null => {
  if (!href) return null;
  if (/^\/(?!\/)/.test(href)) return 'internal';
  if (href.startsWith('#')) return 'anchor';
  if (/^https:\/\//i.test(href)) return 'external';
  if (/^(mailto|tel):/i.test(href)) return 'mail';
  return null;
};

/** Words in the body text (BlogPosting.wordCount): the Markdown without its syntax, link targets and images. */
export function wordCount(md: string): number {
  const text = String(md || '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`|~-]+/g, ' ')
    .replace(/^\s*\d+\.\s+/gm, ' ');
  return text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

/** The Blog Manager's public image bucket (contract §4): the only images a post may show; anything else is dropped. */
export const BLOG_IMAGE_PREFIX = 'https://hkwireahkdnbnuhrwhhc.supabase.co/storage/v1/object/public/blog-images/';
export const isBlogImage = (url: unknown): url is string => typeof url === 'string' && url.startsWith(BLOG_IMAGE_PREFIX) && !/[\s"'<>]/.test(url);
