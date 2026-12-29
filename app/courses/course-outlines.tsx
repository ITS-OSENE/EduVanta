"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Course } from "./data";
import { getProgrammeCurriculum, programmeCurricula, programmeDurationByTitle } from "./curriculum-data";

export default function CourseOutlines({ course, onClose }: { course: Course; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const curriculum = getProgrammeCurriculum(course.title, course.facultyLabel, course.discipline);
  const isVerifiedCurriculum = Boolean(programmeCurricula[course.title]);
  const [activeLevel, setActiveLevel] = useState(curriculum?.levels[0]?.level ?? 100);
  const selectedLevel = curriculum?.levels.find((item) => item.level === activeLevel);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => { if (dialog?.open) dialog.close(); };
  }, []);

  return (
    <dialog className="course-outline-dialog curriculum-dialog" ref={dialogRef} onCancel={onClose}
      onClick={(event) => { if (event.target === dialogRef.current) onClose(); }}
      aria-labelledby="course-outline-title">
      <div className="course-outline-panel curriculum-panel">
        <div className="course-outline-topline">
          <span>EDUVANTA / PROGRAMME CATALOGUE</span>
          <button className="course-outline-close" onClick={onClose} type="button" aria-label="Close curriculum">×</button>
        </div>
        <p className="course-outline-kicker">UNDERGRADUATE PROGRAMME · {course.facultyLabel}</p>
        <h2 id="course-outline-title">{course.title}</h2>
        <div className="curriculum-award-row">
          <span>{curriculum?.award ?? "Undergraduate degree"}</span>
          <span>{curriculum?.duration ?? programmeDurationByTitle[course.title] ?? "Duration varies by institution"}</span>
        </div>
        {curriculum ? (
          <>
            <p className="curriculum-lead">Select your level to see the courses listed for that stage of the programme.</p>
            <div className="curriculum-level-tabs" role="tablist" aria-label="Choose academic level">
              {curriculum.levels.map((item) => (
                <button key={item.level} type="button" role="tab" aria-selected={activeLevel === item.level}
                  className={activeLevel === item.level ? "curriculum-level-tab active" : "curriculum-level-tab"}
                  onClick={() => setActiveLevel(item.level)}>
                  {item.level} Level
                </button>
              ))}
            </div>
            {selectedLevel && (
              <section className="curriculum-level-content" role="tabpanel">
                <div className="curriculum-level-heading">
                  <div><span>ACADEMIC YEAR</span><h3>{selectedLevel.level} Level</h3></div>
                  <strong>{selectedLevel.courses.length} courses</strong>
                </div>
                {selectedLevel.note && <p className="curriculum-level-note">{selectedLevel.note}</p>}
                <div className="curriculum-course-list">
                  {selectedLevel.courses.map((item, index) => (
                    <Link className="curriculum-course-row curriculum-course-link" key={item.code ? item.code + item.title : item.title}
                      href={"/courses/study/" + item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + "?level=" + selectedLevel.level + "&programme=" + encodeURIComponent(course.title)}>
                      <span className="curriculum-course-index">{String(index + 1).padStart(2, "0")}</span>
                      <div className="curriculum-course-name"><strong>{item.title}</strong>{item.code && <span>{item.code}</span>}</div>
                      {item.units !== undefined && <span className="curriculum-course-units">{item.units} {item.units === 1 ? "unit" : "units"}</span>}
                      <span className="curriculum-course-open" aria-hidden="true">↗</span>
                    </Link>
                  ))}
                </div>
              </section>
            )}
            {curriculum.electives && (
              <section className="curriculum-electives">
                <span>OPTIONAL / SPECIALTY AREAS</span><h3>Additional nursing specialties</h3>
                <p>These are listed by the NUC as nursing practice specialty areas. Their level and availability are determined by the university.</p>
                <div className="curriculum-elective-tags">{curriculum.electives.map((item) => <Link key={item} href={"/courses/study/" + item.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + "?level=500&programme=" + encodeURIComponent(course.title)}>{item} ↗</Link>)}</div>
              </section>
            )}
            <p className="course-outline-disclaimer">{isVerifiedCurriculum ? "Reference: " + curriculum.source + ". This is a core curriculum reference, not a guaranteed semester registration sheet. Each university may add courses and arrange semesters differently." : "Indicative study map: " + curriculum.source + ". The course titles are a subject-area guide, not an official university-approved registration list. Exact course names, codes, level placement and duration must be confirmed against the student's university handbook."} Select any course above to open its learning guide, notes and practical illustrations.</p>
          </>
        ) : (
          <section className="curriculum-not-yet">
            <span>CURRICULUM RECORD</span>
            <h3>The level-by-level course list for this programme is being verified.</h3>
            <p>We are replacing generic generated outlines with course titles taken from official curriculum documents. We won't invent course codes or pretend that a general topic list is your university's approved registration structure.</p>
            <a href="https://www.nuc.edu.ng/ccmas/" target="_blank" rel="noreferrer">View NUC curriculum standards ↗</a>
          </section>
        )}
      </div>
    </dialog>
  );
}
