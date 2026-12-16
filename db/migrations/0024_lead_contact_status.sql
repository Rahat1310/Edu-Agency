ALTER TABLE "leads" ADD COLUMN "contact_status" text DEFAULT 'new' NOT NULL;--> statement-breakpoint
UPDATE "leads" l SET "contact_status" = CASE
  WHEN l.status IN ('not_connected', 'not_interested') THEN l.status
  WHEN l.status IN ('documents', 'applied', 'offer', 'visa', 'departed')
    OR l.assessment_status = 'FILE_OPENED'
    OR EXISTS (SELECT 1 FROM applications a WHERE a.lead_id = l.id AND a.submitted_at IS NOT NULL)
    THEN 'file_open'
  WHEN l.status IN ('new', 'contacted', 'not_connected', 'not_interested') THEN l.status
  ELSE 'new'
END;--> statement-breakpoint
CREATE INDEX "leads_contact_status_created_at_idx" ON "leads" USING btree ("contact_status","created_at");
