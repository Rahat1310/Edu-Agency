import { sql } from "drizzle-orm";

import type { LeadContactStatus } from "@/db/schema";
import { leadContactStatusLabels } from "@/lib/leads/labels";

export type LeadContactStatusChange = {
  leadId: string;
  fromStatus: LeadContactStatus;
  toStatus: LeadContactStatus;
  actorUserId: string;
};

export function leadContactStatusChangeQuery(input: LeadContactStatusChange) {
  const content = `Lead status changed: ${leadContactStatusLabels[input.fromStatus]} → ${leadContactStatusLabels[input.toStatus]}.`;
  return sql`
    WITH changed AS (
      UPDATE leads SET contact_status=${input.toStatus}, updated_at=now()
      WHERE id=${input.leadId}::uuid AND contact_status=${input.fromStatus}
      RETURNING id
    )
    INSERT INTO lead_activity (lead_id, actor_user_id, type, content, is_visible_to_student)
    SELECT id, ${input.actorUserId}::uuid, 'lead_status_change', ${content}, false
    FROM changed RETURNING id`;
}
