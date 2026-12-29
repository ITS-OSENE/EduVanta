"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

type NavigationItem = {
  id: string;
  label: string;
  href: string;
  homeHref?: string;
};

export default function MobileMenu({
  navigation,
  activePage,
}: {
  navigation: NavigationItem[];
  activePage: string;
}) {
  const [open, setOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [installMessage, setInstallMessage] = useState("");
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    setIsInstalled(
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true
    );

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
      setInstallMessage("EduVanta has been added to your home screen.");
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // EduVanta remains usable if service-worker registration is unavailable.
      });
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function handleInstall() {
    if (isInstalled) {
      setInstallMessage("EduVanta is already installed on this phone.");
      return;
    }
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      setInstallMessage(
        choice.outcome === "accepted"
          ? "Follow your phone's prompt to finish installing EduVanta."
          : "Installation was cancelled. You can try again whenever you are ready."
      );
      setInstallPrompt(null);
      return;
    }

    const isAppleMobile = /iPhone|iPad|iPod/i.test(navigator.userAgent);
    setInstallMessage(
      isAppleMobile
        ? 'On your iPhone or iPad, open this site in Safari, tap Share, then choose "Add to Home Screen".'
        : 'If your phone does not show an install prompt, open EduVanta in Chrome, tap the three dots, then choose "Install app" or "Add to Home screen".'
    );
  }

  return (
    <div className="mobile-menu">
      <button
        type="button"
        className="mobile-menu-trigger"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={open}
        aria-controls="mobile-navigation-panel"
        onClick={() => setOpen((value) => !value)}
      >
        <span className={open ? "mobile-menu-icon is-open" : "mobile-menu-icon"} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span>{open ? "Close" : "Menu"}</span>
      </button>
      {open && (
        <nav id="mobile-navigation-panel" className="mobile-menu-panel" aria-label="Mobile navigation">
          <p className="mobile-menu-heading">Explore EduVanta</p>
          {navigation.map((item) => (
            <Link
              key={item.id}
              href={activePage === "home" && item.homeHref ? item.homeHref : item.href}
              aria-current={activePage === item.id ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              <span>{item.label}</span>
              <span aria-hidden="true">↗</span>
            </Link>
          ))}
          <button
            type="button"
            onClick={handleInstall}
            className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#c99a55]/50 bg-[#5b1730] px-4 py-3 text-left font-semibold text-[#fff4df] transition hover:bg-[#76213f]"
          >
            <span className="flex items-center gap-3">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3v12m-5-5 5 5 5-5M5 17v3h14v-3" />
              </svg>
              {isInstalled ? "EduVanta app installed" : "Download / Install EduVanta"}
            </span>
            <span aria-hidden="true">↓</span>
          </button>
          {installMessage && <p role="status" className="px-2 text-xs leading-relaxed text-[#fff4df]">{installMessage}</p>}
          <p className="mobile-menu-footnote">Learn. Grow. Excel.</p>
        </nav>
      )}
    </div>
  );
}
