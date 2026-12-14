import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import current from "../lib/china-2027/offers.json";
import { incomingSchema, reconcileChinaOffers } from "./import-china-2027";
import type { ChinaOffer } from "../lib/china-2027/types";

// Source packs and reconciliation reports are intentionally ignored by Git.
// Keep generic validation tests runnable in a fresh checkout; skip only checks
// that require those historical artifacts, without inventing replacement data.
function artifact<T>(relative: string): T | undefined {
  const path = resolve(process.cwd(), "imports/china-2027", relative);
  return existsSync(path)
    ? (JSON.parse(readFileSync(path, "utf8")) as T)
    : undefined;
}
type RunReport = {
  sourceSheets: number;
  sourcePages: number;
  sourceCoverage: Record<string, number>;
  sourceResults: { offers: unknown[] }[];
  offers: { added: unknown[]; updated: unknown[] };
  previousHash: string;
  outputHash: string;
};
const baseline = artifact<ChinaOffer[]>("reconciliation/catalog-before.json");
const reviewed = artifact<ChinaOffer[]>("reviewed-offers.json");
const firstRun = artifact<RunReport>("reconciliation/first-run.json");
const secondRun = artifact<RunReport>("reconciliation/second-run.json");
const finalizationRun = artifact<RunReport>(
  "reconciliation/finalization-run.json",
);
const incoming = reviewed ?? (current as ChinaOffer[]);
const requiresSourcePack = {
  skip:
    !baseline || !reviewed
      ? "Historical import source pack is not present in this checkout"
      : false,
};
test(
  "import upserts established IDs and is a no-op on the second pass",
  requiresSourcePack,
  () => {
    assert.ok(baseline);
    const first = reconcileChinaOffers(baseline as ChinaOffer[], incoming);
    assert.equal(first.added.length, 41);
    assert.equal(first.updated.length, 7);
    assert.equal(first.consolidated.length, 0);
    for (const row of baseline) {
      const next = first.offers.find((o) => o.id === row.id)!;
      assert.ok(next);
      assert.equal(next.sourceFile, row.sourceFile);
      assert.equal(next.universityId, row.universityId);
    }
    const again = reconcileChinaOffers(first.offers, incoming);
    assert.equal(again.added.length, 0);
    assert.equal(again.updated.length, 0);
    assert.deepEqual(again.offers, first.offers);
    assert.deepEqual(again.offers, current);
  },
);
test(
  "retry after a partial older update converges without duplicate records",
  requiresSourcePack,
  () => {
    const partly = reconcileChinaOffers(
      baseline as ChinaOffer[],
      incoming.slice(0, 12),
    );
    const retried = reconcileChinaOffers(partly.offers, incoming);
    assert.deepEqual(
      retried.offers.map((o) => o.id).sort(),
      current.map((o) => o.id).sort(),
    );
    const final = reconcileChinaOffers(retried.offers, incoming);
    assert.equal(final.updated.length + final.added.length, 0);
  },
);

test("renamed sources, wording and changed fees update the established identity", () => {
  const existing = incoming[0]!;
  const revised = {
    ...existing,
    sourceFile: "renamed-revision.pdf",
    title: `${existing.title} — revised wording`,
    tuition: { ...existing.tuition, amount: 6100 },
  };
  const result = reconcileChinaOffers([existing], [revised]);
  assert.deepEqual(result.added, []);
  assert.deepEqual(result.updated, [existing.id]);
  assert.equal(result.offers.length, 1);
  assert.equal(result.offers[0]!.id, existing.id);
});
test(
  "identity collisions and university ID collisions fail before any mutation",
  {
    skip: !reviewed
      ? "Reviewed import source pack is not present in this checkout"
      : false,
  },
  () => {
    const row = incoming[0]!;
    assert.throws(
      () => reconcileChinaOffers([row], [{ ...row, id: incoming[1]!.id }]),
      /Identity collision/,
    );
    assert.throws(
      () =>
        reconcileChinaOffers(
          [row],
          [{ ...row, university: "Distinct institution" }],
        ),
      /University ID collision/,
    );
    assert.throws(
      () => reconcileChinaOffers([row, row], []),
      /Duplicate existing IDs/,
    );
  },
);
test(
  "the two actual import runs account for every source and preserve bytes",
  {
    skip:
      !firstRun || !secondRun || !finalizationRun
        ? "Historical reconciliation reports are not present in this checkout"
        : false,
  },
  () => {
    assert.ok(firstRun && secondRun && finalizationRun);
    assert.equal(firstRun.sourceSheets, 38);
    assert.equal(firstRun.sourcePages, 46);
    assert.deepEqual(firstRun.sourceCoverage, {
      march: 33,
      september: 5,
      rollingOrUnconfirmed: 4,
    });
    assert.ok(firstRun.sourceResults.every((s) => s.offers.length));
    assert.equal(secondRun.offers.added.length, 0);
    assert.equal(secondRun.offers.updated.length, 0);
    assert.equal(firstRun.outputHash, finalizationRun.previousHash);
    assert.equal(finalizationRun.outputHash, secondRun.previousHash);
    assert.equal(secondRun.previousHash, secondRun.outputHash);
  },
);

test(
  "incomplete or malformed financial and source records fail validation",
  {
    skip: !reviewed
      ? "Reviewed import source pack is not present in this checkout"
      : false,
  },
  () => {
    assert.equal(incomingSchema.safeParse(incoming).success, true);
    assert.equal(
      incomingSchema.safeParse([{ ...incoming[0], fees: [] }]).success,
      false,
    );
    assert.equal(
      incomingSchema.safeParse([{ ...incoming[0], tuition: { amount: -1 } }])
        .success,
      false,
    );
    assert.equal(
      incomingSchema.safeParse([
        {
          ...incoming[0],
          deadlines: [
            { label: "Application", date: "2027-02-31", display: "Invalid" },
          ],
        },
      ]).success,
      false,
    );
    assert.equal(
      incomingSchema.safeParse([{ ...incoming[0], sourceRefs: [] }]).success,
      false,
    );
  },
);
