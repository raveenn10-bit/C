import StorefrontClient from "@/components/StorefrontClient";
import { VERIFIED_BUSINESS } from "@/data/catalog";

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: VERIFIED_BUSINESS.name,
    url: VERIFIED_BUSINESS.sourceUrl,
    contactPoint: {
      "@type": "ContactPoint",
      telephone: VERIFIED_BUSINESS.whatsappNumber,
      contactType: "customer service",
      areaServed: "LK",
    },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <StorefrontClient />
    </>
  );
}
