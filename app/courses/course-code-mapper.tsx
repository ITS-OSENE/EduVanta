"use client";

import { useMemo, useState } from "react";

type Alias = { country: string; codes: string[]; note: string };
type MasterCourse = { title: string; aliases: Alias[] };

const masterCourses: MasterCourse[] = [
 {title:"Introduction to Computer Science",aliases:[
  {country:"Nigeria",codes:["COS 101","CSC 101"],note:"Illustrative introductory-course aliases; confirm the code with the university."},
  {country:"United States",codes:["CS 101"],note:"A common example format, not a national code."},
  {country:"Canada",codes:["COMP 101","CSC 108H1 (University of Toronto example)"],note:"University-specific examples; the Toronto code belongs to its own catalogue."},
  {country:"United Kingdom",codes:["COMP1001"],note:"Illustrative module-code format only."},
  {country:"India",codes:["CS101"],note:"Illustrative subject-code format only."},
  {country:"Australia",codes:["COMP1000"],note:"Illustrative subject-code format only."},
  {country:"Singapore",codes:["CS1010"],note:"Illustrative subject-code format only."}
 ]},
 {title:"Calculus I / Elementary Mathematics",aliases:[
  {country:"Nigeria",codes:["MTH 101"],note:"Illustrative example from the submitted starter list."},
  {country:"United States",codes:["MATH 151"],note:"Illustrative example; numbering varies by college."},
  {country:"India",codes:["MA101"],note:"Illustrative subject-code format only."},
  {country:"Australia",codes:["MATH1001"],note:"Illustrative subject-code format only."},
  {country:"Singapore",codes:["MA1101"],note:"Illustrative subject-code format only."}
 ]},
 {title:"General Biology",aliases:[
  {country:"Nigeria",codes:["BIO 101"],note:"Illustrative example from the submitted starter list."},
  {country:"United States",codes:["BIOL 101"],note:"Illustrative example; institution-specific."},
  {country:"Canada",codes:["BIOL 101"],note:"Illustrative example; institution-specific."},
  {country:"United Kingdom",codes:["BIOM1001"],note:"Illustrative module-code format only."},
  {country:"Australia",codes:["BIOL1001"],note:"Illustrative subject-code format only."}
 ]},
 {title:"General Chemistry",aliases:[
  {country:"Nigeria",codes:["CHM 101"],note:"Illustrative example from the submitted starter list."},
  {country:"United States",codes:["CHEM 101"],note:"Illustrative example; institution-specific."},
  {country:"Australia",codes:["CHEM1001"],note:"Illustrative subject-code format only."}
 ]},
 {title:"General Physics",aliases:[
  {country:"Nigeria",codes:["PHY 101"],note:"Illustrative example from the submitted starter list."},
  {country:"United States",codes:["PHYS 101"],note:"Illustrative example; institution-specific."},
  {country:"India",codes:["PH101"],note:"Illustrative subject-code format only."}
 ]},
 {title:"Communication in English / Academic Writing",aliases:[
  {country:"Nigeria",codes:["GST 111"],note:"Illustrative example from the submitted starter list."},
  {country:"United States",codes:["ENGL 101"],note:"Illustrative example; institution-specific."}
 ]},
 {title:"Principles of Economics",aliases:[
  {country:"Nigeria",codes:["ECO 101"],note:"Illustrative example from the submitted starter list."},
  {country:"United States",codes:["ECON 101"],note:"Illustrative example; institution-specific."},
  {country:"United Kingdom",codes:["ECON1001"],note:"Illustrative module-code format only."}
 ]},
 {title:"Financial Accounting",aliases:[
  {country:"Nigeria",codes:["ACC 101"],note:"Illustrative example from the submitted starter list."},
  {country:"United States",codes:["ACCT 101"],note:"Illustrative example; institution-specific."},
  {country:"United Kingdom",codes:["ACCF1001"],note:"Illustrative module-code format only."},
  {country:"Australia",codes:["ACCT1001"],note:"Illustrative subject-code format only."}
 ]},
 {title:"Human Anatomy",aliases:[
  {country:"Nigeria",codes:["ANA 201"],note:"Illustrative example from the submitted starter list."},
  {country:"United States",codes:["ANAT 201"],note:"Illustrative example; institution-specific."},
  {country:"India",codes:["MB101"],note:"Illustrative subject-code format only."}
 ]},
 {title:"Foundations of Nursing",aliases:[
  {country:"Nigeria",codes:["NSC 201"],note:"Illustrative example from the submitted starter list; confirm against the relevant programme document."},
  {country:"United States",codes:["NURS 101"],note:"Illustrative example; institution-specific."},
  {country:"Australia",codes:["NURS1001"],note:"Illustrative subject-code format only."}
 ]},
 {title:"Introduction to Public Health",aliases:[
  {country:"United States",codes:["PUBH 101"],note:"Illustrative example; institution-specific."}
 ]},
 {title:"Principles of Management",aliases:[
  {country:"United States",codes:["MGMT 201"],note:"Illustrative example; institution-specific."},
  {country:"United Kingdom",codes:["BUSI1001"],note:"Illustrative module-code format only."},
  {country:"India",codes:["BB101"],note:"Illustrative subject-code format only."},
  {country:"Australia",codes:["MGMT1001"],note:"Illustrative subject-code format only."}
 ]}
];

export default function CourseCodeMapper({ countryName }: { countryName: string }) {
 const [query,setQuery]=useState("");
 const matches=useMemo(()=>{
  const term=query.trim().toLowerCase();
  return masterCourses.filter((item)=>!term || item.title.toLowerCase().includes(term) || item.aliases.some((alias)=>alias.country===countryName && alias.codes.some((code)=>code.toLowerCase().includes(term))));
 },[query,countryName]);
 const mapped=matches.filter((item)=>item.aliases.some((alias)=>alias.country===countryName));
 return (
  <section className="course-code-mapper" aria-labelledby="course-code-mapper-title">
   <div className="course-code-mapper-heading"><span className="curriculum-step">SMART COURSE MAPPER</span><h3 id="course-code-mapper-title">Find a subject by name or code.</h3><p>EduVanta links related subjects to a shared course name, while keeping each university’s code separate.</p></div>
   <label className="course-code-search-label" htmlFor="master-course-search">Search the course directory</label>
   <input id="master-course-search" className="course-code-search" value={query} onChange={(event)=>setQuery(event.target.value)} placeholder="Try computer science, CSC 101, anatomy..." />
   {mapped.length ? <div className="course-code-results">{mapped.map((item)=><article className="course-code-result" key={item.title}><div><strong>{item.title}</strong><span>{item.aliases.find((alias)=>alias.country===countryName)?.codes.join(" · ")}</span></div><p>{item.aliases.find((alias)=>alias.country===countryName)?.note}</p></article>)}</div> : <div className="course-code-empty"><strong>{query ? "No matching mapped course yet." : `No sample codes have been added for ${countryName} yet.`}</strong><p>Course names can still be explored in the faculty directory below. University-specific aliases will be added as they are verified.</p></div>}
   <p className="course-code-disclaimer">Important: these are starter examples, not a national master code list. Course codes are assigned by individual universities and may differ even within one country. Always confirm the code, title and credit value in your own university’s current catalogue.</p>
  </section>
 );
}
