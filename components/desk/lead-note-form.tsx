"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import { addLeadNote } from "@/app/admin/leads/actions";
import type { LeadActivityItem } from "@/lib/leads/activity-types";

type LeadNoteFormProps = {
  leadId: string;
  onSaved?: (activity: LeadActivityItem) => void;
};

export function LeadNoteForm({ leadId, onSaved }: LeadNoteFormProps) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [shareWithStudent, setShareWithStudent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = note.trim();
    if (!content || saving) return;

    setSaving(true);
    setError(null);
    setSaved(false);

    try {
      const result = await addLeadNote({
        leadId,
        content,
        isVisibleToStudent: shareWithStudent,
      });

      if (!result.ok) {
        setError(result.message);
        return;
      }

      setNote("");
      setShareWithStudent(false);
      setSaved(true);
      onSaved?.(result.activity);
      router.refresh();
    } catch {
      setError("The note could not be saved. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-2" aria-busy={saving}>
      <label className="block text-[0.68rem] font-semibold tracking-[0.06em] text-[var(--desk-ink-muted)] uppercase">
        Add note
        <textarea
          value={note}
          onChange={(event) => {
            setNote(event.target.value);
            setSaved(false);
          }}
          rows={3}
          maxLength={4000}
          required
          disabled={saving}
          placeholder="Add a counselling note to this student's profile."
          className="desk-focus mt-1 w-full resize-y rounded-[var(--desk-radius)] border border-[var(--desk-line)] bg-[var(--desk-bg)] px-2 py-1.5 text-sm font-normal text-[var(--desk-ink)] normal-case"
        />
      </label>
      <label className="flex items-start gap-2 text-xs leading-5 text-[var(--desk-ink)]">
        <input
          type="checkbox"
          className="desk-focus mt-0.5 size-3.5 rounded-[0.2rem] border-[var(--desk-line)]"
          checked={shareWithStudent}
          disabled={saving}
          onChange={(event) => setShareWithStudent(event.target.checked)}
        />
        <span>
          Share on the student&apos;s dashboard
          <span className="mt-0.5 block text-[var(--desk-ink-muted)]">
            Stays internal unless you tick this.
          </span>
        </span>
      </label>
      <button
        type="submit"
        disabled={saving || note.trim().length === 0}
        className="desk-focus desk-press inline-flex h-8 items-center rounded-[var(--desk-radius)] border border-[var(--desk-line)] bg-[var(--desk-bg)] px-2.5 text-xs font-semibold disabled:opacity-50"
      >
        {saving ? "Saving…" : "Save note"}
      </button>
      {error ? (
        <p role="alert" className="text-sm text-[var(--desk-warn)]">
          {error}
        </p>
      ) : null}
      {saved ? (
        <p role="status" className="text-sm text-[var(--desk-ink-muted)]">
          Note saved to the student&apos;s profile.
        </p>
      ) : null}
    </form>
  );
}
