// The announcement ticker for every page below / that isn't the Shop tab's (lib/announcements.ts). A catch-all in
// the @bar slot: at build time Next attaches a slot's catch-all to every sibling route that has no slot page of its
// own (normalizeCatchAllRoutes), so the ticker lands on /mattresses, the blog, … while @bar/shop/* keeps the
// online-offers bar for /shop and under it, and @bar/page.tsx covers the home page (a catch-all never matches the
// slot's own base path; an optional one is ignored by that step). default.tsx alone is consulted only for soft
// navigations. The params are not read: the pages stay static.
import { AnnouncementTicker } from '@/components/AnnouncementTicker';

export default function Bar() {
  return <AnnouncementTicker locale="en" />;
}
