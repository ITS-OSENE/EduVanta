import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";

export const instant = false;

export const metadata = {
  title: "Admin dashboard | EduVanta",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/admin");
  if (session.user.email?.trim().toLowerCase() !== "eduvanta03@gmail.com") redirect("/");

  return (
    <main className="seasonal-admin-page">
      <div className="seasonal-admin-shell">
        <Link href="/" className="seasonal-back-link">← Back to EduVanta</Link>
        <p className="seasonal-admin-eyebrow">EDUVANTA ADMINISTRATION</p>
        <h1>Admin dashboard</h1>
        <p className="seasonal-admin-intro">
          Manage EduVanta’s website experience. These controls are available only to the verified administrator.
        </p>
        <section className="seasonal-settings-card">
          <div className="seasonal-settings-heading">
            <div>
              <span className="seasonal-admin-eyebrow">WEBSITE EXPERIENCE</span>
              <h2>Seasonal themes</h2>
            </div>
          </div>
          <p className="seasonal-admin-intro">
            Preview, schedule and publish seasonal styling for the EduVanta website. The app icon and main logo remain unchanged.
          </p>
          <Link className="button button-primary" href="/admin/seasonal">Manage seasonal themes</Link>
        </section>
      </div>
    </main>
  );
}
