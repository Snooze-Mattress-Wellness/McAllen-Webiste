// The announcement ticker for every Spanish page below /es that isn't the Shop tab's: see app/(en)/@bar/[...path]/page.tsx.
import { AnnouncementTicker } from '@/components/AnnouncementTicker';

export default function Bar() {
  return <AnnouncementTicker locale="es" />;
}
