"use client";

import { useEffect, useState } from "react";

type ThemeResponse = {
  activeTheme?: string;
  greeting?: string;
};

export default function SeasonalTheme() {
  const [greeting, setGreeting] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/seasonal-theme", { cache: "no-store" })
      .then((response) => response.ok ? response.json() as Promise<ThemeResponse> : null)
      .then((settings) => {
        if (!active || !settings) return;
        const allowed = ["normal", "christmas", "easter", "new-year", "halloween", "ramadan", "eid"];
        const theme = allowed.includes(settings.activeTheme ?? "") ? settings.activeTheme! : "normal";
        document.body.dataset.seasonalTheme = theme;
        setGreeting(settings.greeting ?? "");
      })
      .catch(() => {
        if (active) document.body.dataset.seasonalTheme = "normal";
      });
    return () => { active = false; };
  }, []);

  if (!greeting) return null;
  return <div className="seasonal-greeting" role="status">{greeting}</div>;
}
