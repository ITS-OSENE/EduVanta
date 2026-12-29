import { NextResponse } from "next/server";

// The icon is selected from the calendar on every request. No admin action,
// database setting, or manual override is required.
export const instant = false;

type Theme = "normal" | "christmas" | "easter" | "new-year" | "halloween" | "ramadan" | "eid";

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
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth() + 1;
  const day = now.getUTCDate();

  // New Year takes priority over the Christmas window at year-end.
  if ((month === 12 && day >= 27) || (month === 1 && day <= 5)) return "new-year";
  if (month === 12 && day >= 15 && day <= 26) return "christmas";
  if ((month === 10 && day >= 20) || (month === 11 && day === 1)) return "halloween";

  // Umm al-Qura provides an automatic lunar-calendar estimate for Ramadan
  // and both Eid periods. Local moon sightings can differ by about a day.
  try {
    const hijri = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
      month: "numeric",
      day: "numeric",
      timeZone: "UTC",
    }).formatToParts(now);
    const hijriMonth = Number(hijri.find((part) => part.type === "month")?.value);
    const hijriDay = Number(hijri.find((part) => part.type === "day")?.value);
    if (hijriMonth === 10 && hijriDay >= 1 && hijriDay <= 3) return "eid";
    if (hijriMonth === 12 && hijriDay >= 10 && hijriDay <= 13) return "eid";
    if (hijriMonth === 9) return "ramadan";
  } catch {
    // If the runtime lacks the lunar calendar, continue with Gregorian dates.
  }

  const easter = easterSunday(year);
  const start = new Date(easter);
  const end = new Date(easter);
  start.setUTCDate(start.getUTCDate() - 3);
  end.setUTCDate(end.getUTCDate() + 1);
  if (now >= start && now <= end) return "easter";

  return "normal";
}

function svg(theme: Exclude<Theme, "normal">) {
  const accents: Record<Exclude<Theme, "normal">, { color: string; detail: string }> = {
    christmas: { color: "#c92d3b", detail: '<path d="M438 55l12 28 28 12-28 12-12 28-12-28-28-12 28-12z" fill="#f6d36b"/>' },
    easter: { color: "#9b75c9", detail: '<ellipse cx="438" cy="96" rx="23" ry="30" fill="#f3d9a4"/><path d="M438 66v60" stroke="#9b75c9" stroke-width="7"/>' },
    "new-year": { color: "#c59a35", detail: '<path d="M438 55l9 30 30 9-30 9-9 30-9-30-30-9 30-9z" fill="#fff0a8"/>' },
    halloween: { color: "#e87524", detail: '<path d="M438 66c-30 0-41 26-33 48 11-7 19-7 33 0 14-7 22-7 33 0 8-22-3-48-33-48z" fill="#f5b34c"/>' },
    ramadan: { color: "#d3b45f", detail: '<path d="M438 62a34 34 0 1 0 31 51 31 31 0 0 1-31-51z" fill="#f3d98c"/><circle cx="467" cy="65" r="7" fill="#fff0b0"/>' },
    eid: { color: "#3b9b83", detail: '<path d="M438 55l9 30 30 9-30 9-9 30-9-30-30-9 30-9z" fill="#f2d77a"/>' },
  };
  const accent = accents[theme];
  // Keep the supplied EduVanta logo as the actual app icon; seasonal artwork
  // is a small badge layered over it rather than a replacement logo.
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="512" height="512" viewBox="0 0 512 512"><image href="/graduation.png" xlink:href="/graduation.png" width="512" height="512" preserveAspectRatio="xMidYMid meet"/><circle cx="438" cy="96" r="43" fill="${accent.color}" stroke="#fff" stroke-width="8"/>${accent.detail}</svg>`;
}

export async function GET() {
  const theme = automaticTheme(new Date());
  if (theme === "normal") {
    return NextResponse.redirect(new URL("/graduation.png", process.env.NEXT_PUBLIC_SITE_URL || "https://edu-vanta-sigma.vercel.app"), 302);
  }
  return new NextResponse(svg(theme), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "no-store, max-age=0, must-revalidate",
      "Content-Disposition": "inline",
    },
  });
}
