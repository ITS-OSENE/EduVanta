import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import graduation from "../../graduation.png";
import { auth } from "@/auth";
import { signOutOfAccount } from "./actions";

export const metadata: Metadata = {
  title: "Your account | EduVanta",
  description: "View your EduVanta student account.",
};

export const instant = false;

export default async function AccountPage() {
  if (
    !(process.env.AUTH_SECRET?.trim() || process.env.NEXTAUTH_SECRET?.trim()) ||
    !process.env.DATABASE_URL?.trim() ||
    !process.env.GOOGLE_CLIENT_ID?.trim() ||
    !process.env.GOOGLE_CLIENT_SECRET?.trim()
  ) {
    redirect("/login");
  }

  const session = await auth();
  if (!session?.user) redirect("/login");

  const displayName = session.user.name || "Student";
  const isAdmin = session.user.email?.trim().toLowerCase() === "eduvanta03@gmail.com";

  return (
    <main className="login-page">
      <Link className="brand login-brand" href="/" aria-label="EduVanta home">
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
      <section className="login-card account-card" aria-labelledby="account-title">
        <span className="login-icon" aria-hidden="true">✓</span>
        <p className="eyebrow">{isAdmin ? "EDUVANTA ADMIN ACCOUNT" : "YOUR EDUVANTA ACCOUNT"}</p>
        <h1 id="account-title">Welcome, {displayName}.</h1>
        <p className="login-message">
          {isAdmin ? "You’re signed in as the EduVanta administrator. Your administration tools are ready." : "You’re signed in with Google and ready to continue learning."}
        </p>
        <div className="account-profile">
          {session.user.image ? (
            <Image
              alt=""
              className="account-avatar"
              height={48}
              src={session.user.image}
              width={48}
              unoptimized
            />
          ) : (
            <span className="account-avatar account-avatar-placeholder" aria-hidden="true">
              {displayName.charAt(0).toUpperCase()}
            </span>
          )}
          <span>
            <strong>{displayName}</strong>
            <small>{session.user.email}</small>
          </span>
        </div>
        {isAdmin ? (
          <Link className="button button-primary" href="/admin">Open Admin Dashboard</Link>
        ) : (
          <Link className="button button-primary" href="/courses">Continue to courses</Link>
        )}
        <form action={signOutOfAccount}>
          <button className="account-signout" type="submit">Sign out</button>
        </form>
      </section>
    </main>
  );
}
