import { services } from "@/content";
import { JsonLd } from "@/components/ui/json-ld";
import { ServicesHub } from "@/features/services";
import { breadcrumbJsonLd, itemListJsonLd, servicesIndexMetadata, servicesPath } from "@/lib/seo/services";

export const metadata = servicesIndexMetadata();

export default function ServicesPage() {
  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <JsonLd data={itemListJsonLd(services)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Services", path: servicesPath },
        ])}
      />
      <ServicesHub />
    </main>
  );
}
