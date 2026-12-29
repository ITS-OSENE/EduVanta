export type CourseFacultyLabel =
  | "STEM"
  | "Health & Medicine"
  | "Business & Law"
  | "Social Sciences"
  | "Arts & Humanities"
  | "Education"
  | "Agriculture & Services";

type DisciplineGroup = {
  name: string;
  image: string;
  courses: string[];
};

type FacultyGroup = {
  name: string;
  label: CourseFacultyLabel;
  className: string;
  disciplines: DisciplineGroup[];
};

export type Course = {
  id: string;
  title: string;
  faculty: string;
  facultyLabel: CourseFacultyLabel;
  discipline: string;
  className: string;
  image: string;
};

const facultyGroups: FacultyGroup[] = [
  {
    name: "Science, Technology, Engineering & Mathematics (STEM)",
    label: "STEM",
    className: "stem",
    disciplines: [
      {
        name: "Natural Sciences",
        image: "/courses/stem.jpg",
        courses: [
          "Biology",
          "Biochemistry",
          "Chemistry",
          "Physics",
          "Astronomy",
          "Earth Sciences",
          "Geology",
          "Meteorology",
          "Oceanography",
          "Environmental Science",
          "Zoology",
          "Botany",
          "Genetics",
          "Microbiology",
        ],
      },
      {
        name: "Mathematics & Statistics",
        image: "/courses/mathematics.jpg",
        courses: [
          "Pure Mathematics",
          "Applied Mathematics",
          "Statistics",
          "Actuarial Science",
          "Data Science",
          "Operations Research",
          "Financial Mathematics",
        ],
      },
      {
        name: "Computing & Information Technology",
        image: "/courses/computing.jpg",
        courses: [
          "Computer Science",
          "Software Engineering",
          "Artificial Intelligence",
          "Cybersecurity",
          "Information Systems",
          "Human-Computer Interaction",
          "Game Design",
          "Cloud Computing",
        ],
      },
      {
        name: "Engineering",
        image: "/courses/engineering.jpg",
        courses: [
          "Civil Engineering",
          "Engineering Mathematics",
          "Engineering Mechanics",
          "Engineering Materials",
          "Structural Analysis",
          "Thermodynamics",
          "Fluid Mechanics",
          "Electrical Circuit Theory",
          "Mechanical Engineering",
          "Electrical Engineering",
          "Electronic Engineering",
          "Chemical Engineering",
          "Aerospace Engineering",
          "Biomedical Engineering",
          "Industrial Engineering",
          "Petroleum Engineering",
          "Robotics",
          "Mechatronics",
          "Materials Science",
          "Nuclear Engineering",
        ],
      },
    ],
  },
  {
    name: "Health, Medicine & Veterinary Sciences",
    label: "Health & Medicine",
    className: "health",
    disciplines: [
      {
        name: "Clinical & Medical",
        image: "/courses/health.jpg",
        courses: [
          "Medicine (MBBS/MD)",
          "Medicine and Surgery",
          "Clinical Anatomy",
          "Medical Physiology",
          "Medical Biochemistry",
          "Pathology",
          "Medical Pharmacology",
          "Dentistry",
          "Pharmacy",
          "Optometry",
          "Veterinary Medicine",
        ],
      },
      {
        name: "Nursing & Allied Health",
        image: "/courses/nursing.jpg",
        courses: [
          "Nursing",
          "Developmental Psychology",
          "Cultural Care in Nursing",
          "Communication in Nursing",
          "Fundamentals of Nursing",
          "Anatomy and Physiology",
          "Nursing Ethics and Professional Practice",
          "Community Health Nursing",
          "Pharmacology in Nursing",
          "Medical-Surgical Nursing",
          "Maternal and Child Health Nursing",
          "Midwifery",
          "Physiotherapy",
          "Occupational Therapy",
          "Speech and Language Therapy",
          "Radiography",
          "Medical Laboratory Science",
          "Clinical Haematology",
          "Medical Microbiology",
          "Clinical Chemistry",
          "Immunology and Serology",
          "Histopathology and Cytology",
          "Transfusion Science",
          "Nutrition and Dietetics",
          "Audiology",
        ],
      },
      {
        name: "Public & Behavioral Health",
        image: "/courses/public-health.jpg",
        courses: [
          "Public Health",
          "Epidemiology",
          "Health Administration",
          "Clinical Psychology",
          "Pharmacology",
          "Toxicology",
        ],
      },
    ],
  },
  {
    name: "Business, Management & Law",
    label: "Business & Law",
    className: "business",
    disciplines: [
      {
        name: "Business & Commerce",
        image: "/courses/business.jpg",
        courses: [
          "Business Administration (BBA/MBA)",
          "Accounting",
          "Finance",
          "Marketing",
          "Human Resource Management",
          "Supply Chain & Logistics",
          "International Business",
          "Entrepreneurship",
          "Real Estate",
        ],
      },
      {
        name: "Law & Legal Studies",
        image: "/courses/law.jpg",
        courses: [
          "Law (LLB/JD)",
          "International Law",
          "Corporate Law",
          "Criminal Justice",
          "Criminology",
          "Legal Studies",
          "Intellectual Property Law",
        ],
      },
    ],
  },
  {
    name: "Social Sciences",
    label: "Social Sciences",
    className: "social-sciences",
    disciplines: [
      {
        name: "Economics & Politics",
        image: "/courses/economics.jpg",
        courses: [
          "Economics",
          "Political Science",
          "International Relations",
          "Public Policy",
          "Public Administration",
          "Development Studies",
        ],
      },
      {
        name: "Human Behavior & Society",
        image: "/courses/social-sciences.jpg",
        courses: [
          "Psychology",
          "Sociology",
          "Anthropology",
          "Social Work",
          "Human Geography",
          "Gender Studies",
          "Urban Planning",
          "Demography",
        ],
      },
      {
        name: "Media & Communication",
        image: "/courses/media.jpg",
        courses: [
          "Mass Communication",
          "Journalism",
          "Public Relations",
          "Advertising",
          "Film and Television Studies",
          "Digital Media",
        ],
      },
    ],
  },
  {
    name: "Arts & Humanities",
    label: "Arts & Humanities",
    className: "arts",
    disciplines: [
      {
        name: "Languages & Literature",
        image: "/courses/literature.jpg",
        courses: [
          "English Literature",
          "Creative Writing",
          "Linguistics",
          "Translation & Interpretation",
          "Modern Foreign Languages",
          "Classics (Latin/Greek)",
        ],
      },
      {
        name: "History, Philosophy & Religion",
        image: "/courses/history.jpg",
        courses: [
          "History",
          "Archaeology",
          "Philosophy",
          "Ethics",
          "Theology",
          "Religious Studies",
        ],
      },
      {
        name: "Visual & Performing Arts",
        image: "/courses/arts.jpg",
        courses: [
          "Fine Art",
          "Graphic Design",
          "Fashion Design",
          "Architecture",
          "Interior Design",
          "Music",
          "Drama/Theatre Arts",
          "Dance",
          "Photography",
        ],
      },
    ],
  },
  {
    name: "Education & Teaching",
    label: "Education",
    className: "education",
    disciplines: [
      {
        name: "Pedagogy & Instruction",
        image: "/courses/education.jpg",
        courses: [
          "Early Childhood Education",
          "Primary/Elementary Education",
          "Secondary Education (paired with specific subjects)",
          "Special Needs Education",
          "Educational Leadership",
          "Curriculum Studies",
          "TESOL (Teaching English to Speakers of Other Languages)",
        ],
      },
    ],
  },
  {
    name: "Agriculture, Forestry & Services",
    label: "Agriculture & Services",
    className: "agriculture",
    disciplines: [
      {
        name: "Agriculture & Food",
        image: "/courses/agriculture.jpg",
        courses: [
          "Agronomy",
          "Animal Science",
          "Horticulture",
          "Forestry",
          "Fisheries and Aquaculture",
          "Agricultural Economics",
          "Food Science and Technology",
        ],
      },
      {
        name: "Hospitality, Tourism & Sports",
        image: "/courses/hospitality.jpg",
        courses: [
          "Hospitality Management",
          "Tourism Management",
          "Culinary Arts",
          "Event Management",
          "Sports Science",
          "Kinesiology",
          "Aviation Management",
        ],
      },
    ],
  },
];

export const courseFaculties = facultyGroups.map(({ label, name }) => ({ label, name }));

const slugify = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const courseCatalog: Course[] = facultyGroups.flatMap((faculty) =>
  faculty.disciplines.flatMap((discipline) =>
    discipline.courses.map((title, index) => ({
      id: `${slugify(title)}-${slugify(discipline.name)}-${index}`,
      title,
      faculty: faculty.name,
      facultyLabel: faculty.label,
      discipline: discipline.name,
      className: faculty.className,
      image: discipline.image,
    })),
  ),
);

const featuredTitles = new Set([
  "Biology",
  "Medicine (MBBS/MD)",
  "Business Administration (BBA/MBA)",
]);

export const featuredCourses = courseCatalog.filter((course) => featuredTitles.has(course.title));
