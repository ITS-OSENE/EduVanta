"use client";

import { useEffect, useState } from "react";

type Holiday = {
  id: string;
  title: string;
  message: string;
};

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
  return new Date(year, month - 1, day);
}

function nthWeekdayOfMonth(year: number, month: number, weekday: number, occurrence: number) {
  const first = new Date(year, month, 1).getDay();
  return 1 + ((weekday - first + 7) % 7) + (occurrence - 1) * 7;
}

function holidayForToday(date: Date): Holiday | null {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  const easter = easterSunday(year);
  const daysFromEaster = Math.round(
    (new Date(year, month, day).getTime() - easter.getTime()) / 86400000,
  );
  const events: Record<string, Holiday> = {
    "0-1": { id: "new-year", title: "Happy New Year!", message: "A fresh year brings fresh opportunities. May this be a year of learning, growth and achievement." },
    "2-8": { id: "international-womens-day", title: "Happy International Women's Day!", message: "Today we celebrate the contributions, strength and achievements of women everywhere." },
    "4-27": { id: "nigeria-childrens-day", title: "Happy Children's Day!", message: "Celebrating the curiosity, creativity and promise of young minds." },
    "5-12": { id: "nigeria-democracy-day", title: "Happy Democracy Day, Nigeria!", message: "Wishing our community a thoughtful and peaceful Democracy Day." },
    "9-1": { id: "nigeria-independence-day", title: "Happy Independence Day, Nigeria!", message: "Celebrating Nigeria's heritage, resilience and bright possibilities." },
    "9-5": { id: "world-teachers-day", title: "Happy World Teachers' Day!", message: "Today we recognise the educators who inspire curiosity and make learning possible." },
    "11-25": { id: "christmas", title: "Merry Christmas!", message: "May your day be filled with peace, kindness and joyful moments with the people who matter to you." },
    "11-26": { id: "boxing-day", title: "Happy Boxing Day!", message: "Wishing you a restful day and a little time to recharge." },
  };

  if (daysFromEaster === -2) return { id: "good-friday", title: "Have a blessed Good Friday.", message: "Wishing you a peaceful day of reflection, hope and kindness." };
  if (daysFromEaster === -1) return { id: "easter-saturday", title: "Have a peaceful Easter Saturday.", message: "May today bring you quiet moments and renewed hope." };
  if (daysFromEaster === 0) return { id: "easter-sunday", title: "Happy Easter Sunday!", message: "Wishing you and your loved ones joy, hope and new beginnings." };
  if (daysFromEaster === 1) return { id: "easter-monday", title: "Happy Easter Monday!", message: "May the new week bring fresh energy and opportunities." };

  if (month === 4 && day === nthWeekdayOfMonth(year, 4, 0, 2)) {
    return { id: "mothers-day", title: "Happy Mother's Day!", message: "Wishing you and the mothers and mother figures in your life a beautiful day filled with appreciation." };
  }
  if (month === 5 && day === nthWeekdayOfMonth(year, 5, 0, 3)) {
    return { id: "fathers-day", title: "Happy Father's Day!", message: "Wishing the fathers and father figures in your life a wonderful day of appreciation." };
  }
  return events[`${month}-${day}`] ?? null;
}

export default function HolidayGreetings({ firstName }: { firstName: string }) {
  const [holiday, setHoliday] = useState<Holiday | null>(null);

  useEffect(() => {
    const today = new Date();
    const event = holidayForToday(today);
    if (!event) return;
    const storageKey = `eduvanta-holiday-${today.getFullYear()}-${event.id}`;
    if (window.localStorage.getItem(storageKey) === "shown") return;
    setHoliday(event);
    window.localStorage.setItem(storageKey, "shown");
  }, []);

  if (!holiday) return null;

  return (
    <div className="ev-holiday-backdrop" role="presentation">
      <section className="ev-holiday-dialog" role="dialog" aria-modal="true" aria-labelledby="ev-holiday-title">
        <div className="ev-holiday-ornament" aria-hidden="true">✦</div>
        <p className="ev-holiday-kicker">A SPECIAL MOMENT FROM EDUVANTA</p>
        <h2 id="ev-holiday-title">{holiday.title}</h2>
        <p className="ev-holiday-personal">Dear {firstName || "Student"},</p>
        <p className="ev-holiday-message">{holiday.message}</p>
        <p className="ev-holiday-signoff">With warm wishes,<br /><strong>The EduVanta Team</strong></p>
        <button className="ev-holiday-dismiss" onClick={() => setHoliday(null)} type="button">Continue to EduVanta <span aria-hidden="true">→</span></button>
      </section>
    </div>
  );
}
