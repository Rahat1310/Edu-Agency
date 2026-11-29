"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { moveLeadContactStatus } from "@/app/admin/pipeline/actions";
import type { LeadContactStatus } from "@/db/schema";
import { LeadDeleteButton } from "@/components/admin/lead-delete-button";
import type { DeskTableColumn } from "@/components/desk/data-table";
import { DeskDataTable } from "@/components/desk/data-table";
import { DeskEmptyState } from "@/components/desk/empty-state";
import { DeskTableSkeleton } from "@/components/desk/skeleton";
import {
  formatLeadDate,
  leadDestinationLabels,
  leadDestinationOptions,
  leadContactStatusLabels,
  leadContactStatusOptions,
  leadSourceLabels,
} from "@/lib/leads/labels";
import type { LeadListResult, LeadListRow } from "@/lib/leads/list-types";
import {
  leadListHasActiveFilters,
  leadsListHref,
  type LeadListQuery,
} from "@/lib/leads/list-query";
import { cn } from "@/lib/utils";
import { leadSourceFilters } from "@/lib/schemas/lead";
const SEARCH_DEBOUNCE_MS = 300;
type LeadsDeskProps = {
  query: LeadListQuery;
  list: LeadListResult;
  selectedKey?: string;
  canDelete?: boolean;
};
export function LeadsDesk({
  query,
  list,
  selectedKey,
  canDelete = false,
}: LeadsDeskProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [search, setSearch] = useState(query.q);
  useEffect(() => {
    setSearch(query.q);
  }, [query.q]);
  useEffect(() => {
    if (search === query.q) {
      return;
    }
    const handle = window.setTimeout(() => {
      startTransition(() => {
        router.replace(leadsListHref(query, { q: search, page: 1 }), {
          scroll: false,
        });
      });
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(handle);
  }, [query, router, search]);
  function replaceQuery(overrides: Partial<LeadListQuery>) {
    startTransition(() => {
      router.replace(leadsListHref(query, overrides), { scroll: false });
    });
  }
  const hasFilters = leadListHasActiveFilters(query);
  const showLoading = pending;
  const showEmpty = list.total === 0 && !hasFilters;
  return (
    <div className="space-y-3">
      <form
        className="grid gap-2 rounded-[var(--desk-radius)] border border-[var(--desk-line)] bg-[var(--desk-surface)] p-3 md:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr_1fr_auto]"
        onSubmit={(event) => {
          event.preventDefault();
          replaceQuery({ q: search, page: 1 });
        }}
      >
        <label className="text-[0.68rem] font-semibold tracking-[0.06em] text-[var(--desk-ink-muted)] uppercase">
          Search
          <input
            type="search"
            name="q"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Name, phone, or email"
            className="desk-focus mt-1 h-8 w-full rounded-[var(--desk-radius)] border border-[var(--desk-line)] bg-[var(--desk-bg)] px-2 text-sm font-normal text-[var(--desk-ink)] normal-case"
          />
        </label>
        <label className="text-[0.68rem] font-semibold tracking-[0.06em] text-[var(--desk-ink-muted)] uppercase">
          Destination
          <select
            name="destinationInterest"
            value={query.destinationInterest}
            onChange={(event) =>
              replaceQuery({
                destinationInterest: event.target
                  .value as LeadListQuery["destinationInterest"],
                page: 1,
              })
            }
            className="desk-focus mt-1 h-8 w-full rounded-[var(--desk-radius)] border border-[var(--desk-line)] bg-[var(--desk-bg)] px-2 text-sm font-normal text-[var(--desk-ink)] normal-case"
          >
            <option value="">All destinations</option>
            {leadDestinationOptions.map((destination) => (
              <option key={destination} value={destination}>
                {leadDestinationLabels[destination]}
              </option>
            ))}
          </select>
        </label>
        <label className="text-[0.68rem] font-semibold tracking-[0.06em] text-[var(--desk-ink-muted)] uppercase">
          Status
          <select
            name="status"
            value={query.status}
            onChange={(event) =>
              replaceQuery({
                status: event.target.value as LeadListQuery["status"],
                page: 1,
              })
            }
            className="desk-focus mt-1 h-8 w-full rounded-[var(--desk-radius)] border border-[var(--desk-line)] bg-[var(--desk-bg)] px-2 text-sm font-normal text-[var(--desk-ink)] normal-case"
          >
            <option value="">All statuses</option>
            {leadContactStatusOptions.map((status) => (
              <option key={status} value={status}>
                {leadContactStatusLabels[status]}
              </option>
            ))}
          </select>
        </label>
        <label className="text-[0.68rem] font-semibold tracking-wide text-[var(--desk-ink-muted)] uppercase">
          Source / application
          <select
            value={query.source}
            onChange={(event) =>
              replaceQuery({
                source: event.target.value as LeadListQuery["source"],
                page: 1,
              })
            }
            className="desk-focus mt-1 h-8 w-full rounded border border-[var(--desk-line)] bg-[var(--desk-bg)] px-2 text-sm font-normal normal-case"
          >
            {leadSourceFilters.map((source) => (
              <option key={source} value={source}>
                {source ? (leadSourceLabels[source] ?? source) : "All sources"}
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-end gap-2">
          <button
            type="submit"
            className="desk-focus desk-press inline-flex h-8 items-center rounded-[var(--desk-radius)] border border-[var(--desk-line)] px-2.5 text-xs font-semibold"
          >
            Apply
          </button>
          {hasFilters ? (
            <Link
              href={leadsListHref(query, {
                q: "",
                destinationInterest: "",
                status: "",
                source: "",
                sort: "created",
                page: 1,
              })}
              className="desk-focus desk-press inline-flex h-8 items-center rounded-[var(--desk-radius)] px-2.5 text-xs font-semibold text-[var(--desk-ink-muted)]"
            >
              Clear
            </Link>
          ) : null}
        </div>
      </form>

      {showLoading ? (
        <DeskTableSkeleton columns={canDelete ? 7 : 6} rows={8} />
      ) : showEmpty ? (
        <DeskEmptyState
          title="No leads yet"
          body="Once your marketing site starts capturing them, they'll show up here. The contact form, eligibility quiz, and WhatsApp enquiries all land in this queue."
        />
      ) : (
        <>
          <p className="text-[0.75rem] text-[var(--desk-ink-muted)]">
            {list.total} lead{list.total === 1 ? "" : "s"}
            {list.pageCount > 1
              ? ` · page ${list.page} of ${list.pageCount}`
              : null}
          </p>

          <DeskDataTable
            caption="Leads"
            columns={[
              { id: "name", header: "Name", cell: (row) => row.name },
              {
                id: "source",
                header: "Source",
                cell: (row) => leadSourceLabels[row.source] ?? row.source,
              },
              {
                id: "phone",
                header: "Phone / WhatsApp",
                cell: (row) => <PhoneCell row={row} />,
              },
              {
                id: "destination",
                header: "Destination",
                cell: (row) => leadDestinationLabels[row.destinationInterest],
              },
              {
                id: "status",
                header: (
                  <SortHeader
                    href={leadsListHref(query, { sort: "status", page: 1 })}
                    active={query.sort === "status"}
                    label="Status"
                  />
                ),
                cell: (row) => <LeadContactStatusSelect row={row} />,
              },
              {
                id: "created",
                header: (
                  <SortHeader
                    href={leadsListHref(query, { sort: "created", page: 1 })}
                    active={query.sort === "created"}
                    label="Created"
                  />
                ),
                className: "tabular-nums",
                cell: (row) => formatLeadDate(row.createdAt),
              },
              ...(canDelete
                ? ([
                    {
                      id: "actions",
                      header: "Actions",
                      cell: (row) => (
                        <LeadDeleteButton
                          leadId={row.id}
                          name={row.name}
                          returnHref={leadsListHref(query, {
                            lead: selectedKey === row.id ? "" : query.lead,
                            page:
                              list.rows.length === 1 && list.page > 1
                                ? list.page - 1
                                : list.page,
                          })}
                        />
                      ),
                    },
                  ] satisfies DeskTableColumn<LeadListRow>[])
                : []),
            ]}
            rows={list.rows}
            rowKey={(row) => row.id}
            selectedKey={selectedKey}
            empty="Nothing matches these filters. Clear them to see the full queue."
            onRowSelect={(row) => replaceQuery({ lead: row.id })}
            getRowLabel={(row) => `Open ${row.name}`}
          />
        </>
      )}

      {list.pageCount > 1 && !showEmpty && !showLoading ? (
        <nav
          className="flex items-center justify-between gap-3"
          aria-label="Pagination"
        >
          {list.page > 1 ? (
            <Link
              href={leadsListHref(query, { page: list.page - 1 })}
              className="desk-focus desk-press inline-flex h-8 items-center rounded-[var(--desk-radius)] border border-[var(--desk-line)] bg-[var(--desk-surface)] px-2.5 text-xs font-semibold"
            >
              Previous
            </Link>
          ) : (
            <span />
          )}
          <p className="text-[0.75rem] text-[var(--desk-ink-muted)]">
            Page {list.page} of {list.pageCount}
          </p>
          {list.page < list.pageCount ? (
            <Link
              href={leadsListHref(query, { page: list.page + 1 })}
              className="desk-focus desk-press inline-flex h-8 items-center rounded-[var(--desk-radius)] border border-[var(--desk-line)] bg-[var(--desk-surface)] px-2.5 text-xs font-semibold"
            >
              Next
            </Link>
          ) : (
            <span />
          )}
        </nav>
      ) : null}
    </div>
  );
}
function LeadContactStatusSelect({ row }: { row: LeadListRow }) {
  const router = useRouter();
  const [status, setStatus] = useState(row.status);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setStatus(row.status), [row.status]);

  function updateStatus(nextStatus: LeadContactStatus) {
    if (pending || nextStatus === status) return;
    const previousStatus = status;
    setStatus(nextStatus);
    setError(null);
    startTransition(async () => {
      try {
        const result = await moveLeadContactStatus({
          leadId: row.id,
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
    <div
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => event.stopPropagation()}
    >
      <select
        aria-label={`Status for ${row.name}`}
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

function PhoneCell({ row }: { row: LeadListRow }) {
  if (!row.whatsapp || row.whatsapp === row.phone) {
    return row.phone;
  }
  return (
    <span>
      {row.phone}
      <span className="mt-0.5 block text-[0.7rem] text-[var(--desk-ink-muted)]">
        WA {row.whatsapp}
      </span>
    </span>
  );
}
function SortHeader({
  href,
  active,
  label,
}: {
  href: string;
  active: boolean;
  label: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "desk-focus rounded-[var(--desk-radius)]",
        active ? "text-[var(--desk-accent)]" : "text-[var(--desk-ink-muted)]",
      )}
      aria-current={active ? "true" : undefined}
    >
      {label}
      {active ? <span className="sr-only">, sorted</span> : null}
    </Link>
  );
}
