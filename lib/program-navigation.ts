import type { Locale } from "@/lib/i18n/config";
import { localizedHref } from "@/lib/i18n/paths";

const allowed = new Set([
  "country",
  "level",
  "field",
  "page",
  "intake",
  "university",
  "language",
  "scholarship",
  "type",
  "duration",
  "csca",
  "ieltsWaiver",
  "feeMin",
  "feeMax",
  "mode",
  "ids",
]);

/** Only directory paths and public filters may be carried through a detail page. */
export function safeProgramReturn(
  raw: string | null | undefined,
  locale: Locale,
  fallback?: string,
) {
  const defaultPath = fallback ?? localizedHref("/programs", locale);
  if (
    !raw ||
    !raw.startsWith("/") ||
    raw.startsWith("//") ||
    raw.includes("\\")
  )
    return defaultPath;
  try {
    const url = new URL(raw, "https://local.invalid");
    const path = url.pathname.replace(/^\/(en|bn)(?=\/)/, "");
    if (
      !/^\/programs$|^\/destinations\/malaysia\/universities\/[a-z0-9-]+$/.test(
        path,
      )
    )
      return defaultPath;
    const params = new URLSearchParams();
    for (const [key, value] of url.searchParams)
      if (allowed.has(key)) params.set(key, value.slice(0, 1000));
    const query = params.toString();
    return (
      localizedHref(path, locale) +
      (query ? `?${query}` : "") +
      "#program-results"
    );
  } catch {
    return defaultPath;
  }
}

export function programDetailHref(
  locale: Locale,
  id: string,
  returnTo?: string,
) {
  const path = localizedHref(`/programs/${id}`, locale);
  return returnTo
    ? `${path}?${new URLSearchParams({ returnTo: safeProgramReturn(returnTo, locale) })}`
    : path;
}
