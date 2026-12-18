import { BlogIndexPage, blogIndexMetadata } from '@/components/blog/pages';

/* the merged post list (repo + Blog Manager, lib/blog-list.ts); refreshed by the Blog Manager's webhook within seconds */
export const revalidate = 3600;

export function generateMetadata() {
  return blogIndexMetadata('en');
}

export default function BlogIndex() {
  return <BlogIndexPage locale="en" />;
}
