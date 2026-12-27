/** Shared, deliberately small subject dictionary. MBBS never aliases Clinical Medicine. */
export const subjectSynonyms = [
  [
    "cse",
    "computer science",
    "computer science and engineering",
    "computer engineering",
  ],
  ["ai", "artificial intelligence"],
  [
    "bba",
    "bachelor of business administration",
    "bachelor in business administration",
  ],
  [
    "mba",
    "master of business administration",
    "master in business administration",
  ],
  [
    "eee",
    "electrical and electronic engineering",
    "electrical and electronics engineering",
    "electrical engineering",
  ],
  ["chinese language", "mandarin"],
] as const;

export function normalizeSearch(value: string) {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[‘’ʼ]/g, "'")
    .replace(/&/g, " and ")
    .replace(/\s+/g, " ")
    .trim();
}

export function searchTerms(query: string) {
  const value = normalizeSearch(query);
  return (
    subjectSynonyms.find((group) =>
      (group as readonly string[]).includes(value),
    ) ?? [value]
  );
}

export function matchesProgramSearch(
  query: string | undefined,
  values: readonly (string | null | undefined)[],
) {
  if (!query?.trim()) return true;
  const text = normalizeSearch(values.filter(Boolean).join(" "));
  return searchTerms(query).some((term) =>
    term.length <= 3
      ? new RegExp(
          `\\b${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`,
          "i",
        ).test(text)
      : text.includes(term),
  );
}
