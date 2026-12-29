import { neon } from "@neondatabase/serverless";

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    "Production student-notes migration requires DIRECT_URL or DATABASE_URL.",
  );
}

const sql = neon(connectionString);

// Keep this production migration narrowly scoped and safe to run more than once.
// The existing production authentication tables are managed by the live app;
// do not replay the historical baseline migration against them.
await sql`CREATE TABLE IF NOT EXISTS public.student_note (
  id text PRIMARY KEY NOT NULL,
  "userId" text NOT NULL,
  title varchar(180) DEFAULT 'Untitled note' NOT NULL,
  content text DEFAULT '' NOT NULL,
  drawing text DEFAULT '[]' NOT NULL,
  "createdAt" timestamp DEFAULT now() NOT NULL,
  "updatedAt" timestamp DEFAULT now() NOT NULL
)`;

await sql`DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'student_note_userId_user_id_fk'
      AND conrelid = 'public.student_note'::regclass
  ) THEN
    ALTER TABLE public.student_note
      ADD CONSTRAINT student_note_userId_user_id_fk
      FOREIGN KEY ("userId")
      REFERENCES public."user"("id")
      ON DELETE CASCADE
      ON UPDATE NO ACTION;
  END IF;
END
$$`;

await sql`CREATE INDEX IF NOT EXISTS student_note_userId_updatedAt_idx
  ON public.student_note USING btree ("userId", "updatedAt")`;

console.log("Production student-notes schema is ready.");
