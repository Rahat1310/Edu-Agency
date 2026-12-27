import { and, asc, eq, ilike, inArray, ne, or, sql } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { createHash } from "node:crypto";
import { institutionMatches, universitySlug } from "@/lib/university-identity";
import { matchesProgramSearch } from "@/lib/program-search";
import { paginateUniversities } from "@/lib/program-pagination";
import {
  filterMalaysiaProgrammes,
  getMalaysiaProgramme,
  malaysiaCatalogue,
  malaysiaProgrammeCard,
  malaysiaProgrammes,
  retiredMalaysiaIds,
} from "@/lib/malaysia";
import {
  chinaOffers,
  chinaInstitutions,
  chinaOfferProgram,
  filterChinaOffers,
  getChinaOffer,
  hasChinaOnlyFilters,
  parseChinaOfferFilters,
} from "@/lib/china-2027";

import { db } from "@/db";
import {
  programCountries,
  programLevels,
  programs,
  type ProgramCountry,
  type ProgramLevel,
  type TuitionCurrency,
} from "@/db/schema";

export const publicProgramCountries = programCountries;
export const publicProgramLevels = programLevels;

export const PROGRAMS_CACHE_TAG = "programs";
export const PUBLIC_PROGRAM_PAGE_SIZE = 12;
export const PROGRAMS_REVALIDATE_SECONDS = 3600;
// Next's persistent data cache does not track changes to imported JSON.
// Include the catalogue version in every result that depends on these offers.
const CHINA_CATALOG_VERSION = createHash("sha256")
  .update(JSON.stringify([chinaOffers, malaysiaCatalogue, retiredMalaysiaIds]))
  .digest("hex");

const countryAliases: Record<string, ProgramCountry> = {
  china: "china",
  india: "india",
  malaysia: "malaysia",
  south_korea: "south_korea",
  "south-korea": "south_korea",
};

export type PublicProgramFilters = {
  country: ProgramCountry | "";
  level: ProgramLevel | "";
  field: string;
  page: number;
  intake?: string;
  university?: string;
  language?: string;
  scholarship?: boolean;
  type?: string;
  duration?: string;
  csca?: "required" | "not_required" | "unknown" | "";
  ieltsWaiver?: boolean;
  feeMin?: number;
  feeMax?: number;
};

export type PublicProgramCard = {
  id: string;
  universityName: string;
  country: ProgramCountry;
  level: ProgramLevel;
  field: string;
  tuitionAmount: string;
  tuitionCurrency: string;
  intakeMonths: string[] | null;
  tuitionDisplay?: string;
  catalogueLevel?: string;
  comparisonFeeDisplay?: string;
  universityId?: string;
  city?: string | null;
  duration?: string | null;
  language?: string | null;
  tuitionPeriod?: string | null;
  tuitionBasis?: string | null;
  applicationDeadline?: string | null;
  csca?: "required" | "not_required" | "unknown";
  ieltsRequirements?: string | null;
  accommodation?: string | null;
};

export type PublicProgramDetail = PublicProgramCard & {
  requirements: string | null;
  scholarshipInfo: string | null;
};

export type PublicProgramList = {
  rows: PublicProgramCard[];
  total: number;
  page: number;
  pageCount: number;
  programmeTotal?: number;
};

export function parsePublicCountry(
  value: string | undefined,
): ProgramCountry | "" {
  if (!value) {
    return "";
  }

  return countryAliases[value.trim().toLowerCase()] ?? "";
}

export function parsePublicLevel(value: string | undefined): ProgramLevel | "" {
  if (!value) {
    return "";
  }

  const match = programLevels.find((level) => level === value);
  return match ?? "";
}

export function parsePublicProgramFilters(input: {
  country?: string;
  level?: string;
  field?: string;
  page?: string;
  intake?: string;
  university?: string;
  language?: string;
  scholarship?: string;
  type?: string;
  duration?: string;
  csca?: string;
  ieltsWaiver?: string;
  feeMin?: string;
  feeMax?: string;
}): PublicProgramFilters {
  const page = Number.parseInt(input.page ?? "1", 10);
  const country = parsePublicCountry(input.country);
  const university = (input.university ?? "").trim().slice(0, 200);
  const amount = (value?: string) =>
    value?.trim() && Number.isFinite(Number(value)) && Number(value) >= 0
      ? Number(value)
      : undefined;

  return {
    country,
    level: parsePublicLevel(input.level),
    field: (input.field ?? "").trim().slice(0, 200),
    page: Number.isFinite(page) && page > 0 ? page : 1,
    ...parseChinaOfferFilters({ ...input, country }),
    intake: (input.intake ?? "").trim().slice(0, 100),
    language: ["English", "Chinese"].includes(input.language ?? "")
      ? input.language
      : "",
    scholarship: input.scholarship === "1",
    university,
    type: (input.type ?? "").trim().slice(0, 100),
    duration: (input.duration ?? "").trim().slice(0, 200),
    csca: ["required", "not_required", "unknown"].includes(input.csca ?? "")
      ? (input.csca as PublicProgramFilters["csca"])
      : "",
    ieltsWaiver: input.ieltsWaiver === "1",
    feeMin: amount(input.feeMin),
    feeMax: amount(input.feeMax),
  };
}

function likePattern(value: string): string {
  return `%${value.replace(/[\\%_]/g, "")}%`;
}

function publishedWhere(filters: PublicProgramFilters) {
  const conditions = [
    eq(programs.isPublished, true),
    sql`${programs.id} not in (${sql.join(
      retiredMalaysiaIds.map((id) => sql`${id}::uuid`),
      sql`, `,
    )})`,
  ];

  if (filters.country) {
    conditions.push(eq(programs.country, filters.country));
  }

  if (filters.level) {
    conditions.push(eq(programs.level, filters.level));
  }

  if (filters.field) {
    conditions.push(
      or(
        ilike(programs.field, likePattern(filters.field)),
        ilike(programs.universityName, likePattern(filters.field)),
      )!,
    );
  }

  if (filters.university) {
    conditions.push(eq(programs.universityName, filters.university));
  }

  return and(...conditions);
}

const cardColumns = {
  id: programs.id,
  universityName: programs.universityName,
  country: programs.country,
  level: programs.level,
  field: programs.field,
  tuitionAmount: programs.tuitionAmount,
  tuitionCurrency: programs.tuitionCurrency,
  intakeMonths: programs.intakeMonths,
};

// Public rows only. One shared database read per cache period rather than a
// count and full catalogue read for every filter, page and comparison request.
export const getPublishedDatabasePrograms = unstable_cache(
  async () => {
    return db
      .select({
        ...cardColumns,
        requirements: programs.requirements,
        scholarshipInfo: programs.scholarshipInfo,
      })
      .from(programs)
      .where(and(eq(programs.isPublished, true), ne(programs.country, "china")))
      .then((rows) =>
        rows.filter((row) => !retiredMalaysiaIds.includes(row.id)),
      );
  },
  ["published-database-programs-phase2-v1"],
  { tags: [PROGRAMS_CACHE_TAG], revalidate: PROGRAMS_REVALIDATE_SECONDS },
);

export async function getPublicUniversityOptions(
  country?: ProgramCountry | "",
) {
  const options = [
    ...chinaInstitutions.map((i) => ({ ...i, country: "china" as const })),
    ...malaysiaCatalogue.institutions
      .filter((i) => i.kind !== "school")
      .map((i) => ({ id: i.id, name: i.name, country: "malaysia" as const })),
  ];
  const database =
    country === "china" ? [] : await getPublishedDatabasePrograms();
  return [
    ...new Map(
      [
        ...options,
        ...database.map((row) => ({
          id: universitySlug(row.universityName),
          name: row.universityName,
          country: row.country,
        })),
      ].map((i) => [`${i.country}:${i.id}`, i]),
    ).values(),
  ].sort((a, b) => a.name.localeCompare(b.name));
}

export function filterDatabasePrograms(
  rows: PublicProgramDetail[],
  filters: Partial<PublicProgramFilters>,
) {
  // The database has no teaching language, fee period, exam status or
  // structured award fields. Unknown data cannot satisfy these filters.
  if (
    filters.language ||
    filters.scholarship ||
    filters.type ||
    filters.duration ||
    filters.csca ||
    filters.ieltsWaiver ||
    filters.feeMin !== undefined ||
    filters.feeMax !== undefined
  )
    return [];
  return rows.filter(
    (row) =>
      (!filters.country || row.country === filters.country) &&
      (!filters.level || row.level === filters.level) &&
      (!filters.intake || row.intakeMonths?.includes(filters.intake)) &&
      institutionMatches(
        {
          id: universitySlug(row.universityName),
          name: row.universityName,
          country: row.country,
        },
        filters.university,
      ) &&
      matchesProgramSearch(filters.field, [row.field, row.universityName]),
  );
}

async function queryPublishedProgramPage(
  filters: PublicProgramFilters,
): Promise<PublicProgramList> {
  const curated = [
    ...filterChinaOffers(filters).map(chinaOfferProgram),
    ...filterMalaysiaProgrammes(filters).map(malaysiaProgrammeCard),
  ];
  const curatedOnly =
    filters.country === "china" || hasChinaOnlyFilters(filters);
  const rows = curatedOnly
    ? []
    : filterDatabasePrograms(await getPublishedDatabasePrograms(), filters);
  return paginateUniversities(
    [...rows, ...curated],
    filters.page,
    PUBLIC_PROGRAM_PAGE_SIZE,
  );
}

export function getPublishedProgramPage(filters: PublicProgramFilters) {
  return unstable_cache(
    () => queryPublishedProgramPage(filters),
    [
      "published-university-page-phase2-v1",
      CHINA_CATALOG_VERSION,
      filters.country,
      filters.level,
      filters.field,
      filters.university ?? "",
      String(filters.page),
      filters.intake ?? "",
      filters.language ?? "",
      String(filters.scholarship ?? false),
      JSON.stringify([
        filters.type,
        filters.duration,
        filters.csca,
        filters.ieltsWaiver,
        filters.feeMin,
        filters.feeMax,
      ]),
    ],
    {
      tags: [PROGRAMS_CACHE_TAG],
      revalidate: PROGRAMS_REVALIDATE_SECONDS,
    },
  )();
}

async function queryPublishedProgramDetail(
  id: string,
): Promise<PublicProgramDetail | null> {
  const offer = getChinaOffer(id);
  if (offer) return chinaOfferProgram(offer);
  const malaysia = getMalaysiaProgramme(id);
  if (malaysia) return malaysiaProgrammeCard(malaysia);
  if (retiredMalaysiaIds.includes(id)) return null;
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  )
    return null;
  const [row] = await db
    .select({
      ...cardColumns,
      requirements: programs.requirements,
      scholarshipInfo: programs.scholarshipInfo,
    })
    .from(programs)
    .where(and(eq(programs.id, id), eq(programs.isPublished, true)))
    .limit(1);

  return row ?? null;
}

export function getPublishedProgramDetail(id: string) {
  return unstable_cache(
    () => queryPublishedProgramDetail(id),
    ["published-program-detail", CHINA_CATALOG_VERSION, id],
    {
      tags: [PROGRAMS_CACHE_TAG],
      revalidate: PROGRAMS_REVALIDATE_SECONDS,
    },
  )();
}

async function queryPublishedProgramsByUniversity(
  universityName: string,
  excludeId?: string,
  limit: number = 8,
  country?: ProgramCountry,
): Promise<PublicProgramCard[]> {
  const curated = filterChinaOffers({ university: universityName, country });
  if (
    curated.length ||
    chinaOffers.some((offer) => offer.university === universityName)
  )
    return curated
      .filter((offer) => offer.id !== excludeId)
      .slice(0, limit)
      .map(chinaOfferProgram);
  const malaysia = filterMalaysiaProgrammes({
    university: universityName,
    country,
  });
  if (malaysia.length)
    return malaysia
      .filter((p) => p.id !== excludeId)
      .slice(0, limit)
      .map(malaysiaProgrammeCard);
  return filterDatabasePrograms(await getPublishedDatabasePrograms(), {
    university: universityName,
    country,
  })
    .filter((row) => row.id !== excludeId)
    .sort((a, b) => a.field.localeCompare(b.field))
    .slice(0, limit);
}

export function getPublishedProgramsByUniversity(
  universityName: string,
  excludeId?: string,
  limit: number = 8,
  country?: ProgramCountry,
) {
  return unstable_cache(
    () =>
      queryPublishedProgramsByUniversity(
        universityName,
        excludeId,
        limit,
        country,
      ),
    [
      "published-programs-by-university",
      CHINA_CATALOG_VERSION,
      universityName,
      excludeId ?? "",
      String(limit),
      country ?? "",
    ],
    {
      tags: [PROGRAMS_CACHE_TAG],
      revalidate: PROGRAMS_REVALIDATE_SECONDS,
    },
  )();
}

async function queryPublishedProgramsByIds(
  ids: string[],
): Promise<PublicProgramDetail[]> {
  if (ids.length === 0) {
    return [];
  }

  const legacyIds = ids.filter(
    (id) =>
      !getChinaOffer(id) &&
      !getMalaysiaProgramme(id) &&
      !retiredMalaysiaIds.includes(id) &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        id,
      ),
  );
  const rows = legacyIds.length
    ? await db
        .select({
          ...cardColumns,
          requirements: programs.requirements,
          scholarshipInfo: programs.scholarshipInfo,
        })
        .from(programs)
        .where(
          and(eq(programs.isPublished, true), inArray(programs.id, legacyIds)),
        )
    : [];

  const byId = new Map<string, PublicProgramDetail>(
    rows.map((row) => [row.id, row]),
  );
  for (const id of ids) {
    const offer = getChinaOffer(id);
    if (offer) byId.set(id, chinaOfferProgram(offer));
    const malaysia = getMalaysiaProgramme(id);
    if (malaysia) byId.set(id, malaysiaProgrammeCard(malaysia));
  }
  const ordered: PublicProgramDetail[] = [];

  for (const id of ids) {
    const row = byId.get(id);
    if (row) {
      ordered.push(row);
    }
  }

  return ordered;
}

export function getPublishedProgramsByIds(ids: readonly string[]) {
  const requested = [...new Set(ids)].slice(0, 3);

  return unstable_cache(
    () => queryPublishedProgramsByIds(requested),
    ["published-programs-compare", CHINA_CATALOG_VERSION, requested.join(",")],
    {
      tags: [PROGRAMS_CACHE_TAG],
      revalidate: PROGRAMS_REVALIDATE_SECONDS,
    },
  )();
}

export function listPublishedProgramIds() {
  return unstable_cache(
    async () => {
      const rows = await db
        .select({ id: programs.id })
        .from(programs)
        .where(eq(programs.isPublished, true));

      // Keep legacy detail URLs available even though China directory results
      // use only the canonical catalogue.
      return [
        ...new Set([
          ...rows
            .map((row) => row.id)
            .filter((id) => !retiredMalaysiaIds.includes(id)),
          ...chinaOffers.map((offer) => offer.id),
          ...malaysiaProgrammes.map((p) => p.id),
        ]),
      ];
    },
    ["published-program-ids", CHINA_CATALOG_VERSION],
    {
      tags: [PROGRAMS_CACHE_TAG],
      revalidate: PROGRAMS_REVALIDATE_SECONDS,
    },
  )();
}

export type PublishedProgramSitemapRow = {
  id: string;
  updatedAt: Date | null;
};

export function listPublishedProgramsForSitemap() {
  return unstable_cache(
    async (): Promise<PublishedProgramSitemapRow[]> => {
      const rows = await db
        .select({
          id: programs.id,
          updatedAt: programs.updatedAt,
        })
        .from(programs)
        .where(
          and(eq(programs.isPublished, true), ne(programs.country, "china")),
        );
      return [
        ...rows.filter((row) => !retiredMalaysiaIds.includes(row.id)),
        ...malaysiaProgrammes.map((p) => ({
          id: p.id,
          updatedAt: new Date(`${malaysiaCatalogue.edition}T00:00:00Z`),
        })),
        ...chinaOffers.map((offer) => ({
          id: offer.id,
          updatedAt: new Date(`${offer.reviewedOn ?? "2026-11-10"}T00:00:00Z`),
        })),
      ];
    },
    ["published-program-sitemap", CHINA_CATALOG_VERSION],
    {
      tags: [PROGRAMS_CACHE_TAG],
      revalidate: PROGRAMS_REVALIDATE_SECONDS,
    },
  )();
}

export type CostCalculatorProgramOption = {
  id: string;
  universityName: string;
  field: string;
  level: ProgramLevel;
  tuitionAmount: string;
  tuitionCurrency: TuitionCurrency;
};

const COST_CALCULATOR_PROGRAM_CAP = 80;

async function queryPublishedProgramsForCostCalculator(
  country: ProgramCountry,
  level: ProgramLevel | "",
): Promise<CostCalculatorProgramOption[]> {
  if (country === "china") {
    return chinaOffers
      .filter(
        (offer) =>
          offer.eligibility === "eligible" &&
          offer.tuition.period === "year" &&
          offer.tuition.basis === "original" &&
          offer.tuition.amount != null &&
          offer.tuition.exact === true &&
          (!level || offer.level === level),
      )
      .map((offer) => ({
        ...chinaOfferProgram(offer),
        tuitionCurrency: "CNY" as const,
      }))
      .slice(0, COST_CALCULATOR_PROGRAM_CAP);
  }
  const where = publishedWhere({
    country,
    level,
    field: "",
    page: 1,
  });

  return db
    .select({
      id: programs.id,
      universityName: programs.universityName,
      field: programs.field,
      level: programs.level,
      tuitionAmount: programs.tuitionAmount,
      tuitionCurrency: programs.tuitionCurrency,
    })
    .from(programs)
    .where(where)
    .orderBy(asc(programs.universityName), asc(programs.field))
    .limit(COST_CALCULATOR_PROGRAM_CAP);
}

export function listPublishedProgramsForCostCalculator(
  country: ProgramCountry,
  level: ProgramLevel | "",
) {
  return unstable_cache(
    () => queryPublishedProgramsForCostCalculator(country, level),
    ["cost-calculator-programs", CHINA_CATALOG_VERSION, country, level],
    {
      tags: [PROGRAMS_CACHE_TAG],
      revalidate: PROGRAMS_REVALIDATE_SECONDS,
    },
  )();
}
