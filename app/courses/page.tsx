import type { Metadata } from "next";
import Link from "next/link";
import CourseCatalog from "./course-catalog";
import { courseCatalog, courseFaculties } from "./data";
import SiteFooter from "../site-footer";
import SiteHeader from "../site-header";

export const metadata: Metadata = {
  title: "Course Library | EduVanta",
  description: "Discover university-level courses across seven academic faculties in the EduVanta course library.",
};

export default function CoursesPage() {
  return (
    <>
      <SiteHeader activePage="courses" />
      <main className="courses-page catalogue-page">
        <section className="course-explore-hero section-wrap" aria-labelledby="course-library-title">
          <div className="catalogue-hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> THE EDUVANTA COURSE LIBRARY</p>
            <p className="catalogue-overline">A PLACE FOR EVERY QUESTION</p>
            <h1 id="course-library-title">Knowledge has<br /><span>many directions.</span></h1>
            <p className="course-hero-description">Explore university-level subjects, follow your curiosity, and build a stronger foundation in the disciplines that move you forward.</p>
            <a className="catalogue-browse-link" href="#course-collection">Explore the collection <span aria-hidden="true">↓</span></a>
          </div>
          <div className="course-hero-art catalogue-hero-art" aria-label="An editorial overview of the EduVanta academic collection">
            <div className="catalogue-art-topline"><span>EDUVANTA / ACADEMIC INDEX</span><span>VOL. 01 — 2026</span></div>
            <div className="catalogue-art-main"><div className="catalogue-art-number">01</div><div className="catalogue-art-copy"><span>THE PURSUIT OF KNOWLEDGE</span><strong>Learn beyond<br />the obvious.</strong><i /><small>Curiosity is where every great discipline begins.</small></div></div>
            <div className="catalogue-art-bottom"><span>SCIENCE · HEALTH · HUMANITIES · BUSINESS</span><span>EST. FOR THE CURIOUS</span></div>
            <span className="catalogue-art-seal" aria-hidden="true">E<span>.</span></span>
          </div>
        </section>
        <section className="catalog-section section-wrap" id="course-collection" aria-labelledby="catalog-title">
          <div className="catalog-heading catalogue-heading"><div><p className="eyebrow">THE ACADEMIC COLLECTION</p><h2 id="catalog-title">Choose your field of study.</h2></div><p>A growing library of {courseCatalog.length} university-level courses, organised across {courseFaculties.length} academic faculties.</p></div>
          <div className="catalogue-index-line"><span>01 / COURSE DIRECTORY</span><span>SEARCH · FILTER · DISCOVER</span></div>
          <CourseCatalog courses={courseCatalog} />
          <div className="catalogue-footer-note"><span>THE NEXT IDEA IS YOURS TO FIND.</span><Link href="/practice">Continue to your study space <span aria-hidden="true">↗</span></Link></div>
        </section>
        <section className="course-page-note"><p>Learning is a journey. Take it at your own pace.</p><Link href="/#learning-paths">See how it works <span aria-hidden="true">→</span></Link></section>
      </main>
      <SiteFooter />
    </>
  );
}