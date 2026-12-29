export type StudyGuide = {
  introduction: string;
  learningOutcomes: string[];
  topics: { title: string; notes: string[] }[];
  practical: { title: string; scenario: string; questions: string[] };
  revision: string[];
  keyTerms: string[];
};

const guides: Record<string, StudyGuide> = {
  "maternal-and-child-health": {
    introduction: "This course examines health needs across pregnancy, childbirth, the postnatal period, infancy and childhood. It connects maternal wellbeing, newborn care, child development, family education and public-health services. The precise scope depends on the programme and the university's approved course specification.",
    learningOutcomes: ["Explain the continuum of care from preconception through pregnancy, birth and the postnatal period.","Describe core principles of newborn and child health, growth and development.","Discuss prevention, health promotion, referral and family-centred care.","Apply respectful communication, documentation, safeguarding and professional boundaries to learning cases."],
    topics: [
      {title:"Foundations of maternal and child health",notes:["Meaning, scope and historical development of maternal and child health services.","Maternal, newborn and child health indicators and the social determinants of health.","Continuum of care, family-centred practice, equity and respectful maternity care."]},
      {title:"Antenatal health and preparation for birth",notes:["Purpose and components of antenatal care and health education.","Maternal nutrition, wellbeing, birth preparedness and recognition of concerns requiring professional assessment.","Communication, consent, privacy and culturally respectful care."]},
      {title:"Care during labour and birth",notes:["Overview of the stages and physiology of labour.","Principles of supportive, safe and respectful intrapartum care.","Team communication, observation, documentation and timely escalation to qualified clinicians."]},
      {title:"Postnatal and newborn health",notes:["Postnatal recovery, maternal wellbeing and family support.","Newborn transition, thermal care, feeding support and routine observation.","Early recognition and referral of maternal or newborn warning signs by trained professionals."]},
      {title:"Child growth, development and preventive care",notes:["Physical, cognitive, emotional and social development across childhood.","Growth monitoring, immunisation principles, nutrition and injury prevention.","Partnership with caregivers and community health services."]},
      {title:"Community programmes and evidence-based practice",notes:["Maternal and child health services in primary healthcare.","Health education, outreach, records, audit and quality improvement.","Using current guidelines, research evidence and referral pathways."]},
    ],
    practical:{title:"Illustrative learning case: continuity of care",scenario:"A student is given a fictional case of a pregnant client attending an antenatal education session and later returning for a postnatal follow-up with a newborn. The exercise is to map the care pathway, identify education needs, demonstrate respectful communication and decide which observations must be escalated to the supervising clinician. It is a classroom exercise, not a treatment protocol.",questions:["What information belongs in a respectful antenatal history?","Which topics should be included in birth-preparedness education?","How would you explain the purpose of postnatal follow-up in plain language?","What should a student document and discuss with the clinical supervisor?"]},
    revision:["Differentiate antenatal, intrapartum and postnatal care.","Explain the importance of respectful, family-centred maternity care.","Discuss major domains of child growth and development.","Describe the role of primary healthcare in maternal and child health."],
    keyTerms:["Antenatal care","Intrapartum care","Postnatal care","Neonatal period","Growth monitoring","Immunisation","Family-centred care","Continuum of care"],
  },
  "pharmacodynamics-and-chemotherapy-i": {
    introduction:"This course introduces how medicines produce effects in the body and how selected medicines are used against disease. Students connect drug-receptor interactions, dose-response relationships, adverse effects, antimicrobial principles and safe professional practice.",
    learningOutcomes:["Explain pharmacodynamics and receptor interactions.","Interpret basic dose-response relationships and therapeutic index.","Distinguish intended effects, adverse effects, contraindications and interactions.","Discuss antimicrobial principles and the importance of responsible prescribing by authorised professionals."],
    topics:[
      {title:"Principles of pharmacodynamics",notes:["Drug-receptor interactions, agonists, partial agonists and antagonists.","Dose-response curves, potency, efficacy and therapeutic index.","Factors that influence response, including age, genetics and disease state."]},
      {title:"Drug safety and adverse effects",notes:["Adverse drug reactions, side effects, toxicity and allergy concepts.","Medication reconciliation, communication and reporting systems.","Ethical and legal responsibilities in medicine-related practice."]},
      {title:"Autonomic pharmacology",notes:["Overview of sympathetic and parasympathetic pathways.","Cholinergic and adrenergic receptors and broad drug classes.","Conceptual links between receptor activity and physiological response."]},
      {title:"Anti-infective principles",notes:["Major groups of antibacterial, antiviral, antifungal and antiparasitic agents.","Mechanisms of antimicrobial action and resistance.","Antimicrobial stewardship and the risks of inappropriate use."]},
      {title:"Chemotherapy and therapeutic decision-making",notes:["Principles of selective toxicity and therapeutic goals.","Monitoring, interactions and patient-specific considerations.","Use of evidence-based formularies and approved clinical guidance."]},
    ],
    practical:{title:"Illustrative learning exercise: interpreting a medicine profile",scenario:"A fictional medicine profile lists its therapeutic class, mechanism, intended effect, common cautions and monitoring considerations. Students organise the information into a medicine study card and explain why patient-specific decisions must be made by an authorised clinician.",questions:["What is the difference between potency and efficacy?","How does an antagonist differ from an agonist?","Why is antimicrobial stewardship important?","Which safety information should be checked in an approved reference?"]},
    revision:["Define pharmacodynamics and explain receptor binding.","Compare agonists and antagonists.","Explain therapeutic index and adverse drug reactions.","Discuss antimicrobial resistance and stewardship."],
    keyTerms:["Receptor","Agonist","Antagonist","Potency","Efficacy","Therapeutic index","Adverse drug reaction","Antimicrobial stewardship"],
  },
  "developmental-psychology": {
    introduction:"Developmental Psychology studies patterns of human change and continuity across the lifespan. It considers physical, cognitive, emotional and social development, and how biology, relationships, culture and environment interact.",
    learningOutcomes:["Describe major domains and stages of human development.","Compare influential developmental theories.","Explain how family, culture, health and environment shape development.","Apply developmental knowledge to respectful, age-appropriate communication and support."],
    topics:[
      {title:"Introduction and methods",notes:["Lifespan perspective and domains of development.","Longitudinal, cross-sectional and observational research.","Nature, nurture and the interaction between inherited and environmental influences."]},
      {title:"Major developmental theories",notes:["Cognitive development, psychosocial development and attachment perspectives.","Learning theories and sociocultural approaches.","Strengths, limitations and cultural considerations in applying theories."]},
      {title:"Infancy and early childhood",notes:["Early sensory, motor, language and social development.","Attachment, caregiver relationships, play and early learning.","Individual variation and developmental screening concepts."]},
      {title:"Middle childhood and adolescence",notes:["School-age cognitive, social and emotional development.","Identity, peer relationships, puberty and changing autonomy.","Family, school, community and media influences."]},
      {title:"Adulthood and ageing",notes:["Young and middle adulthood, relationships, work and life transitions.","Later-life development, adaptation and age-related change.","Avoiding stereotypes and recognising individual differences."]},
    ],
    practical:{title:"Illustrative learning exercise: developmental observation",scenario:"Students review a fictional observation record of a child at play. They identify examples of language, motor, social and problem-solving behaviour, then discuss what additional context would be needed before drawing conclusions. The exercise does not diagnose a child.",questions:["Which developmental domain is illustrated by each observation?","Why should one observation not be treated as a diagnosis?","How can culture and opportunity affect observed development?","What makes communication with caregivers respectful?"]},
    revision:["Compare two major theories of development.","Explain the interaction between heredity and environment.","Describe key developmental tasks in adolescence.","Discuss why development should be understood across the lifespan."],
    keyTerms:["Lifespan development","Attachment","Cognition","Socialisation","Temperament","Adolescence","Developmental milestone","Longitudinal study"],
  },
  "cultural-care-in-nursing": {
    introduction:"Cultural Care in Nursing explores how culture, identity, family, language, beliefs and social context influence a person's understanding of health and care. It prepares students to provide respectful, person-centred nursing without stereotyping individuals or assuming that everyone from a community shares the same beliefs.",
    learningOutcomes:["Explain culture, cultural identity, health beliefs and cultural safety.","Discuss how language, religion, family structure, migration and social conditions can influence health experiences.","Use respectful questions and shared decision-making to understand an individual's preferences.","Recognise bias, power differences and barriers to equitable care."],
    topics:[{title:"Culture and health",notes:["Culture as a changing set of shared meanings, practices and values; individuals may relate to culture in different ways.","How culture interacts with socioeconomic conditions, environment, education and access to services.","Avoiding assumptions and treating each person as an individual."]},{title:"Communication across difference",notes:["Plain-language communication, interpreters and checking understanding.","Respectful discussion of food, family involvement, modesty, spiritual practices and care preferences.","Confidentiality, consent and the person's right to make decisions."]},{title:"Cultural safety and humility",notes:["Self-reflection on personal assumptions, bias and professional power.","Distinguishing cultural awareness, competence, humility and safety.","Responding to discrimination and supporting equitable care."]},{title:"Family, community and traditional health practices",notes:["Understanding family and community roles without assuming who makes decisions.","Discussing traditional practices respectfully and considering safety with qualified supervisors.","Partnership with community resources and appropriate referral."]}],
    practical:{title:"Illustrative learning case: asking about care preferences",scenario:"A fictional patient says that a family practice and a dietary preference are important to them during a hospital stay. Students practise asking open, non-judgemental questions, confirming the patient's own wishes, documenting preferences appropriately and discussing feasible adjustments with the supervising team.",questions:["Which open questions help understand the patient's preferences?","How can the student avoid making assumptions based on identity?","When might an interpreter or cultural liaison be helpful?","How should preferences be documented and discussed with the care team?"]},
    revision:["Define cultural safety and cultural humility.","Explain how language barriers can affect care.","Discuss the difference between a cultural generalisation and an individual preference.","Describe ways to reduce bias in professional practice."],
    keyTerms:["Cultural safety","Cultural humility","Health belief","Person-centred care","Interpreter","Health equity","Implicit bias","Shared decision-making"],
  },
  "nursing-ethics-and-jurisprudence": {
    introduction:"Nursing Ethics and Jurisprudence examines the moral principles, professional standards and legal responsibilities that guide nursing practice. It focuses on patient rights, consent, confidentiality, accountability, professional boundaries and safe decision-making.",
    learningOutcomes:["Explain core ethical principles used in professional nursing.","Discuss consent, confidentiality, privacy and patient rights.","Identify professional accountability, negligence and scope-of-practice issues.","Use a structured ethical reasoning approach in classroom cases."],
    topics:[
      {title:"Ethical foundations of nursing",notes:["Autonomy, beneficence, non-maleficence, justice, dignity and fidelity.","Professional codes, values and moral responsibilities.","Ethical dilemmas and structured decision-making."]},
      {title:"Patient rights and informed consent",notes:["Information, capacity, voluntary choice and documentation.","Respect for refusal, privacy and culturally safe communication.","Special considerations for children and people requiring supported decision-making."]},
      {title:"Confidentiality and professional boundaries",notes:["Handling health information responsibly.","Appropriate professional relationships, social media and digital records.","Exceptions and escalation through lawful professional channels."]},
      {title:"Legal accountability and scope of practice",notes:["Professional registration, standards and accountability.","Negligence, duty of care, documentation and incident reporting concepts.","Working within competence and seeking supervision."]},
      {title:"Ethical challenges in contemporary practice",notes:["Resource allocation, end-of-life discussions and advocacy.","Team disagreements, whistleblowing and patient safety.","Reflective practice and continuing professional development."]},
    ],
    practical:{title:"Illustrative learning case: confidentiality",scenario:"A fictional student nurse is asked by a visitor to share details about a patient's condition. Students discuss how to protect privacy, establish the visitor's authority, respond respectfully and seek guidance from the supervising nurse. No real patient information is used.",questions:["Which ethical principles are relevant?","What is the difference between privacy and confidentiality?","Why does documentation matter?","When should a student seek supervision?"]},
    revision:["Explain the four commonly taught principles of biomedical ethics.","Discuss the elements of informed consent.","Describe professional accountability and scope of practice.","Apply an ethical decision-making framework to a case."],
    keyTerms:["Autonomy","Beneficence","Non-maleficence","Justice","Informed consent","Confidentiality","Accountability","Scope of practice"],
  },
};

const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export function getStudyGuide(title: string, faculty: string, discipline: string): StudyGuide {
  const normalizedSlug = slugify(title).replace(/-(i|ii|iii|iv|1|2|3|4)$/i, "");
  const exact = guides[normalizedSlug] ?? guides[slugify(title)];
  if (exact) return exact;
  const focus: Record<string, string[]> = {
    "STEM":["Foundational principles and terminology","Core models, laws and frameworks","Methods, tools and analytical techniques","Data interpretation and problem-solving","Applied design, laboratory or field work","Current developments and professional practice"],
    "Health & Medicine":["Foundations, scope and professional context","Relevant anatomy, physiology or health-science foundations","Common conditions, concepts or systems relevant to the subject","Assessment, investigation and interpretation principles","Evidence-based practice, safety and professional ethics","Community, team and service-delivery considerations"],
    "Business & Law":["Foundations, concepts and professional context","Institutions, regulation and operating environments","Methods, tools and analytical frameworks","Applied cases and decision-making","Ethics, governance and professional responsibilities","Current issues and strategic practice"],
    "Social Sciences":["Foundational theories and key concepts","Individuals, groups, institutions and society","Research methods and evidence","Contemporary social issues and applied analysis","Policy, practice and professional ethics","Case studies and current debates"],
    "Arts & Humanities":["Historical and cultural foundations","Key movements, theories and traditions","Critical analysis and interpretation","Methods, materials and creative practice","Contemporary debates and professional context","Independent research and presentation"],
    "Education":["Foundations of the discipline and educational context","Learners, development and inclusive practice","Curriculum, teaching and learning principles","Assessment, feedback and educational technology","Classroom, school or community application","Professional ethics and reflective practice"],
    "Agriculture & Services":["Foundations and scope of the discipline","Biological, environmental or service systems","Production, operations and resource management","Practical methods, quality and safety","Sustainability, economics and regulation","Field or industry application"],
  };
  const themes = focus[faculty] ?? focus["STEM"];
  const shortTitle = title.replace(/\s+(I|II|III|IV|1|2)$/i,"");
  return {
    introduction: title + " is studied within " + discipline + ". This guide introduces its central ideas, vocabulary, methods and applications. Use it alongside the official course specification, lecturer's notes and prescribed texts for your institution.",
    learningOutcomes:["Define the principal terms and explain the scope of " + shortTitle + ".","Describe major theories, principles or systems used in the subject.","Interpret examples and apply concepts to a relevant academic or professional context.","Evaluate evidence, limitations, ethical considerations and current developments."],
    topics: themes.map((theme,index)=>({title:theme,notes:["How this area connects to " + shortTitle + " and the wider discipline.","Important definitions, principles and frameworks students should be able to explain.","Examples, questions and connections to related topics in " + shortTitle + "."]})),
    practical:{title:"Illustrative learning activity: apply a course concept",scenario:"Choose one principle from " + shortTitle + ". Define it, explain the steps or reasoning involved, then apply it to a fictional classroom, laboratory, field, studio or workplace example appropriate to " + discipline + ". State any assumptions and explain what further evidence would be needed. This is a learning exercise, not professional advice.",questions:["Which concept from the course is being demonstrated?","What evidence or method supports the explanation?","What assumptions or limitations should be stated?","How would the result be communicated clearly and ethically?"]},
    revision:["Define five important terms from " + shortTitle + ".","Summarise the major principles and explain how they relate to one another.","Work through one applied example and justify each step.","Identify one current issue or debate in the subject.","Explain the ethical and professional responsibilities relevant to the discipline."],
    keyTerms:[shortTitle,"Core principle","Theory","Methodology","Evidence","Application","Professional practice","Critical analysis"],
  };
}
