import type { LeadActivityItem } from "@/lib/leads/activity-types";
import { formatLeadDate, leadStatusLabels } from "@/lib/leads/labels";

export function LeadActivityEntry({ item }: { item: LeadActivityItem }) {
  if (item.type === "stage_change") {
    const from = item.fromStatus
      ? leadStatusLabels[item.fromStatus]
      : "Unknown";
    const to = item.toStatus ? leadStatusLabels[item.toStatus] : "Unknown";

    return (
      <article className="rounded-[var(--desk-radius)] border border-[var(--desk-line)] bg-[var(--desk-bg)] px-2.5 py-2">
        <p className="text-[0.65rem] font-semibold tracking-[0.06em] text-[var(--desk-accent)] uppercase">
          Stage change
        </p>
        <p className="mt-1 text-sm">
          {from}
          <span
            className="mx-1 text-[var(--desk-ink-muted)]"
            aria-hidden="true"
          >
            →
          </span>
          {to}
        </p>
        <ActivityMeta item={item} />
      </article>
    );
  }

  if (item.type === "system" || item.type === "lead_status_change") {
    return (
      <article className="rounded-[var(--desk-radius)] border border-dashed border-[var(--desk-line)] px-2.5 py-2">
        <p className="text-[0.65rem] font-semibold tracking-[0.06em] text-[var(--desk-ink-muted)] uppercase">
          {item.type === "lead_status_change" ? "Lead status" : "System"}
        </p>
        <p className="mt-1 text-sm whitespace-pre-wrap">
          {item.content || "System event"}
        </p>
        <ActivityMeta item={item} />
      </article>
    );
  }

  return (
    <article className="rounded-[var(--desk-radius)] border border-[var(--desk-line)] px-2.5 py-2">
      <p className="text-[0.65rem] font-semibold tracking-[0.06em] text-[var(--desk-ink)] uppercase">
        Note
        {item.isVisibleToStudent ? (
          <span className="ml-1.5 font-medium tracking-normal text-[var(--desk-accent-2)] normal-case">
            Shared with student
          </span>
        ) : null}
      </p>
      <p className="mt-1 text-sm whitespace-pre-wrap">{item.content}</p>
      <ActivityMeta item={item} />
    </article>
  );
}

function ActivityMeta({ item }: { item: LeadActivityItem }) {
  return (
    <p className="mt-1 text-[0.7rem] text-[var(--desk-ink-muted)]">
      {item.actorLabel}
      <span className="mx-1" aria-hidden="true">
        ·
      </span>
      {formatLeadDate(item.createdAt)}
    </p>
  );
}
