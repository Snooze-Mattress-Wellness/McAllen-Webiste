// The @bar slot's fallback for soft navigations, Spanish (see app/(en)/@bar/default.tsx).
import { AnnouncementTicker } from '@/components/AnnouncementTicker';

export default function Bar() {
  return <AnnouncementTicker locale="es" />;
}
