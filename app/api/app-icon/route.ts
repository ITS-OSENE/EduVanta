import { neon } from "@neondatabase/serverless";
import { NextResponse } from "next/server";

// Keep this route runtime-rendered for the seasonal manifest icon.
export const instant = false;

type Theme = "normal" | "christmas" | "easter" | "new-year" | "halloween" | "ramadan" | "eid";
const validThemes: Theme[] = ["normal", "christmas", "easter", "new-year", "halloween", "ramadan", "eid"];

function easterSunday(year: number) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(year, month - 1, day));
}

function automaticTheme(now: Date): Theme {
  const year = now.getUTCFullYear(), month = now.getUTCMonth() + 1, day = now.getUTCDate();
  if (month === 12 && day >= 15) return "christmas";
  if (month === 1 && day <= 5) return "new-year";
  if ((month === 10 && day >= 20) || (month === 11 && day === 1)) return "halloween";
  const easter = easterSunday(year);
  const start = new Date(easter), end = new Date(easter);
  start.setUTCDate(start.getUTCDate() - 3);
  end.setUTCDate(end.getUTCDate() + 1);
  return now >= start && now <= end ? "easter" : "normal";
}

function svg(theme: Exclude<Theme, "normal">) {
  const accents: Record<Exclude<Theme, "normal">, { color: string; detail: string }> = {
    christmas: { color: "#c92d3b", detail: '<path d="M70 8l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#f6d36b"/>' },
    easter: { color: "#9b75c9", detail: '<ellipse cx="77" cy="20" rx="7" ry="9" fill="#f3d9a4"/><path d="M77 12v16" stroke="#9b75c9" stroke-width="2"/>' },
    "new-year": { color: "#c59a35", detail: '<path d="M70 8l2 8 8 2-8 2-2 8-2-8-8-2 8-2z" fill="#fff0a8"/>' },
    halloween: { color: "#e87524", detail: '<path d="M76 12c-8 0-11 7-9 13 3-2 5-2 8 0 3-2 5-2 8 0 2-6-1-13-7-13z" fill="#f5b34c"/>' },
    ramadan: { color: "#d3b45f", detail: '<path d="M76 10a10 10 0 1 0 9 15 9 9 0 0 1-9-15z" fill="#f3d98c"/><circle cx="84" cy="11" r="2" fill="#fff0b0"/>' },
    eid: { color: "#3b9b83", detail: '<path d="M77 8l2 7 7 2-7 2-2 7-2-7-7-2 7-2z" fill="#f2d77a"/>' },
  };
  const accent = accents[theme];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="#2688f7"/><circle cx="50" cy="50" r="35" fill="#ffffff"/><path d="M22 43L50 29l28 14-28 14z" fill="#243c63"/><path d="M34 51v13c9 7 23 7 32 0V51L50 60z" fill="#d9a441"/><path d="M77 43v17" stroke="#243c63" stroke-width="3" stroke-linecap="round"/><circle cx="77" cy="62" r="3" fill="#243c63"/><circle cx="76" cy="19" r="15" fill="${accent.color}" stroke="#fff" stroke-width="2"/>${accent.detail}</svg>`;
}

export async function GET() {
  try {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL is not configured.");
    const sql = neon(connectionString);
    const rows = await sql`SELECT enabled, theme, mode, starts_at, ends_at FROM public.site_theme_settings WHERE id = 1 LIMIT 1`;
    const row = rows[0] as { enabled: boolean; theme: string; mode: string; starts_at: string | null; ends_at: string | null } | undefined;
    if (!row || !row.enabled) return NextResponse.redirect(new URL("/graduation.png", process.env.NEXT_PUBLIC_SITE_URL || "https://edu-vanta-sigma.vercel.app"), 302);

    const now = new Date();
    const startsAt = row.starts_at ? new Date(row.starts_at) : null;
    const endsAt = row.ends_at ? new Date(row.ends_at) : null;
    if ((startsAt && now < startsAt) || (endsAt && now > endsAt)) {
      return NextResponse.redirect(new URL("/graduation.png", process.env.NEXT_PUBLIC_SITE_URL || "https://edu-vanta-sigma.vercel.app"), 302);
    }
    const selected = row.mode === "automatic" ? automaticTheme(now) : row.theme;
    const theme = validThemes.includes(selected as Theme) ? selected as Theme : "normal";
    if (theme === "normal") return NextResponse.redirect(new URL("/graduation.png", process.env.NEXT_PUBLIC_SITE_URL || "https://edu-vanta-sigma.vercel.app"), 302);
    return new NextResponse(svg(theme), {
      headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "no-store, max-age=0", "Content-Disposition": "inline" },
    });
  } catch (error) {
    console.error("Seasonal app icon generation failed:", error);
    return NextResponse.redirect(new URL("/graduation.png", process.env.NEXT_PUBLIC_SITE_URL || "https://edu-vanta-sigma.vercel.app"), 302);
  }
}
