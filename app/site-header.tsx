import { Suspense } from "react";
import MobileMenu from "./mobile-menu";
import { io } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { auth } from "@/auth";
import graduation from "../graduation.png";

type SiteHeaderProps = {
  activePage: "home" | "courses" | "membership" | "practice" | "about" | "legal";
};

const navigation = [
  { id: "home", label: "Home", href: "/#top", homeHref: "#top" },
  { id: "courses", label: "Course Catalogue", href: "/courses" },
  { id: "membership", label: "Membership", href: "/membership" },
  { id: "practice", label: "Practice & Tests", href: "/practice", homeHref: "#practice" },
  { id: "about", label: "About Us", href: "/about", homeHref: "#about-us" },
];

async function HeaderAuthAction() {
  await io();

  const isAuthConfigured = Boolean(
    (process.env.AUTH_SECRET?.trim() || process.env.NEXTAUTH_SECRET?.trim()) &&
      process.env.DATABASE_URL?.trim() &&
      process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim(),
  );
  const session = isAuthConfigured ? await auth() : null;
  const displayName = session?.user?.name || "Student";

  if (!session?.user) {
    return (
      <Link className="header-cta login-cta" href="/login">
        Sign in
      </Link>
    );
  }

  const isAdmin = session.user.email?.trim().toLowerCase() === "eduvanta03@gmail.com";
  return (
    <div className="header-account-actions">
      {isAdmin && <Link className="header-cta login-cta" href="/admin" title="Open admin dashboard">Admin</Link>}
      <Link aria-label={`Your account, ${displayName}`} className="header-profile-link" href="/account" title="Your account">
        {session.user.image ? (
          <Image alt="" className="header-avatar" height={42} src={session.user.image} unoptimized width={42} />
        ) : (
          <span className="header-avatar-placeholder" aria-hidden="true">{displayName.charAt(0).toUpperCase()}</span>
        )}
      </Link>
    </div>
  );
}

export default function SiteHeader({ activePage }: SiteHeaderProps) {
  return (
    <header className="site-header">
      <Link
        className="brand"
        href={activePage === "home" ? "#top" : "/#top"}
        aria-label="EduVanta home"
      >
        <Image
          src={graduation}
          alt=""
          width={38}
          height={38}
          className="brand-mark"
          priority
        />
        <span>
          Edu<span className="brand-accent">Vanta</span>
          <span className="brand-period">.</span>
        </span>
      </Link>
      <nav className="main-nav" aria-label="Main navigation">
        {navigation.map((item) => (
          <Link
            aria-current={activePage === item.id ? "page" : undefined}
            href={activePage === "home" && item.homeHref ? item.homeHref : item.href}
            key={item.id}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <MobileMenu navigation={navigation} activePage={activePage} />
      <Suspense
        fallback={
          <span className="header-profile-link header-profile-loading" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm7 8a7 7 0 0 0-14 0"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.8"
              />
            </svg>
          </span>
        }
      >
        <HeaderAuthAction />
      </Suspense>
    </header>
  );
}
