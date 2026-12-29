import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import SiteHeader from "../../site-header";
import SiteFooter from "../../site-footer";
import { programmeCurricula } from "../curriculum-data";

type Params = { courseSlug: string };
const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function findCourse(slug: string) {
  for (const [programme, curriculum] of Object.entries(programmeCurricula)) {
    for (const level of curriculum.levels) {
      for (const item of level.courses) {
        if (slugify(item.title) === slug) return { title: item.title, programme, level: level.level, code: item.code, source: curriculum.source };
      }
    }
    for (const elective of curriculum.electives ?? []) {
      if (slugify(elective) === slug) return { title: elective, programme, level: undefined, code: undefined, source: curriculum.source };
    }
  }
  return null;
}

const culturalCare = {
  overview: "Cultural Care Nursing examines how culture, family structures, beliefs, language, spirituality, migration, and social conditions shape a person's understanding of health, illness, care, and healing. It prepares nurses to provide respectful, safe, person-centred care without stereotyping patients or assuming that everyone from one community shares the same beliefs.",
  objectives: ["Explain culture and its influence on health beliefs and health-seeking behaviour.", "Use culturally humble communication and respectful assessment.", "Identify how language, family, faith, food practices, and traditional health beliefs may affect care.", "Plan care with the patient while protecting dignity, consent, safety, and professional standards.", "Recognise and challenge bias, discrimination, and barriers to equitable healthcare."],
  topics: ["Culture, identity, ethnicity, and cultural humility", "Cultural assessment in nursing practice", "Communication, interpreters, and language access", "Family roles, decision-making, and consent", "Religion, spirituality, food, birth, illness, and end-of-life practices", "Traditional and complementary health practices: respectful enquiry and safety", "Migration, inequality, discrimination, and access to care", "Developing culturally safe and individualised nursing care plans"],
  theories: ["Madeleine Leininger's Culture Care Diversity and Universality Theory: understanding care meanings and cultural patterns.", "Campinha-Bacote's Process of Cultural Competence: cultural awareness, knowledge, skill, encounters, and desire.", "Purnell Model for Cultural Competence: a structured framework for exploring relevant domains of a person's life.", "Giger and Davidhizar's Transcultural Assessment Model: communication, space, social organisation, time, environmental control, and biological variations."],
  practice: ["Ask each patient what matters to them; do not infer preferences from appearance, name, language, or background.", "Arrange a qualified interpreter when needed rather than relying on children or untrained relatives for important clinical discussions.", "Ask about food, modesty, family involvement, spiritual support, and care preferences, then assess what can be safely accommodated.", "Explain proposed care in accessible language, check understanding, obtain informed consent, and document agreed preferences.", "If a cultural or traditional practice may cause harm or conflict with treatment, discuss the concern respectfully and agree on a safer plan with the patient and clinical team."],
  case: "A patient admitted to a ward asks for a family member to be present during discussions and has dietary preferences linked to their beliefs. The nurse should ask the patient what support they want, confirm who may receive information, arrange privacy and interpretation if needed, check dietary requirements with the appropriate team, and document the patient's choices. The nurse should not assume that all members of the patient's community have the same preferences.",
  terms: ["Cultural humility", "Cultural safety", "Transcultural nursing", "Cultural assessment", "Health inequity", "Informed consent", "Interpreter", "Person-centred care", "Ethnocentrism", "Stereotyping"],
  questions: ["Differentiate cultural awareness, cultural competence, cultural humility, and cultural safety.", "Outline the major ideas in Leininger's Culture Care Theory.", "Describe how a nurse can conduct a respectful cultural assessment.", "Explain why a patient's own stated preferences should take priority over assumptions about their culture.", "Discuss safe ways to respond when a traditional practice may affect a prescribed treatment."]
};

function guideFor(title: string) {
  if (/cultural|transcultural/i.test(title)) return culturalCare;
  return {
    overview: `${title} introduces the central knowledge, principles, and professional skills students need to understand this subject and apply it in their field. Use the topic guide below alongside your lecturer's course outline and the approved curriculum at your institution.`,
    objectives: [`Explain the meaning, scope, and importance of ${title}.`, "Describe the foundational concepts, principles, and terminology used in the subject.", "Relate the major theories and evidence to relevant academic or professional situations.", "Apply course knowledge to structured examples, practical tasks, or case discussions.", "Evaluate information critically and communicate conclusions clearly."],
    topics: [`Introduction, scope, and historical development of ${title}`, "Foundational concepts and terminology", "Major principles, models, and theoretical perspectives", "Methods, processes, and practical applications", "Ethical, legal, cultural, and professional considerations where relevant", "Current challenges, evidence, and emerging developments", "Review, integration, and application to case examples"],
    theories: ["Identify the major theories and models named in your lecturer's approved course outline.", "For each theory, learn its origin, key assumptions, main concepts, strengths, limitations, and practical relevance.", "Compare theories using examples rather than memorising names alone."],
    practice: ["Connect each lecture topic to a real academic, workplace, laboratory, community, or professional example.", "Practise explaining the steps of a relevant process and why each step matters.", "Use case discussions to identify the problem, relevant principles, possible actions, and reasons for your decision.", "Follow your institution's safety, ethics, supervision, and professional guidance for practical activities."],
    case: `A student is asked to apply a concept from ${title} to a realistic scenario. First identify the main issue, define the relevant terms, select the appropriate principle or model, explain the steps you would take, and justify the conclusion using reliable course materials.`,
    terms: ["Scope", "Principle", "Concept", "Theory", "Model", "Evidence", "Application", "Evaluation", "Professional practice", "Ethics"],
    questions: [`Define ${title} and explain its scope.`, "Discuss five foundational concepts in the subject.", "Compare two relevant theories or models.", "Explain how the subject applies to a practical situation.", "Discuss ethical or professional considerations relevant to the course."]
  };
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { courseSlug } = await params;
  const course = findCourse(courseSlug);
  return { title: course ? `${course.title} — Course Learning Guide | EduVanta` : "Course Learning Guide | EduVanta" };
}

export default async function CourseLearningGuidePage({ params, searchParams }: { params: Promise<Params>; searchParams: Promise<{ programme?: string; level?: string }> }) {
  await connection();
  const { courseSlug } = await params;
  const query = await searchParams;
  const course = findCourse(courseSlug);
  if (!course) {
    return <><SiteHeader activePage="courses" /><main className="course-guide-page"><p className="course-guide-kicker">EDUVANTA / ACADEMIC LIBRARY</p><h1>Course guide not found</h1><p>This course may not yet be included in the curriculum catalogue.</p><Link className="course-guide-back" href="/courses">Return to the course library</Link></main><SiteFooter /></>;
  }
  const guide = guideFor(course.title);
  const level = query.level ? Number(query.level) : course.level;
  const programme = query.programme || course.programme;
  return (
    <>
      <SiteHeader activePage="courses" />
      <main className="course-guide-page">
        <nav className="course-guide-breadcrumb" aria-label="Breadcrumb"><Link href="/courses">Course Library</Link><span>/</span><span>{programme}</span>{level ? <><span>/</span><span>{level} Level</span></> : null}</nav>
        <header className="course-guide-hero">
          <p className="course-guide-kicker">EDUVANTA / COURSE LEARNING GUIDE</p>
          <p className="course-guide-overline">{programme}{level ? ` · ${level} LEVEL` : " · SPECIALTY COURSE"}</p>
          <h1>{course.title}</h1>
          <p className="course-guide-intro">A structured study companion with clear explanations, theoretical foundations, practical applications, and revision support.</p>
          <div className="course-guide-meta">{course.code ? <span>{course.code}</span> : null}<span>LECTURE NOTES</span><span>PRACTICAL LEARNING</span><span>REVISION</span></div>
        </header>
        <div className="course-guide-layout">
          <aside className="course-guide-index"><span>IN THIS GUIDE</span><a href="#overview">Course overview</a><a href="#objectives">Learning objectives</a><a href="#topics">Main topics</a><a href="#theories">Theories and models</a><a href="#practice">Practical applications</a><a href="#case-study">Illustrative case</a><a href="#key-terms">Key terms</a><a href="#revision">Revision questions</a><a href="#reading">Suggested reading</a></aside>
          <div className="course-guide-content">
            <section id="overview"><p className="course-guide-section-label">01 / THE FOUNDATION</p><h2>Course overview</h2><p>{guide.overview}</p></section>
            <section id="objectives"><p className="course-guide-section-label">02 / WHAT YOU WILL LEARN</p><h2>Learning objectives</h2><ul>{guide.objectives.map((item) => <li key={item}>{item}</li>)}</ul></section>
            <section id="topics"><p className="course-guide-section-label">03 / LECTURE NOTES</p><h2>Main topics to study</h2><div className="course-guide-topic-list">{guide.topics.map((item, index) => <article key={item}><span>{String(index + 1).padStart(2, "0")}</span><h3>{item}</h3><p>Study the definition, key ideas, relevant examples, and how this topic connects to the overall course.</p></article>)}</div></section>
            <section id="theories"><p className="course-guide-section-label">04 / THEORETICAL FOUNDATIONS</p><h2>Theories and models</h2><ul>{guide.theories.map((item) => <li key={item}>{item}</li>)}</ul></section>
            <section id="practice"><p className="course-guide-section-label">05 / APPLY YOUR KNOWLEDGE</p><h2>Practical applications</h2><ol>{guide.practice.map((item) => <li key={item}>{item}</li>)}</ol></section>
            <section id="case-study" className="course-guide-case"><p className="course-guide-section-label">06 / LEARNING THROUGH EXAMPLES</p><h2>Illustrative case study</h2><p>{guide.case}</p><p className="course-guide-note">For learning and discussion only. Follow your lecturer's instructions, institutional protocols, and professional supervision during real practical work.</p></section>
            <section id="key-terms"><p className="course-guide-section-label">07 / QUICK REFERENCE</p><h2>Key terms</h2><div className="course-guide-terms">{guide.terms.map((item) => <span key={item}>{item}</span>)}</div></section>
            <section id="revision"><p className="course-guide-section-label">08 / TEST YOUR UNDERSTANDING</p><h2>Revision questions</h2><ol>{guide.questions.map((item) => <li key={item}>{item}</li>)}</ol></section>
            <section id="reading"><p className="course-guide-section-label">09 / CONTINUE LEARNING</p><h2>Suggested reading</h2><ul><li>Your department's current course outline, lecture slides, and prescribed textbooks.</li><li>Recent peer-reviewed articles and academic textbooks recommended by your lecturer.</li><li>For nursing and health courses, current professional standards and relevant national or institutional clinical guidelines.</li></ul><p className="course-guide-note">Course titles, codes, and level placement can differ between universities. Confirm the approved version with your department. {course.source ? `Curriculum reference: ${course.source}.` : ""}</p></section>
          </div>
        </div>
        <footer className="course-guide-footer"><Link href="/courses">← Back to course library</Link><span>EDUVANTA · LEARN WITH PURPOSE</span></footer>
      </main>
      <SiteFooter />
    </>
  );
}
