import type { Metadata } from "next";
import { categories, profile, services, type Service, type ServiceFaq, type ServiceTier } from "@/content";
import { siteUrl } from "@/lib/site";

type JsonLdObject = Record<string, unknown>;
export type Crumb = { name: string; path: string };

const absolute = (path: string) => `${siteUrl}${path}`;
export const servicesPath = "/services";
export const quotePath = "/request-quote";
export const servicePath = (slug: string) => `${servicesPath}/${slug}`;

/** Stable ids that tie the JSON-LD entities of every page together (the home page emits the full Person). */
export const personId = absolute("/#person");
export const businessId = absolute("/#business");

const provider = { "@type": "Person", "@id": personId, name: profile.name };

/** The personal profile links (not company pages), the same set the home page's Person lists. */
export const personalProfileUrls = () => profile.social.filter((link) => link.personal).map((link) => link.url);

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

/** The freelance practice as a ProfessionalService run by the Person; no address, reviews or ratings (none exist). */
export function professionalServiceJsonLd(): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": businessId,
    name: `${profile.name}, freelance software architect`,
    description: "Software architecture, AI engineering, Web3, product builds, cloud and DevOps services, plus mentoring.",
    url: absolute(servicesPath),
    image: absolute(`${servicesPath}/opengraph-image`),
    areaServed: "Worldwide",
    provider,
    sameAs: personalProfileUrls(),
    knowsAbout: services.map((service) => service.title),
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

/** FAQPage for a page's FAQs, or null when it has no FAQs (emit nothing then). */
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

type ShareImage = { url: string; width: number; height: number; alt: string };

/** An Open Graph card route (`opengraph-image.tsx` next to a page): 1200x630 PNG rendered at build time. */
const shareImageAt = (path: string, alt: string): ShareImage => ({ url: absolute(path), width: 1200, height: 630, alt });

/** The site-wide card (src/app/opengraph-image.tsx); a page that sets `openGraph` must repeat an image. */
const siteShareImage = shareImageAt("/opengraph-image", `${profile.name}, ${profile.headline}`);

function pageMetadata(path: string, title: string, description: string, shareImage: ShareImage = siteShareImage): Metadata {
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
  const path = servicePath(service.slug);
  return pageMetadata(path, service.seoTitle, service.summary, shareImageAt(`${path}/opengraph-image`, service.title));
}

export function servicesIndexMetadata(): Metadata {
  return pageMetadata(
    servicesPath,
    `Freelance software architect & AI engineer services | ${profile.name}`,
    "Hire a freelance software architect: system design, AI and RAG engineering, Web3, product builds, AWS and DevOps, plus mentoring.",
    shareImageAt(`${servicesPath}/opengraph-image`, `Services by ${profile.name}: architecture, AI, Web3, apps, cloud and mentoring`),
  );
}

export function quoteMetadata(): Metadata {
  return pageMetadata(
    quotePath,
    `Request a quote | ${profile.name}`,
    "Tell me about your project: pick a service, share your budget and timeline, and get a reply by email.",
  );
}
