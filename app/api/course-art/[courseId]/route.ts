import { courseCatalog } from "@/app/courses/data";

function photoTags(title: string, discipline: string) {
  const text = `${title} ${discipline}`.toLowerCase();
  const specific = title
    .toLowerCase()
    .replace(/\\([^)]*\\)/g, "")
    .replace(/[^a-z0-9]+/g, ",")
    .replace(/^,+|,+$/g, "");

  let subject = "university,academic,student";
  if (/nurs|midwi/.test(text)) subject = "nurse,nursing,hospital,patient";
  else if (/medicine|surgery|clinical|dent|veterinary/.test(text)) subject = "doctor,medical,hospital,clinical";
  else if (/pharmacy|pharmacology|toxicology/.test(text)) subject = "pharmacist,pharmacy,medicine,pills";
  else if (/laboratory|medical lab|biochem|microbiolog|pathology/.test(text)) subject = "laboratory,microscope,scientist,research";
  else if (/health|physio|radiograph|optometr|nutrition|epidemiology/.test(text)) subject = "healthcare,clinic,medical,health";
  else if (/civil|mechanical|electrical|electronic|chemical|aerospace|biomedical|industrial|petroleum|robot|mechatronic|nuclear|materials|architecture|urban planning/.test(text)) subject = "engineering,construction,engineer,architecture";
  else if (/computer|software|artificial intelligence|cyber|information systems|cloud|data science|game design|digital media/.test(text)) subject = "computer,programming,technology,software";
  else if (/biology|zoology|botany|genetics|chemistry|physics|geology|earth science|astronomy|meteorology|oceanography|environment|forestry|animal science|agronomy|horticulture|fisheries|food science/.test(text)) subject = "science,research,laboratory,university";
  else if (/law|legal|justice|criminology/.test(text)) subject = "law,legal,justice,court";
  else if (/business|account|finance|marketing|management|commerce|entrepreneur|real estate|economics|supply chain/.test(text)) subject = "business,office,meeting,finance";
  else if (/art|design|fashion|music|drama|theatre|dance|photograph|film|creative writing|literature|language|history|archaeology|philosophy|theology/.test(text)) subject = "art,design,creative,studio";
  else if (/education|teaching|curriculum|tesol|pedagogy/.test(text)) subject = "teacher,classroom,education,students";
  else if (/hospitality|tourism|culinary|event|sports|kinesiology|aviation/.test(text)) subject = "hospitality,tourism,professional,training";

  return `${specific},${subject}`
    .split(",")
    .filter(Boolean)
    .slice(0, 9)
    .join(",");
}

function stableSeed(value: string) {
  return [...value].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 7);
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ courseId: string }> },
) {
  const { courseId } = await context.params;
  const course = courseCatalog.find((item) => item.id === courseId);

  if (!course) {
    return new Response("Course not found", { status: 404 });
  }

  const tags = photoTags(course.title, course.discipline);
  const lock = stableSeed(course.id);
  const imageUrl = `https://loremflickr.com/960/600/${tags}?lock=${lock}`;

  return Response.redirect(imageUrl, 302);
}
