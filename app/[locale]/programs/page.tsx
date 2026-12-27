import type { Metadata } from "next";

import { ProgramsDirectory } from "@/components/marketing/programs-directory";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { resolveLocale } from "@/lib/i18n/resolve-locale";
import { pageMetadata } from "@/lib/seo/page-metadata";
import {
  getPublishedProgramPage,
  parsePublicProgramFilters,
  getPublicUniversityOptions,
} from "@/lib/programs-public";
import { parseCompareIds } from "@/lib/programs-compare";
import { MalaysiaCatalogue } from "@/components/marketing/malaysia-catalogue";

export const revalidate = 3600;

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);

  return pageMetadata({
    title: dict.programs.metaTitle,
    description: dict.programs.metaDescription,
    ogTitle: dict.programs.ogTitle,
    ogDescription: dict.programs.ogDescription,
    path: "/programs",
    locale,
  });
}

export default async function Programs({ params, searchParams }: PageProps) {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);
  const raw = await searchParams;
  if (first(raw.country) === "malaysia") {
    return (
      <MalaysiaCatalogue
        locale={locale}
        query={{
          field: first(raw.field),
          level: first(raw.level),
          university: first(raw.university),
          intake: first(raw.intake),
          mode: first(raw.mode),
          page: first(raw.page),
          ids: first(raw.ids),
        }}
      />
    );
  }
  const filters = parsePublicProgramFilters({
    country: first(raw.country),
    level: first(raw.level),
    field: first(raw.field),
    university: first(raw.university),
    page: first(raw.page),
    intake: first(raw.intake),
    language: first(raw.language),
    scholarship: first(raw.scholarship),
    type: first(raw.type),
    duration: first(raw.duration),
    csca: first(raw.csca),
    ieltsWaiver: first(raw.ieltsWaiver),
    feeMin: first(raw.feeMin),
    feeMax: first(raw.feeMax),
  });
  const list = await getPublishedProgramPage(filters);
  const selectedIds = parseCompareIds(first(raw.ids));
  const universityOptions = await getPublicUniversityOptions(filters.country);

  return (
    <ProgramsDirectory
      locale={locale}
      dict={dict}
      filters={filters}
      list={list}
      selectedIds={selectedIds}
      universityOptions={universityOptions}
    />
  );
}
