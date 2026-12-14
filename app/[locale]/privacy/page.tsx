import type { Metadata } from "next";

import { PageShell } from "@/components/layout/page-shell";
import { brandName, OFFICE } from "@/lib/brand";
import { privacyPolicy, PRIVACY_LAST_UPDATED } from "@/lib/privacy-policy";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { resolveLocale } from "@/lib/i18n/resolve-locale";
import { pageMetadata } from "@/lib/seo/page-metadata";

export const dynamic = "force-static";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);

  return pageMetadata({
    title: dict.privacy.metaTitle,
    description: dict.privacy.metaDescription,
    path: "/privacy",
    locale,
  });
}

export default async function Privacy({ params }: PageProps) {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);

  const policy = privacyPolicy[locale];
  const updatedDate = new Intl.DateTimeFormat(
    locale === "bn" ? "bn-BD" : "en-GB",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Dhaka",
    },
  ).format(new Date(`${PRIVACY_LAST_UPDATED}T00:00:00+06:00`));

  return (
    <div className="bg-[var(--background)] py-12 sm:py-20">
      <PageShell>
        <article className="mx-auto max-w-3xl">
          <header className="border-b border-[var(--border)] pb-8 sm:pb-10">
            <p className="text-sm font-semibold text-[var(--brand-blue)]">
              {brandName(locale)}
            </p>
            <h1 className="font-display mt-3 text-3xl font-semibold tracking-tight text-[var(--brand-navy)] sm:text-5xl">
              {dict.privacy.title}
            </h1>
            <p className="mt-5 text-base leading-8 text-[var(--muted-foreground)] sm:text-lg">
              {policy.introduction}
            </p>
            <p className="mt-5 text-sm text-[var(--muted-foreground)]">
              {policy.updatedLabel}:{" "}
              <time dateTime={PRIVACY_LAST_UPDATED}>{updatedDate}</time>
            </p>
          </header>
          <div className="space-y-9 pt-9 sm:space-y-12 sm:pt-12">
            {policy.sections.map((section, index) => (
              <section
                key={section.title}
                aria-labelledby={`privacy-section-${index + 1}`}
              >
                <h2
                  id={`privacy-section-${index + 1}`}
                  className="font-heading text-xl leading-8 font-semibold text-[var(--brand-navy)] sm:text-2xl"
                >
                  {new Intl.NumberFormat(
                    locale === "bn" ? "bn-BD" : "en-GB",
                  ).format(index + 1)}
                  . {section.title}
                </h2>
                {section.paragraphs.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="mt-4 text-base leading-8 break-words text-[var(--brand-ink)]"
                  >
                    {paragraph}
                  </p>
                ))}
                {section.items ? (
                  <ul className="mt-4 list-disc space-y-3 pl-5 text-base leading-8 text-[var(--brand-ink)] marker:text-[var(--brand-blue)]">
                    {section.items.map((item) => (
                      <li key={item} className="pl-1">
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>
          <address className="mt-6 space-y-3 rounded-2xl border border-[var(--border)] bg-white p-5 text-base leading-7 not-italic sm:p-7">
            <p className="font-semibold text-[var(--brand-navy)]">
              {brandName(locale)}
            </p>
            <p>
              {dict.chrome.footerAddressLine1}, {dict.chrome.footerAddressLine2}
            </p>
            <p>
              <a
                href={`mailto:${OFFICE.email}`}
                className="focus-ring break-all text-[var(--brand-blue)] underline underline-offset-4"
              >
                {OFFICE.email}
              </a>
            </p>
            <p>
              <a
                href="tel:+8801354935958"
                className="focus-ring text-[var(--brand-blue)] underline underline-offset-4"
              >
                {OFFICE.phone}
              </a>
            </p>
            <p>
              <a
                href={OFFICE.website}
                className="focus-ring break-all text-[var(--brand-blue)] underline underline-offset-4"
              >
                {OFFICE.website}
              </a>
            </p>
          </address>
        </article>
      </PageShell>
    </div>
  );
}
