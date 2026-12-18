import type { Metadata } from 'next';
import { PostPage, blogStaticParams, postMetadata } from '@/components/blog/pages';

/* Repo posts and Blog Manager posts (components/blog/pages.tsx). Slugs not built at deploy time (a post published
   later) render on their first request; an unknown one answers 404, a moved or unpublished one its Blog Manager
   redirect (308). Refreshed hourly and by the Blog Manager's webhook (app/api/blog-revalidate). */
export const revalidate = 3600;
export const dynamicParams = true;
export function generateStaticParams() {
  return blogStaticParams('es');
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return postMetadata(slug, 'es');
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <PostPage slug={slug} locale="es" />;
}
