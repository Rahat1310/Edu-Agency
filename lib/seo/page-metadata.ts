import type { Metadata } from "next";

import type { Locale } from "@/lib/i18n/config";
import { languageAlternates } from "@/lib/i18n/get-dictionary";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { localizedHref } from "@/lib/i18n/paths";
import { SOCIAL_PREVIEW_IMAGE } from "@/lib/seo/social-preview";

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  locale: Locale;
  ogTitle?: string;
  ogDescription?: string;
};

/**
 * Per-page Metadata API fields. Titles and descriptions are passed in
 * as finished copy — this helper does not interpolate a page name into
 * a shared template.
 */
export function pageMetadata({
  title,
  description,
  path,
  locale,
  ogTitle,
  ogDescription,
}: PageMetadataInput): Metadata {
  const socialTitle = ogTitle ?? title;
  const socialDescription = ogDescription ?? description;
  const alternates = languageAlternates(path);
  const canonical = localizedHref(path, locale);
  const image = {
    ...SOCIAL_PREVIEW_IMAGE,
    alt:
      locale === "bn"
        ? "স্টাডি অ্যাব্রোড কনসালট্যান্ট — বাংলাদেশি শিক্ষার্থীদের ভর্তি, স্কলারশিপ ও স্টুডেন্ট ভিসার পরামর্শ।"
        : SOCIAL_PREVIEW_IMAGE.alt,
  };

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: alternates.languages,
    },
    openGraph: {
      type: "website",
      locale: locale === "bn" ? "bn_BD" : "en_US",
      alternateLocale: locale === "bn" ? ["en_US"] : ["bn_BD"],
      siteName: getDictionary(locale).meta.siteName,
      title: socialTitle,
      description: socialDescription,
      url: canonical,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: socialDescription,
      images: [image],
    },
  };
}
