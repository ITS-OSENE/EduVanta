"use client";

import { useEffect, useState } from "react";

const themeOptions = [
  ["normal", "Normal EduVanta"],
  ["christmas", "Christmas"],
  ["easter", "Easter"],
  ["new-year", "New Year"],
  ["halloween", "Halloween"],
  ["ramadan", "Ramadan"],
  ["eid", "Eid celebration"],
] as const;

type Settings = {
  enabled: boolean;
  theme: string;
  activeTheme: string;
  mode: "automatic" | "manual";
  startsAt: string;
  endsAt: string;
  greeting: string;
};

const defaults: Settings = {
  enabled: false, theme: "christmas", activeTheme: "normal",
  mode: "automatic", startsAt: "", endsAt: "", greeting: "",
};

function dateValue(value: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export default function SeasonalSettings() {
  const [settings, setSettings] = useState<Settings>(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/seasonal-theme", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load current settings.");
        const data = await response.json();
        setSettings({
          enabled: Boolean(data.enabled),
          theme: data.theme ?? defaults.theme,
          activeTheme: data.activeTheme ?? "normal",
          mode: data.mode === "manual" ? "manual" : "automatic",
          startsAt: dateValue(data.startsAt ?? ""),
          endsAt: dateValue(data.endsAt ?? ""),
          greeting: data.greeting ?? "",
        });
      })
      .catch(() => setMessage("Could not load settings. Refresh the page to try again."))
      .finally(() => setLoading(false));
  }, []);

  function update<K extends keyof Settings>(key: K, value: Settings[K]) {
    setSettings((current) => ({ ...current, [key]: value }));
  }

  async function save() {
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/seasonal-theme", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled: settings.enabled,
          theme: settings.theme,
          mode: settings.mode,
          startsAt: settings.startsAt ? new Date(settings.startsAt).toISOString() : "",
          endsAt: settings.endsAt ? new Date(settings.endsAt).toISOString() : "",
          greeting: settings.greeting,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not save settings.");
      setMessage("Website seasonal settings saved. The app icon changes automatically by calendar.");
      window.dispatchEvent(new Event("eduvanta-seasonal-settings-updated"));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save settings.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="seasonal-admin-status">Loading seasonal settings…</p>;

  return (
    <section className="seasonal-settings-card">
      <div className="seasonal-settings-heading">
        <div>
          <span className="seasonal-admin-eyebrow">WEBSITE SEASONAL STYLING</span>
          <h2>Manage website celebrations</h2>
        </div>
        <span className={settings.enabled ? "seasonal-state seasonal-state-on" : "seasonal-state"}>
          {settings.enabled ? "Enabled" : "Off"}
        </span>
      </div>

      <label className="seasonal-toggle-row">
        <span><strong>Enable seasonal website styling</strong><small>Control seasonal colours and the optional greeting banner on the website. The app icon is automatic and is not controlled here.</small></span>
        <input type="checkbox" checked={settings.enabled} onChange={(event) => update("enabled", event.target.checked)} />
      </label>

      <div className="seasonal-form-grid">
        <label>
          <span>Website celebration</span>
          <select value={settings.theme} onChange={(event) => update("theme", event.target.value)}>
            {themeOptions.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
          </select>
        </label>
        <label>
          <span>Website activation</span>
          <select value={settings.mode} onChange={(event) => update("mode", event.target.value as Settings["mode"])}>
            <option value="automatic">Automatic calendar</option>
            <option value="manual">Manual / scheduled</option>
          </select>
        </label>
        <label>
          <span>Start date and time (optional)</span>
          <input type="datetime-local" value={settings.startsAt} onChange={(event) => update("startsAt", event.target.value)} />
        </label>
        <label>
          <span>End date and time (optional)</span>
          <input type="datetime-local" value={settings.endsAt} onChange={(event) => update("endsAt", event.target.value)} />
        </label>
      </div>

      <label className="seasonal-greeting-field">
        <span>Optional student greeting</span>
        <input maxLength={120} value={settings.greeting} onChange={(event) => update("greeting", event.target.value)} placeholder="e.g. Wishing our learning community a joyful season." />
        <small>Keep the message welcoming. Leave blank if you do not want a greeting banner.</small>
      </label>

      <div className="seasonal-preview">
        <span className="seasonal-admin-eyebrow">WEBSITE STYLE PREVIEW</span>
        <div className="seasonal-preview-card" data-seasonal-theme={settings.theme}>
          <strong>EduVanta.</strong>
          <span>{settings.greeting || "Knowledge shapes the future."}</span>
          <small>{themeOptions.find(([value]) => value === settings.theme)?.[1]} website styling</small>
        </div>
        <p>The installed app icon follows the calendar automatically. It changes for each supported celebration and returns to the normal EduVanta graduation-cap icon when the celebration period ends. No admin action is needed.</p>
      </div>

      {settings.mode === "automatic" && (
        <p className="seasonal-admin-note">Website automatic mode recognises New Year, Easter, Halloween and Christmas. Ramadan and Eid dates for the app icon are estimated using the Umm al-Qura lunar calendar and may differ slightly from local moon-sighting announcements.</p>
      )}
      <div className="seasonal-save-row">
        <button type="button" onClick={save} disabled={saving}>{saving ? "Saving…" : "Save website seasonal settings"}</button>
        {message && <p role="status">{message}</p>}
      </div>
    </section>
  );
}
