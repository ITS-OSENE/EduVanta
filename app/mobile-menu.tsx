"use client";

import { useState } from "react";
import Link from "next/link";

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
          <p className="mobile-menu-footnote">Learn. Grow. Excel.</p>
        </nav>
      )}
    </div>
  );
}
