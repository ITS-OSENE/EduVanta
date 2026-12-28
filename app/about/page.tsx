import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { courseCatalog } from "../courses/data";
import SiteFooter from "../site-footer";
import SiteHeader from "../site-header";

export const metadata: Metadata = {
  title: "About Us | EduVanta",
  description:
    "Learn about EduVanta’s approach to helping university students explore subjects, understand new ideas, and practice with confidence.",
};

export default function AboutPage() {
  return (
    <>
      <SiteHeader activePage="about" />
      <main className="about-page">
        <section className="about-page-hero section-wrap" aria-labelledby="about-page-title">
          <div className="about-page-hero-copy">
            <p className="eyebrow">
              <span className="eyebrow-dot" /> ABOUT EDUVANTA
            </p>
            <h1 id="about-page-title">
              A more considered
              <br />
              <span>way to learn.</span>
            </h1>
            <p>
              EduVanta is a study space for university students to explore
              subjects, get help with challenging ideas, and practice what
              they’re learning.
            </p>
            <div className="about-page-hero-actions">
              <Link className="home-button home-button-primary" href="/courses">
                Explore courses <span aria-hidden="true">→</span>
              </Link>
              <Link className="about-page-text-link" href="/practice">
                Try a practice quiz
              </Link>
            </div>
          </div>

          <div className="about-page-hero-art">
            <Image
              alt=""
              className="about-page-hero-image"
              fill
              priority
              sizes="(max-width: 680px) 100vw, 46vw"
              src={courseCatalog[0].image}
            />
            <div className="about-page-hero-shade" />
            <div className="about-page-hero-caption">
              <span>EXPLORE · LEARN · PRACTICE</span>
              <strong>Every big idea starts with a question.</strong>
            </div>
            <div className="about-page-hero-badge">
              <strong>{courseCatalog.length}</strong>
              <span>university courses<br />to explore</span>
            </div>
          </div>
        </section>

        <section className="about-purpose section-wrap" aria-labelledby="about-purpose-title">
          <div className="about-purpose-heading">
            <p className="eyebrow">OUR PURPOSE</p>
            <h2 id="about-purpose-title">Make learning feel focused, thoughtful and rewarding.</h2>
          </div>
          <div className="about-purpose-copy">
            <p>
              University subjects can be exciting, demanding, and sometimes
              difficult to know where to begin. EduVanta brings courses,
              study support, and practice into one place so students can
              approach new ideas at their own pace.
            </p>
            <p>
              Whether you’re exploring a new field or revisiting a topic,
              there’s always another question worth asking.
            </p>
          </div>
        </section>

        <section className="about-approach-section" aria-labelledby="about-approach-title">
          <div className="about-approach-inner section-wrap">
            <div className="about-section-heading">
              <p className="eyebrow">THE EDUVANTA METHOD</p>
              <h2 id="about-approach-title">Explore. Understand. Practise.</h2>
              <p>
                Explore a subject, work through an idea, and check what’s
                starting to make sense.
              </p>
            </div>
            <div className="about-approach-grid">
              <article className="about-approach-card">
                <span className="about-approach-number">01</span>
                <h3>Explore with curiosity</h3>
                <p>
                  Browse {courseCatalog.length} university courses across
                  {` ${new Set(courseCatalog.map((course) => course.facultyLabel)).size} `}
                  academic fields and find a topic that interests you.
                </p>
                <Link href="/courses">Explore the course catalog <span aria-hidden="true">→</span></Link>
              </article>
              <article className="about-approach-card">
                <span className="about-approach-number">02</span>
                <h3>Build understanding</h3>
                <p>
                  Ask the course AI helper for explanations, examples, and
                  study support when you want a concept explained another way.
                </p>
                <Link href="/courses">Find a course to explore <span aria-hidden="true">→</span></Link>
              </article>
              <article className="about-approach-card">
                <span className="about-approach-number">03</span>
                <h3>Practise with purpose</h3>
                <p>
                  Generate a quiz or timed test, then review your answers
                  and explanations to keep building confidence.
                </p>
                <Link href="/practice">Try quizzes and tests <span aria-hidden="true">→</span></Link>
              </article>
            </div>
          </div>
        </section>

        <section className="about-ai-section" aria-labelledby="about-ai-title">
          <div className="about-ai-inner section-wrap">
            <div>
              <p className="eyebrow">THOUGHTFUL AI, HONEST HELP</p>
              <h2 id="about-ai-title">Helpful explanations should be clear about what they know.</h2>
            </div>
            <div className="about-ai-note">
              <p>
                EduVanta’s AI study helper and generated practice use general
                subject knowledge. They aren’t connected to a specific
                university’s syllabus or course materials.
              </p>
              <p>
                For course-specific requirements, always check your official
                materials and ask your instructor.
              </p>
            </div>
          </div>
        </section>

        <section className="about-next-step section-wrap" aria-labelledby="about-next-title">
          <div>
            <p className="eyebrow">YOUR NEXT STEP</p>
            <h2 id="about-next-title">Start with what you’re curious about.</h2>
            <p>Choose a subject and make your next study session yours.</p>
          </div>
          <div className="about-next-actions">
            <Link className="home-button home-button-primary" href="/courses">
              Browse courses <span aria-hidden="true">→</span>
            </Link>
            <Link className="about-page-text-link" href="/membership">
              Explore membership
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
