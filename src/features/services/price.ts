import type { Service, ServicePrice } from "@/content";

export const QUOTE_ON_REQUEST = "Quote on request";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

/** A tier's price in USD: "$X - $Y", "From $X", or "Quote on request" when it has none. */
export function priceLabel(price: ServicePrice | undefined): string {
  if (!price) return QUOTE_ON_REQUEST;
  if (price.max !== undefined && price.max !== price.min) return `${usd.format(price.min)} - ${usd.format(price.max)}`;
  return price.max === undefined ? `From ${usd.format(price.min)}` : usd.format(price.min);
}

/** Card hint: "From $X" for the cheapest priced tier, else "Quote on request". */
export function priceHint(service: Service): string {
  const mins = service.tiers.flatMap((tier) => (tier.price ? [tier.price.min] : []));
  return mins.length > 0 ? `From ${usd.format(Math.min(...mins))}` : QUOTE_ON_REQUEST;
}

/** The quote form URL with this service preselected. */
export function quoteHref(slug?: string): string {
  return slug ? `/request-quote?service=${encodeURIComponent(slug)}` : "/request-quote";
}
