"use client";

import { useEffect, useRef } from "react";
import type { Course } from "./data";

type OutlineSection = { title: string; topics: string[]; outcomes: string[] };

const subjectModules: Record<string, string[]> = {
  "Developmental Psychology": ["Foundations of human development", "Prenatal development and infancy", "Early and middle childhood", "Adolescence and identity", "Adult development and ageing", "Developmental assessment and support"],
  "Cultural Care in Nursing": ["Culture, health and illness beliefs", "Cultural assessment in nursing", "Communication across cultures", "Religion, family and healing practices", "Culturally safe care planning", "Ethics, equity and advocacy"],
  "Communication in Nursing": ["Principles of therapeutic communication", "Listening, empathy and questioning", "Nurse–patient relationships", "Documentation and handover", "Interprofessional communication", "Communication in difficult situations"],
  "Fundamentals of Nursing": ["Nursing roles, values and professional standards", "Assessment and the nursing process", "Infection prevention and patient safety", "Hygiene, comfort and mobility", "Vital signs and basic observations", "Documentation and care evaluation"],
  "Anatomy and Physiology": ["Organisation of the human body", "Cells, tissues and homeostasis", "Skeletal and muscular systems", "Nervous and endocrine systems", "Cardiovascular and respiratory systems", "Digestive, urinary and reproductive systems"],
  "Nursing Ethics and Professional Practice": ["Professional identity and accountability", "Ethical principles in healthcare", "Consent, capacity and confidentiality", "Patient rights and advocacy", "Legal responsibilities and documentation", "Professional boundaries and reflective practice"],
  "Community Health Nursing": ["Principles of community and primary healthcare", "Community assessment and diagnosis", "Health promotion and disease prevention", "Epidemiology and surveillance", "Family, school and environmental health", "Community interventions and evaluation"],
  "Pharmacology in Nursing": ["Principles of pharmacology and medication safety", "Pharmacokinetics and pharmacodynamics", "Medication calculations and administration safety", "Major drug groups and therapeutic uses", "Adverse reactions and interactions", "Patient education and monitoring"],
  "Medical-Surgical Nursing": ["Adult health assessment and clinical reasoning", "Perioperative nursing care", "Care of respiratory and cardiovascular conditions", "Care of endocrine and gastrointestinal conditions", "Renal, neurological and musculoskeletal care", "Rehabilitation, discharge and continuity of care"],
  "Maternal and Child Health Nursing": ["Reproductive health and preconception care", "Antenatal assessment and health promotion", "Labour, birth and immediate newborn care", "Postnatal care and breastfeeding", "Child growth, development and immunisation", "Family-centred care and safeguarding"],
  "Biochemistry": ["Biomolecules and water chemistry", "Enzymes and metabolic regulation", "Carbohydrate and lipid metabolism", "Protein and amino-acid metabolism", "Molecular biology and gene expression", "Clinical biochemistry and laboratory interpretation"],
  "Medical Laboratory Science": ["Laboratory safety, quality and professional practice", "Specimen collection and handling", "Clinical haematology and transfusion science", "Clinical chemistry and immunology", "Medical microbiology and parasitology", "Histopathology, cytology and diagnostic reporting"],
  "Medicine and Surgery": ["Foundations of clinical medicine", "History taking and physical examination", "Pathology, pathophysiology and diagnostics", "Principles of medical therapeutics", "Surgical principles and perioperative care", "Integrated clinical practice and patient safety"],
  "Civil Engineering": ["Engineering mathematics and mechanics", "Surveying and geomatics", "Structural analysis and design principles", "Geotechnical and foundation engineering", "Transportation and highway systems", "Water, environmental and construction engineering"],
  "Mechanical Engineering": ["Engineering mechanics and materials", "Thermodynamics and heat transfer", "Fluid mechanics and machines", "Mechanics of machines and dynamics", "Manufacturing and production processes", "Machine design and engineering practice"],
  "Electrical Engineering": ["Circuit theory and network analysis", "Electrical machines and transformers", "Power systems and protection", "Electronics and instrumentation", "Control systems and signal fundamentals", "Electrical safety and applied design"],
  "Computer Science": ["Programming principles and problem solving", "Data structures and algorithms", "Computer architecture and operating systems", "Databases and information management", "Networks, security and distributed systems", "Software design and computing ethics"],
  "Software Engineering": ["Software lifecycle and requirements", "Architecture and design patterns", "Implementation and version control", "Testing, verification and quality", "Deployment, maintenance and DevOps", "Team projects and professional practice"],
  "Pharmacy": ["Foundations of pharmaceutical sciences", "Pharmaceutical chemistry and analysis", "Pharmaceutics and dosage forms", "Pharmacology and therapeutics", "Clinical pharmacy and patient counselling", "Pharmacy law, ethics and practice"],
  "Microbiology": ["Microbial cell structure and function", "Microbial growth and genetics", "Bacteriology and virology", "Mycology and parasitology", "Immunology and host–microbe interactions", "Applied and clinical microbiology"],
  "Chemistry": ["Atomic structure and chemical bonding", "Stoichiometry and chemical equilibria", "Acids, bases and electrochemistry", "Organic chemistry and reaction mechanisms", "Inorganic and physical chemistry", "Analytical methods and laboratory practice"],
  "Biology": ["Cell biology and biological molecules", "Genetics and inheritance", "Evolution and biodiversity", "Plant structure and function", "Animal physiology and organisation", "Ecology and conservation"],
};

const facultyModules: Record<string, string[]> = {
  "STEM": ["Core principles and terminology", "Theoretical foundations and models", "Methods, tools and practical techniques", "Analysis, problem-solving and interpretation", "Applications in current professional practice", "Ethics, safety and emerging developments"],
  "Health & Medicine": ["Foundations of the discipline and professional scope", "Human structure, function and health foundations", "Assessment, investigation and clinical reasoning", "Prevention, intervention and evidence-informed care", "Patient safety, ethics and professional responsibilities", "Integrated practice, documentation and evaluation"],
  "Business & Law": ["Foundations, history and key concepts", "Institutions, frameworks and governing principles", "Methods, analysis and decision-making", "Applied cases and practical scenarios", "Ethics, regulation and professional responsibilities", "Contemporary issues and strategic applications"],
  "Social Sciences": ["Key theories and foundational thinkers", "Individuals, groups and social structures", "Research methods and evidence evaluation", "Institutions, culture and social change", "Applied analysis of contemporary issues", "Ethics, policy and professional applications"],
  "Arts & Humanities": ["Historical and cultural foundations", "Key movements, ideas and practitioners", "Methods of interpretation and critical analysis", "Forms, techniques and creative practice", "Context, meaning and contemporary debates", "Research, presentation and reflective practice"],
  "Education": ["Foundations of learning and educational theory", "Learner development, diversity and inclusion", "Curriculum planning and instructional design", "Teaching strategies and learning resources", "Assessment, feedback and learner support", "Professional reflection and educational practice"],
  "Agriculture & Services": ["Foundations and systems of the discipline", "Biological, environmental or operational principles", "Tools, methods and practical techniques", "Production, service delivery and management", "Sustainability, safety and quality assurance", "Innovation, enterprise and applied projects"],
};

function getModules(course: Course) {
  if (subjectModules[course.title]) return subjectModules[course.title];
  if (course.title.includes("Engineering")) return facultyModules.STEM;
  return facultyModules[course.facultyLabel] ?? facultyModules.STEM;
}

function buildSections(course: Course): OutlineSection[] {
  const modules = getModules(course);
  return modules.map((topic, index) => ({
    title: `Unit ${index + 1}: ${topic}`,
    topics: [
      `Key concepts and terminology in ${course.title.toLowerCase()}`,
      topic,
      `Principles, examples and applications relevant to ${course.title.toLowerCase()}`,
    ],
    outcomes: [
      `Explain the central ideas in ${topic.toLowerCase()}.`,
      `Apply relevant ${course.title.toLowerCase()} concepts to an appropriate academic or practical scenario.`,
    ],
  }));
}

export default function CourseOutlines({
  course,
  type,
  onClose,
}: {
  course: Course;
  type: "course" | "teaching";
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sections = buildSections(course);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      className="course-outline-dialog"
      ref={dialogRef}
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
      aria-labelledby="course-outline-title"
    >
      <div className="course-outline-panel">
        <div className="course-outline-topline">
          <span>EDUVANTA / ACADEMIC LIBRARY</span>
          <button className="course-outline-close" onClick={onClose} type="button" aria-label="Close outline">×</button>
        </div>
        <p className="course-outline-kicker">{type === "course" ? "COURSE OUTLINE" : "TEACHING OUTLINE"} · {course.facultyLabel}</p>
        <h2 id="course-outline-title">{course.title}</h2>
        <p className="course-outline-intro">
          {type === "course"
            ? `A structured academic guide to the core concepts, subject areas and learning outcomes in ${course.title}.`
            : `A suggested six-unit teaching sequence for introducing, developing and reviewing ${course.title}.`}
        </p>
        <div className="course-outline-meta">
          <span>{course.discipline}</span><span>6 learning units</span><span>Study guide</span>
        </div>
        <div className="course-outline-content">
          {type === "course" ? (
            <>
              <section className="course-outline-overview">
                <h3>Course description</h3>
                <p>This course introduces students to the major principles, methods and applications of {course.title}. It develops foundational knowledge, critical thinking and the ability to connect academic concepts with relevant real-world contexts.</p>
                <h3>Learning objectives</h3>
                <ul>
                  <li>Define and explain the key concepts and terminology of {course.title}.</li>
                  <li>Analyse important theories, methods and evidence in the discipline.</li>
                  <li>Apply course knowledge to relevant case studies and practical situations.</li>
                  <li>Demonstrate ethical, reflective and evidence-informed academic practice.</li>
                </ul>
              </section>
              {sections.map((section) => (
                <section className="course-outline-unit" key={section.title}>
                  <span>{section.title.split(":")[0]}</span><h3>{section.title.split(": ")[1]}</h3>
                  <ul>{section.topics.map((topic) => <li key={topic}>{topic}</li>)}</ul>
                </section>
              ))}
              <section className="course-outline-overview">
                <h3>Expected learning outcomes</h3>
                <ul>
                  <li>Summarise the major themes and principles of {course.title}.</li>
                  <li>Use subject knowledge to interpret problems and propose reasoned responses.</li>
                  <li>Communicate findings clearly using appropriate academic language.</li>
                </ul>
              </section>
            </>
          ) : (
            sections.map((section, index) => (
              <section className="course-outline-unit teaching-unit" key={section.title}>
                <span>WEEK {index + 1}</span><h3>{section.topics[1]}</h3>
                <p className="teaching-focus">{section.topics[0]} · {section.topics[2]}</p>
                <h4>Teaching activities</h4>
                <ul>
                  <li>Interactive lecture introducing the main concepts and terminology.</li>
                  <li>Guided discussion or case-based activity connected to {course.title}.</li>
                  <li>Short independent reading and a formative knowledge check.</li>
                </ul>
                <h4>Learning and revision points</h4>
                <ul>{section.outcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}</ul>
              </section>
            ))
          )}
        </div>
        <p className="course-outline-disclaimer">EduVanta learning guide. This is a general study framework, not an official syllabus; course content and sequence may differ by institution and accreditation requirements.</p>
      </div>
    </dialog>
  );
}
