import Link from "next/link";
import SiteHeader from "../../../site-header";
import SiteFooter from "../../../site-footer";
import { courseCatalog } from "../../data";
import { getStudyGuide } from "../../course-guide-content";
import { programmeCurricula } from "../../curriculum-data";

const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export async function generateStaticParams() {
  const titles = new Set(courseCatalog.map((item) => item.title));
  Object.values(programmeCurricula).forEach((curriculum) => {
    curriculum.levels.forEach((level) => level.courses.forEach((item) => titles.add(item.title)));
    curriculum.electives?.forEach((title) => titles.add(title));
  });
  return Array.from(titles).map((title) => ({ slug: slugify(title) }));
}

export default async function CourseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const matchedCourse = courseCatalog.find((item) => slugify(item.title) === slug);
  const parentProgrammeTitle = Object.entries(programmeCurricula).find(([, curriculum]) =>
    curriculum.levels.some((level) => level.courses.some((item) => slugify(item.title) === slug)) ||
    curriculum.electives?.some((title) => slugify(title) === slug),
  )?.[0];
  const programme = courseCatalog.find((item) => item.title === parentProgrammeTitle);
  const titleFromSlug = slug.split("-").map((part) => part ? part[0].toUpperCase() + part.slice(1) : "").join(" ");
  const course = matchedCourse ?? {
    id: slug, title: titleFromSlug, faculty: programme?.faculty ?? "Health, Medicine & Veterinary Sciences",
    facultyLabel: programme?.facultyLabel ?? "Health & Medicine", discipline: programme?.discipline ?? "Nursing & Allied Health",
    className: programme?.className ?? "health", image: programme?.image ?? "/courses/nursing.jpg",
  };
  const level = "COURSE GUIDE";
  const guide = getStudyGuide(course.title, course.facultyLabel, course.discipline);

  if (!guide) {
    return (
      <>
        <SiteHeader activePage="courses" />
        <main className="study-guide-page">
          <div className="study-guide-not-found"><span>EDUVANTA / STUDY ROOM</span><h1>Course guide not found</h1><p>Return to the course library and select a course from its curriculum.</p><Link href="/courses">Back to course library ↗</Link></div>
        </main>
        <SiteFooter />
      </>
    );
  }

  return (
    <>
      <SiteHeader activePage="courses" />
      <main className="study-guide-page">
        <div className="study-guide-shell">
          <nav className="study-guide-breadcrumb" aria-label="Breadcrumb">
            <Link href="/courses">Course library</Link><span>/</span><span>{course.title}</span>
          </nav>
          <header className="study-guide-hero">
            <p className="study-guide-kicker">EDUVANTA STUDY ROOM · {course.facultyLabel}</p>
            <span className="study-guide-level">{level} LEVEL</span>
            <h1>{course.title}</h1>
            <p>{guide.introduction}</p>
            <div className="study-guide-meta"><span>{course.discipline}</span><span>LECTURE NOTES &amp; APPLICATION</span></div>
          </header>

          <div className="study-guide-layout">
            <aside className="study-guide-sidebar">
              <span>IN THIS GUIDE</span>
              <a href="#learning-outcomes">Learning outcomes</a>
              <a href="#lecture-notes">Lecture notes</a>
              <a href="#practical-illustration">Practical illustration</a>
              <a href="#revision">Revision questions</a>
              <a href="#key-terms">Key terms</a>
              <Link href="/courses">← All programmes</Link>
            </aside>
            <div className="study-guide-main">
              <section className="study-guide-section" id="learning-outcomes">
                <p className="study-guide-section-label">01 / WHAT YOU SHOULD LEARN</p>
                <h2>Learning outcomes</h2>
                <p className="study-guide-section-intro">By the end of your study, you should be able to:</p>
                <ol className="study-guide-outcomes">{guide.learningOutcomes.map((item,index)=><li key={item}><span>{String(index+1).padStart(2,"0")}</span>{item}</li>)}</ol>
              </section>
              <section className="study-guide-section" id="lecture-notes">
                <p className="study-guide-section-label">02 / CORE CONTENT</p>
                <h2>Lecture notes</h2>
                <p className="study-guide-section-intro">Work through each topic in order. Expand your notes with your lecturer's materials and prescribed reading.</p>
                <div className="study-guide-topic-list">
                  {guide.topics.map((topic,index)=>(
                    <article className="study-guide-topic" key={topic.title}>
                      <div className="study-guide-topic-heading"><span>TOPIC {String(index+1).padStart(2,"0")}</span><h3>{topic.title}</h3></div>
                      <ul>{topic.notes.map(note=><li key={note}>{note}</li>)}</ul>
                    </article>
                  ))}
                </div>
              </section>
              <section className="study-guide-section study-guide-practical" id="practical-illustration">
                <p className="study-guide-section-label">03 / LEARNING BY APPLICATION</p>
                <h2>Practical illustration</h2>
                <h3>{guide.practical.title}</h3>
                <p>{guide.practical.scenario}</p>
                <h4>Discuss and apply</h4>
                <ol>{guide.practical.questions.map((question,index)=><li key={question}><span>{index+1}.</span>{question}</li>)}</ol>
              </section>
              <section className="study-guide-section" id="revision">
                <p className="study-guide-section-label">04 / TEST YOUR UNDERSTANDING</p>
                <h2>Revision questions</h2>
                <ol className="study-guide-revision">{guide.revision.map((question,index)=><li key={question}><span>{String(index+1).padStart(2,"0")}</span>{question}</li>)}</ol>
              </section>
              <section className="study-guide-section" id="key-terms">
                <p className="study-guide-section-label">05 / QUICK REFERENCE</p>
                <h2>Key terms</h2>
                <div className="study-guide-terms">{guide.keyTerms.map(term=><span key={term}>{term}</span>)}</div>
              </section>
              <div className="study-guide-disclaimer"><strong>Study note</strong><p>This is an educational study guide. Course depth, clinical or professional procedures, assessment requirements and prescribed texts vary by institution. Always follow your lecturer's approved course outline, current professional standards and supervised practical instruction.</p></div>
              <Link className="study-guide-back" href="/courses">← Return to programme curriculum</Link>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
