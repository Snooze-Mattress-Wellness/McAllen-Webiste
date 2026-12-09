// The Shop pages' stylesheet (@snooze-mattress-wellness/shop): imported here, so it is inlined on /shop routes only
// (next.config.ts experimental.inlineCss) and never on the rest of the site. The pages render inside the site's
// layout: top bar, header (with the cart icon), the online-offers bar in place of the promo ticker, chat and footer.
import '@snooze-mattress-wellness/shop/styles.css';

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return children;
}
