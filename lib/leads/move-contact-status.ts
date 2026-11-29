import "server-only";

import { db } from "@/db";
import {
  leadContactStatusChangeQuery,
  type LeadContactStatusChange,
} from "@/lib/leads/contact-status";
import type { PersistStageChangeResult } from "@/lib/leads/move-stage";

export async function persistLeadContactStatusChange(
  input: LeadContactStatusChange,
): Promise<PersistStageChangeResult> {
  if (input.fromStatus === input.toStatus) return { ok: true };

  try {
    const result = await db.execute(leadContactStatusChangeQuery(input));
    if (!result.rows.length) {
      return {
        ok: false,
        message:
          "This lead was already updated or no longer exists. Refresh and try again.",
      };
    }
    return { ok: true };
  } catch {
    return {
      ok: false,
      message: "The lead status could not be saved. Please try again.",
    };
  }
}
