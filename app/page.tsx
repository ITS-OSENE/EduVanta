import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { courseCatalog, courseFaculties, featuredCourses } from "./courses/data";
import SiteFooter from "./site-footer";
import SiteHeader from "./site-header";

const courseCount = courseCatalog.length;
const areaCount = new Set(courseCatalog.map((course) => course.facultyLabel)).size;
const heroCourse = featuredCourses[0];

export const metadata: Metadata = {
  title: "EduVanta | Knowledge shapes the future",
  description: "An academic home for curious minds. Explore university courses, build understanding, and practise with purpose.",
};

function Arrow() {
  return <svg aria-hidden="true" viewBox="0 0 20 20" fill="none"><path d="M4 10h11m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

export default function Home() {
  return <div className="ev-home">
    <SiteHeader activePage="home" />
    <main id="top">
      <section className="ev-masthead">
        <div className="ev-masthead-inner">
          <div className="ev-edition"><span>EDUVANTA</span><i /> THE MODERN ACADEMIC HOUSE <i /> EST. FOR THE CURIOUS</div>
          <div className="ev-hero-grid">
            <div className="ev-hero-copy">
              <p className="ev-kicker"><span>01</span> A PLACE FOR BIGGER QUESTIONS</p>
              <h1>Knowledge<br /><em>shapes</em> the<br />future.</h1>
              <p className="ev-hero-description">An academic home for curious minds. Discover your discipline, make sense of complex ideas, and turn learning into lasting progress.</p>
              <div className="ev-hero-actions"><Link className="ev-button ev-button-gold" href="/courses">Enter the catalogue <Arrow /></Link><Link className="ev-underlink" href="/about">The EduVanta philosophy <span>↗</span></Link></div>
              <div className="ev-hero-index"><b>01—07</b><span>DISCIPLINES TO EXPLORE</span></div>
            </div>
            <div className="ev-hero-visual">
              <div className="ev-image-frame"><Image src={heroCourse.image} alt="" fill priority sizes="(max-width: 760px) 100vw, 48vw" className="ev-hero-image" /><div className="ev-image-caption"><span>THE ART OF UNDERSTANDING</span><b>Every subject opens<br />a new perspective.</b></div></div>
              <div className="ev-visual-stamp"><span>EV</span><small>LEARN<br />WITH INTENT</small></div><div className="ev-visual-side">A THOUGHTFUL APPROACH TO HIGHER LEARNING</div>
            </div>
          </div>
          <div className="ev-masthead-bottom"><span>LEARN. GROW. EXCEL.</span><span>AN OPEN DOOR TO DEEPER KNOWLEDGE</span><span>SCROLL TO EXPLORE ↓</span></div>
        </div>
      </section>
      <section className="ev-ledger" aria-label="EduVanta at a glance"><div className="ev-ledger-label">THE ACADEMIC REGISTER</div><div><strong>{courseCount}</strong><span>COURSES IN THE CATALOGUE</span></div><div><strong>{areaCount}</strong><span>ACADEMIC FIELDS</span></div><div><strong>∞</strong><span>ROOM TO KEEP LEARNING</span></div></section>
      <section className="ev-disciplines ev-section" id="courses">
        <div className="ev-section-top"><div><p className="ev-kicker"><span>02</span> THE COURSE COLLECTION</p><h2>Find your<br /><em>field of thought.</em></h2></div><div className="ev-section-aside"><p>Great learning begins with a question. Follow yours across a growing collection of university subjects.</p><Link href="/courses">VIEW ALL {courseCount} COURSES <Arrow /></Link></div></div>
        <div className="ev-course-gallery">{featuredCourses.slice(0, 4).map((course, index) => <Link className={index % 2 === 0 ? "ev-course-tile" : "ev-course-tile ev-course-offset"} href="/courses" key={course.id}><div className="ev-course-photo"><Image src={course.image} alt="" fill sizes="(max-width: 760px) 100vw, 50vw" /></div><div className="ev-course-meta"><span>0{index + 1} / {course.facultyLabel}</span><span>EXPLORE ↗</span></div><h3>{course.title}</h3><p>{course.discipline}</p></Link>)}</div>
        <div className="ev-catalogue-note"><span>THE CATALOGUE IS A STARTING POINT.</span><b>There is always more to discover.</b><Link href="/courses">Browse every course <Arrow /></Link></div>
      </section>
      <section className="ev-faculties ev-section" aria-labelledby="ev-faculties-title"><div className="ev-section-top"><div><p className="ev-kicker"><span>03</span> THE ACADEMIC FACULTIES</p><h2 id="ev-faculties-title">Seven paths.<br /><em>One pursuit.</em></h2></div><div className="ev-section-aside"><p>Explore connected areas of study, from the sciences and health to law, the humanities and the creative disciplines.</p><Link href="/courses">EXPLORE THE FACULTIES <Arrow /></Link></div></div><div className="ev-faculty-grid">{courseFaculties.map((faculty, index) => <Link className="ev-faculty-entry" href="/courses" key={faculty.label}><span className="ev-faculty-number">0{index + 1}</span><span className="ev-faculty-name">{faculty.name}</span><span className="ev-faculty-arrow">↗</span></Link>)}</div></section>
      <section className="ev-practice"><div className="ev-practice-inner"><div className="ev-practice-number">03 <span>THE EXAMINATION ROOM</span></div><div className="ev-practice-copy"><p className="ev-kicker ev-kicker-light">THINK IT THROUGH. TEST WHAT YOU KNOW.</p><h2>Understanding<br />is built through<br /><em>practice.</em></h2><p>Create AI-generated quizzes and timed tests across the course catalogue. Work through questions, submit your answers, and review explanations as you grow in confidence.</p><Link className="ev-button ev-button-cream" href="/practice">Enter the examination room <Arrow /></Link></div><div className="ev-practice-card"><div className="ev-card-rule"><span>EDUVANTA / PRACTICE</span><span>001</span></div><div className="ev-card-symbol">Q.</div><p>LEARNING NOTE</p><h3>Curiosity starts the process. Practice makes understanding stronger.</h3><div className="ev-card-bottom"><span>QUIZZES · TIMED TESTS</span><span>↗</span></div></div></div></section>
      <section className="ev-membership ev-section"><div className="ev-membership-mark">EV<span>+</span></div><div className="ev-membership-copy"><p className="ev-kicker"><span>05</span> THE NEXT CHAPTER</p><h2>Make room for<br /><em>more possibility.</em></h2><p>Take a closer look at EduVanta Premium and the additional learning tools available to members.</p><Link className="ev-button ev-button-burgundy" href="/membership">Discover membership <Arrow /></Link></div><div className="ev-membership-detail"><span>THE PREMIUM EXPERIENCE</span><ul><li>Advanced university courses</li><li>More AI study support</li><li>Practice tools and study resources</li></ul><small>Explore the membership page for current plan details.</small></div></section>
      <section className="ev-manifesto"><div className="ev-manifesto-label">06 / OUR CONVICTION</div><div><p>Education is not simply the collection of answers. It is the courage to ask better questions.</p><Link href="/about">READ OUR STORY <Arrow /></Link></div><div className="ev-manifesto-seal">E<span>V</span></div></section>
    </main><SiteFooter /></div>;
}
