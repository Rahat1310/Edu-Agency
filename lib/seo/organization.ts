import type { Dictionary } from "@/lib/i18n/types";
import { getSiteUrl } from "@/lib/site-url";
import { BRAND_MOTTO, OFFICE } from "@/lib/brand";

export function organizationJsonLd(dict: Dictionary) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: dict.meta.siteName,
    slogan: BRAND_MOTTO,
    url: getSiteUrl(),
    description: dict.meta.defaultDescription,
    telephone: OFFICE.phone,
    email: OFFICE.email,
    sameAs: [OFFICE.facebook],
    address: {
      "@type": "PostalAddress",
      streetAddress: "1st Floor, House 16, Road 14, Nikunja 2, Khilkhet",
      addressLocality: "Dhaka",
      addressCountry: "BD",
    },
    areaServed: {
      "@type": "Country",
      name: "Bangladesh",
    },
    knowsLanguage: ["en", "bn"],
  };
}
