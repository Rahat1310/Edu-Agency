import type { PublicProgramCard } from "@/lib/programs-public";
import { normalizeUniversity } from "@/lib/university-identity";

export function paginateUniversities(
  rows: PublicProgramCard[],
  requestedPage: number,
  pageSize = 12,
) {
  const key = (row: PublicProgramCard) =>
    `${row.country}:${normalizeUniversity(row.universityName)}`;
  const merged = [...new Map(rows.map((row) => [row.id, row])).values()].sort(
    (a, b) =>
      a.universityName.localeCompare(b.universityName, "en") ||
      a.field.localeCompare(b.field, "en") ||
      a.id.localeCompare(b.id),
  );
  const universities = [...new Set(merged.map(key))];
  const total = universities.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.max(
    1,
    Math.min(
      Number.isFinite(requestedPage) ? Math.floor(requestedPage) : 1,
      pageCount,
    ),
  );
  const visible = new Set(
    universities.slice((page - 1) * pageSize, page * pageSize),
  );
  return {
    rows: merged.filter((row) => visible.has(key(row))),
    total,
    programmeTotal: merged.length,
    page,
    pageCount,
  };
}
