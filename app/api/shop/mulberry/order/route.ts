// The Shopify order webhook that registers Mulberry protection plans (@snooze-mattress-wellness/shop,
// shop.handlers.mulberryOrder; Travis's review, December 10, 2026, item 1). Travis's team points a Shopify
// `orders/paid` webhook at POST https://mcallen.snoozemattresscompany.com/api/shop/mulberry/order; the handler verifies
// X-Shopify-Hmac-Sha256 with SHOPIFY_WEBHOOK_SECRET, reads the _mulberry_warranty_offer_id line properties the cart
// set, and registers the sale with Mulberry (MULBERRY_API_TOKEN, staging until MULBERRY_STAGING=false). It answers 404
// until those variables are set (BLOCKED: waiting for Mulberry credentials). Never cached.
import { shop } from '@/lib/shop';

export const dynamic = 'force-dynamic';
export const POST = shop.handlers.mulberryOrder;
