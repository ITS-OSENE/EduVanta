"use client";

import Image from "next/image";
import { useState } from "react";
import CourseAssistant from "./course-assistant";
import CourseOutlines from "./course-outlines";
import type { Course, CourseFacultyLabel } from "./data";
import { courseFaculties } from "./data";

const facultyFilters: Array<CourseFacultyLabel | "All areas"> = [
  "All areas",
  ...courseFaculties.map((faculty) => faculty.label),
];
const pageSize = 12;

function normalizeSearchText(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export default function CourseCatalog({ courses }: { courses: Course[] }) {
  const [activeFaculty, setActiveFaculty] = useState<CourseFacultyLabel | "All areas">("All areas");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedOutline, setSelectedOutline] = useState<{ course: Course; type: "course" | "teaching" } | null>(null);
  const [isCourseMenuOpen, setIsCourseMenuOpen] = useState(false);
  const normalizedQuery = normalizeSearchText(query);
  const suggestedCourses = courses.filter((course) =>
    normalizeSearchText(course.title).includes(normalizedQuery),
  );

  const filteredCourses = courses.filter((course) => {
    const matchesFaculty = activeFaculty === "All areas" || course.facultyLabel === activeFaculty;
    const searchableText = normalizeSearchText(
      `${course.title} ${course.faculty} ${course.facultyLabel} ${course.discipline}`,
    );
    return matchesFaculty && searchableText.includes(normalizedQuery);
  });

  const pageCount = Math.ceil(filteredCourses.length / pageSize);
  const visibleCourses = filteredCourses.slice((page - 1) * pageSize, page * pageSize);
  const firstCourse = filteredCourses.length === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastCourse = Math.min(page * pageSize, filteredCourses.length);
  const hasFilters = activeFaculty !== "All areas" || normalizedQuery.length > 0;

  function selectFaculty(faculty: CourseFacultyLabel | "All areas") {
    setActiveFaculty(faculty);
    setPage(1);
  }

  function updateQuery(value: string) {
    setQuery(value);
    setPage(1);
    setIsCourseMenuOpen(true);
  }

  function selectCourse(course: Course) {
    setActiveFaculty("All areas");
    setQuery(course.title);
    setPage(1);
    setIsCourseMenuOpen(false);
  }

  function clearFilters() {
    setActiveFaculty("All areas");
    setQuery("");
    setPage(1);
    setIsCourseMenuOpen(false);
  }

  return (
    <>
      <div className="catalog-toolbar">
        <div
          className="course-search-area"
          onBlur={(event) => {
            const nextTarget = event.relatedTarget;
            if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
              setIsCourseMenuOpen(false);
            }
          }}
          onFocus={() => setIsCourseMenuOpen(true)}
          onMouseEnter={() => setIsCourseMenuOpen(true)}
          onMouseLeave={(event) => {
            if (!event.currentTarget.contains(document.activeElement)) {
              setIsCourseMenuOpen(false);
            }
          }}
        >
          <label className="visually-hidden" htmlFor="course-search">
            Search university courses
          </label>
          <div className="course-search">
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className="search-icon"
            >
              <circle cx="8.75" cy="8.75" r="5.75" stroke="currentColor" strokeWidth="1.6" />
              <path d="m13 13 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <input
              id="course-search"
              type="search"
              value={query}
              onChange={(event) => updateQuery(event.target.value)}
              placeholder="Search a course, subject, or field"
            />
            <button
              aria-controls="course-search-options"
              aria-expanded={isCourseMenuOpen}
              aria-label={isCourseMenuOpen ? "Hide course list" : "Show all courses"}
              className="course-search-toggle"
              onClick={() => setIsCourseMenuOpen((open) => !open)}
              type="button"
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
                <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
              </svg>
            </button>
          </div>
          {isCourseMenuOpen && (
            <div
              aria-label="Available courses"
              className="course-search-dropdown"
              id="course-search-options"
              role="group"
            >
              {suggestedCourses.length > 0 ? (
                suggestedCourses.map((course) => (
                  <button
                    className="course-search-option"
                    key={course.id}
                    onClick={() => selectCourse(course)}
                    type="button"
                  >
                    <span>
                      <strong>{course.title}</strong>
                      <small>{course.discipline}</small>
                    </span>
                    <span className="course-search-option-arrow" aria-hidden="true">→</span>
                  </button>
                ))
              ) : (
                <p className="course-search-empty">No matching courses found.</p>
              )}
            </div>
          )}
        </div>
        <p className="catalog-count" role="status" aria-live="polite">
          Showing {firstCourse}–{lastCourse} of {filteredCourses.length}{" "}
          {filteredCourses.length === 1 ? "course" : "courses"}
          {hasFilters ? " found" : " available"}
        </p>
      </div>

      <div className="subject-filters" role="group" aria-label="Filter courses by area">
        {facultyFilters.map((faculty) => (
          <button
            aria-pressed={activeFaculty === faculty}
            className={`subject-filter${activeFaculty === faculty ? " subject-filter-active" : ""}`}
            key={faculty}
            onClick={() => selectFaculty(faculty)}
            type="button"
          >
            {faculty}
          </button>
        ))}
      </div>

      {visibleCourses.length > 0 ? (
        <>
          <div className="course-grid catalog-grid journal-course-grid">
            {visibleCourses.map((course, index) => (
              <article className={`course-card catalog-course-card journal-course-card journal-course-card-${index % 6}`} key={course.id}>
                <div className={`course-art journal-course-art ${course.className}`}>
                  <Image
                    alt={`${course.title} course image`}
                    className="course-image journal-course-image"
                    height={480}
                    sizes="(max-width: 680px) 100vw, (max-width: 1050px) 50vw, 33vw"
                    src={course.image}
                    unoptimized
                    width={720}
                  />
                  <span className="journal-course-number">0{(page - 1) * pageSize + index + 1}</span>
                  <span className="journal-course-level">UNDERGRADUATE</span>
                  <span className="journal-course-image-caption">{course.discipline}</span>
                  <span className="journal-course-image-shade" aria-hidden="true" />
                </div>
                <div className="course-details journal-course-details">
                  <div className="journal-course-meta"><span>{course.facultyLabel}</span><i />{course.discipline}</div>
                  <h2>{course.title}</h2>
                  <p className="catalog-description">Explore key ideas, foundational knowledge, and new perspectives in {course.title.toLowerCase()}.</p>
                  <div className="course-outline-actions">
                    <button className="course-outline-action" type="button" onClick={() => setSelectedOutline({ course, type: "course" })}>
                      <span className="course-outline-action-icon" aria-hidden="true">▤</span>
                      <span><strong>Course Outline</strong><small>Topics &amp; outcomes</small></span>
                      <span className="course-outline-arrow" aria-hidden="true">↗</span>
                    </button>
                    <button className="course-outline-action" type="button" onClick={() => setSelectedOutline({ course, type: "teaching" })}>
                      <span className="course-outline-action-icon" aria-hidden="true">◷</span>
                      <span><strong>Teaching Outline</strong><small>Weekly lesson plan</small></span>
                      <span className="course-outline-arrow" aria-hidden="true">↗</span>
                    </button>
                  </div>
                  <div className="catalog-card-footer journal-course-footer">
                    <span>EDUVANTA ACADEMIC LIBRARY</span>
                    <button
                      aria-haspopup="dialog"
                      aria-label={`Ask AI about ${course.title}`}
                      className="course-ai-trigger"
                      onClick={() => setSelectedCourse(course)}
                      type="button"
                    >
                      Explore with AI <span aria-hidden="true">↗</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {pageCount > 1 && (
            <nav className="catalog-pagination" aria-label="Course results pages">
              <button
                className="pagination-button"
                disabled={page === 1}
                onClick={() => setPage((currentPage) => currentPage - 1)}
                type="button"
              >
                <span aria-hidden="true">←</span> Previous
              </button>
              <span>Page {page} of {pageCount}</span>
              <button
                className="pagination-button"
                disabled={page === pageCount}
                onClick={() => setPage((currentPage) => currentPage + 1)}
                type="button"
              >
                Next <span aria-hidden="true">→</span>
              </button>
            </nav>
          )}
        </>
      ) : (
        <div className="catalog-empty">
          <span aria-hidden="true">⌕</span>
          <h2>No courses found</h2>
          <p>Try another search or choose a different area.</p>
          <button className="reset-filters" onClick={clearFilters} type="button">
            Clear filters
          </button>
        </div>
      )}
      {selectedOutline && (
        <CourseOutlines
          course={selectedOutline.course}
          type={selectedOutline.type}
          onClose={() => setSelectedOutline(null)}
        />
      )}
      {selectedCourse && (
        <CourseAssistant
          course={selectedCourse}
          onClose={() => setSelectedCourse(null)}
        />
      )}
    </>
  );
}
