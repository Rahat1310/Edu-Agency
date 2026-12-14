import assert from "node:assert/strict";
import { test } from "node:test";
import { chinaOffers, filterChinaOffers } from "@/lib/china-2027";
import {
  chinaAdmissionsUrl,
  CHINA_ADMISSION_SOURCES,
} from "@/lib/china-admissions";
import { parsePublicProgramFilters } from "@/lib/programs-public";
import { publicProgramsHref } from "@/lib/programs-href";
import { FEATURED_UNIVERSITIES } from "@/lib/universities-data";

test("an exact Zhejiang selection never returns the two different Zhejiang universities", () => {
  for (const university of [
    "Zhejiang University",
    "Zhejiang University (ZJU)",
    "zju",
    "nonexistent-university",
  ]) {
    const filters = parsePublicProgramFilters({ country: "china", university });
    assert.equal(filters.university, university);
    assert.deepEqual(filterChinaOffers(filters), []);
  }
  for (const university of [
    "Zhejiang University of Science and Technology",
    "Zhejiang University of Technology",
  ]) {
    const matches = filterChinaOffers({ country: "china", university });
    assert.ok(matches.length > 0);
    assert.ok(matches.every((offer) => offer.university === university));
  }
});

test("every catalogue institution resolves only its own offers by ID or exact name", () => {
  for (const offer of chinaOffers) {
    for (const university of [offer.universityId, offer.university]) {
      const matches = filterChinaOffers({ country: "china", university });
      assert.ok(matches.length > 0);
      assert.ok(
        matches.every((match) => match.universityId === offer.universityId),
      );
    }
  }
  assert.ok(
    filterChinaOffers({ country: "china", field: "Zhejiang" }).some(
      (o) => o.university === "Zhejiang University of Science and Technology",
    ),
  );
});

test("featured selections retain their exact institution, country and locale", () => {
  assert.equal(
    FEATURED_UNIVERSITIES.some((u) => u.id === "zju"),
    false,
  );
  assert.equal(FEATURED_UNIVERSITIES.length, 14);
  for (const uni of FEATURED_UNIVERSITIES) {
    for (const locale of ["en", "bn"] as const) {
      const url = new URL(
        publicProgramsHref(locale, {
          university: uni.programsUniversity ?? uni.name,
          country: uni.programsHrefCountry as "china",
        }),
        "https://example.com",
      );
      assert.equal(
        url.searchParams.get("university"),
        uni.programsUniversity ?? uni.name,
      );
      assert.equal(
        url.pathname,
        locale === "bn" ? "/bn/programs" : "/programs",
      );
    }
  }
});

test("official ZJU admission links are never attributed to similarly named institutions", () => {
  assert.equal(
    chinaAdmissionsUrl("Zhejiang University"),
    CHINA_ADMISSION_SOURCES.zju,
  );
  for (const name of [
    "Zhejiang University of Science and Technology",
    "Zhejiang University of Technology",
  ]) {
    assert.notEqual(chinaAdmissionsUrl(name), CHINA_ADMISSION_SOURCES.zju);
    assert.notEqual(
      chinaAdmissionsUrl(name, "master"),
      CHINA_ADMISSION_SOURCES.zjuGraduate,
    );
  }
});
