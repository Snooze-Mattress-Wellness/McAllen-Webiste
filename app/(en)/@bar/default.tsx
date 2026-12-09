// The @bar slot's fallback for soft navigations (Next consults default.tsx only then; pages are built with the
// catch-all in [[...path]]/page.tsx): the announcement ticker, as on every non-Shop page.
import { AnnouncementTicker } from '@/components/AnnouncementTicker';

export default function Bar() {
  return <AnnouncementTicker locale="en" />;
}
