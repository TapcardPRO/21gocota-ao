CREATE TABLE IF NOT EXISTS public.site_visual_edits (
  slug text PRIMARY KEY,
  edits jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_by text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
