import {
  FEATURED_UNIVERSITIES,
  type FeaturedUniversity,
} from "@/lib/universities-data";
import { chinaOfferProgram, filterChinaOffers } from "@/lib/china-2027";
import {
  filterMalaysiaProgrammes,
  malaysiaProgrammeCard,
} from "@/lib/malaysia";
import { programLevelText } from "@/lib/programs-directory";
import type { PublicProgramDetail } from "@/lib/programs-public";
import { institutionMatches, universitySlug } from "@/lib/university-identity";

export type FeaturedUniversitySummary = FeaturedUniversity & {
  programmeCount: number;
  degreeLevels: { en: string; bn: string };
  intakeLabel: { en: string; bn: string };
};

/** Summaries travel to the client; the complete catalogues stay on the server. */
export function featuredUniversitySummaries(
  database: PublicProgramDetail[],
): FeaturedUniversitySummary[] {
  return FEATURED_UNIVERSITIES.map((university) => {
    const country =
      university.programsHrefCountry as PublicProgramDetail["country"];
    const selection = university.programsUniversity ?? university.name;
    const china = filterChinaOffers({ country, university: selection });
    const malaysia = filterMalaysiaProgrammes({
      country,
      university: selection,
    });
    const rows =
      country === "china"
        ? china.map(chinaOfferProgram)
        : country === "malaysia"
          ? malaysia.map(malaysiaProgrammeCard)
          : database.filter(
              (row) =>
                row.country === country &&
                institutionMatches(
                  {
                    id: universitySlug(row.universityName),
                    name: row.universityName,
                    country,
                  },
                  selection,
                ),
            );
    const subjects = [
      ...new Set(
        china.length
          ? china.flatMap((offer) => offer.majors)
          : rows.map((row) => row.field),
      ),
    ].slice(0, 3);
    const degreeRows = china.filter(
      (offer) =>
        ["bachelor", "master", "phd"].includes(offer.level) &&
        offer.tuition.basis === "original" &&
        offer.tuition.exact &&
        offer.tuition.amount !== null &&
        offer.tuition.period === "year",
    );
    const minimum = degreeRows.length
      ? Math.min(...degreeRows.map((offer) => offer.tuition.amount!))
      : null;
    const fees =
      minimum === null
        ? { en: "View programme fees", bn: "প্রোগ্রামের ফি দেখুন" }
        : {
            en: `Degree tuition from CNY ${minimum.toLocaleString("en-GB")}/year`,
            bn: `ডিগ্রি টিউশন বছরে CNY ${minimum.toLocaleString("bn-BD")} থেকে`,
          };
    const levels = [...new Set(rows.map((row) => row.level))];
    const intakes = [...new Set(rows.flatMap((row) => row.intakeMonths ?? []))];
    const dated = intakes.filter((value) => /2027|2028/.test(value));
    const scholarship = china.some((offer) => offer.scholarship.available);
    return {
      ...university,
      programsUniversity:
        rows[0]?.universityId ??
        (rows.length
          ? universitySlug(rows[0]!.universityName)
          : universitySlug(selection)),
      programmeCount: rows.length,
      city: china[0]?.location
        ? { en: china[0].location, bn: china[0].location }
        : university.country === "malaysia"
          ? { en: "Malaysia", bn: "মালয়েশিয়া" }
          : university.city,
      rankingBadge: {
        en: rows.length
          ? `${rows.length} published programmes`
          : "Ask about current programmes",
        bn: rows.length
          ? `${rows.length.toLocaleString("bn-BD")}টি প্রকাশিত প্রোগ্রাম`
          : "বর্তমান প্রোগ্রাম সম্পর্কে জানুন",
      },
      has100PercentScholarship: false,
      scholarshipInfo: scholarship
        ? {
            en: "Scholarship options on selected offers; see coverage, eligibility and renewal terms for each programme.",
            bn: "নির্বাচিত অফারে স্কলারশিপের সুযোগ; প্রতিটি প্রোগ্রামের আওতা, যোগ্যতা ও নবায়নের শর্ত দেখুন।",
          }
        : {
            en: "Contact our counsellor to check scholarship availability for your programme and intake.",
            bn: "আপনার প্রোগ্রাম ও ইনটেকের স্কলারশিপ সম্পর্কে কাউন্সেলরের কাছে জানুন।",
          },
      popularMajors: { en: subjects, bn: subjects },
      tuitionEst: fees,
      degreeLevels: {
        en: levels.map((level) => programLevelText(level, "en")).join(" · "),
        bn: levels.map((level) => programLevelText(level, "bn")).join(" · "),
      },
      intakeLabel: {
        en: dated.length ? dated.join(" / ") : "Check available intakes",
        bn: dated.length ? dated.join(" / ") : "উপলব্ধ ইনটেক জেনে নিন",
      },
    };
  });
}
