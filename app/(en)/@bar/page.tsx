// The announcement ticker on the home page (/). Next applies a slot's catch-all ([...path]) to every route below the
// slot but never to the slot's own base path, so the home page needs this page of its own (see [...path]/page.tsx).
import { AnnouncementTicker } from '@/components/AnnouncementTicker';

export default function Bar() {
  return <AnnouncementTicker locale="en" />;
}
