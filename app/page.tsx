import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { courseCatalog, featuredCourses } from "./courses/data";
import SiteFooter from "./site-footer";
import SiteHeader from "./site-header";

const courseCount = courseCatalog.length;
const areaCount = new Set(courseCatalog.map((course) => course.facultyLabel)).size;

export const metadata: Metadata = {
  title: "EduVanta | A more thoughtful way to learn",
  description:
    "Explore university subjects, strengthen your understanding, and practise with purpose on EduVanta.",
};

function ArrowIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="arrow-icon">
      <path
        d="M4.167 10h11.666m0 0L10 4.167M15.833 10 10 15.833"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Home() {
  const heroCourse = featuredCourses[0];

  return (
    <div className="home-page">
      <SiteHeader activePage="home" />

      <main id="top">
        <section className="home-hero section-wrap" aria-labelledby="home-title">
          <div className="home-hero-copy">
            <p className="eyebrow">
              <span className="eyebrow-dot" /> THE DIGITAL STUDY HALL
            </p>
            <h1 id="home-title">
              A more thoughtful
              <br />
              <span>way to learn.</span>
            </h1>
            <p className="home-hero-description">
              Explore university subjects, get help when a topic feels tricky,
              and make every study session count.
            </p>
            <div className="home-hero-actions">
              <Link className="home-button home-button-primary" href="/courses">
                Explore courses <ArrowIcon />
              </Link>
              <Link className="home-text-link" href="/practice">
                Explore practice <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <p className="home-hero-footnote">
              Thoughtful study. One step at a time.
            </p>
          </div>

          <div className="home-hero-art" aria-label={`Explore ${heroCourse.title} and more`}>
            <div className="home-hero-photo">
              <Image
                alt=""
                className="home-hero-image"
                fill
                priority
                sizes="(max-width: 680px) 100vw, 48vw"
                src={heroCourse.image}
              />
              <div className="home-hero-photo-shade" />
              <div className="home-hero-photo-copy">
                <span>THE EDUVANTA APPROACH</span>
                <strong>Explore a subject. Ask better questions. Keep progressing.</strong>
              </div>
            </div>
            <div className="home-hero-note">
              <span className="home-hero-note-mark" aria-hidden="true">✦</span>
              <span>
                <strong>Study with intention</strong>
                <small>Courses, guided support and practice</small>
              </span>
            </div>
            <div className="home-hero-count">
              <strong>{courseCount}</strong>
              <span>university courses<br />to explore</span>
            </div>
          </div>
        </section>

        <section className="home-proof-strip section-wrap" aria-label="EduVanta at a glance">
          <div className="home-proof-item">
            <strong>{courseCount}</strong>
            <span>university courses</span>
          </div>
          <div className="home-proof-item">
            <strong>{areaCount}</strong>
            <span>academic fields</span>
          </div>
          <div className="home-proof-item">
            <strong>One</strong>
            <span>step at a time</span>
          </div>
        </section>

        <section className="home-courses section-wrap" id="courses" aria-labelledby="courses-title">
          <div className="home-section-heading">
            <div>
              <p className="eyebrow">THE COURSE CATALOGUE</p>
              <h2 id="courses-title">Choose a discipline. <span>Deepen your understanding.</span></h2>
            </div>
            <p>
              Browse university subjects across science, health, business,
              humanities, and more.
            </p>
          </div>
          <div className="home-course-grid">
            {featuredCourses.map((course) => (
              <Link
                aria-label={`Explore ${course.title} and other courses`}
                className="home-course-card"
                href="/courses"
                key={course.id}
              >
                <div className="home-course-image">
                  <Image
                    alt=""
                    className="home-course-photo"
                    fill
                    sizes="(max-width: 680px) 100vw, (max-width: 900px) 50vw, 33vw"
                    src={course.image}
                  />
                  <span className="home-course-area">{course.facultyLabel}</span>
                </div>
                <div className="home-course-content">
                  <span>{course.discipline}</span>
                  <h3>{course.title}</h3>
                  <span className="home-course-link">
                    Explore courses <ArrowIcon />
                  </span>
                </div>
              </Link>
            ))}
          </div>
          <Link className="home-all-courses" href="/courses">
            Browse all {courseCount} courses <ArrowIcon />
          </Link>
        </section>

        <section className="home-practice-section" id="practice" aria-labelledby="practice-title">
          <div className="home-practice-inner section-wrap">
            <div className="home-practice-copy">
              <p className="eyebrow">THE EXAMINATION ROOM</p>
              <h2 id="practice-title">
                Build confidence through <span>deliberate practice.</span>
              </h2>
              <p>
                Create an AI-generated quiz or timed test for any course.
                Answer at your own pace, then review explanations that help
                make each idea clearer.
              </p>
              <Link className="home-button home-button-light" href="/practice">
                Build a practice session <ArrowIcon />
              </Link>
              <small>Choose 5 or 10 questions across all {courseCount} courses.</small>
            </div>
            <div className="home-quiz-preview" aria-hidden="true">
              <div className="home-quiz-preview-top">
                <span>BIOLOGY · PRACTICE QUIZ</span>
                <span>01 / 05</span>
              </div>
              <h3>Which structure is responsible for producing most of a cell’s ATP?</h3>
              <div className="home-quiz-option">A <span>Ribosome</span></div>
              <div className="home-quiz-option is-selected">B <span>Mitochondrion</span><b>✓</b></div>
              <div className="home-quiz-option">C <span>Golgi apparatus</span></div>
              <div className="home-quiz-progress"><span /></div>
              <div className="home-quiz-preview-bottom">
                <span>Keep going — you’re learning.</span>
                <span>→</span>
              </div>
            </div>
          </div>
        </section>

        <section className="home-membership-section section-wrap" aria-labelledby="membership-title">
          <div className="home-membership-card">
            <div className="home-membership-copy">
              <p className="eyebrow">FOR LEARNERS READY TO GO FURTHER</p>
              <h2 id="membership-title">A more expansive study experience.</h2>
              <p>
                EduVanta Premium brings extra learning tools together in one
                monthly membership for students ready to go further.
              </p>
            </div>
            <ul className="home-membership-list">
              <li><span aria-hidden="true">✓</span> Advanced university courses</li>
              <li><span aria-hidden="true">✓</span> More AI study support</li>
              <li><span aria-hidden="true">✓</span> Unlimited quizzes and practice tests</li>
            </ul>
            <Link className="home-button home-button-primary" href="/membership">
              Explore membership <ArrowIcon />
            </Link>
          </div>
        </section>

        <section className="home-about section-wrap" id="about-us" aria-labelledby="about-title">
          <div>
            <p className="eyebrow">OUR ACADEMIC APPROACH</p>
            <h2 id="about-title">Learning deserves care, clarity and curiosity.</h2>
          </div>
          <div className="home-about-details">
            <p>
              EduVanta is a welcoming place to explore university subjects,
              untangle challenging ideas, and keep building confidence—one
              question at a time.
            </p>
            <Link className="home-about-link" href="/about">
              Discover our approach <ArrowIcon />
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
