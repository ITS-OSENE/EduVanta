import type { Metadata } from "next";
import Link from "next/link";
import CourseCatalog from "./course-catalog";
import { courseCatalog, courseFaculties } from "./data";
import SiteFooter from "../site-footer";
import SiteHeader from "../site-header";

export const metadata: Metadata = {
  title: "The Course Library | EduVanta",
  description: "An academic library of university-level courses across seven faculties. Find your next subject with EduVanta.",
};

export default function CoursesPage() {
  return (
    <>
      <SiteHeader activePage="courses" />
      <main className="courses-page catalogue-page journal-catalogue">
        <section className="journal-masthead" aria-labelledby="course-library-title">
          <div className="journal-masthead-top"><span>EDUVANTA <i> / </i> THE ACADEMIC LIBRARY</span><span>KNOWLEDGE, CURIOSITY, POSSIBILITY</span></div>
          <div className="journal-hero-grid">
            <div className="journal-hero-copy">
              <p className="journal-kicker"><span /> A LIBRARY FOR THE CURIOUS MIND</p>
              <h1 id="course-library-title">Find your<br /><em>field.</em><br />Shape your<br />future.</h1>
              <p className="journal-intro">A considered collection of university-level courses, bringing essential disciplines and new perspectives within reach.</p>
              <a className="journal-discover" href="#course-collection"><span>DISCOVER THE COLLECTION</span><b aria-hidden="true">↘</b></a>
            </div>
            <div className="journal-cover" aria-label="EduVanta academic journal cover artwork">
              <div className="journal-cover-rule"><span>THE EDUVANTA REVIEW</span><span>ISSUE Nº 01 / 2026</span></div>
              <div className="journal-cover-center"><span className="journal-cover-ornament">E</span><div><small>THE ART OF</small><strong>Learning<br />without limits.</strong><i /></div></div>
              <div className="journal-cover-bottom"><span>SCIENCE / HEALTH / HUMANITIES / BUSINESS</span><b>139</b></div>
              <span className="journal-cover-stamp">EST.<br />FOR<br />THE<br />CURIOUS</span>
            </div>
          </div>
          <div className="journal-hero-foot"><span>AN OPEN DOOR TO NEW IDEAS</span><span>01 — 07 / ACADEMIC FACULTIES</span></div>
        </section>
        <section className="journal-collection section-wrap" id="course-collection" aria-labelledby="catalog-title">
          <div className="journal-section-heading"><div><p className="journal-kicker"><span /> THE COURSE DIRECTORY</p><h2 id="catalog-title">A world of subjects.<br /><em>One place to begin.</em></h2></div><div className="journal-section-aside"><b>01 / THE COLLECTION</b><p>Browse {courseCatalog.length} university-level courses, arranged across {courseFaculties.length} academic faculties. Search by subject or explore an area that sparks your interest.</p></div></div>
          <div className="journal-faculty-index"><span>THE FACULTIES</span><div>{courseFaculties.map((faculty, index) => <span key={faculty.label}><b>0{index + 1}</b>{faculty.label}</span>)}</div></div>
          <CourseCatalog courses={courseCatalog} />
          <div className="journal-endnote"><span>KEEP FOLLOWING YOUR CURIOSITY.</span><Link href="/practice">ENTER THE STUDY ROOM <b aria-hidden="true">↗</b></Link></div>
        </section>
        <section className="course-page-note journal-closing"><p>Every discipline opens a different door.</p><Link href="/#learning-paths">Discover EduVanta <span aria-hidden="true">→</span></Link></section>
      </main>
      <SiteFooter />
    </>
  );
}