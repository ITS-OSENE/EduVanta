import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import SeasonalSettings from "./seasonal-settings";

export const instant = false;

export const metadata = {
  title: "Seasonal theme settings | EduVanta",
  robots: { index: false, follow: false },
};

export default async function SeasonalAdminPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/admin/seasonal");
  if (session.user.email?.trim().toLowerCase() !== "eduvanta03@gmail.com") redirect("/");

  return (
    <main className="seasonal-admin-page">
      <div className="seasonal-admin-shell">
        <Link href="/" className="seasonal-back-link">← Back to EduVanta</Link>
        <p className="seasonal-admin-eyebrow">EDUVANTA ADMINISTRATION</p>
        <h1>Seasonal experience</h1>
        <p className="seasonal-admin-intro">
          Add a gentle seasonal touch to the student experience. EduVanta’s name and graduation-cap logo stay the same.
        </p>
        <SeasonalSettings />
      </div>
    </main>
  );
}
