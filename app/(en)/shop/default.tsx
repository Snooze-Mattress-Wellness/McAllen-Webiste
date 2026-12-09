// The shop segment's fallback for its children slot: a URL under /shop that no shop page serves (for example
// /shop/zzz or /shop/collections) still matches the @bar slot's catch-all, and without this default Next answers 500
// instead of 404. notFound() renders the site's 404 page with status 404.
import { notFound } from 'next/navigation';

export default function Default() {
  notFound();
}
