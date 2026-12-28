import { NextResponse } from "next/server";
import { courseCatalog } from "@/app/courses/data";

export const dynamic = "force-dynamic";

const palettes = [
  ["#641E32", "#C5A15A", "#F5EFE3"],
  ["#243D4A", "#C5A15A", "#F5EFE3"],
  ["#354A3B", "#C5A15A", "#F5EFE3"],
  ["#49344E", "#C5A15A", "#F5EFE3"],
  ["#6A4934", "#C5A15A", "#F5EFE3"],
];

function escapeXml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;",
  })[char] as string);
}

function artFor(title: string, discipline: string, seed: number) {
  const text = `${title} ${discipline}`.toLowerCase();
  if (/nurs|midwi|medicine|surgery|dent|pharmacy|medical|laboratory|clinical|health|physio|radiograph|optometr|veterinary|audiology|nutrition|toxicology|pharmacology|epidemiology/.test(text)) return "health";
  if (/civil|mechanical|electrical|electronic|chemical|aerospace|biomedical|industrial|petroleum|robot|mechatronic|nuclear|materials|architecture|urban planning/.test(text)) return "engineering";
  if (/computer|software|artificial intelligence|cyber|information systems|cloud|data science|game design|human-computer|digital media/.test(text)) return "computing";
  if (/biology|zoology|botany|genetics|microbiology|chemistry|physics|geology|earth science|astronomy|meteorology|oceanography|environment|forestry|animal science|agronomy|horticulture|fisheries|food science/.test(text)) return "science";
  if (/law|legal|justice|criminology/.test(text)) return "law";
  if (/business|account|finance|marketing|management|commerce|entrepreneur|real estate|economics|supply chain/.test(text)) return "business";
  if (/art|design|fashion|music|drama|theatre|dance|photograph|film|creative writing|literature|language|linguistic|history|archaeology|philosophy|theology|religious|classics/.test(text)) return "arts";
  if (/education|teaching|curriculum|tesol|pedagogy/.test(text)) return "education";
  if (/hospitality|tourism|culinary|event|sports|kinesiology|aviation/.test(text)) return "services";
  return "research";
}

function illustration(kind: string, a: string, b: string, c: string, seed: number) {
  const shift = seed % 28;
  const common = `<circle cx="400" cy="225" r="142" fill="${b}" opacity=".12"/><circle cx="400" cy="225" r="108" fill="none" stroke="${b}" stroke-opacity=".45" stroke-width="2" stroke-dasharray="4 10"/><path d="M0 360 Q180 ${315 + shift} 360 370 T720 350 V450 H0Z" fill="${a}" opacity=".08"/>`;
  const scenes: Record<string, string> = {
    health: `<path d="M340 100h120v42h-39v39h-42v-39h-39z" fill="${b}"/><rect x="265" y="190" width="270" height="155" rx="20" fill="${c}" stroke="${a}" stroke-width="5"/><path d="M400 225v85M358 267h84" stroke="${a}" stroke-width="18" stroke-linecap="round"/><circle cx="400" cy="267" r="54" fill="none" stroke="${b}" stroke-width="5"/><path d="M220 345q-20-70 30-110t75 5l-15 105M500 345q-12-75 38-110t75 10l-12 100" fill="${a}" opacity=".22"/>`,
    engineering: `<path d="M190 345V205l75-55 75 55v140M380 345V125l85-45 85 45v220" fill="${c}" stroke="${a}" stroke-width="8"/><path d="M190 205h150M380 125h170M220 245h35m40 0h35M420 165h35m40 0h35M220 295h35m40 0h35M420 220h35m40 0h35" stroke="${b}" stroke-width="9"/><path d="M150 350h420" stroke="${a}" stroke-width="9" stroke-linecap="round"/><path d="M260 110l140-45 145 45" fill="none" stroke="${b}" stroke-width="5"/>`,
    computing: `<rect x="205" y="115" width="390" height="245" rx="18" fill="${a}"/><rect x="222" y="132" width="356" height="205" rx="8" fill="${c}"/><path d="M265 180h125m-125 36h185m-185 36h95m-95 36h155" stroke="${b}" stroke-width="9" stroke-linecap="round"/><path d="M370 360v28m-45 0h90" stroke="${a}" stroke-width="12" stroke-linecap="round"/><circle cx="520" cy="180" r="22" fill="${b}" opacity=".8"/>`,
    science: `<path d="M340 100h120M365 100v100l-80 130q-15 28 20 28h190q35 0 20-28l-80-130V100" fill="${c}" stroke="${a}" stroke-width="7"/><path d="M320 280q80-35 160 0l35 60H285z" fill="${b}" opacity=".7"/><circle cx="355" cy="290" r="10" fill="${c}"/><circle cx="430" cy="315" r="8" fill="${c}"/><path d="M245 160q-40 30 0 60t0 60M550 155q40 30 0 60t0 60" fill="none" stroke="${b}" stroke-width="7"/>`,
    law: `<path d="M400 110v230M300 160h200M330 160l-65 120h130zM470 160l-65 120h130z" fill="${c}" stroke="${a}" stroke-width="7"/><path d="M280 285h170M385 285h170M325 350h150" stroke="${b}" stroke-width="13" stroke-linecap="round"/><path d="M400 90l-25 20h50z" fill="${b}"/>`,
    business: `<rect x="230" y="195" width="340" height="150" rx="14" fill="${c}" stroke="${a}" stroke-width="7"/><path d="M290 195v-50h220v50M290 255h220M290 300h85m35 0h100" fill="none" stroke="${a}" stroke-width="8"/><path d="M300 170l55-45 55 25 70-65" fill="none" stroke="${b}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M480 85h0l-2 45 45-45" fill="${b}"/>`,
    arts: `<path d="M260 325q-55-120 35-210t210 0q90 90 20 210z" fill="${c}" stroke="${a}" stroke-width="7"/><path d="M310 285q-20-70 40-105t100 5q45 50 0 100" fill="none" stroke="${b}" stroke-width="12"/><circle cx="340" cy="205" r="16" fill="${a}"/><circle cx="420" cy="180" r="18" fill="${b}"/><circle cx="475" cy="245" r="14" fill="${a}"/><path d="M260 355h280" stroke="${a}" stroke-width="10" stroke-linecap="round"/>`,
    education: `<path d="M230 190l170-85 170 85-170 85z" fill="${a}"/><path d="M285 230v85q115 85 230 0v-85l-115 58z" fill="${c}" stroke="${a}" stroke-width="6"/><path d="M570 195v105" stroke="${b}" stroke-width="9"/><circle cx="570" cy="315" r="15" fill="${b}"/><path d="M320 345h160" stroke="${b}" stroke-width="10" stroke-linecap="round"/>`,
    services: `<path d="M250 340V205l150-105 150 105v135z" fill="${c}" stroke="${a}" stroke-width="7"/><path d="M330 340v-95h140v95M365 175h70" fill="none" stroke="${b}" stroke-width="10"/><circle cx="400" cy="205" r="24" fill="${b}"/><path d="M185 355h430" stroke="${a}" stroke-width="9" stroke-linecap="round"/>`,
    research: `<rect x="260" y="135" width="280" height="220" rx="12" fill="${c}" stroke="${a}" stroke-width="7"/><path d="M300 300l65-70 55 35 85-100" fill="none" stroke="${b}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><circle cx="365" cy="230" r="10" fill="${a}"/><circle cx="420" cy="265" r="10" fill="${a}"/><circle cx="505" cy="165" r="10" fill="${a}"/>`,
  };
  return common + scenes[kind];
}

export async function GET(_request: Request, context: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await context.params;
  const course = courseCatalog.find((item) => item.id === courseId);
  if (!course) return new NextResponse("Course not found", { status: 404 });
  const seed = [...course.id].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const [a, b, c] = palettes[seed % palettes.length];
  const kind = artFor(course.title, course.discipline, seed);
  const title = escapeXml(course.title);
  const label = escapeXml(course.discipline);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${c}"/><stop offset="1" stop-color="#E9DDC8"/></linearGradient><pattern id="grain" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="${a}" opacity=".08"/></pattern></defs><rect width="800" height="450" fill="url(#bg)"/><rect width="800" height="450" fill="url(#grain)"/><path d="M0 0h800v12H0z" fill="${b}"/><path d="M0 438h800v12H0z" fill="${a}"/><g opacity=".16" stroke="${a}" fill="none"><path d="M35 70h110M35 90h70M655 80h110M695 100h70M45 380h90M665 375h90" stroke-width="3"/><circle cx="95" cy="225" r="38" stroke-width="2"/><circle cx="705" cy="225" r="38" stroke-width="2"/></g><g transform="translate(0 ${shift/3})">${illustration(kind,a,b,c,seed)}</g><text x="48" y="55" font-family="Georgia,serif" font-size="17" letter-spacing="4" fill="${a}" opacity=".72">EDUVANTA  /  ACADEMIC LIBRARY</text><text x="48" y="405" font-family="Georgia,serif" font-size="29" font-weight="bold" fill="${a}">${title}</text><text x="752" y="405" text-anchor="end" font-family="Arial,sans-serif" font-size="14" letter-spacing="2" fill="${a}" opacity=".72">${label.toUpperCase()}</text></svg>`;
  return new NextResponse(svg, {
    headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800" },
  });
}
