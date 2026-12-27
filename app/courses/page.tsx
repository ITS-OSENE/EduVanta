import type { Metadata } from "next";
import Link from "next/link";
import CourseCatalog from "./course-catalog";
import { courseCatalog } from "./data";
import SiteFooter from "../site-footer";
import SiteHeader from "../site-header";

export const metadata: Metadata = {
  title: "Explore Courses | EduVanta",
  description: "Explore university subjects across STEM, health, business, social sciences, arts, education, and agriculture.",
};

export default function CoursesPage() {
  return (
    <>
      <SiteHeader activePage="courses" />
      <main className="courses-page">
        <section className="course-explore-hero section-wrap">
          <div>
            <p className="eyebrow"><span className="eyebrow-dot" /> THE COURSE LIBRARY</p>
            <h1>
              Find your next
              <br />
              <span>favorite subject.</span>
            </h1>
            <p className="course-hero-description">
              Explore self-paced university-level courses, build new skills,
              and find a fresh perspective on the subjects you love.
            </p>
          </div>
          <div className="course-hero-art" aria-hidden="true">
            <span className="hero-art-orbit" />
            <span className="hero-art-book">CS</span>
            <span className="hero-art-symbol symbol-math">π</span>
            <span className="hero-art-symbol symbol-data">∑</span>
            <span className="hero-art-symbol symbol-business">↗</span>
            <span className="course-hero-note">
              <span className="course-hero-note-icon">✦</span>
              <span><strong>Start with curiosity</strong><small>Learn one idea at a time</small></span>
            </span>
          </div>
        </section>

        <section className="catalog-section section-wrap" aria-labelledby="catalog-title">
          <div className="catalog-heading">
            <div>
              <p className="eyebrow">BROWSE AND DISCOVER</p>
              <h2 id="catalog-title">Explore all courses</h2>
            </div>
            <p>
              Browse {courseCatalog.length} university subjects. Search course
              names or filter the catalog by faculty.
            </p>
          </div>
          <CourseCatalog courses={courseCatalog} />
        </section>

        <section className="course-page-note">
          <p>Learning is a journey. Take it at your own pace.</p>
          <Link href="/#learning-paths">See how it works <span aria-hidden="true">→</span></Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
