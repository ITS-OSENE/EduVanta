import type { Metadata } from "next";
import Link from "next/link";
import { courseCatalog } from "../courses/data";
import SiteFooter from "../site-footer";
import SiteHeader from "../site-header";
import PracticeQuiz from "./practice-quiz";

export const metadata: Metadata = {
  title: "Practice, Tests and Exams | EduVanta",
  description:
    "Build practice quizzes, timed tests and long-form examinations with up to 1,000 questions across the EduVanta course catalog.",
};

export default function PracticePage() {
  return (
    <>
      <SiteHeader activePage="practice" />
      <main className="practice-page">
        <section className="practice-hero section-wrap">
          <p className="eyebrow">
            <span className="eyebrow-dot" /> THE EDVANTA ASSESSMENT STUDIO
          </p>
          <h1>
            Learn it. Practice it.
            <br />
            <span>Know it.</span>
          </h1>
          <p>
            Build a quiz or take a timed test for any university course.
            Questions are generated from general subject knowledge.
          </p>
        </section>

        <section className="practice-content section-wrap" aria-label="Practice, tests and examinations">
          <PracticeQuiz courses={courseCatalog} />
          <p className="practice-catalog-link">
            Looking for a course? <Link href="/courses">Explore all courses <span aria-hidden="true">→</span></Link>
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
