-- Undo File open inferred solely from submission by migration 0024.
-- Preserve processing-stage leads and any recorded staff contact/file decision.
UPDATE leads l SET contact_status = l.status
WHERE l.contact_status = 'file_open'
  AND l.status IN ('new', 'contacted', 'not_connected', 'not_interested')
  AND l.assessment_status <> 'FILE_OPENED'
  AND EXISTS (
    SELECT 1 FROM applications a
    WHERE a.lead_id = l.id AND a.submitted_at IS NOT NULL
  )
  AND NOT EXISTS (
    SELECT 1 FROM lead_activity h
    WHERE h.lead_id = l.id
      AND (h.type = 'lead_status_change'
        OR h.content LIKE 'Assessment status: FILE_OPENED.%')
  );
