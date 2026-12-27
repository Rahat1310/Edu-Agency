import type { Locale } from "@/lib/i18n/config";
import { localizedHref } from "@/lib/i18n/paths";
import { serializeCompareIds } from "@/lib/programs-compare";
import type { PublicProgramFilters } from "@/lib/programs-public";

export function publicProgramsHref(
  locale: Locale,
  filters: Partial<PublicProgramFilters> & { ids?: readonly string[] } = {},
): string {
  const params = new URLSearchParams();

  if (filters.country) {
    params.set("country", filters.country);
  }

  if (filters.level) {
    params.set("level", filters.level);
  }

  if (filters.field) {
    params.set("field", filters.field);
  }
  if (filters.intake) params.set("intake", filters.intake);
  if (filters.university) params.set("university", filters.university);
  if (filters.language) params.set("language", filters.language);
  if (filters.scholarship) params.set("scholarship", "1");
  if (filters.type) params.set("type", filters.type);
  if (filters.duration) params.set("duration", filters.duration);
  if (filters.csca) params.set("csca", filters.csca);
  if (filters.ieltsWaiver) params.set("ieltsWaiver", "1");
  if (filters.feeMin !== undefined)
    params.set("feeMin", String(filters.feeMin));
  if (filters.feeMax !== undefined)
    params.set("feeMax", String(filters.feeMax));

  if (filters.page && filters.page > 1) {
    params.set("page", String(filters.page));
  }

  const ids = serializeCompareIds(filters.ids ?? []);
  if (ids) {
    params.set("ids", ids);
  }

  const query = params.toString();
  const path = localizedHref("/programs", locale);
  return query ? `${path}?${query}` : path;
}
