import data from "./catalogue.json";
import retired from "./retired-mocks.json";
import type { MalaysiaCatalogue, MalaysiaProgramme } from "./types";
import type {
  PublicProgramDetail,
  PublicProgramFilters,
} from "@/lib/programs-public";
import type { ProgramLevel } from "@/db/schema";
import {
  createInstitutionResolver,
  normalizeUniversity,
  universitySlug,
} from "@/lib/university-identity";
import { matchesProgramSearch } from "@/lib/program-search";
import {
  studentMalaysiaSchedule,
  studentOfferLines,
} from "@/lib/programs-offer-copy";

export const malaysiaCatalogue = data as unknown as MalaysiaCatalogue;
export const malaysiaInstitutions = malaysiaCatalogue.institutions;
export const malaysiaProgrammes = malaysiaCatalogue.programmes;
export const malaysiaSchedules = malaysiaCatalogue.schedules;
export const retiredMalaysiaIds = retired.map((row) => row.id);
const byId = new Map(malaysiaProgrammes.map((p) => [p.id, p]));
const institutionsById = new Map(malaysiaInstitutions.map((i) => [i.id, i]));
const schedulesById = new Map(malaysiaSchedules.map((s) => [s.id, s]));
export const resolveMalaysiaInstitution = createInstitutionResolver(
  malaysiaInstitutions.map((i) => ({ ...i, country: "malaysia" })),
);
export const getMalaysiaProgramme = (id: string) => byId.get(id);
export const getMalaysiaInstitution = (id: string) => institutionsById.get(id);
export const getMalaysiaSchedules = (programme: MalaysiaProgramme) =>
  programme.scheduleIds.flatMap((id) => {
    const schedule = schedulesById.get(id);
    return schedule ? [schedule] : [];
  });
export const getMalaysiaSuccessor = (id: string) =>
  retired.find((r) => r.id === id)?.successor ?? null;

const sharedLevels = new Set([
  "foundation",
  "diploma",
  "bachelor",
  "master",
  "phd",
  "language",
]);
export function malaysiaProgrammeCard(
  p: MalaysiaProgramme,
): PublicProgramDetail {
  const institution = getMalaysiaInstitution(p.institutionId)!;
  return {
    id: p.id,
    universityName: institution.name,
    country: "malaysia",
    level: (sharedLevels.has(p.level) ? p.level : "foundation") as ProgramLevel,
    catalogueLevel: p.level,
    comparisonFeeDisplay: getMalaysiaSchedules(p)
      .map(studentMalaysiaSchedule)
      .map((s) =>
        [
          s.label,
          `${s.period}${s.status === "historical" ? " · Previous fee schedule" : ""}`,
          s.audience,
          ...(s.tables.length === 0
            ? ["Contact our team for a fee breakdown and payment schedule."]
            : []),
          ...s.tables
            .slice(0, 1)
            .flatMap((t) => [
              t.caption,
              ...t.rows.map((r) =>
                r
                  .map(
                    (value, i) =>
                      `${t.headers[i]}: ${value || "Confirm with our team"}`,
                  )
                  .join(" · "),
              ),
            ]),
        ].join("\n"),
      )
      .join("\n\n"),
    field: p.title,
    universityId: institution.id,
    city: p.campus,
    duration: p.duration,
    language: null,
    tuitionAmount: "",
    tuitionCurrency: "MYR",
    tuitionDisplay: "View course fees and payment schedules",
    intakeMonths: p.intakes,
    requirements: studentOfferLines(
      [p.provider, p.campus, p.mode, p.duration, ...p.notes].filter(
        (value): value is string => Boolean(value),
      ),
    ).join("\n"),
    scholarshipInfo:
      "Our team can check scholarship eligibility and available offers for your intake.",
  };
}
export function filterMalaysiaProgrammes(
  filters: Partial<PublicProgramFilters>,
) {
  if (filters.country && filters.country !== "malaysia") return [];
  // China-specific filters must not introduce unrelated Malaysia rows.
  if (
    filters.language ||
    filters.scholarship ||
    (filters.intake && filters.country !== "malaysia")
  )
    return [];
  if (
    filters.type ||
    filters.csca ||
    filters.ieltsWaiver ||
    filters.feeMin !== undefined ||
    filters.feeMax !== undefined
  )
    return [];
  const selected = filters.university
    ? resolveMalaysiaInstitution(filters.university, "malaysia")
    : null;
  if (filters.university && !selected) return [];
  return malaysiaProgrammes.filter((p) => {
    const institution = getMalaysiaInstitution(p.institutionId)!;
    return (
      institution.kind !== "school" &&
      (!filters.level || p.level === filters.level) &&
      (!selected ||
        (institution.id === selected.id &&
          malaysiaSelectionMatches(p, filters.university!))) &&
      (!filters.intake || p.intakes.includes(filters.intake)) &&
      (!filters.duration || p.duration === filters.duration) &&
      matchesProgramSearch(filters.field, [
        p.title,
        p.code,
        p.provider,
        p.campus,
        institution.name,
        ...institution.aliases,
      ])
    );
  });
}

/** Group catalogues retain their provider/campus boundaries for legacy aliases. */
export function malaysiaSelectionMatches(
  p: MalaysiaProgramme,
  selection: string,
) {
  const institution = getMalaysiaInstitution(p.institutionId)!;
  const selected = resolveMalaysiaInstitution(selection, "malaysia");
  if (!selected || selected.id !== institution.id) return false;
  if (
    institution.kind !== "group" ||
    [institution.id, institution.name, universitySlug(institution.name)].some(
      (key) => normalizeUniversity(key) === normalizeUniversity(selection),
    )
  )
    return true;
  const campusAliases: Record<string, string> = {
    "inti international university": "Nilai",
    "inti international college penang": "Penang",
    "inti international college subang": "Subang",
  };
  const campus = campusAliases[normalizeUniversity(selection)];
  if (institution.id === "inti" && campus) return p.campus === campus;
  return [
    p.provider,
    p.campus,
    p.provider && p.campus ? `${p.provider} ${p.campus}` : null,
  ].some(
    (value) =>
      value && normalizeUniversity(value) === normalizeUniversity(selection),
  );
}
