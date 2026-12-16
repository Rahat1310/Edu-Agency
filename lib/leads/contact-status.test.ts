import assert from "node:assert/strict";
import { test } from "node:test";
import { PgDialect } from "drizzle-orm/pg-core";

import {
  leadContactStatusLabels,
  leadContactStatusOptions,
} from "@/lib/leads/labels";
import { leadContactStatusChangeQuery } from "@/lib/leads/contact-status";
import {
  leadListQuerySchema,
  moveLeadContactStatusSchema,
} from "@/lib/schemas/lead";

const change = {
  leadId: "e1f2a387-06c1-448e-abab-636adcc8fe4b",
  actorUserId: "82dfba43-fd0d-4da7-8904-35d04de00d71",
  fromStatus: "contacted" as const,
  toStatus: "file_open" as const,
};

test("lead menus and filters accept all contact statuses", () => {
  assert.deepEqual(leadContactStatusOptions, [
    "new",
    "contacted",
    "whatsapp_message",
    "phone_call",
    "not_connected",
    "not_interested",
    "file_open",
  ]);
  for (const status of leadContactStatusOptions) {
    assert.equal(
      moveLeadContactStatusSchema.safeParse({ ...change, toStatus: status })
        .success,
      true,
    );
    assert.equal(leadListQuerySchema.parse({ status }).status, status);
  }
  for (const status of ["documents", "applied", "offer", "visa", "departed"]) {
    assert.equal(
      moveLeadContactStatusSchema.safeParse({ ...change, toStatus: status })
        .success,
      false,
    );
    assert.equal(leadListQuerySchema.parse({ status }).status, "");
  }
});

test("WhatsApp message and Phone call can be saved and changed with readable history", () => {
  for (const status of ["whatsapp_message", "phone_call"] as const) {
    assert.equal(
      moveLeadContactStatusSchema.safeParse({ ...change, fromStatus: status })
        .success,
      true,
    );
    const query = new PgDialect().sqlToQuery(
      leadContactStatusChangeQuery({ ...change, toStatus: status }),
    );
    assert.ok(query.params.includes(status));
    assert.ok(
      query.params.includes(
        `Lead status changed: Contacted → ${leadContactStatusLabels[status]}.`,
      ),
    );
    assert.doesNotMatch(query.sql, /SET status=|UPDATE applications/);
  }
});

test("contact changes preserve application processing, reject stale writes and log staff-only history", () => {
  const query = new PgDialect().sqlToQuery(
    leadContactStatusChangeQuery(change),
  );
  assert.match(query.sql, /SET contact_status=/);
  assert.doesNotMatch(query.sql, /SET status=|UPDATE applications/);
  assert.match(query.sql, /WHERE id=[\s\S]*AND contact_status=/);
  assert.match(query.sql, /'lead_status_change'[\s\S]*false/);
  assert.match(query.sql, /FROM changed RETURNING id/);
  assert.ok(
    query.params.includes("Lead status changed: Contacted → File open."),
  );
});
