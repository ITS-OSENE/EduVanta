"use client";

import { useEffect, useState } from "react";

type Holiday = { key: string; title: string; message: (name: string) => string; date: string };

function easterSunday(year: number) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function dateKey(date: Date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}
function offsetDate(date: Date, days: number) { const result = new Date(date); result.setDate(result.getDate() + days); return result; }
function nthWeekday(year: number, month: number, weekday: number, nth: number) {
  const first = new Date(year, month, 1);
  return new Date(year, month, 1 + ((weekday - first.getDay() + 7) % 7) + (nth - 1) * 7);
}
function holidaysFor(year: number): Holiday[] {
  const easter = easterSunday(year);
  const fixed = (month: number, day: number) => new Date(year, month - 1, day);
  const events: Holiday[] = [
    { key: "new-year", title: "Happy New Year!", message: n => `Happy New Year, ${n}! Wishing you a year filled with growth, discovery and achievement.`, date: dateKey(fixed(1, 1)) },
    { key: "valentines", title: "Happy Valentine’s Day!", message: n => `Warm wishes to you, ${n}. May your day be filled with kindness, friendship and care.`, date: dateKey(fixed(2, 14)) },
    { key: "womens-day", title: "Happy International Women’s Day!", message: n => `Today we celebrate the achievements and contributions of women. Keep learning and making a difference, ${n}!`, date: dateKey(fixed(3, 8)) },
    { key: "good-friday", title: "A peaceful Good Friday", message: n => `Wishing you, ${n}, a peaceful Good Friday and a time for reflection.`, date: dateKey(offsetDate(easter, -2)) },
    { key: "easter-saturday", title: "Blessed Easter Saturday", message: n => `Warm wishes to you, ${n}, this Easter Saturday.`, date: dateKey(offsetDate(easter, -1)) },
    { key: "easter-sunday", title: "Happy Easter Sunday!", message: n => `Happy Easter, ${n}! May this day bring hope, peace and renewed joy.`, date: dateKey(easter) },
    { key: "mothers-day", title: "Happy Mothering Sunday!", message: n => `Happy Mothering Sunday, ${n}! Wishing you and the mothers and mother figures in your life a beautiful day.`, date: dateKey(offsetDate(easter, -21)) },
    { key: "workers-day", title: "Happy Workers’ Day!", message: n => `Happy Workers’ Day, ${n}! We celebrate the dedication and effort that help our communities grow.`, date: dateKey(fixed(5, 1)) },
    { key: "childrens-day-ng", title: "Happy Children’s Day!", message: n => `Happy Children’s Day, ${n}! Keep being curious, creative and eager to learn.`, date: dateKey(fixed(5, 27)) },
    { key: "democracy-day-ng", title: "Happy Democracy Day!", message: n => `Happy Democracy Day, ${n}. May we keep building a thoughtful, fair and hopeful future.`, date: dateKey(fixed(6, 12)) },
    { key: "fathers-day", title: "Happy Father’s Day!", message: n => `Happy Father’s Day, ${n}! Wishing you and the fathers and father figures in your life a lovely day.`, date: dateKey(nthWeekday(year, 5, 0, 3)) },
    { key: "independence-ng", title: "Happy Independence Day, Nigeria!", message: n => `Happy Independence Day, ${n}! Wishing Nigeria and its people a peaceful and promising future.`, date: dateKey(fixed(10, 1)) },
    { key: "teachers-day", title: "Happy World Teachers’ Day!", message: n => `Happy World Teachers’ Day, ${n}! Today we appreciate the teachers who inspire learning and possibility.`, date: dateKey(fixed(10, 5)) },
    { key: "christmas-eve", title: "Warm Christmas Eve wishes", message: n => `Wishing you, ${n}, a peaceful Christmas Eve filled with warmth and kindness.`, date: dateKey(fixed(12, 24)) },
    { key: "christmas", title: "Merry Christmas!", message: n => `Merry Christmas, ${n}! Wishing you and your loved ones peace, joy and a wonderful celebration.`, date: dateKey(fixed(12, 25)) },
    { key: "boxing-day", title: "Happy Boxing Day!", message: n => `Happy Boxing Day, ${n}! We hope you enjoy a restful and joyful holiday.`, date: dateKey(fixed(12, 26)) },
  ];
  return events;
}

export default function HolidayGreeting({ displayName }: { displayName: string }) {
  const [holiday, setHoliday] = useState<Holiday | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const today = dateKey(new Date());
    const todaysHoliday = holidaysFor(new Date().getFullYear()).find(event => event.date === today);
    if (!todaysHoliday) return;
    setHoliday(todaysHoliday);
    try {
      const seen = window.localStorage.getItem("eduvanta-holiday-" + todaysHoliday.key);
      if (!seen) setVisible(true);
    } catch { setVisible(true); }
  }, []);

  function dismiss() {
    if (holiday) {
      try { window.localStorage.setItem("eduvanta-holiday-" + holiday.key, "shown"); } catch { /* storage may be unavailable */ }
    }
    setVisible(false);
  }

  if (!holiday || !visible) return null;
  const name = displayName.trim().split(/\\s+/)[0] || "Student";
  return (
    <div className="ev-holiday-backdrop" role="presentation" onClick={dismiss}>
      <section className="ev-holiday-dialog" role="dialog" aria-modal="true" aria-labelledby="ev-holiday-title" onClick={event => event.stopPropagation()}>
        <button className="ev-holiday-close" type="button" aria-label="Close greeting" onClick={dismiss}>×</button>
        <span className="ev-holiday-kicker">A LITTLE EDUVANTA CELEBRATION</span>
        <span className="ev-holiday-star" aria-hidden="true">✦</span>
        <h2 id="ev-holiday-title">{holiday.title}</h2>
        <p>{holiday.message(name)}</p>
        <button className="ev-holiday-button" type="button" onClick={dismiss}>Thank you</button>
        <span className="ev-holiday-signoff">LEARN. GROW. EXCEL.</span>
      </section>
    </div>
  );
}
