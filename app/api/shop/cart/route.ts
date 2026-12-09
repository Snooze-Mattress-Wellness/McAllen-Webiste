// The Shop tab's cart API (@snooze-mattress-wellness/shop, createCartHandlers): the browser never holds the Shopify
// cart id or a token. GET → the cart from the HttpOnly cookie; POST { action: add | update | remove } → the change,
// then the attribution attributes re-sent (store_location = SHOP_STORE_ID, source_site, store_name, store_phone,
// ga_client_id, gclid). Never cached. 404 while SHOP_ENABLED is false.
import { shop } from '@/lib/shop';

export const dynamic = 'force-dynamic';

export const GET = shop.handlers.cart.GET;
export const POST = shop.handlers.cart.POST;
