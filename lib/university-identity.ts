/** Exact identities only. Never use keyword or substring matching for selections. */
export type InstitutionIdentity = {
  id: string;
  name: string;
  country?: string;
  aliases?: readonly string[];
};

export function normalizeUniversity(value: string) {
  return value
    .normalize("NFKC")
    .replace(/[‘’ʼ`]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function universitySlug(value: string) {
  return normalizeUniversity(value)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// These spellings are already used by this repository's cards/catalogues.
const verifiedAliases: Record<string, string[]> = {
  "china:hit": [
    "Harbin Institute of Technology",
    "harbin-institute-of-technology",
  ],
  "china:northeast-normal-university-nenu": [
    "Northeast Normal University",
    "nenu",
  ],
  "south_korea:seoul-national-university-snu": [
    "Seoul National University",
    "snu",
  ],
  "south_korea:kaist-korea-advanced-institute-of-science-and-technology": [
    "KAIST",
  ],
};

export function institutionKeys(institution: InstitutionIdentity) {
  const names = [
    institution.id,
    institution.name,
    ...(institution.aliases ?? []),
    ...(verifiedAliases[`${institution.country}:${institution.id}`] ?? []),
  ];
  // A printed abbreviation is evidence for that alias; campus descriptions are
  // deliberately retained (e.g. Zhuhai is not Beijing Normal's main campus).
  const abbreviation = institution.name.match(
    /\(([A-Z][A-Za-z0-9 ]{1,15})\)/,
  )?.[1];
  if (abbreviation && /[A-Z]{2}/.test(abbreviation)) {
    names.push(abbreviation, institution.name.replace(/\s*\([^)]*\)/, ""));
  }
  return new Set(
    names.flatMap((name) => [normalizeUniversity(name), universitySlug(name)]),
  );
}

export function createInstitutionResolver(
  institutions: readonly InstitutionIdentity[],
) {
  const index = new Map<string, InstitutionIdentity | null>();
  for (const institution of institutions) {
    for (const key of institutionKeys(institution)) {
      const previous = index.get(key);
      index.set(
        key,
        previous === undefined ||
          (previous?.id === institution.id &&
            previous?.country === institution.country)
          ? institution
          : null,
      );
    }
  }
  return (selection: string, country?: string) => {
    const value = index.get(normalizeUniversity(selection));
    return value && (!country || value.country === country) ? value : null;
  };
}

export function institutionMatches(
  institution: InstitutionIdentity,
  selection?: string,
) {
  return (
    !selection ||
    institutionKeys(institution).has(normalizeUniversity(selection))
  );
}
