ALTER TABLE consultants
  ADD COLUMN IF NOT EXISTS hero_media_type text
    CHECK (hero_media_type IS NULL OR hero_media_type IN ('image','video')),
  ADD COLUMN IF NOT EXISTS hero_media_url text;
