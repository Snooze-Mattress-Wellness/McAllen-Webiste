/* The Shop item of the header (navigation v3, December 10, 2026): the last top-level item, a pill with a solid
   background so it stands out. Two approved looks; SHOP_NAV_STYLE picks the one the site uses (the client chooses
   between them on the preview: "MERGE BLUE" or "MERGE ORANGE"). Both carry white text at WCAG AA contrast or better
   (tests/nav-v3.test.ts computes it for the background and the hover background):
   - blue:   the site's navy brand blue (#001489, the header's --snz-navy), hover a lighter navy
   - orange: #b8520f, the accessible orange of the Shop pages (@snooze-mattress-wellness/shop --orange-ink), hover darker
   SiteHeader sets them as CSS variables on the header (--snz-shop-bg, --snz-shop-bg-hover); the drawer's Shop item uses
   the same pill. The item only exists while SHOP_ENABLED is true. */
export type ShopNavStyle = 'blue' | 'orange';

export const SHOP_NAV_COLORS: Record<ShopNavStyle, { bg: string; hover: string; text: string }> = {
  blue: { bg: '#001489', hover: '#0b2aa8', text: '#ffffff' },
  orange: { bg: '#b8520f', hover: '#9a440c', text: '#ffffff' },
};

export const SHOP_NAV_STYLE: ShopNavStyle = 'blue';
