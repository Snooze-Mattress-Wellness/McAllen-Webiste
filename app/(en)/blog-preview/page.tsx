import type { Metadata } from 'next';
import { BlogPreview } from '@/components/blog/preview';
import '../blog/blog-global.css';

/* The Blog Manager's real-design preview of a DRAFT (app/api/blog-preview sends editors here): never cached, never
   indexed (robots here + X-Robots-Tag in next.config.ts), out of the sitemap. */
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <BlogPreview locale="en" params={await searchParams} />;
}
