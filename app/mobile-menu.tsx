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
    const standalone = window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    setIsInstalled(standalone);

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
        // Installation guidance remains available if service-worker registration fails.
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
      try {
        await installPrompt.prompt();
        const choice = await installPrompt.userChoice;
        setInstallMessage(
          choice.outcome === "accepted"
            ? "Follow your phone's confirmation to finish installing EduVanta."
            : "Installation was cancelled. You can try again from this menu."
        );
      } catch {
        setInstallMessage("Use your browser's menu and choose Install app or Add to Home Screen.");
      } finally {
        setInstallPrompt(null);
      }
      return;
    }

    const agent = navigator.userAgent;
    const isIOS = /iPhone|iPad|iPod/i.test(agent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isSamsungBrowser = /SamsungBrowser/i.test(agent);
    const isAndroid = /Android/i.test(agent);

    if (isIOS) {
      setInstallMessage("On this iPhone or iPad: tap the Share icon in your browser, choose Add to Home Screen, then tap Add. If you are using Chrome, open the Share menu first.");
    } else if (isSamsungBrowser) {
      setInstallMessage("In Samsung Internet, tap the Menu (☰) button, choose Add page to, then select Home screen.");
    } else if (isAndroid) {
      setInstallMessage("In Chrome, tap ⋮ at the top-right and choose Install app. If that is not shown, choose Add to Home screen. In another Android browser, open its menu and look for Install or Add to Home screen.");
    } else {
      setInstallMessage("Open your browser's menu and choose Install app or Add to Home Screen, if your browser offers it.");
    }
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
          {installMessage && <p role="status" aria-live="polite" className="mx-1 rounded-lg border border-[#e6d7c2] bg-[#fffaf5] px-3 py-3 text-xs leading-relaxed text-[#4b2834] shadow-sm">{installMessage}</p>}
          <p className="mobile-menu-footnote">Learn. Grow. Excel.</p>
        </nav>
      )}
    </div>
  );
}
