import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import graduation from "../../graduation.png";
import { auth } from "@/auth";
import { signInWithGoogle } from "./actions";

export const metadata: Metadata = {
  title: "Sign in | EduVanta",
  description: "Sign in to your EduVanta student account with Google.",
};

export const instant = false;

const authErrorMessages: Record<string, string> = {
  AccessDenied: "Google sign-in was cancelled. You can try again when you’re ready.",
  OAuthAccountNotLinked:
    "This email is linked to another sign-in method. Contact support for help.",
  OAuthCallbackError: "Google sign-in could not be completed. Please try again.",
  OAuthSignin: "Google sign-in could not be started. Please try again.",
};

function isNeonPostgresUrl(value: string | undefined) {
  if (!value) return false;

  try {
    const databaseUrl = new URL(value);
    return (
      (databaseUrl.protocol === "postgres:" ||
        databaseUrl.protocol === "postgresql:") &&
      databaseUrl.hostname.toLowerCase().endsWith(".neon.tech")
    );
  } catch {
    return false;
  }
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  const requiredSettings = [
    "GOOGLE_CLIENT_ID",
    "GOOGLE_CLIENT_SECRET",
    "DATABASE_URL",
  ] as const;
  const missingSettings = requiredSettings.filter(
    (setting) => !process.env[setting]?.trim(),
  );
  const hasAuthSecret = Boolean(
    process.env.AUTH_SECRET?.trim() || process.env.NEXTAUTH_SECRET?.trim(),
  );
  const hasNeonDatabase = isNeonPostgresUrl(process.env.DATABASE_URL?.trim());
  const setupIssues = [
    ...missingSettings.filter((setting) => setting !== "DATABASE_URL"),
    ...(!hasNeonDatabase
      ? ["DATABASE_URL (must be a Neon PostgreSQL connection URL)"]
      : []),
    ...(!hasAuthSecret ? ["AUTH_SECRET or NEXTAUTH_SECRET"] : []),
  ];
  const isConfigured = setupIssues.length === 0;

  const session = isConfigured ? await auth() : null;
  if (session?.user) redirect("/account");

  const { error } = await searchParams;
  const authError =
    typeof error === "string" ? authErrorMessages[error] : undefined;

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
      <section className="login-card" aria-labelledby="login-title">
        <span className="login-icon" aria-hidden="true">✦</span>
        <p className="eyebrow">YOUR STUDY SPACE AWAITS</p>
        <h1 id="login-title">Welcome to EduVanta.</h1>
        <p className="login-message">
          Sign in with Google to keep your student account and get back to
          exploring, learning, and practicing.
        </p>

        {authError && (
          <p className="login-error" role="alert">{authError}</p>
        )}

        {isConfigured ? (
          <form action={signInWithGoogle}>
            <button className="google-signin-button" type="submit">
              <svg aria-hidden="true" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.74 7.18l7.66 5.95c4.47-4.13 7.12-10.21 7.12-17.6Z" />
                <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19Z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.85l-7.66-5.95c-2.13 1.43-4.84 2.28-8.24 2.28-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" />
              </svg>
              Continue with Google
            </button>
          </form>
        ) : (
          <div className="login-setup-message" role="status">
            <strong>Sign-in setup is incomplete.</strong>
            <span>
              Still missing or incorrect: <code>{setupIssues.join(", ")}</code>.
              Use Neon’s pooled PostgreSQL URL for <code>DATABASE_URL</code> in{" "}
              <code>.env.local</code>. Add Neon’s direct URL as{" "}
              <code>DIRECT_URL</code> for database migrations.
            </span>
          </div>
        )}

        <p className="login-footnote">
          By continuing, you agree to use EduVanta responsibly. Your account
          is created securely when you sign in with Google for the first time.
        </p>
        <Link className="login-home-link" href="/">
          Back to home
        </Link>
      </section>
    </main>
  );
}
