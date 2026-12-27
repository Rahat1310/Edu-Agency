import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createInstitutionResolver,
  normalizeUniversity,
  universitySlug,
} from "./university-identity";
import {
  chinaInstitutions,
  chinaOffers,
  filterChinaOffers,
  chinaOfferProgram,
} from "./china-2027";
import {
  malaysiaInstitutions,
  malaysiaProgrammes,
  filterMalaysiaProgrammes,
  malaysiaSelectionMatches,
  malaysiaProgrammeCard,
} from "./malaysia";
import { matchesProgramSearch } from "./program-search";
import {
  parsePublicProgramFilters,
  filterDatabasePrograms,
  type PublicProgramDetail,
} from "./programs-public";
import { publicProgramsHref } from "./programs-href";
import { compareProgramsHref, parseCompareIds } from "./programs-compare";
import { safeProgramReturn, programDetailHref } from "./program-navigation";
import { switchLocalePath } from "./i18n/paths";
import { paginateUniversities } from "./program-pagination";
import {
  changeProgramCountry,
  changeProgramLevel,
  removeProgramFilter,
} from "./programs-directory";
import {
  chinaApplicationStatus,
  chinaCscaStatus,
  chinaIeltsWaiver,
  chinaProgrammeType,
  publishedFee,
} from "./program-presentation";
import { getWhatsAppHref, programmeEnquiryMessage } from "./whatsapp";
import { featuredUniversitySummaries } from "./featured-university-programs";

test("all catalogue institutions resolve exactly by IDs, names, slugs, case and whitespace", () => {
  for (const institution of chinaInstitutions)
    for (const selection of [
      institution.id,
      institution.name,
      universitySlug(institution.name),
      `  ${institution.name.toUpperCase().replaceAll(" ", "   ")}  `,
    ]) {
      const rows = filterChinaOffers({
        country: "china",
        university: selection,
      });
      assert.ok(rows.length, selection);
      assert.ok(rows.every((row) => row.universityId === institution.id));
    }
  for (const institution of malaysiaInstitutions.filter(
    (i) => i.kind !== "school",
  ))
    for (const selection of [
      institution.id,
      institution.name,
      universitySlug(institution.name),
      ` ${institution.name.toUpperCase()} `,
    ]) {
      const rows = filterMalaysiaProgrammes({
        country: "malaysia",
        university: selection,
      });
      assert.equal(
        rows.length,
        malaysiaProgrammes.filter((p) => p.institutionId === institution.id)
          .length,
        selection,
      );
      assert.ok(rows.every((row) => row.institutionId === institution.id));
    }
});

test("similar institution names, invalid selections and country mismatches never substitute", () => {
  for (const name of [
    "Zhejiang University",
    "Zhejiang University (ZJU)",
    "zju",
    "Zhejiang",
    "Beijing University of Technology",
    "Beijing University of Chemical Technology",
    "University of Science and Technology of China",
    "%",
    "_",
    "Unknown University",
  ])
    assert.equal(
      filterChinaOffers({ country: "china", university: name }).length,
      0,
      name,
    );
  for (const name of [
    "Zhejiang University of Technology",
    "Zhejiang University of Science and Technology",
  ])
    assert.ok(
      filterChinaOffers({ university: name }).every(
        (p) => p.university === name,
      ),
    );
  assert.equal(
    filterMalaysiaProgrammes({ university: "University" }).length,
    0,
  );
  assert.equal(
    filterChinaOffers({ country: "malaysia", university: "hit" }).length,
    0,
  );
  assert.equal(
    filterMalaysiaProgrammes({ country: "china", university: "alfa" }).length,
    0,
  );
});

test("verified apostrophe variants and encoded legacy URLs identify Xi'an and Taylor's", () => {
  for (const name of [
    "Xi'an Jiaotong University",
    "Xi’an Jiaotong University",
    "XIʼAN JIAOTONG UNIVERSITY",
  ])
    assert.ok(
      filterChinaOffers({ university: name }).every(
        (o) => o.universityId === "xi-an-jiaotong-university",
      ),
    );
  for (const name of ["Taylor's University", "Taylor’s University"]) {
    const rows = filterMalaysiaProgrammes({ university: name });
    assert.ok(rows.length);
    assert.ok(rows.every((p) => p.provider === "Taylor’s University"));
    assert.equal(
      filterMalaysiaProgrammes({ university: name }).some(
        (p) => p.provider === "Taylor’s College",
      ),
      false,
    );
  }
  const url = new URL(
    publicProgramsHref("bn", {
      country: "china",
      university: "Xi'an Jiaotong University",
    }),
    "https://local.invalid",
  );
  assert.ok(
    filterChinaOffers({ university: url.searchParams.get("university")! })
      .length,
  );
  assert.equal(
    normalizeUniversity(" Xi’an  Jiaotong University "),
    "xi'an jiaotong university",
  );
});

test("ambiguous aliases are rejected; group providers and campuses remain distinct", () => {
  const resolve = createInstitutionResolver([
    { id: "one", name: "One University", aliases: ["OU"] },
    { id: "two", name: "Other University", aliases: ["OU"] },
  ]);
  assert.equal(resolve("OU"), null);
  for (const name of [
    "HELP University",
    "HELP Academy",
    "APU",
    "APIIT",
    "Brickfields Asia College",
    "Taylor's College",
    "INTI International College Penang",
  ]) {
    const rows = filterMalaysiaProgrammes({ university: name });
    assert.ok(rows.length, name);
    assert.ok(rows.every((p) => malaysiaSelectionMatches(p, name)));
    if (name.endsWith("Penang"))
      assert.ok(rows.every((p) => p.campus === "Penang"));
  }
});

test("search synonyms work across catalogues without conflating MBBS and Clinical Medicine", () => {
  for (const [query, text] of [
    [" CSE ", "Computer Science"],
    [" AI ", "Artificial Intelligence"],
    ["bba", "Bachelor of Business Administration"],
    ["MBA", "Master of Business Administration"],
    ["EEE", "Electrical & Electronic Engineering"],
    ["chinese   language", "Chinese Language"],
    ["Foundation", "Foundation programme"],
    ["Pharmacy", "Bachelor of Pharmacy"],
  ])
    assert.equal(matchesProgramSearch(query, [text]), true, query);
  assert.equal(matchesProgramSearch("AI", ["Malaysia"]), false);
  assert.equal(
    matchesProgramSearch("MBBS", ["Chinese-taught Clinical Medicine"]),
    false,
  );
  assert.equal(
    matchesProgramSearch("MBA", ["Bachelor of Business Administration"]),
    false,
  );
  for (const field of ["CSE", "AI", "Foundation"]) {
    assert.ok(filterChinaOffers({ field }).length, field);
    assert.ok(filterMalaysiaProgrammes({ field }).length, field);
  }
});

test("multiple filters intersect and URL parsing keeps invalid institution/intake selections empty", () => {
  const filters = parsePublicProgramFilters({
    country: " CHINA ",
    university: "xiamen-university",
    intake: "September 2027",
    level: "master",
    language: "English",
    scholarship: "1",
    field: "chemical engineering",
  });
  const rows = filterChinaOffers(filters);
  assert.equal(rows.length, 1);
  assert.equal(rows[0]?.universityId, "xiamen-university");
  assert.equal(
    filterChinaOffers(
      parsePublicProgramFilters({ country: "china", intake: "March 2026" }),
    ).length,
    0,
  );
  assert.equal(
    filterChinaOffers(
      parsePublicProgramFilters({ country: "china", university: "missing" }),
    ).length,
    0,
  );
  assert.equal(
    filterMalaysiaProgrammes({ country: "malaysia", scholarship: true }).length,
    0,
  );
});

test("fee filters use original exact annual CNY; unknown fees and combined packages are excluded", () => {
  const rows = filterChinaOffers({
    country: "china",
    feeMin: 0,
    feeMax: 100000,
  });
  assert.ok(rows.length);
  assert.ok(
    rows.every(
      (o) =>
        o.tuition.amount !== null &&
        o.tuition.exact &&
        o.tuition.period === "year" &&
        o.tuition.basis === "original",
    ),
  );
  assert.match(publishedFee("", "CNY", "en"), /Not published/);
  assert.match(publishedFee("0", "CNY", "en"), /CNY 0.*period not published/);
  assert.match(publishedFee("18000", "CNY", "en", "year"), /18,000.*year/);
  assert.equal(
    chinaOfferProgram(chinaOffers.find((o) => o.tuition.amount === null)!)
      .tuitionAmount,
    "",
  );
});

test("unknown CSCA and IELTS requirements stay unknown; progression is separate from entry", () => {
  const base = chinaOffers[0]!;
  assert.equal(
    chinaCscaStatus({ ...base, requirements: [], level: "bachelor" }),
    "unknown",
  );
  assert.equal(
    chinaIeltsWaiver({
      ...base,
      requirements: ["MOI acceptance needs confirmation."],
    }),
    false,
  );
  assert.equal(
    chinaCscaStatus({
      ...base,
      level: "foundation",
      requirements: ["Pass CSCA for bachelor progression."],
    }),
    "unknown",
  );
  assert.equal(
    chinaCscaStatus({
      ...base,
      requirements: ["CSCA is not required to enter this foundation course."],
    }),
    "not_required",
  );
  assert.ok(
    filterChinaOffers({ csca: "not_required" }).every(
      (o) => chinaCscaStatus(o) === "not_required",
    ),
  );
  assert.ok(
    filterChinaOffers({ csca: "unknown" }).every(
      (o) => chinaCscaStatus(o) === "unknown",
    ),
  );
});

test("programme pathways do not reclassify Clinical Medicine as approved MBBS", () => {
  for (const offer of chinaOffers.filter((o) =>
    /language.*bachelor/i.test(o.title),
  ))
    assert.equal(chinaProgrammeType(offer), "language_bachelor");
  const base = chinaOffers[0]!;
  assert.equal(
    chinaProgrammeType({
      ...base,
      level: "bachelor",
      title: "Chinese Clinical Medicine",
    }),
    "direct_bachelor",
  );
  assert.equal(
    chinaProgrammeType({
      ...base,
      title: "Chinese language / pre-master’s + English master pathway",
    }),
    "language_master",
  );
  for (const p of malaysiaProgrammes)
    assert.equal(malaysiaProgrammeCard(p).catalogueLevel, p.level);
});

test("expired application deadlines do not remove historical records or borrow scholarship deadlines", () => {
  const base = chinaOffers[0]!;
  const now = new Date("2026-12-17T12:00:00Z");
  assert.equal(
    chinaApplicationStatus(
      {
        ...base,
        deadlines: [
          {
            label: "Application deadline",
            date: "2026-12-15",
            display: "15 December",
          },
        ],
      },
      now,
    ),
    "passed",
  );
  assert.equal(
    chinaApplicationStatus(
      {
        ...base,
        deadlines: [
          {
            label: "Scholarship application",
            date: "2026-12-15",
            display: "15 December",
          },
        ],
      },
      now,
    ),
    "confirm",
  );
  assert.equal(
    chinaApplicationStatus(
      { ...base, intakeStatus: "rolling", deadlines: [] },
      now,
    ),
    "rolling",
  );
  assert.equal(
    chinaApplicationStatus({ ...base, deadlines: [] }, now),
    "confirm",
  );
});

test("university pagination separates institution counts and programme totals and bounds pages", () => {
  const rows = chinaOffers.map(chinaOfferProgram);
  const pages = Array.from(
    { length: Math.ceil(chinaInstitutions.length / 12) },
    (_, i) => paginateUniversities(rows, i + 1),
  );
  assert.equal(pages[0]?.total, chinaInstitutions.length);
  assert.equal(pages[0]?.programmeTotal, chinaOffers.length);
  assert.equal(
    new Set(pages.flatMap((p) => p.rows.map((r) => r.id))).size,
    chinaOffers.length,
  );
  assert.equal(paginateUniversities(rows, 999).page, pages.length);
  assert.deepEqual(paginateUniversities([], 8), {
    rows: [],
    total: 0,
    programmeTotal: 0,
    page: 1,
    pageCount: 1,
  });
});

test("shareable filters, comparison, detail return links and language switching preserve context", () => {
  const ids = chinaOffers.slice(0, 3).map((p) => p.id);
  const filters = parsePublicProgramFilters({
    country: "china",
    university: "Xi'an Jiaotong University",
    intake: "March 2027",
    field: "AI",
    page: "2",
    csca: "unknown",
    feeMin: "0",
  });
  const directory = publicProgramsHref("en", { ...filters, ids });
  const detail = new URL(
    programDetailHref("en", ids[0]!, directory),
    "https://local.invalid",
  );
  assert.equal(
    safeProgramReturn(detail.searchParams.get("returnTo"), "en"),
    directory + "#program-results",
  );
  const compare = new URL(
    compareProgramsHref("bn", ids, directory),
    "https://local.invalid",
  );
  assert.deepEqual(parseCompareIds(compare.searchParams.get("ids")!), ids);
  assert.equal(
    safeProgramReturn(compare.searchParams.get("returnTo"), "bn"),
    "/bn" + directory + "#program-results",
  );
  assert.equal(
    switchLocalePath(
      "/programs",
      "bn",
      new URL(directory, "https://local.invalid").search,
    ),
    "/bn" + directory,
  );
  for (const value of [
    "//evil.invalid",
    "https://evil.invalid",
    "/portal?secret=test",
    "/programs/compare",
    "/\\evil.invalid",
  ])
    assert.equal(safeProgramReturn(value, "en"), "/programs");
  assert.equal(
    safeProgramReturn("/programs?field=AI&email=private", "en"),
    "/programs?field=AI#program-results",
  );
});

test("country and level changes reset incompatible dependent filters; removing a fee preserves the rest", () => {
  const filters = parsePublicProgramFilters({
    country: "china",
    level: "bachelor",
    university: "hit",
    type: "direct_bachelor",
    duration: "4 years",
    csca: "required",
    feeMin: "1000",
    page: "4",
    field: "AI",
  });
  const next = changeProgramCountry(filters, "malaysia");
  assert.equal(next.university, "");
  assert.equal(next.csca, "");
  assert.equal(next.feeMin, undefined);
  assert.equal(next.field, "AI");
  assert.equal(changeProgramLevel(filters, "master").type, "");
  assert.equal(removeProgramFilter(filters, "feeMin").feeMin, undefined);
  assert.equal(removeProgramFilter(filters, "feeMin").university, "hit");
});

test("database exact selection supports verified abbreviations, slugs and legacy names, never wildcards", () => {
  const row: PublicProgramDetail = {
    id: chinaOffers[0]!.id,
    universityName: "Seoul National University (SNU)",
    country: "south_korea",
    level: "bachelor",
    field: "Computer Science",
    tuitionAmount: "",
    tuitionCurrency: "KRW",
    intakeMonths: ["September"],
    requirements: null,
    scholarshipInfo: null,
  };
  for (const university of [
    "SNU",
    "Seoul National University",
    universitySlug(row.universityName),
    " seoul national university (snu) ",
  ])
    assert.equal(
      filterDatabasePrograms([row], { country: "south_korea", university })
        .length,
      1,
    );
  for (const university of [
    "Seoul",
    "%",
    "National University",
    "Missing University",
  ])
    assert.equal(filterDatabasePrograms([row], { university }).length, 0);
  assert.equal(
    filterDatabasePrograms([row], { country: "china", university: "SNU" })
      .length,
    0,
  );
  assert.equal(filterDatabasePrograms([row], { scholarship: true }).length, 0);
});

test("WhatsApp uses actual contextual data, the official number and the selected language", () => {
  for (const locale of ["en", "bn"] as const) {
    const message = programmeEnquiryMessage(locale, {
      university: "Xi’an Jiaotong University",
      programme: "AI & Engineering",
      country: "China",
      intake: "March 2027",
    });
    const url = new URL(getWhatsAppHref(message, "8801354935958"));
    assert.equal(url.pathname, "/8801354935958");
    assert.equal(url.searchParams.get("text"), message);
    assert.match(message, locale === "bn" ? /বিশ্ববিদ্যালয়:/ : /University:/);
    assert.match(message, /March 2027/);
    assert.doesNotMatch(
      programmeEnquiryMessage(locale, {}),
      /undefined|null|Intake:|ইনটেক:/,
    );
  }
});

test("featured summaries do not promote pathway fees as degree prices or make universal scholarship claims", () => {
  const rows = featuredUniversitySummaries([]);
  const hit = rows.find((r) => r.id === "hit")!;
  assert.equal(hit.programsUniversity, "hit");
  assert.equal(hit.programmeCount, 1);
  assert.doesNotMatch(hit.tuitionEst.en, /7,300/);
  assert.ok(rows.every((row) => !row.has100PercentScholarship));
  assert.ok(
    rows.every(
      (row) =>
        !/undefined|See fee basis|See schedule eligibility/.test(
          JSON.stringify(row),
        ),
    ),
  );
});
