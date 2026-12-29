"use client";

import { useEffect, useState } from "react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

export default function InstallAppButton() {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [message, setMessage] = useState("");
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
      setMessage("EduVanta has been added to your home screen.");
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // The website remains usable if service-worker registration is unavailable.
      });
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function installApp() {
    if (isInstalled) {
      setMessage("EduVanta is already installed on this device.");
      return;
    }
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      setMessage(choice.outcome === "accepted"
        ? "EduVanta is being added to your home screen."
        : "Installation was cancelled. You can install it whenever you are ready.");
      setInstallPrompt(null);
      return;
    }
    const isAppleMobile = /iPhone|iPad|iPod/i.test(navigator.userAgent);
    setMessage(isAppleMobile
      ? 'To install: tap Share in Safari, then choose “Add to Home Screen”.'
      : 'If Install is not shown yet, open this site in Chrome, tap the three dots, then choose “Install app” or “Add to Home screen”.');
  }

  return (
    <div className="fixed bottom-5 left-4 z-[70] sm:bottom-6 sm:left-6">
      <button
        type="button"
        onClick={installApp}
        className="flex items-center gap-2 rounded-full bg-[#5b1730] px-4 py-3 text-sm font-semibold text-[#fff4df] shadow-xl ring-1 ring-white/20 transition hover:bg-[#76213f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c99a55]"
        aria-label={isInstalled ? "EduVanta is installed" : "Install EduVanta app"}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="m2 9 10-5 10 5-10 5L2 9Z" />
          <path d="M6 11v5c3.5 2.5 8.5 2.5 12 0v-5M22 9v6" />
        </svg>
        {isInstalled ? "EduVanta installed" : "Get the EduVanta app"}
      </button>
      {message && (
        <p role="status" className="mt-2 max-w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-[#e6d7c2] bg-[#fffaf5] px-3 py-2 text-xs leading-relaxed text-[#4b2834] shadow-lg">
          {message}
        </p>
      )}
    </div>
  );
}
