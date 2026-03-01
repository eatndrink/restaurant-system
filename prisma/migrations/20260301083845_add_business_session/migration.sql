-- NOTE:
-- This migration was generated as a follow-up FK adjustment for business_sessions.closedById.
-- In some environments, its timestamp sorts before the migration that creates business_sessions,
-- so this file must be safe on a clean database/shadow database.
DO $$
BEGIN
  IF to_regclass('public.business_sessions') IS NOT NULL THEN
    ALTER TABLE "business_sessions"
      DROP CONSTRAINT IF EXISTS "business_sessions_closedById_fkey";

    ALTER TABLE "business_sessions"
      ADD CONSTRAINT "business_sessions_closedById_fkey"
      FOREIGN KEY ("closedById")
      REFERENCES "user_profiles"("id")
      ON DELETE SET NULL
      ON UPDATE CASCADE;
  END IF;
END $$;
