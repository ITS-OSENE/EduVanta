"use client";

import Image from "next/image";
import { useState } from "react";
import CourseAssistant from "./course-assistant";
import CourseOutlines from "./course-outlines";
import CourseCodeMapper from "./course-code-mapper";
import type { Course, CourseFacultyLabel } from "./data";
import { courseFaculties } from "./data";

const facultyFilters: Array<CourseFacultyLabel | "All areas"> = [
  "All areas",
  ...courseFaculties.map((faculty) => faculty.label),
];
const pageSize = 12;
type CountryOption={name:string;code:string;framework:string;note:string};
type ContinentOption={name:string;regions:{name:string;countries:CountryOption[]}[]};
const curriculumContinents:ContinentOption[]=[
{name:"Africa",regions:[{name:"West Africa",countries:[{name:"Nigeria",code:"NG",framework:"NUC · CCMAS · professional councils",note:"Programme structures vary by university; professional programmes follow their relevant councils."},{name:"Ghana",code:"GH",framework:"GTEC · professional regulators",note:"Programme and accreditation requirements vary by institution and profession."},{name:"Senegal",code:"SN",framework:"National higher-education framework",note:"French-language and institution-specific programme structures may apply."}]},{name:"East Africa",countries:[{name:"Kenya",code:"KE",framework:"CUE · professional regulators",note:"University and professional-body requirements apply by programme."},{name:"Uganda",code:"UG",framework:"NCHE · professional regulators",note:"Programme structures are institution and regulator dependent."},{name:"Tanzania",code:"TZ",framework:"TCU · professional regulators",note:"Programme structures vary by institution and qualification."},{name:"Rwanda",code:"RW",framework:"HEC Rwanda · professional regulators",note:"Check the relevant institution and professional body."},{name:"Ethiopia",code:"ET",framework:"National higher-education framework",note:"Programme structures and professional recognition vary by institution."}]},{name:"Southern Africa",countries:[{name:"South Africa",code:"ZA",framework:"CHE · SAQA · professional councils",note:"Qualification levels use the NQF; professional programmes have additional accreditation."},{name:"Zimbabwe",code:"ZW",framework:"ZIMCHE · professional regulators",note:"Programme structures vary by university and regulator."}]},{name:"Central Africa",countries:[{name:"Cameroon",code:"CM",framework:"MINESUP · national framework",note:"Both French- and English-language systems may be encountered."}]},{name:"North Africa",countries:[{name:"Egypt",code:"EG",framework:"NAQAAE · Supreme Council of Universities",note:"Professional and university requirements differ by programme."},{name:"Morocco",code:"MA",framework:"National higher-education framework",note:"Programme structures vary by institution and qualification."}]}]},
{name:"Asia",regions:[{name:"East Asia",countries:[{name:"China",code:"CN",framework:"National education authorities",note:"Institution, province and programme requirements may differ."},{name:"Japan",code:"JP",framework:"MEXT · professional accreditation bodies",note:"Programme structures and professional requirements vary by field."},{name:"South Korea",code:"KR",framework:"Ministry of Education · programme regulators",note:"Check institution and programme-specific requirements."}]},{name:"South Asia",countries:[{name:"India",code:"IN",framework:"UGC · AICTE · professional councils",note:"Different councils regulate professional programmes such as medicine, nursing and pharmacy."},{name:"Pakistan",code:"PK",framework:"HEC · professional councils",note:"Professional programme requirements are set by the relevant councils."},{name:"Bangladesh",code:"BD",framework:"UGC Bangladesh · professional councils",note:"Institution and programme accreditation should be checked."}]},{name:"Southeast Asia",countries:[{name:"Singapore",code:"SG",framework:"MOE · programme accreditation bodies",note:"Programme structures vary by institution and professional field."},{name:"Malaysia",code:"MY",framework:"MQA · professional councils",note:"The Malaysian Qualifications Framework applies alongside professional standards."},{name:"Philippines",code:"PH",framework:"CHED · PRC",note:"Professional programmes have additional licensure and curriculum requirements."},{name:"Indonesia",code:"ID",framework:"National higher-education framework",note:"Programme and institution requirements vary."}]},{name:"West Asia",countries:[{name:"United Arab Emirates",code:"AE",framework:"CAA · emirate-level regulators",note:"Requirements may differ by emirate, institution and programme."},{name:"Saudi Arabia",code:"SA",framework:"National education and professional regulators",note:"Check current programme and professional accreditation."}]}]},
{name:"Europe",regions:[{name:"Western Europe",countries:[{name:"United Kingdom",code:"GB",framework:"QAA · national regulators · professional bodies",note:"England, Scotland, Wales and Northern Ireland have distinct arrangements; course structures vary by university."},{name:"Ireland",code:"IE",framework:"QQI · professional regulators",note:"Programme and professional requirements vary by institution."},{name:"France",code:"FR",framework:"Ministry of Higher Education · professional bodies",note:"National degree structures and institution-specific pathways apply."}]},{name:"Northern Europe",countries:[{name:"Germany",code:"DE",framework:"Accreditation Council · state ministries",note:"State and institution requirements differ."},{name:"Sweden",code:"SE",framework:"Swedish Higher Education Authority",note:"Programme structures and professional requirements vary."},{name:"Switzerland",code:"CH",framework:"Swiss Accreditation Council · cantonal authorities",note:"Programme and institutional arrangements vary across the Swiss higher-education system."}]},{name:"Southern Europe",countries:[{name:"Italy",code:"IT",framework:"MUR · national quality assurance",note:"Degree classes and institution-specific study plans apply."},{name:"Spain",code:"ES",framework:"ANECA · regional quality agencies",note:"Programme structures may vary by region and university."},{name:"Netherlands",code:"NL",framework:"NVAO · national framework",note:"Research universities and universities of applied sciences have distinct pathways."},{name:"Poland",code:"PL",framework:"Polish Accreditation Committee",note:"Programme structures vary by institution and field."}]}]},
{name:"North America",regions:[{name:"Northern America",countries:[{name:"United States",code:"US",framework:"Institutional and state systems · specialist accreditors",note:"There is no single national university curriculum; degree and professional requirements vary by institution and state."},{name:"Canada",code:"CA",framework:"Provincial / territorial systems · specialist accreditors",note:"Education is primarily provincial and territorial; programme structures vary across institutions."}]},{name:"Central America & Caribbean",countries:[{name:"Mexico",code:"MX",framework:"SEP · national and professional accreditation",note:"Programme requirements vary by institution and profession."},{name:"Jamaica",code:"JM",framework:"University Council of Jamaica",note:"Check programme accreditation and institution-specific requirements."},{name:"Trinidad and Tobago",code:"TT",framework:"Accreditation Council of Trinidad and Tobago",note:"Check current programme and institutional accreditation."}]}]},
{name:"South America",regions:[{name:"South America",countries:[{name:"Brazil",code:"BR",framework:"MEC · national evaluation system",note:"Programme and professional requirements vary."},{name:"Argentina",code:"AR",framework:"CONEAU · national framework",note:"Some professional programmes have additional accreditation requirements."},{name:"Chile",code:"CL",framework:"CNA Chile · national framework",note:"Programme and institution accreditation should be checked."},{name:"Colombia",code:"CO",framework:"Ministry of National Education · CNA",note:"Programme and institutional requirements vary."},{name:"Peru",code:"PE",framework:"SUNEDU · SINEACE",note:"Verify the current institution and programme status."},{name:"Ecuador",code:"EC",framework:"CES · CACES",note:"Programme and institutional requirements vary."},{name:"Venezuela",code:"VE",framework:"National higher-education framework",note:"Check the current institution and programme requirements."}]}]},
{name:"Oceania",regions:[{name:"Australasia",countries:[{name:"Australia",code:"AU",framework:"AQF · TEQSA · professional accreditation bodies",note:"The AQF describes qualification levels; professional programmes have separate accreditation."},{name:"New Zealand",code:"NZ",framework:"NZQF · NZQA · professional councils",note:"Programme and professional requirements vary by qualification and provider."}]},{name:"Pacific Islands",countries:[{name:"Fiji",code:"FJ",framework:"Fiji Higher Education Commission",note:"Check the provider and programme accreditation."},{name:"Papua New Guinea",code:"PG",framework:"Higher Education system · professional bodies",note:"Programme requirements vary by institution and profession."}]}]}
];

function normalizeSearchText(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export default function CourseCatalog({ courses }: { courses: Course[] }) {
  const [activeContinent, setActiveContinent] = useState<string | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<CountryOption | null>(null);
  const [activeFaculty, setActiveFaculty] = useState<CourseFacultyLabel | "All areas">("All areas");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedOutline, setSelectedOutline] = useState<Course | null>(null);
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
      {!selectedCountry ? (
        <section className="curriculum-explorer" aria-label="Choose a curriculum location">
          <div className="curriculum-explorer-heading"><span className="curriculum-step">STEP 01 / CONTINENT</span><h2>{activeContinent ? "Choose a country." : "Where will you study?"}</h2><p>Start with a continent, then choose the country whose higher-education system you want to follow.</p></div>
          {!activeContinent ? <div className="continent-grid">{curriculumContinents.map((item,index)=><button className="continent-card" key={item.name} type="button" onClick={()=>setActiveContinent(item.name)}><span className="continent-card-number">0{index+1}</span><strong>{item.name}</strong><small>{item.regions.reduce((sum,region)=>sum+region.countries.length,0)} country pathways</small><span className="continent-card-arrow" aria-hidden="true">↗</span></button>)}</div> : <>
            <div className="curriculum-breadcrumb"><button type="button" onClick={()=>setActiveContinent(null)}>All continents</button><span>/</span><strong>{activeContinent}</strong></div>
            <div className="country-region-list">{curriculumContinents.find(item=>item.name===activeContinent)?.regions.map(region=><section className="country-region" key={region.name}><h3>{region.name}</h3><div className="country-grid">{region.countries.map(country=><button className="country-card" key={country.code} type="button" onClick={()=>{setSelectedCountry(country);setActiveFaculty("All areas");setQuery("");setPage(1);}}><span className="country-code">{country.code}</span><span className="country-card-copy"><strong>{country.name}</strong><small>{country.framework}</small></span><span className="country-card-arrow" aria-hidden="true">→</span></button>)}</div></section>)}</div>
          </>}
          <p className="curriculum-explorer-footnote">Country selection comes before faculties and courses. Professional programmes may also require approval from national regulators.</p>
        </section>
      ) : <>
        <div className="selected-curriculum-country"><div><span className="curriculum-step">STEP 02 / COUNTRY SELECTED</span><h2>{selectedCountry.name}</h2><p>{selectedCountry.framework}</p></div><button type="button" onClick={()=>setSelectedCountry(null)}>Change country</button></div>
        <div className="country-curriculum-note"><strong>Curriculum context</strong><span>{selectedCountry.note}</span></div>
        <CourseCodeMapper countryName={selectedCountry.name} />
        <div className="curriculum-directory-heading"><span className="curriculum-step">STEP 03 / ACADEMIC DIRECTORY</span><h2>Choose your faculty and programme.</h2><p>Explore available fields below. Course structures must be checked against relevant national, institutional and professional sources.</p></div>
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
                  <p className="catalog-description">Degree programme · Level-by-level curriculum</p>
                  <div className="course-outline-actions">
                    <button className="course-outline-action curriculum-card-action" type="button" onClick={() => setSelectedOutline(course)}>
                      <span className="course-outline-action-icon" aria-hidden="true">▤</span>
                      <span><strong>View programme curriculum</strong><small>100 level and above · course titles and codes</small></span>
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
        <CourseOutlines course={selectedOutline} countryCode={selectedCountry.code} countryName={selectedCountry.name} onClose={() => setSelectedOutline(null)} />
      )}
      {selectedCourse && (
        <CourseAssistant
          course={selectedCourse}
          onClose={() => setSelectedCourse(null)}
        />
      )}
      </>}
    </>
  );
}
