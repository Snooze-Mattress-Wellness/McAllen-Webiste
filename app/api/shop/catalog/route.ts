// The Shop tab's catalog API (@snooze-mattress-wellness/shop, createCatalogHandler): the grids' comfort filters and
// "Show more" read pages of product cards from the cached catalog (no Storefront request per click).
// GET ?c=<collection>&comfort=<all|firm|medium|plush|hybrid>&offset=&limit=&locale= · GET ?q=<search>
import { shop } from '@/lib/shop';

export const dynamic = 'force-dynamic';

export const GET = shop.handlers.catalog;
