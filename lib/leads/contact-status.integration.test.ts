import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { neon } from "@neondatabase/serverless";
import { PgDialect } from "drizzle-orm/pg-core";

import { leadContactStatusChangeQuery } from "@/lib/leads/contact-status";

test(
  "contact changes leave visa processing intact and stale writes add no history",
  { skip: !process.env.DATABASE_URL },
  async () => {
    const client = neon(process.env.DATABASE_URL!);
    const leadId = randomUUID();
    const actorUserId = randomUUID();
    const query = new PgDialect().sqlToQuery(
      leadContactStatusChangeQuery({
        leadId,
        actorUserId,
        fromStatus: "contacted",
        toStatus: "file_open",
      }),
    );
    const rows = await client.transaction([
      client`INSERT INTO users (id, clerk_id, email) VALUES (${actorUserId}::uuid, ${`contact-status-test-${actorUserId}`}, 'contact-status-fixture@example.invalid')`,
      client`INSERT INTO leads (id, name, phone, destination_interest, status, contact_status) VALUES (${leadId}::uuid, 'Contact status fixture', '+8801700000000', 'china', 'visa', 'contacted')`,
      client.query(query.sql, query.params),
      client.query(query.sql, query.params),
      client`SELECT status, contact_status FROM leads WHERE id=${leadId}::uuid`,
      client`SELECT type, content, is_visible_to_student FROM lead_activity WHERE lead_id=${leadId}::uuid`,
      client`DELETE FROM lead_activity WHERE lead_id=${leadId}::uuid`,
      client`DELETE FROM leads WHERE id=${leadId}::uuid`,
      client`DELETE FROM users WHERE id=${actorUserId}::uuid`,
    ]);
    assert.equal(rows[2]?.length, 1);
    assert.equal(rows[3]?.length, 0);
    assert.equal(rows[4]?.[0]?.status, "visa");
    assert.equal(rows[4]?.[0]?.contact_status, "file_open");
    assert.equal(rows[5]?.length, 1);
    assert.equal(rows[5]?.[0]?.type, "lead_status_change");
    assert.equal(rows[5]?.[0]?.is_visible_to_student, false);
  },
);
