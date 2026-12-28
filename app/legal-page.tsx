import type { Metadata } from "next";
import type { ReactNode } from "react";
import SiteFooter from "./site-footer";
import SiteHeader from "./site-header";

type LegalPageProps = {
  eyebrow: string;
  title: string;
  intro: string;
  updated: string;
  children: ReactNode;
};

export default function LegalPage({ eyebrow, title, intro, updated, children }: LegalPageProps) {
  return (
    <>
      <SiteHeader activePage="legal" />
      <main className="legal-page section-wrap">
        <header className="legal-hero">
          <p className="eyebrow"><span className="eyebrow-dot" /> {eyebrow}</p>
          <h1>{title}</h1>
          <p className="legal-intro">{intro}</p>
          <p className="legal-updated">LAST UPDATED · {updated}</p>
        </header>
        <article className="legal-document">{children}</article>
      </main>
      <SiteFooter />
    </>
  );
}

export const legalMetadata = (title: string, description: string): Metadata => ({
  title: `${title} | EduVanta`,
  description,
  robots: { index: true, follow: true },
});
