import { neon } from "@neondatabase/serverless";
import { NextResponse } from "next/server";
import { auth } from "@/auth";

export const dynamic = "force-dynamic";

const ADMIN_EMAIL = "eduvanta03@gmail.com";
const themes = ["normal", "christmas", "easter", "new-year", "halloween", "ramadan", "eid"] as const;
type Theme = (typeof themes)[number];

function easterSunday(year: number) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(year, month - 1, day));
}

function automaticTheme(now: Date): Theme {
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth() + 1;
  const day = now.getUTCDate();

  if ((month === 12 && day >= 15) || (month === 1 && day <= 5)) {
    return month === 1 || day >= 28 ? "new-year" : "christmas";
  }
  if (month === 10 && day >= 20 || month === 11 && day === 1) return "halloween";

  const easter = easterSunday(year);
  const start = new Date(easter);
  start.setUTCDate(start.getUTCDate() - 3);
  const end = new Date(easter);
  end.setUTCDate(end.getUTCDate() + 1);
  if (now >= start && now <= end) return "easter";

  return "normal";
}

function isTheme(value: unknown): value is Theme {
  return typeof value === "string" && themes.includes(value as Theme);
}

function getSql() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not configured.");
  return neon(connectionString);
}

export async function GET() {
  try {
    const sql = getSql();
    const rows = await sql`SELECT enabled, theme, mode, starts_at, ends_at, greeting
      FROM public.site_theme_settings WHERE id = 1 LIMIT 1`;
    const row = rows[0] as {
      enabled: boolean; theme: Theme; mode: string;
      starts_at: string | null; ends_at: string | null; greeting: string | null;
    } | undefined;

    if (!row) {
      return NextResponse.json({ enabled: false, theme: "normal", activeTheme: "normal", mode: "automatic", startsAt: "", endsAt: "", greeting: "" });
    }

    const now = new Date();
    const startsAt = row.starts_at ? new Date(row.starts_at) : null;
    const endsAt = row.ends_at ? new Date(row.ends_at) : null;
    const withinSchedule = (!startsAt || now >= startsAt) && (!endsAt || now <= endsAt);
    const activeTheme: Theme = !row.enabled || !withinSchedule
      ? "normal"
      : row.mode === "automatic" ? automaticTheme(now) : row.theme;

    return NextResponse.json({
      enabled: row.enabled,
      theme: row.theme,
      activeTheme,
      mode: row.mode,
      startsAt: row.starts_at ?? "",
      endsAt: row.ends_at ?? "",
      greeting: row.enabled && withinSchedule ? (row.greeting ?? "") : "",
    });
  } catch (error) {
    console.error("Seasonal theme read failed:", error);
    return NextResponse.json({ error: "Seasonal settings are temporarily unavailable." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const session = await auth();
  if (session?.user?.email?.trim().toLowerCase() !== ADMIN_EMAIL) {
    return NextResponse.json({ error: "You are not authorised to manage seasonal themes." }, { status: 403 });
  }

  try {
    const body = await request.json() as Record<string, unknown>;
    const enabled = body.enabled === true;
    const theme = isTheme(body.theme) ? body.theme : null;
    const mode = body.mode === "manual" || body.mode === "automatic" ? body.mode : null;
    const greeting = typeof body.greeting === "string" ? body.greeting.trim().slice(0, 120) : "";
    const startsAt = typeof body.startsAt === "string" && body.startsAt ? new Date(body.startsAt) : null;
    const endsAt = typeof body.endsAt === "string" && body.endsAt ? new Date(body.endsAt) : null;

    if (!theme || !mode || (startsAt && Number.isNaN(startsAt.getTime())) || (endsAt && Number.isNaN(endsAt.getTime()))) {
      return NextResponse.json({ error: "Please choose a valid theme, mode and schedule." }, { status: 400 });
    }
    if (startsAt && endsAt && startsAt >= endsAt) {
      return NextResponse.json({ error: "The end date must be after the start date." }, { status: 400 });
    }

    const sql = getSql();
    await sql`INSERT INTO public.site_theme_settings
      (id, enabled, theme, mode, starts_at, ends_at, greeting, updated_at)
      VALUES (1, ${enabled}, ${theme}, ${mode}, ${startsAt}, ${endsAt}, ${greeting}, now())
      ON CONFLICT (id) DO UPDATE SET
        enabled = EXCLUDED.enabled,
        theme = EXCLUDED.theme,
        mode = EXCLUDED.mode,
        starts_at = EXCLUDED.starts_at,
        ends_at = EXCLUDED.ends_at,
        greeting = EXCLUDED.greeting,
        updated_at = now()`;

    return NextResponse.json({ saved: true });
  } catch (error) {
    console.error("Seasonal theme save failed:", error);
    return NextResponse.json({ error: "Could not save seasonal settings. Please try again." }, { status: 503 });
  }
}
