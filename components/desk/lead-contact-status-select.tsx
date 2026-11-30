"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { moveLeadContactStatus } from "@/app/admin/pipeline/actions";
import type { LeadContactStatus } from "@/db/schema";
import {
  leadContactStatusLabels,
  leadContactStatusOptions,
} from "@/lib/leads/labels";
import type { LeadListRow } from "@/lib/leads/list-types";

export function LeadContactStatusSelect({
  lead,
}: {
  lead: Pick<LeadListRow, "id" | "name" | "status">;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(lead.status);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setStatus(lead.status), [lead.status]);

  function updateStatus(nextStatus: LeadContactStatus) {
    if (pending || nextStatus === status) return;
    const previousStatus = status;
    setStatus(nextStatus);
    setError(null);
    startTransition(async () => {
      try {
        const result = await moveLeadContactStatus({
          leadId: lead.id,
          fromStatus: previousStatus,
          toStatus: nextStatus,
        });
        if (!result.ok) {
          setStatus(previousStatus);
          setError(result.message);
        }
        router.refresh();
      } catch {
        setStatus(previousStatus);
        setError("The status could not be saved. Please try again.");
      }
    });
  }

  return (
    <div>
      <select
        aria-label={`Status for ${lead.name}`}
        aria-busy={pending}
        disabled={pending}
        value={status}
        onChange={(event) =>
          updateStatus(event.target.value as LeadContactStatus)
        }
        className="desk-focus h-8 w-full min-w-28 rounded-[var(--desk-radius)] border border-[var(--desk-line)] bg-[var(--desk-bg)] px-2 text-sm text-[var(--desk-ink)] disabled:opacity-50"
      >
        {leadContactStatusOptions.map((option) => (
          <option key={option} value={option}>
            {leadContactStatusLabels[option]}
          </option>
        ))}
      </select>
      <span role="status" className="sr-only">
        {pending ? "Saving status…" : ""}
      </span>
      {error ? (
        <p role="alert" className="mt-1 text-xs text-[var(--destructive)]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
