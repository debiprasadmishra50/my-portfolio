import type { Metadata } from "next";
import { categories, profile, type Service, type ServiceFaq, type ServiceTier } from "@/content";
import { siteUrl } from "@/lib/site";

type JsonLdObject = Record<string, unknown>;
export type Crumb = { name: string; path: string };

const absolute = (path: string) => `${siteUrl}${path}`;
export const servicesPath = "/services";
export const quotePath = "/request-quote";
export const servicePath = (slug: string) => `${servicesPath}/${slug}`;

const provider = {
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.headline,
  url: absolute("/"),
};

/** One tier as an Offer. Price fields only when the tier has a real price; never zero or invented. */
function offerJsonLd(tier: ServiceTier, url: string): JsonLdObject {
  const offer: JsonLdObject = { "@type": "Offer", name: tier.name, description: tier.summary, url };
  if (!tier.price) return offer;
  return {
    ...offer,
    priceCurrency: "USD",
    priceSpecification: {
      "@type": "PriceSpecification",
      priceCurrency: "USD",
      minPrice: tier.price.min,
      ...(tier.price.max !== undefined ? { maxPrice: tier.price.max } : {}),
    },
  };
}

export function serviceJsonLd(service: Service): JsonLdObject {
  const url = absolute(servicePath(service.slug));
  const category = categories.find((item) => item.id === service.category);
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: service.title,
    description: service.summary,
    url,
    serviceType: service.title,
    ...(category ? { category: category.title } : {}),
    areaServed: "Worldwide",
    provider,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `${service.title} packages`,
      itemListElement: service.tiers.map((tier) => offerJsonLd(tier, url)),
    },
  };
}

export function breadcrumbJsonLd(items: readonly Crumb[]): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absolute(item.path),
    })),
  };
}

export function itemListJsonLd(list: readonly Service[]): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Services",
    itemListElement: list.map((service, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: service.title,
      url: absolute(servicePath(service.slug)),
    })),
  };
}

/** FAQPage for a service, or null when it has no FAQs (emit nothing then). */
export function faqJsonLd(faqs: readonly ServiceFaq[]): JsonLdObject | null {
  if (faqs.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };
}

/** The site-wide Open Graph card (src/app/opengraph-image.tsx); a page that sets `openGraph` must repeat it. */
const shareImage = {
  url: absolute("/opengraph-image"),
  width: 1200,
  height: 630,
  alt: `${profile.name}, ${profile.headline}`,
};

function pageMetadata(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: absolute(path) },
    openGraph: {
      type: "website",
      url: absolute(path),
      title,
      description,
      siteName: profile.name,
      locale: "en_US",
      images: [shareImage],
    },
    twitter: { card: "summary_large_image", title, description, images: [shareImage] },
  };
}

export function serviceMetadata(service: Service): Metadata {
  return pageMetadata(servicePath(service.slug), `${service.title} | ${profile.name}`, service.summary);
}

export function servicesIndexMetadata(): Metadata {
  return pageMetadata(
    servicesPath,
    `Freelance software architect & AI engineer services | ${profile.name}`,
    "Hire a freelance software architect: system design, AI and RAG engineering, Web3, product builds, AWS and DevOps, plus mentoring.",
  );
}

export function quoteMetadata(): Metadata {
  return pageMetadata(
    quotePath,
    `Request a quote | ${profile.name}`,
    "Tell me about your project: pick a service, share your budget and timeline, and get a reply by email.",
  );
}
