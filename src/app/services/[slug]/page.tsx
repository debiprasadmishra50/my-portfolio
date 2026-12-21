import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getService, services } from "@/content";
import { JsonLd } from "@/components/ui/json-ld";
import { ServiceDetail } from "@/features/services";
import { breadcrumbJsonLd, faqJsonLd, serviceJsonLd, serviceMetadata, servicePath, servicesPath } from "@/lib/seo/services";

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const service = getService((await params).slug);
  return service ? serviceMetadata(service) : {};
}

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const service = getService((await params).slug);
  if (!service) notFound();
  const faq = faqJsonLd(service.faqs);

  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <JsonLd data={serviceJsonLd(service)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Services", path: servicesPath },
          { name: service.title, path: servicePath(service.slug) },
        ])}
      />
      {faq ? <JsonLd data={faq} /> : null}
      <ServiceDetail service={service} />
    </main>
  );
}
