// The Spanish shop segment's fallback for its children slot: see app/(en)/shop/default.tsx.
import { notFound } from 'next/navigation';

export default function Default() {
  notFound();
}
