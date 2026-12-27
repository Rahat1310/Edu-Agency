import type { ProgramCountry, ProgramLevel } from "@/db/schema";
import type { ChinaOffer } from "@/lib/china-2027/types";
import type { Locale } from "@/lib/i18n/config";
import type { PublicProgramFilters } from "@/lib/programs-public";

const countryNames: Record<ProgramCountry, [string, string]> = {
  china: ["China", "চীন"],
  india: ["India", "ভারত"],
  malaysia: ["Malaysia", "মালয়েশিয়া"],
  south_korea: ["South Korea", "দক্ষিণ কোরিয়া"],
};
const levelNames: Record<ProgramLevel, [string, string]> = {
  bachelor: ["Bachelor’s degree", "স্নাতক"],
  master: ["Master’s degree", "মাস্টার্স"],
  phd: ["PhD", "পিএইচডি"],
  language: ["Language course", "ভাষা কোর্স"],
  diploma: ["Diploma", "ডিপ্লোমা"],
  foundation: ["Foundation course", "ফাউন্ডেশন কোর্স"],
  foundation_bachelor: ["Foundation then bachelor’s", "ফাউন্ডেশন থেকে স্নাতক"],
};

export const programCountryText = (country: ProgramCountry, locale: Locale) =>
  countryNames[country][locale === "bn" ? 1 : 0];
export const programLevelText = (level: ProgramLevel, locale: Locale) =>
  levelNames[level][locale === "bn" ? 1 : 0];

export function programIntakeText(intake: string, locale: Locale) {
  if (intake === "Intake to be confirmed") {
    return locale === "bn"
      ? "ইনটেকের তারিখ আমাদের টিমের কাছ থেকে জানুন"
      : "Ask our team about intake dates";
  }
  if (locale !== "bn") return intake;
  const labels: Record<string, string> = {
    "March 2027": "মার্চ ২০২৭",
    "September 2027": "সেপ্টেম্বর ২০২৭",
    "Rolling enrollment": "সারা বছর ভর্তি",
  };
  return labels[intake] ?? intake;
}

export function changeProgramCountry(
  filters: PublicProgramFilters,
  country: PublicProgramFilters["country"],
): PublicProgramFilters {
  if (country === filters.country) return filters;
  return {
    ...filters,
    country,
    page: 1,
    university: "",
    intake: "",
    language: "",
    scholarship: false,
    type: "",
    duration: "",
    csca: "",
    ieltsWaiver: false,
    feeMin: undefined,
    feeMax: undefined,
    level:
      (country === "china" && filters.level === "diploma") ||
      (country &&
        country !== "china" &&
        country !== "malaysia" &&
        ["foundation", "foundation_bachelor"].includes(filters.level))
        ? ""
        : filters.level,
  };
}

export type RemovableProgramFilter =
  | "country"
  | "level"
  | "field"
  | "intake"
  | "university"
  | "language"
  | "scholarship"
  | "type"
  | "duration"
  | "csca"
  | "ieltsWaiver"
  | "feeMin"
  | "feeMax";
export function removeProgramFilter(
  filters: PublicProgramFilters,
  key: RemovableProgramFilter,
): PublicProgramFilters {
  if (key === "country") return changeProgramCountry(filters, "");
  if (key === "level") return changeProgramLevel(filters, "");
  return {
    ...filters,
    [key]:
      key === "scholarship" || key === "ieltsWaiver"
        ? false
        : key === "feeMin" || key === "feeMax"
          ? undefined
          : "",
    page: 1,
  };
}

export function changeProgramLevel(
  filters: PublicProgramFilters,
  level: PublicProgramFilters["level"],
): PublicProgramFilters {
  return {
    ...filters,
    level,
    page: 1,
    type: "",
    duration: "",
    csca: "",
    ieltsWaiver: false,
    feeMin: undefined,
    feeMax: undefined,
  };
}

// Keep one clear contact prompt rather than a list of unresolved review items.
export function programReviewLabels(offer: ChinaOffer, locale: Locale) {
  if (offer.eligibility !== "confirm") return [];
  return [
    locale === "bn" ? "আমাদের টিমের সঙ্গে কথা বলুন" : "Speak with our team",
  ];
}
