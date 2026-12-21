import { hubFaqs, services } from "@/content";
import { JsonLd } from "@/components/ui/json-ld";
import { ServicesHub } from "@/features/services";
import {
  breadcrumbJsonLd,
  faqJsonLd,
  itemListJsonLd,
  professionalServiceJsonLd,
  servicesIndexMetadata,
  servicesPath,
} from "@/lib/seo/services";

export const metadata = servicesIndexMetadata();

export default function ServicesPage() {
  const faq = faqJsonLd(hubFaqs);
  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <JsonLd data={professionalServiceJsonLd()} />
      <JsonLd data={itemListJsonLd(services)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Services", path: servicesPath },
        ])}
      />
      {faq ? <JsonLd data={faq} /> : null}
      <ServicesHub />
    </main>
  );
}
