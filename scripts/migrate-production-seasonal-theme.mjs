import { neon } from "@neondatabase/serverless";

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("Production seasonal-theme migration requires DIRECT_URL or DATABASE_URL.");
}

const sql = neon(connectionString);

// A single global row controls the seasonal presentation for the whole site.
// This table is independent of student accounts, notes, courses and learning data.
await sql`CREATE TABLE IF NOT EXISTS public.site_theme_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  enabled boolean NOT NULL DEFAULT false,
  theme text NOT NULL DEFAULT 'normal',
  mode text NOT NULL DEFAULT 'automatic',
  starts_at timestamptz,
  ends_at timestamptz,
  greeting varchar(120) NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
)`;

console.log("Production seasonal-theme settings table is ready.");
