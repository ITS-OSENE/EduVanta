export type CurriculumCourse = {
  code?: string;
  title: string;
  units?: number;
  note?: string;
};

export type CurriculumLevel = {
  level: number;
  courses: CurriculumCourse[];
  note?: string;
};

export type ProgrammeCurriculum = {
  award: string;
  duration: string;
  source: string;
  levels: CurriculumLevel[];
  electives?: string[];
};

const course = (code: string, title: string, units?: number): CurriculumCourse => ({ code, title, units });

export const programmeCurricula: Record<string, ProgrammeCurriculum> = {
  "Nursing Science": {
    award: "B.N.Sc.",
    duration: "5 years (UTME entry)",
    source: "NUC CCMAS 2023 — Allied Health Sciences, Nursing Science",
    levels: [
      { level: 100, courses: [
        course("GST 111","Communication in English I",2), course("GST 112","Nigerian Peoples and Culture",2),
        course("BIO 101","General Biology I",2), course("BIO 102","General Biology II",2),
        course("BIO 107","General Biology Practical I",1), course("BIO 108","General Biology Practical II",1),
        course("CHM 101","General Chemistry I",2), course("CHM 102","General Chemistry II",2),
        course("CHM 107","General Chemistry Practical I",1), course("CHM 108","General Chemistry Practical II",1),
        course("MTH 101","Elementary Mathematics",2), course("COS 101","Introduction to Computing Science",3),
        course("PHY 101","General Physics I",2), course("PHY 102","General Physics II",2),
        course("PHY 107","General Physics Practical I",1), course("PHY 108","General Physics Practical II",1),
      ]},
      { level: 200, courses: [
        course("GST 212","Philosophy, Logic and Human Existence",2), course("ENT 211","Entrepreneurship and Innovation",2),
        course("ANA 203","General and Systemic Embryology",2), course("ANA 201","Anatomy of Upper and Lower Limb",3),
        course("PIO 201","Introductory Physiology and Blood",2), course("BCH 201","Biochemistry – General and Medical I",2),
        course("NSC 201","Foundation of Professional Nursing Practice I",2), course("NSC 203","Developmental Psychology",1),
        course("PIO 212","Renal and Body Fluids Physiology",2), course("ANA 204","Anatomy of Thorax, Abdomen, Pelvis and Perineum",3),
        course("BCH 206","Biochemistry – General and Medical II",2), course("BCH 203","General Biochemistry Practical",1),
        course("NSC 202","Foundation of Nursing II",2), course("NSC 206","General and Cellular Pathology",2),
      ]},
      { level: 300, courses: [
        course("GST 312","Peace and Conflict Resolution",2), course("ENT 312","Venture Creation",2),
        course("PHA 301","Pharmacodynamics and Chemotherapy I",2), course("NSC 301","Epidemiology",1),
        course("NSC 303","Community/Public Health Nursing I",2), course("NSC 307","Human Nutrition",2),
        course("NSC 309","Nursing Ethics and Jurisprudence",2), course("NSC 313","Medical-Surgical Nursing I",2),
        course("NSC 302","Community/Public Health Nursing II",2), course("NSC 306","Medical-Surgical Nursing II",2),
        course("NSC 308","Medical-Surgical Nursing III",2), course("NSC 312","Medical-Surgical Nursing Practicum II (SIWES)",2),
        course("NSC 314","Mental Health Nursing I",2), course("PHA 302","Pharmacodynamics and Chemotherapy II",2),
      ]},
      { level: 400, courses: [
        course("NSC 401","Medical-Surgical Nursing Practicum III",3), course("NSC 403","Maternal and Child Health I",2),
        course("NSC 405","Mental Health Nursing II",2), course("NSC 411","Biostatistics",1),
        course("NSC 407","Research Methodology",2), course("NSC 409","Management of Nursing Services",2),
        course("NSC 402","Maternal and Child Health Nursing II",2), course("NSC 404","Maternal and Child Health Nursing Practicum I",2),
        course("NSC 406","Curriculum Development and Teaching Methodology",2), course("NSC 410","Community/Public Health Nursing III",2),
      ]},
      { level: 500, courses: [
        course("NSC 501","Community/Public Health Nursing II Practicum",2), course("NSC 503","Maternal and Child Health Practicum II",2),
        course("NSC 505","Maternal and Child Health Nursing III",2), course("NSC 509","Health and Nursing Informatics",2),
        course("NSC 511","Nursing Seminars",2), course("NSC 513","Health Economics",2),
        course("NSC 502","Maternal and Child Health Nursing Practicum IV",3), course("NSC 504","Community/Public Health Nursing IV",2),
        course("NSC 506","Community/Public Health Nursing Practicum III",2), course("NSC 508","Entrepreneurship in Nursing",2),
        course("NSC 510","Research Project",4),
      ]},
    ],
    electives: ["Cultural/Transcultural Nursing", "Neonatal Nursing", "Paediatric Nursing", "Orthopaedic Nursing", "Occupational Health Nursing", "Perioperative Nursing", "School Nursing", "Nephrology Nursing", "Gerontology Nursing", "Ophthalmic Nursing", "Emergency and Disaster Nursing"],
  },
  "Medical Laboratory Science": {
    award: "B.MLS.",
    duration: "5 years (UTME entry)",
    source: "NUC CCMAS 2023 — Allied Health Sciences, Medical Laboratory Science",
    levels: [
      { level: 100, courses: [
        course("GST 111","Communication in English",2), course("GST 112","Nigerian People and Culture",2),
        course("BIO 101","General Biology I",2), course("BIO 102","General Biology II",2),
        course("BIO 107","General Biology Practical I",1), course("BIO 108","General Biology Practical II",1),
        course("CHM 101","General Chemistry I",2), course("CHM 102","General Chemistry II",2),
        course("CHM 107","General Chemistry Practical I",1), course("CHM 108","General Chemistry Practical II",1),
        course("COS 101","Introduction to Computing Science",3), course("PHY 101","General Physics I",2),
        course("PHY 102","General Physics II",2), course("PHY 107","General Physics Practical I",1), course("PHY 108","General Physics Practical II",1),
      ]},
      { level: 200, courses: [
        course("GST 212","Philosophy, Logic and Human Existence",2), course("ENT 211","Entrepreneurship and Innovation",2),
        course("ANA 203","General and Systemic Embryology",2), course("BCH 201","General Biochemistry I",2),
        course("BCH 203","General Biochemistry Practical",1), course("ANA 202","Histology of Basic Tissues",2),
        course("MCB 201","Introduction to General Microbiology",2), course("MLS 201","Introduction to Medical Laboratory Science",2),
        course("PIO 201","Introductory Physiology and Blood",2), course("PIO 203","Physiology of Excitable Tissues",2),
        course("ANA 201","Anatomy of Upper and Lower Limb",2), course("BCH 202","General Biochemistry II",2),
        course("PIO 214","Introduction to Cardiovascular and Respiratory Physiology",2), course("PIO 216","Gastrointestinal Physiology",2),
        course("STA 201","Biostatistics",2),
      ]},
      { level: 300, courses: [
        course("GST 312","Peace and Conflict Resolution",2), course("ENT 312","Venture Creation",2),
        course("MLS 302","Basic Haematology",2), course("MLS 303","Basic Microbiology",2),
        course("MLS 304","Basic Histopathology",2), course("MLS 301","Basic Clinical Chemistry",2),
        course("MLS 307","Practical Exercise I",2), course("MLS 305","Basic Immunology",2),
        course("MLS 306","Laboratory Posting I",2), course("MLS 308","Fundamentals of Blood Group Serology",2),
        course("MLS 309","Basic Medical Parasitology and Entomology",2), course("MLS 310","Biomedical Engineering",2),
        course("PHA 301","Basic Pharmacology and Toxicology",2), course("BCH 304","Chemistry and Metabolism of Amino Acids and Proteins",2),
      ]},
      { level: 400, courses: [
        course("MLS 402","Medical Laboratory Haematology",2), course("MLS 403","Medical Laboratory Histopathology I",2),
        course("MLS 404","Medical Laboratory Microbiology I",2), course("MLS 405","Laboratory Instrumentation and Techniques",2),
        course("MLS 407","Practical Exercise II",2), course("MLS 410","Clinical Chemistry I",2),
        course("MLS 408","Laboratory Posting II",2), course("MLS 411","Blood Group Serology",2),
        course("MLS 412","Professional Ethics in Medical Laboratory Science",2), course("MLS 406","Research Methodology",2),
        course("MLS 401","Laboratory Management and Practice",2),
      ]},
      { level: 500, courses: [
        course("MLS 503","Practical Exercises III",2), course("MLS 505","Seminar",2),
        course("MLS 508","Clinical Chemistry II",2), course("MLS 510","Medical Laboratory Haematology II",2),
        course("MLS 512","Medical Laboratory Histopathology II",2), course("MLS 514","Medical Laboratory Microbiology II",2),
        course("MLS 502","Laboratory Posting III",2), course("MLS 504","Research Project",6),
      ]},
    ],
  },
  "Biochemistry": {
    award: "B.Sc.",
    duration: "4 years (UTME entry)",
    source: "NUC CCMAS 2023 — Sciences, Biochemistry",
    levels: [
      { level: 100, courses: [
        course("GST 111","Communication in English",2), course("GST 112","Nigerian Peoples and Culture",2),
        course("MTH 101","Elementary Mathematics I",2), course("MTH 102","Elementary Mathematics II",2),
        course("COS 101","Introduction to Computing Sciences",3), course("BIO 101","General Biology I",2),
        course("BIO 102","General Biology II",2), course("BIO 107","General Biology Practical I",1),
        course("BIO 108","General Biology Practical II",1), course("CHM 101","General Chemistry I",2),
        course("CHM 102","General Chemistry II",2), course("CHM 107","General Chemistry Practical I",1),
        course("CHM 108","General Chemistry Practical II",1), course("PHY 101","General Physics I",2),
        course("PHY 102","General Physics II",2), course("PHY 107","General Physics Practical I",1),
        course("PHY 108","General Physics Practical II",1),
      ]},
      { level: 200, courses: [
        course("GST 212","Philosophy, Logic and Human Existence",2), course("ENT 211","Entrepreneurship and Innovation",2),
        course("BCH 201","General Biochemistry I",2), course("BCH 202","General Biochemistry II",2),
        course("BCH 203","General Biochemistry Practical",1), course("STA 201","Statistics for Agriculture and Biological Sciences",3),
      ]},
      { level: 300, courses: [
        course("GST 312","Peace and Conflict Resolution",2), course("ENT 312","Venture Creation",2),
        course("BCH 301","Enzymology",2), course("BCH 302","Metabolism of Carbohydrates",2),
        course("BCH 303","Metabolism of Lipids",2), course("BCH 304","Metabolism of Amino Acids and Proteins",2),
        course("BCH 305","Structure and Functions of Nucleic Acids",2), course("BCH 306","Analytical Methods in Biochemistry",3),
        course("BCH 307","Membrane Biochemistry",2), course("BCH 308","Bioenergetics",1),
        course("BCH 309","Inorganic Biochemistry",1), course("BCH 399","Industrial Attachment",3),
      ]},
      { level: 400, courses: [
        course("BCH 401","Advanced Enzymology",2), course("BCH 402","Molecular Biochemistry",2),
        course("BCH 403","Metabolic Regulations",2), course("BCH 404","Biochemical Reasoning",1),
        course("BCH 405","Plant Biochemistry",2), course("BCH 406","Research Project",6),
        course("BCH 407","Bioinformatics",2), course("BCH 408","Biochemical Entrepreneurship",2),
      ]},
    ],
  },
  "Medicine and Surgery (MBBS/MBChB)": {
    award: "MBBS / MBChB",
    duration: "6 years (UTME entry)",
    source: "NUC CCMAS 2023 — Medicine and Dentistry",
    levels: [
      { level: 100, note: "Pre-professional year: foundational sciences and general university courses. The exact course list is set by each medical school.", courses: [
        course("","General Biology"), course("","General Chemistry"), course("","General Physics"),
        course("","Elementary Mathematics"), course("","Communication in English"), course("","Nigerian Peoples and Culture"),
      ]},
      { level: 200, note: "Basic Medical Sciences — first professional phase.", courses: [
        course("","Human Anatomy I and II"), course("","Human Physiology I and II"),
        course("","Medical Biochemistry I and II"), course("","Community Orientation and Psychology"),
        course("","Clinical Skills I and II"), course("","Medical Humanities"),
      ]},
      { level: 300, note: "Basic Medical Sciences continue; introductory pathology and pharmacology begin.", courses: [
        course("","Human Anatomy III"), course("","Human Physiology III"), course("","Medical Biochemistry III"),
        course("","Clinical Skills III"), course("","Community Diagnosis"), course("","Community Medicine"),
        course("","Pathology I"), course("","Pharmacology I"),
      ]},
      { level: 400, note: "Basic Clinical Sciences and early clinical teaching.", courses: [
        course("","Pathology II"), course("","Pharmacology II"), course("","Internal Medicine I"),
        course("","Surgery I"), course("","Clinical rotations and bedside teaching"),
      ]},
      { level: 500, note: "Clinical Sciences rotations.", courses: [
        course("","Internal Medicine and its specialties"), course("","Surgery and its specialties"),
        course("","Paediatrics and Child Health"), course("","Obstetrics and Gynaecology"),
        course("","Anaesthesia and Radiology"), course("","Clinical clerkships"),
      ]},
      { level: 600, note: "Final clinical phase, advanced postings and professional examination.", courses: [
        course("","Medicine and subspecialty rotations"), course("","Surgery and subspecialty rotations"),
        course("","Paediatrics and Child Health"), course("","Obstetrics and Gynaecology"),
        course("","Community Medicine"), course("","Supervised research project"),
      ]},
    ],
  },
};

export const programmeDurationByTitle: Record<string, string> = {
  "Nursing Science": "5 years",
  "Medical Laboratory Science": "5 years",
  "Biochemistry": "4 years",
  "Medicine and Surgery (MBBS/MBChB)": "6 years",
  "Dentistry": "6 years",
  "Pharmacy": "6 years",
  "Veterinary Medicine": "6 years",
  "Architecture": "5 years",
  "Law (LLB/JD)": "5 years",
};

const levelPlans: Record<string, string[][]> = {
  "STEM": [
    ["General Mathematics and Quantitative Reasoning","General Biology","General Chemistry","General Physics","Introduction to Computing","Communication in English","Laboratory / Studio Fundamentals"],
    ["Core Principles of {field}","Research Methods and Scientific Writing","Applied Statistics","Discipline Laboratory I","Computational Methods","Foundations of {field}"],
    ["Advanced {field} I","Discipline Laboratory II","Instrumentation and Measurement","Data Analysis","Design / Modelling Principles","Industrial or Field Practice"],
    ["Advanced {field} II","Special Topics in {field}","Research Design","Professional Ethics and Safety","Project Development","Technical Elective"],
    ["Current Developments in {field}","Final Year Research Project","Professional Practice","Industry Placement / Capstone","Advanced Technical Elective"],
    ["Advanced Professional Practice","Integrated Design / Clinical / Field Project","Research Dissertation","Professional Preparation"],
  ],
  "Health & Medicine": [
    ["General Biology","General Chemistry","General Physics","Basic Mathematics and Statistics","Introduction to Health Sciences","Communication in English","General Studies"],
    ["Human Anatomy and Physiology","Medical / Health Biochemistry","Foundations of {field}","Developmental Psychology","Basic Pathology","Professional Communication","Introductory Practical Skills"],
    ["Applied {field} I","Pharmacology / Therapeutics Foundations","Microbiology and Infection","Epidemiology and Public Health","Clinical / Laboratory Skills I","Professional Ethics"],
    ["Applied {field} II","Clinical / Laboratory Practice II","Research Methods","Health Promotion and Education","Evidence-Based Practice","Specialty Studies I"],
    ["Advanced {field} Practice","Clinical / Laboratory Placement","Health Services Management","Research Project","Specialty Studies II"],
    ["Advanced Clinical / Professional Practice","Integrated Case Management","Professional Internship","Dissertation / Capstone"],
  ],
  "Business & Law": [
    ["Principles of Management","Introduction to Economics","Business Mathematics","Financial Accounting I","Communication and Academic Writing","Introduction to Law and Society","Digital Skills"],
    ["Organisational Behaviour","Microeconomics and Macroeconomics","Financial Accounting II","Business Statistics","Principles of {field}","Business and Commercial Law"],
    ["Strategic Management","Financial Management","Marketing / Policy Analysis","Research Methods","Applied {field} I","Entrepreneurship and Innovation"],
    ["Corporate Governance and Ethics","Operations and Project Management","Applied {field} II","Taxation / Regulatory Framework","Industry Practice","Specialist Electives"],
    ["Strategic Leadership","Advanced {field}","Research Project","Professional Internship","Contemporary Issues in the Profession"],
    ["Advanced Professional Practice","Capstone Consultancy / Dissertation","Professional Placement","Specialist Seminar"],
  ],
  "Social Sciences": [
    ["Introduction to Sociology and Social Thought","Introduction to Psychology","Principles of Economics","Introduction to Political Science","Communication in English","Statistics for Social Sciences","Nigerian Society and Culture"],
    ["Social Research Methods","Social Statistics","Classical and Contemporary Theory","Human Behaviour and Society","Foundations of {field}","Development and Social Change"],
    ["Applied {field} I","Qualitative Research Methods","Quantitative Data Analysis","Public Policy and Institutions","Social Problems and Interventions","Fieldwork I"],
    ["Applied {field} II","Advanced Research Methods","Programme Evaluation","Contemporary Issues in {field}","Fieldwork II","Research Proposal"],
    ["Advanced Topics in {field}","Policy / Community Practice","Research Project","Professional Internship","Specialist Electives"],
    ["Advanced Professional Practice","Dissertation / Capstone","Policy or Community Placement","Professional Seminar"],
  ],
  "Arts & Humanities": [
    ["Introduction to {field}","Critical Reading and Interpretation","History of Ideas and Culture","Communication and Academic Writing","Research and Information Skills","Creative / Studio Practice I"],
    ["Theory and Methods in {field}","Historical and Cultural Contexts","Text / Image / Performance Analysis","Creative / Studio Practice II","Digital Humanities","Research Methods"],
    ["Advanced {field} I","Specialist Techniques and Practice","Criticism and Interpretation","Professional Practice and Ethics","Curatorial / Production Workshop","Elective Studies"],
    ["Advanced {field} II","Contemporary Debates","Independent Creative Project","Research Seminar","Industry / Community Placement"],
    ["Special Topics in {field}","Final Project / Dissertation","Professional Portfolio","Advanced Studio / Field Practice","Career and Enterprise Skills"],
    ["Advanced Professional Portfolio","Dissertation / Major Production","Professional Placement","Public Presentation"],
  ],
  "Education": [
    ["Foundations of Education","Educational Psychology","Introduction to {field}","Communication in English","ICT in Education","Sociology of Education","General Studies"],
    ["Curriculum Studies","Child and Adolescent Development","Educational Measurement","Teaching Methods I","Inclusive Education","Instructional Technology"],
    ["Teaching Methods II","Classroom Assessment","Educational Research Methods","Guidance and Counselling","Subject / Specialisation Studies","Microteaching"],
    ["Educational Administration","Teaching Practice I","Curriculum Evaluation","Educational Statistics","Special Needs and Inclusive Practice","School Organisation"],
    ["Teaching Practice II","Education Policy and Planning","Research Project","Professional Ethics","Advanced Specialisation"],
    ["Advanced Teaching Practice","Dissertation / Capstone","Educational Leadership","Professional Portfolio"],
  ],
  "Agriculture & Services": [
    ["Introduction to {field}","General Biology","General Chemistry","Mathematics and Statistics","Introduction to Economics","Communication in English","Practical Skills I"],
    ["Principles of Production and Management","Soil / Food / Service Science","Biological Systems","Applied Economics","Practical Skills II","Research and Data Skills"],
    ["Applied {field} I","Resource and Operations Management","Quality and Safety Systems","Field / Laboratory Practice I","Entrepreneurship","Environmental Sustainability"],
    ["Applied {field} II","Planning and Development","Research Methods","Field / Industry Practice II","Policy and Regulation","Specialist Elective"],
    ["Advanced {field}","Final Year Research Project","Professional Placement","Enterprise and Innovation","Specialist Practice"],
    ["Advanced Professional Practice","Capstone / Dissertation","Industry Internship","Professional Seminar"],
  ],
};

const durationFor = (title: string, faculty: string) => {
  if (programmeDurationByTitle[title]) return programmeDurationByTitle[title];
  if (faculty === "Health & Medicine") return "4 years typical; confirm programme requirements";
  if (faculty === "STEM" && /engineering|architecture/i.test(title)) return "5 years (programme dependent)";
  return "4 years (typical; confirm with your university)";
};

export function getProgrammeCurriculum(title: string, faculty: string, discipline: string): ProgrammeCurriculum {
  const exact = programmeCurricula[title];
  if (exact) return exact;
  const duration = durationFor(title, faculty);
  const years = /6 years/.test(duration) ? 6 : /5 years/.test(duration) ? 5 : 4;
  const plan = levelPlans[faculty] ?? levelPlans["STEM"];
  const levels: CurriculumLevel[] = Array.from({ length: years }, (_, index) => {
    const level = (index + 1) * 100;
    const courses = plan[index].map((name, itemIndex) => ({
      title: name.replaceAll("{field}", title),
      note: undefined,
    }));
    if (index === 1) courses.unshift({ title: title + " I", note: undefined });
    if (index === 2) courses.unshift({ title: title + " II", note: undefined });
    return {
      level,
      courses,
      note: "Indicative programme study map for " + title + ". Confirm exact course titles, codes, semester placement and professional requirements in your university's approved handbook.",
    };
  });
  return {
    award: "Undergraduate programme",
    duration,
    source: "EduVanta indicative study map · " + discipline,
    levels,
  };
}
