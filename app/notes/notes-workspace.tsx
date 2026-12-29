"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createStudentNote, deleteStudentNote, saveStudentNote } from "./actions";

type Note = {
  id: string;
  title: string;
  content: string;
  drawing: string;
  updatedAt: string;
};

type Point = { x: number; y: number };
type DrawTool = "pen" | "eraser" | "highlighter" | "paint" | "scroll";
type Stroke = {
  points: Point[];
  tool: DrawTool;
  color: string;
  size: number;
};

type Diagram = {
  id: string;
  title: string;
  faculty: string;
  description: string;
};

const diagrams: Diagram[] = [
  { id: "heart", title: "Human heart — simplified", faculty: "Health sciences & medicine", description: "Trace a simplified outline of the heart, chambers and major vessels." },
  { id: "lungs", title: "Lungs and airways", faculty: "Health sciences & medicine", description: "Practise the lung outlines, trachea and branching airways." },
  { id: "neuron", title: "Neuron (nerve cell)", faculty: "Health sciences & medicine", description: "Trace the cell body, dendrites, axon and myelin segments." },
  { id: "circuit", title: "Basic electric circuit", faculty: "Engineering", description: "Trace a simple circuit with a battery, resistor and lamp." },
  { id: "bridge", title: "Truss bridge", faculty: "Engineering", description: "Follow the deck, supports and triangular truss structure." },
  { id: "plant-cell", title: "Plant cell", faculty: "Natural & applied sciences", description: "Trace the cell wall, membrane, nucleus and organelles." },
  { id: "floor-plan", title: "Room floor plan", faculty: "Architecture & built environment", description: "Practise a simple floor plan with rooms, doors and windows." },
  { id: "molecule", title: "Simple molecule structure", faculty: "Natural & applied sciences", description: "Trace atoms and bonds in a simple molecular model." },
  { id: "leaf", title: "Leaf structure", faculty: "Agriculture & environmental sciences", description: "Trace the leaf blade, midrib, veins and petiole." },
  { id: "flower", title: "Flower anatomy", faculty: "Agriculture & environmental sciences", description: "Practise the main parts of a flower and their arrangement." },
  { id: "building", title: "Building elevation", faculty: "Architecture & built environment", description: "Trace a simple building elevation, roofline, windows and entrance." },
  { id: "bar-chart", title: "Bar chart", faculty: "Business & social sciences", description: "Practise drawing and labelling a simple data chart." },
  { id: "globe", title: "Earth and equator", faculty: "Arts & humanities", description: "Trace a simplified globe, equator and meridians." },

  { id: "skeleton", title: "Human skeleton", faculty: "Health sciences & medicine", description: "Trace the skull, spine, rib cage, pelvis and major limb bones." },
  { id: "digestive", title: "Digestive system", faculty: "Health sciences & medicine", description: "Follow the oesophagus, stomach, liver and intestinal tract." },
  { id: "kidney", title: "Kidney cross-section", faculty: "Health sciences & medicine", description: "Trace the kidney outline, central pelvis and branching structures." },
  { id: "eye", title: "Human eye cross-section", faculty: "Health sciences & medicine", description: "Practise the main layers and structures shown in an eye cross-section." },
  { id: "gear", title: "Gear and axle system", faculty: "Engineering", description: "Trace two meshing gears, their centres and the connected axle." },
  { id: "beam", title: "Beam loading diagram", faculty: "Engineering", description: "Practise a simply supported beam with a distributed load and reactions." },
  { id: "solar-panel", title: "Solar panel layout", faculty: "Engineering", description: "Trace a small photovoltaic panel array and its connections." },
  { id: "network", title: "Computer network topology", faculty: "Computer & information sciences", description: "Trace a basic star network showing a central switch and connected devices." },
  { id: "atom", title: "Atomic structure", faculty: "Natural & applied sciences", description: "Trace a simple atomic model with a nucleus and electron shells." },
  { id: "water-cycle", title: "Water cycle", faculty: "Natural & applied sciences", description: "Follow evaporation, condensation, precipitation and collection." },
  { id: "solar-system", title: "Solar system overview", faculty: "Natural & applied sciences", description: "Trace the Sun and simplified planetary orbits." },
  { id: "ecosystem", title: "Ecosystem and food chain", faculty: "Natural & applied sciences", description: "Practise a simple ecosystem with producers and consumers." },
  { id: "soil-profile", title: "Soil profile", faculty: "Agriculture & environmental sciences", description: "Trace soil horizons, surface vegetation and root layers." },
  { id: "irrigation", title: "Field irrigation layout", faculty: "Agriculture & environmental sciences", description: "Trace a simple irrigation channel and field distribution lines." },
  { id: "supply-demand", title: "Supply and demand graph", faculty: "Business & social sciences", description: "Practise axes, supply and demand curves, and their intersection." },
  { id: "learning-cycle", title: "Learning cycle", faculty: "Education", description: "Trace a four-stage learning cycle and the links between its stages." },
  { id: "law-hierarchy", title: "Court structure chart", faculty: "Law & public administration", description: "Practise a simple hierarchy chart of court levels and appeals." },
  { id: "timeline", title: "Historical timeline", faculty: "Arts & humanities", description: "Trace a timeline with dates, periods and event markers." },
];

const inkColours = ["#4d2637", "#245c82", "#24734e", "#a64d34", "#7650a4", "#252525"];

function readStrokes(value: string): Stroke[] {
  try {
    const parsed: unknown = JSON.parse(value || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((item): Stroke[] => {
      // Backward compatibility with the original notes format (arrays of points).
      if (Array.isArray(item)) {
        const points = item.filter((point): point is Point =>
          point !== null && typeof point === "object" &&
          Number.isFinite((point as Point).x) && Number.isFinite((point as Point).y)
        );
        return points.length ? [{ points, tool: "pen", color: "#4d2637", size: 3.4 }] : [];
      }
      if (!item || typeof item !== "object") return [];
      const stroke = item as Partial<Stroke>;
      if (!Array.isArray(stroke.points)) return [];
      const points = stroke.points.filter((point): point is Point =>
        point !== null && typeof point === "object" &&
        Number.isFinite((point as Point).x) && Number.isFinite((point as Point).y)
      );
      if (!points.length) return [];
      const tool: DrawTool = stroke.tool === "eraser" || stroke.tool === "highlighter" || stroke.tool === "paint" ? stroke.tool : "pen";
      const color = typeof stroke.color === "string" && /^#[0-9a-f]{6}$/i.test(stroke.color) ? stroke.color : "#4d2637";
      const size = Number.isFinite(stroke.size) ? Math.max(1, Math.min(60, Number(stroke.size))) : 3.4;
      return [{ points, tool, color, size }];
    });
  } catch {
    return [];
  }
}

function strokePath(stroke: Stroke) {
  return stroke.points.map((point, index) =>
    (index === 0 ? "M " : "L ") + (point.x * 1000) + " " + (point.y * 1200)
  ).join(" ");
}

function cleanRichText(html: string) {
  const parsed = new DOMParser().parseFromString("<div>" + html + "</div>", "text/html");
  const root = parsed.body.firstElementChild;
  const allowed = new Set(["p", "div", "br", "strong", "b", "em", "i", "u", "ul", "ol", "li"]);
  const output = document.createElement("div");

  function copyNode(node: Node): Node | null {
    if (node.nodeType === Node.TEXT_NODE) return document.createTextNode(node.textContent || "");
    if (node.nodeType !== Node.ELEMENT_NODE) return null;
    const element = node as HTMLElement;
    const tag = element.tagName.toLowerCase();
    const children = Array.from(element.childNodes).map(copyNode).filter((child): child is Node => child !== null);
    if (!allowed.has(tag)) {
      const fragment = document.createDocumentFragment();
      children.forEach((child) => fragment.appendChild(child));
      return fragment;
    }
    const safe = document.createElement(tag);
    children.forEach((child) => safe.appendChild(child));
    return safe;
  }

  if (root) Array.from(root.childNodes).forEach((node) => {
    const safe = copyNode(node);
    if (safe) output.appendChild(safe);
  });
  return output.innerHTML;
}

function RichTextEditor({ noteId, value, onChange }: { noteId: string; value: string; onChange: (value: string) => void }) {
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editorRef.current) editorRef.current.innerHTML = cleanRichText(value);
  }, [noteId]);

  function format(command: "bold" | "italic" | "underline") {
    editorRef.current?.focus();
    document.execCommand(command, false);
    if (editorRef.current) onChange(cleanRichText(editorRef.current.innerHTML));
  }

  return (
    <div className="notes-rich-editor-wrap">
      <div className="notes-format-tools" aria-label="Text formatting">
        <button type="button" title="Bold" aria-label="Bold" onMouseDown={(event) => event.preventDefault()} onClick={() => format("bold")}><strong>B</strong></button>
        <button type="button" title="Italic" aria-label="Italic" onMouseDown={(event) => event.preventDefault()} onClick={() => format("italic")}><em>I</em></button>
        <button type="button" title="Underline" aria-label="Underline" onMouseDown={(event) => event.preventDefault()} onClick={() => format("underline")}><u>U</u></button>
      </div>
      <div
        ref={editorRef}
        className="notes-rich-editor"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-label="Typed study notes"
        aria-multiline="true"
        data-placeholder="Start typing your notes here… Add definitions, lecture points, examples and revision reminders."
        onInput={(event) => onChange(cleanRichText(event.currentTarget.innerHTML))}
      />
    </div>
  );
}

function TraceDiagram({ diagramId }: { diagramId: string }) {
  const line = { fill: "none", stroke: "#a77b70", strokeWidth: 12, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const shade = "#ead9d2";
  if (diagramId === "heart") return (
    <g {...line}>
      <path d="M500 420 C430 300 250 340 245 530 C240 690 395 820 500 930 C605 820 760 690 755 530 C750 340 570 300 500 420Z" fill={shade} />
      <path d="M500 440 C460 540 470 700 500 900 M500 540 C390 510 330 600 355 710 M510 545 C630 505 680 600 645 710" />
      <path d="M440 410 C405 280 425 190 480 125 M555 410 C595 290 580 200 535 130 M485 140 L485 65 M535 145 L545 70" />
      <path d="M500 450 C470 420 430 420 400 450 M515 450 C545 420 585 420 615 450" strokeWidth="8" />
      <path d="M300 560 C245 550 220 600 240 650 M700 560 C755 550 780 600 760 650" strokeWidth="8" />
    </g>
  );
  if (diagramId === "lungs") return (
    <g {...line}>
      <path d="M485 120 L485 390 L515 390 L515 120 M500 390 L410 500 M500 390 L590 500" strokeWidth="22" />
      <path d="M430 410 C340 390 245 500 220 660 C195 825 280 950 420 900 C475 880 475 760 475 600 C475 500 470 440 430 410Z" fill={shade} />
      <path d="M570 410 C660 390 755 500 780 660 C805 825 720 950 580 900 C525 880 525 760 525 600 C525 500 530 440 570 410Z" fill={shade} />
      <path d="M500 390 L360 560 L300 700 M500 390 L640 560 L700 700 M360 560 L400 710 M640 560 L600 710" strokeWidth="10" />
      <path d="M330 520 C300 620 300 760 360 830 M670 520 C700 620 700 760 640 830" strokeWidth="6" />
    </g>
  );
  if (diagramId === "neuron") return (
    <g {...line}>
      <circle cx="300" cy="570" r="115" fill={shade} />
      <circle cx="300" cy="570" r="38" fill="#d6bdb2" strokeWidth="7" />
      <path d="M230 485 L145 380 L75 340 M215 535 L100 500 L45 455 M215 610 L105 680 L65 770 M260 680 L220 805 L180 880 M365 500 L435 400 L470 320 M410 570 C540 570 630 570 930 570" />
      <path d="M520 570 L565 520 M650 570 L695 520 M780 570 L825 520" strokeWidth="8" />
      <path d="M480 530 Q515 485 550 530 L550 610 Q515 650 480 610Z M610 530 Q645 485 680 530 L680 610 Q645 650 610 610Z M740 530 Q775 485 810 530 L810 610 Q775 650 740 610Z" fill={shade} strokeWidth="7" />
      <path d="M930 570 L865 500 M930 570 L865 640 M145 380 L120 260 M105 680 L50 705" strokeWidth="7" />
    </g>
  );
  if (diagramId === "circuit") return (
    <g {...line}>
      <path d="M230 300 H770 V900 H230 Z" />
      <path d="M230 520 H390 M610 520 H770" />
      <path d="M430 455 V585 M480 420 V620" strokeWidth="14" />
      <path d="M480 300 V420 M430 585 V900" />
      <path d="M650 455 L610 520 L650 585 L690 520Z" fill={shade} />
      <circle cx="770" cy="600" r="72" fill={shade} />
      <path d="M720 550 L820 650 M820 550 L720 650" strokeWidth="8" />
      <path d="M230 300 V520 M230 900 V520" />
    </g>
  );
  if (diagramId === "bridge") return (
    <g {...line}>
      <path d="M100 820 H900 M150 820 V420 M850 820 V420 M150 470 H850" />
      <path d="M150 470 L260 820 L370 470 L480 820 L590 470 L700 820 L810 470 L850 820" fill={shade} />
      <path d="M150 470 L260 470 L370 470 L480 470 L590 470 L700 470 L810 470 L850 470" strokeWidth="8" />
      <path d="M100 850 H900 M190 390 H810" strokeWidth="7" />
      <path d="M150 470 L150 390 M850 470 L850 390" />
    </g>
  );
  if (diagramId === "plant-cell") return (
    <g {...line}>
      <rect x="135" y="230" width="730" height="700" rx="150" fill={shade} />
      <rect x="175" y="270" width="650" height="620" rx="125" fill="#f5e9df" strokeWidth="8" />
      <ellipse cx="420" cy="570" rx="130" ry="110" fill="#d9c0b4" />
      <circle cx="440" cy="570" r="38" fill="#f5e9df" strokeWidth="6" />
      <ellipse cx="650" cy="430" rx="85" ry="38" fill="#dfc9a7" />
      <ellipse cx="650" cy="730" rx="100" ry="45" fill="#dfc9a7" />
      <ellipse cx="300" cy="760" rx="70" ry="35" fill="#dfc9a7" />
      <path d="M250 400 Q310 340 370 410 M540 820 Q610 760 690 820 M535 350 Q585 300 635 350" strokeWidth="7" />
    </g>
  );
  if (diagramId === "floor-plan") return (
    <g {...line}>
      <rect x="130" y="230" width="740" height="700" rx="12" fill="#f5e9df" strokeWidth="18" />
      <path d="M520 230 V500 M520 610 V930 M130 600 H360 M470 600 H870 M360 600 V930 M360 760 H520" />
      <path d="M520 500 A110 110 0 0 1 630 610 M360 600 A110 110 0 0 1 470 710" strokeWidth="7" />
      <rect x="220" y="310" width="180" height="110" fill="#dfcfc2" strokeWidth="6" />
      <rect x="650" y="700" width="150" height="110" fill="#dfcfc2" strokeWidth="6" />
      <path d="M130 430 H130 M870 450 H870 M420 230 V230 M730 930 V930" stroke="#6a9ba6" strokeWidth="25" />
    </g>
  );
  if (diagramId === "molecule") return (
    <g {...line}>
      <path d="M300 600 L500 420 L700 600 L500 790Z" strokeWidth="13" />
      <circle cx="300" cy="600" r="105" fill={shade} />
      <circle cx="500" cy="420" r="105" fill="#d9c0b4" />
      <circle cx="700" cy="600" r="105" fill={shade} />
      <circle cx="500" cy="790" r="105" fill="#dfc9a7" />
    </g>
  );
  if (diagramId === "leaf") return (
    <g {...line}>
      <path d="M500 950 C180 800 150 430 500 180 C850 430 820 800 500 950Z" fill={shade} />
      <path d="M500 950 C500 690 500 430 500 180 M500 720 L300 500 M500 610 L700 400 M500 820 L320 700 M500 790 L690 650" strokeWidth="9" />
    </g>
  );
  if (diagramId === "flower") return (
    <g {...line}>
      <path d="M500 480 C300 380 280 180 430 190 C520 195 540 340 500 480Z M500 480 C480 250 620 120 700 230 C750 310 630 420 500 480Z M500 480 C700 400 850 520 760 630 C700 700 570 580 500 480Z M500 480 C650 680 540 850 420 790 C330 745 390 580 500 480Z M500 480 C300 600 160 490 240 380 C300 300 430 390 500 480Z" fill={shade} />
      <circle cx="500" cy="480" r="75" fill="#dfc9a7" />
      <path d="M500 555 V980 M500 730 C360 650 300 700 280 780 M500 820 C640 720 700 780 720 850" />
    </g>
  );
  if (diagramId === "building") return (
    <g {...line}>
      <path d="M180 900 H820 M250 900 V400 L500 210 L750 400 V900Z" fill={shade} />
      <path d="M250 400 H750 M500 210 V400 M350 500 H450 V650 H350Z M550 500 H650 V650 H550Z M430 900 V720 H570 V900" />
      <path d="M210 400 L500 170 L790 400" strokeWidth="18" />
    </g>
  );
  if (diagramId === "bar-chart") return (
    <g {...line}>
      <path d="M180 900 V250 M180 900 H870" />
      <rect x="280" y="620" width="110" height="280" fill={shade} />
      <rect x="470" y="450" width="110" height="450" fill="#dfc9a7" />
      <rect x="660" y="300" width="110" height="600" fill="#d9c0b4" />
      <path d="M240 700 H820 M240 500 H820 M240 300 H820" strokeWidth="4" strokeDasharray="12 14" />
    </g>
  );
  if (diagramId === "globe") return (
    <g {...line}>
      <circle cx="500" cy="580" r="350" fill={shade} />
      <ellipse cx="500" cy="580" rx="155" ry="350" />
      <ellipse cx="500" cy="580" rx="280" ry="350" />
      <path d="M170 580 H830 M205 420 H795 M205 740 H795" strokeWidth="7" />
      <path d="M500 230 V930" strokeWidth="7" />
    </g>
  );

  if (diagramId === "skeleton") return (
    <g {...line}>
      <circle cx="500" cy="220" r="88" fill={shade} />
      <path d="M445 300 L420 390 L425 610 L390 730 M555 300 L580 390 L575 610 L610 730 M420 390 Q500 350 580 390 M425 440 Q500 420 575 440 M425 500 Q500 480 575 500 M425 560 Q500 540 575 560" />
      <path d="M425 390 C270 350 240 500 425 610 M575 390 C730 350 760 500 575 610" fill="none" />
      <path d="M420 610 L500 700 L580 610 M500 700 L420 790 L360 940 M500 700 L580 790 L640 940 M420 790 L350 800 M580 790 L650 800" />
      <path d="M420 390 L300 510 L220 680 M580 390 L700 510 L780 680 M390 730 L310 770 M610 730 L690 770" />
    </g>
  );
  if (diagramId === "digestive") return (
    <g {...line}>
      <path d="M420 120 Q500 90 580 120 L600 300 Q680 370 680 520 L640 900 Q500 1010 360 900 L320 520 Q320 370 400 300Z" fill="#f5e9df" />
      <path d="M500 120 L500 390 C500 430 560 430 600 470 C650 520 600 620 520 610 C450 600 440 520 490 485" />
      <path d="M450 420 C350 390 335 480 375 550 C400 600 465 570 475 520" fill={shade} />
      <path d="M500 610 C400 610 390 690 440 710 C500 735 600 680 610 740 C620 800 400 780 400 850 C400 910 600 920 610 850" strokeWidth="17" />
      <path d="M400 420 Q330 350 360 300 M600 420 Q670 350 640 300" strokeWidth="10" />
    </g>
  );
  if (diagramId === "kidney") return (
    <g {...line}>
      <path d="M420 250 C220 180 160 420 230 650 C280 820 430 850 490 700 C530 600 470 520 430 470 C390 420 490 320 420 250Z" fill={shade} />
      <path d="M580 250 C780 180 840 420 770 650 C720 820 570 850 510 700 C470 600 530 520 570 470 C610 420 510 320 580 250Z" fill={shade} />
      <path d="M470 500 L520 560 L500 700 L500 910 M530 500 L480 560 L500 700" />
      <path d="M360 430 L450 500 L500 560 L560 500 L640 430 M360 570 L450 610 L500 650 L550 610 L640 570" strokeWidth="8" />
    </g>
  );
  if (diagramId === "eye") return (
    <g {...line}>
      <path d="M120 580 Q300 250 500 250 Q700 250 880 580 Q700 910 500 910 Q300 910 120 580Z" fill={shade} />
      <path d="M150 580 Q300 330 500 330 Q700 330 850 580 Q700 830 500 830 Q300 830 150 580Z" />
      <circle cx="500" cy="580" r="160" fill="#dfc9a7" />
      <circle cx="500" cy="580" r="75" fill="#9a7767" />
      <circle cx="500" cy="580" r="32" fill="#4d2637" />
      <path d="M650 450 Q790 580 650 710 M850 580 L970 580" />
    </g>
  );
  if (diagramId === "gear") return (
    <g {...line}>
      <circle cx="380" cy="600" r="205" fill={shade} />
      <circle cx="380" cy="600" r="82" fill="#fffdf9" />
      <circle cx="700" cy="600" r="125" fill="#dfc9a7" />
      <circle cx="700" cy="600" r="48" fill="#fffdf9" />
      <path d="M380 345 V260 M380 940 V855 M125 600 H40 M720 600 H825 M200 420 L140 360 M560 780 L620 840 M200 780 L140 840 M560 420 L620 360" strokeWidth="30" />
      <path d="M700 430 V365 M700 835 V770 M530 600 H465 M870 600 H935 M580 480 L535 435 M820 720 L865 765 M580 720 L535 765 M820 480 L865 435" strokeWidth="22" />
      <path d="M462 600 H575" strokeWidth="12" />
    </g>
  );
  if (diagramId === "beam") return (
    <g {...line}>
      <path d="M150 570 H850" strokeWidth="26" />
      <path d="M210 570 L155 710 H265Z M790 570 L735 710 H845Z" fill={shade} />
      <path d="M230 220 V480 M390 220 V480 M550 220 V480 M710 220 V480" strokeWidth="8" />
      <path d="M210 460 L230 500 L250 460 M370 460 L390 500 L410 460 M530 460 L550 500 L570 460 M690 460 L710 500 L730 460" />
      <path d="M210 780 V900 M790 780 V900 M175 875 L210 925 L245 875 M755 875 L790 925 L825 875" />
    </g>
  );
  if (diagramId === "solar-panel") return (
    <g {...line}>
      <circle cx="780" cy="240" r="95" fill="#dfc9a7" />
      <path d="M160 430 L720 430 L820 850 L260 850Z" fill={shade} />
      <path d="M300 430 L400 850 M440 430 L540 850 M580 430 L680 850 M185 535 L745 535 M210 640 L770 640 M235 745 L795 745" strokeWidth="7" />
      <path d="M480 850 V955 M360 955 H600" />
      <path d="M740 350 L680 390 M830 355 L865 420 M900 250 L960 250" strokeWidth="8" />
    </g>
  );
  if (diagramId === "network") return (
    <g {...line}>
      <rect x="390" y="440" width="220" height="180" rx="28" fill={shade} />
      <path d="M500 440 L500 200 M390 500 L200 350 M390 560 L180 760 M610 500 L800 350 M610 560 L820 760 M500 620 L500 930" />
      <rect x="420" y="100" width="160" height="100" rx="15" fill="#dfc9a7" />
      <rect x="90" y="270" width="150" height="110" rx="15" fill="#dfc9a7" />
      <rect x="90" y="730" width="170" height="110" rx="15" fill="#dfc9a7" />
      <rect x="760" y="270" width="150" height="110" rx="15" fill="#dfc9a7" />
      <rect x="750" y="730" width="170" height="110" rx="15" fill="#dfc9a7" />
      <rect x="420" y="930" width="160" height="110" rx="15" fill="#dfc9a7" />
      <circle cx="500" cy="530" r="35" fill="#fffdf9" strokeWidth="7" />
    </g>
  );
  if (diagramId === "atom") return (
    <g {...line}>
      <ellipse cx="500" cy="600" rx="360" ry="145" transform="rotate(-28 500 600)" />
      <ellipse cx="500" cy="600" rx="360" ry="145" transform="rotate(28 500 600)" />
      <ellipse cx="500" cy="600" rx="360" ry="145" transform="rotate(90 500 600)" />
      <circle cx="500" cy="600" r="75" fill="#dfc9a7" />
      <circle cx="465" cy="575" r="25" fill="#a77b70" strokeWidth="5" />
      <circle cx="535" cy="625" r="25" fill="#a77b70" strokeWidth="5" />
      <circle cx="770" cy="400" r="28" fill="#4d2637" />
      <circle cx="230" cy="800" r="28" fill="#4d2637" />
      <circle cx="500" cy="240" r="28" fill="#4d2637" />
    </g>
  );
  if (diagramId === "water-cycle") return (
    <g {...line}>
      <circle cx="770" cy="230" r="90" fill="#dfc9a7" />
      <path d="M100 850 L280 600 L400 750 L570 500 L900 850Z" fill={shade} />
      <path d="M150 900 Q350 840 550 900 T950 900" strokeWidth="18" />
      <path d="M330 790 C280 650 300 520 360 430 M470 760 C520 600 540 500 570 420" strokeWidth="9" />
      <path d="M325 470 L360 410 L395 470 M535 460 L570 400 L605 460" strokeWidth="8" />
      <path d="M650 300 Q700 250 750 300 Q800 260 850 310 Q900 320 880 370 H650 Q610 340 650 300Z" fill="#ead9d2" />
      <path d="M700 410 L680 510 M770 410 L750 510 M840 410 L820 510" strokeWidth="8" />
      <path d="M660 485 L680 520 L700 485 M730 485 L750 520 L770 485 M800 485 L820 520 L840 485" strokeWidth="7" />
    </g>
  );
  if (diagramId === "solar-system") return (
    <g {...line}>
      <circle cx="500" cy="600" r="85" fill="#dfc9a7" />
      <ellipse cx="500" cy="600" rx="180" ry="180" />
      <ellipse cx="500" cy="600" rx="290" ry="290" />
      <ellipse cx="500" cy="600" rx="400" ry="400" />
      <ellipse cx="500" cy="600" rx="480" ry="480" />
      <circle cx="675" cy="600" r="22" fill="#a77b70" />
      <circle cx="790" cy="600" r="35" fill="#a77b70" />
      <circle cx="900" cy="600" r="28" fill="#a77b70" />
      <circle cx="980" cy="600" r="19" fill="#a77b70" />
    </g>
  );
  if (diagramId === "ecosystem") return (
    <g {...line}>
      <circle cx="780" cy="230" r="80" fill="#dfc9a7" />
      <path d="M100 900 Q300 820 500 900 T900 900" />
      <path d="M300 820 V540 M220 620 Q150 510 250 450 Q340 380 390 500 Q470 560 360 650Z" fill={shade} />
      <path d="M650 830 Q650 600 780 480 Q900 600 870 830Z" fill="#ead9d2" />
      <path d="M480 700 L570 620 L620 700 L700 650" strokeWidth="9" />
      <path d="M550 595 L570 620 L535 630 M675 625 L700 650 L665 665" strokeWidth="7" />
      <path d="M300 820 L250 920 M300 820 L350 920 M780 830 L730 920 M780 830 L830 920" />
    </g>
  );
  if (diagramId === "soil-profile") return (
    <g {...line}>
      <rect x="140" y="250" width="720" height="180" fill="#d9c0b4" />
      <rect x="140" y="430" width="720" height="220" fill="#c8a889" />
      <rect x="140" y="650" width="720" height="250" fill="#dfc9a7" />
      <path d="M140 250 H860 M140 430 H860 M140 650 H860 M140 900 H860" />
      <path d="M500 250 V100 M500 300 L390 210 M500 300 L610 210 M500 390 L430 520 L390 680 M500 390 L570 520 L620 690 M500 390 L500 690" />
      <path d="M270 250 V130 M730 250 V130 M250 250 L190 200 M750 250 L810 200" />
    </g>
  );
  if (diagramId === "irrigation") return (
    <g {...line}>
      <path d="M140 300 H860 V900 H140Z" fill="#f5e9df" />
      <path d="M140 430 H860 M140 570 H860 M140 710 H860" strokeWidth="15" />
      <path d="M250 300 V900 M430 300 V900 M610 300 V900 M790 300 V900" strokeWidth="7" />
      <path d="M250 430 L220 380 M250 430 L280 380 M430 570 L400 520 M430 570 L460 520 M610 710 L580 660 M610 710 L640 660 M790 430 L760 380 M790 430 L820 380" strokeWidth="9" />
      <path d="M100 600 H140 M860 600 H930" strokeWidth="24" />
    </g>
  );
  if (diagramId === "supply-demand") return (
    <g {...line}>
      <path d="M170 180 V900 H900" />
      <path d="M230 260 L800 820" stroke="#a77b70" strokeWidth="16" />
      <path d="M230 820 L800 260" stroke="#6d8b9b" strokeWidth="16" />
      <circle cx="515" cy="545" r="23" fill="#4d2637" />
      <path d="M515 545 V900 M170 545 H515" strokeDasharray="12 14" strokeWidth="5" />
    </g>
  );
  if (diagramId === "learning-cycle") return (
    <g {...line}>
      <circle cx="500" cy="250" r="135" fill={shade} />
      <circle cx="780" cy="600" r="135" fill="#dfc9a7" />
      <circle cx="500" cy="940" r="135" fill={shade} />
      <circle cx="220" cy="600" r="135" fill="#dfc9a7" />
      <path d="M610 350 L690 445 M730 735 L610 840 M390 840 L310 735 M310 465 L390 350" strokeWidth="16" />
      <path d="M665 415 L700 455 L645 460 M650 810 L610 855 L600 795 M345 785 L300 735 L355 730 M350 405 L390 355 L405 415" strokeWidth="9" />
      <circle cx="500" cy="600" r="90" fill="#fffdf9" />
    </g>
  );
  if (diagramId === "law-hierarchy") return (
    <g {...line}>
      <rect x="350" y="150" width="300" height="120" rx="12" fill={shade} />
      <path d="M500 270 V380 M210 380 H790 M210 380 V470 M500 380 V470 M790 380 V470" />
      <rect x="100" y="470" width="220" height="125" rx="12" fill="#dfc9a7" />
      <rect x="390" y="470" width="220" height="125" rx="12" fill="#dfc9a7" />
      <rect x="680" y="470" width="220" height="125" rx="12" fill="#dfc9a7" />
      <path d="M210 595 V720 M500 595 V720 M790 595 V720 M210 720 H790" />
      <rect x="270" y="720" width="460" height="140" rx="12" fill={shade} />
    </g>
  );
  if (diagramId === "timeline") return (
    <g {...line}>
      <path d="M130 600 H870" strokeWidth="18" />
      <path d="M230 540 V660 M400 540 V660 M570 540 V660 M740 540 V660" strokeWidth="12" />
      <circle cx="230" cy="600" r="28" fill="#dfc9a7" />
      <circle cx="400" cy="600" r="28" fill="#dfc9a7" />
      <circle cx="570" cy="600" r="28" fill="#dfc9a7" />
      <circle cx="740" cy="600" r="28" fill="#dfc9a7" />
      <path d="M230 540 V350 H330 M400 660 V850 H500 M570 540 V350 H670 M740 660 V850 H840" />
      <rect x="280" y="250" width="180" height="100" rx="10" fill={shade} />
      <rect x="450" y="850" width="180" height="100" rx="10" fill={shade} />
      <rect x="620" y="250" width="180" height="100" rx="10" fill={shade} />
      <rect x="790" y="850" width="140" height="100" rx="10" fill={shade} />
    </g>
  );
  return null;
}

export default function NotesWorkspace({ initialNotes }: { initialNotes: Note[] }) {
  const [notes, setNotes] = useState(initialNotes);
  const [selectedId, setSelectedId] = useState<string | null>(initialNotes[0]?.id ?? null);
  const [title, setTitle] = useState(initialNotes[0]?.title ?? "");
  const [content, setContent] = useState(initialNotes[0]?.content ?? "");
  const [strokes, setStrokes] = useState<Stroke[]>(readStrokes(initialNotes[0]?.drawing ?? "[]"));
  const [mode, setMode] = useState<"type" | "draw">("type");
  const [tool, setTool] = useState<DrawTool>("pen");
  const [inkColour, setInkColour] = useState(inkColours[0]);
  const [brushSize, setBrushSize] = useState(4);
  const [faculty, setFaculty] = useState(diagrams[0].faculty);
  const [diagramId, setDiagramId] = useState(diagrams[0].id);
  const [showGuide, setShowGuide] = useState(true);
  const [status, setStatus] = useState("All changes saved");
  const [busy, setBusy] = useState(false);
  const activeStroke = useRef(false);
  const activePointerId = useRef<number | null>(null);
  const skipSave = useRef(true);
  const drawingMaskId = "notes-mask-" + useId().replace(/:/g, "");

  const selectedNote = notes.find((note) => note.id === selectedId) ?? null;
  const availableDiagrams = diagrams.filter((diagram) => diagram.faculty === faculty);
  const selectedDiagram = diagrams.find((diagram) => diagram.id === diagramId) ?? diagrams[0];

  function openNote(note: Note) {
    skipSave.current = true;
    setSelectedId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setStrokes(readStrokes(note.drawing));
    setStatus("All changes saved");
  }

  useEffect(() => {
    if (!selectedId || skipSave.current) {
      skipSave.current = false;
      return;
    }
    setStatus("Saving…");
    const timer = window.setTimeout(async () => {
      try {
        const drawing = JSON.stringify(strokes);
        const result = await saveStudentNote({ id: selectedId, title, content, drawing });
        setNotes((current) => current.map((note) => note.id === selectedId
          ? { ...note, title: title.trim() || "Untitled note", content, drawing, updatedAt: result.updatedAt }
          : note));
        setStatus("Saved");
      } catch {
        setStatus("Could not save. Please try again.");
      }
    }, 850);
    return () => window.clearTimeout(timer);
  }, [selectedId, title, content, strokes]);

  async function addNote() {
    setBusy(true);
    try {
      const note = await createStudentNote();
      const next: Note = { ...note, updatedAt: new Date(note.updatedAt).toISOString() };
      setNotes((current) => [next, ...current]);
      openNote(next);
    } catch {
      setStatus("Could not create a note. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function removeNote() {
    if (!selectedId || !window.confirm("Delete this note? This cannot be undone.")) return;
    setBusy(true);
    try {
      await deleteStudentNote(selectedId);
      const remaining = notes.filter((note) => note.id !== selectedId);
      setNotes(remaining);
      if (remaining[0]) openNote(remaining[0]);
      else {
        setSelectedId(null);
        setTitle("");
        setContent("");
        setStrokes([]);
        setStatus("Create a note to get started");
      }
    } catch {
      setStatus("Could not delete this note. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function pointFromEvent(event: React.PointerEvent<HTMLDivElement>): Point {
    const rect = event.currentTarget.getBoundingClientRect();
    const contentHeight = Math.max(event.currentTarget.scrollHeight, 1);
    return {
      x: Math.max(0, Math.min(1, (event.clientX - rect.left) / Math.max(rect.width, 1))),
      y: Math.max(0, Math.min(1, (event.clientY - rect.top + event.currentTarget.scrollTop) / contentHeight)),
    };
  }

  function startDrawing(event: React.PointerEvent<HTMLDivElement>) {
    if (mode !== "draw" || tool === "scroll" || (event.pointerType === "mouse" && event.button !== 0)) return;
    event.preventDefault();
    activeStroke.current = true;
    activePointerId.current = event.pointerId;
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* Pointer capture is optional. */ }
    const firstPoint = pointFromEvent(event);
    const size = tool === "eraser" ? Math.max(24, brushSize * 5) : tool === "highlighter" ? Math.max(18, brushSize * 4) : tool === "paint" ? Math.max(10, brushSize * 2.5) : brushSize;
    setStrokes((current) => [...current, { points: [firstPoint], tool, color: inkColour, size }]);
  }

  function continueDrawing(event: React.PointerEvent<HTMLDivElement>) {
    if (!activeStroke.current || activePointerId.current !== event.pointerId) return;
    event.preventDefault();
    const point = pointFromEvent(event);
    setStrokes((current) => {
      if (!current.length) return current;
      const lastIndex = current.length - 1;
      const lastStroke = current[lastIndex];
      const previousPoint = lastStroke.points[lastStroke.points.length - 1];
      if (previousPoint && Math.hypot(point.x - previousPoint.x, point.y - previousPoint.y) < 0.0008) return current;
      const next = current.slice();
      next[lastIndex] = { ...lastStroke, points: [...lastStroke.points, point] };
      return next;
    });
  }

  function stopDrawing(event?: React.PointerEvent<HTMLDivElement>) {
    if (event && activePointerId.current !== null && event.pointerId !== activePointerId.current) return;
    activeStroke.current = false;
    activePointerId.current = null;
  }

  return (
    <main className="notes-page">
      <section className="notes-heading">
        <p className="notes-eyebrow">EDUVANTA / YOUR PERSONAL STUDY SPACE</p>
        <h1>My <em>Notes.</em></h1>
        <p>Keep your ideas, class notes and handwritten study pages together. Your notes are private to your account and save automatically.</p>
      </section>

      <section className="notes-workspace" aria-label="Student notes workspace">
        <aside className="notes-sidebar">
          <div className="notes-sidebar-heading"><div><span>YOUR NOTEBOOK</span><strong>{notes.length} {notes.length === 1 ? "note" : "notes"}</strong></div>
            <button type="button" onClick={addNote} disabled={busy} aria-label="Create a new note">＋</button>
          </div>
          <button className="notes-new-button" type="button" onClick={addNote} disabled={busy}>＋ New note</button>
          <div className="notes-list">
            {notes.map((note) => (
              <button className={note.id === selectedId ? "notes-list-item active" : "notes-list-item"} type="button" key={note.id} onClick={() => openNote(note)}>
                <strong>{note.title || "Untitled note"}</strong>
                <span>{note.content.replace(/<[^>]*>/g, " ").trim().slice(0, 68) || "Start writing your thoughts…"}</span>
                <small>{new Date(note.updatedAt).toLocaleDateString()}</small>
              </button>
            ))}
            {notes.length === 0 && <p className="notes-empty-list">Your notebook is empty. Create your first note.</p>}
          </div>
        </aside>

        <div className="notes-editor">
          {selectedNote ? <>
            <div className="notes-editor-top">
              <span className="notes-save-status" role="status">{status}</span>
              <button className="notes-delete-button" type="button" onClick={removeNote} disabled={busy}>Delete note</button>
            </div>
            <input className="notes-title-input" aria-label="Note title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Give your note a title…" maxLength={180} />
            <div className="notes-mode-tabs" role="tablist" aria-label="Note input mode">
              <button type="button" role="tab" aria-selected={mode === "type"} className={mode === "type" ? "active" : ""} onClick={() => setMode("type")}>Type notes</button>
              <button type="button" role="tab" aria-selected={mode === "draw"} className={mode === "draw" ? "active" : ""} onClick={() => setMode("draw")}>✎ Handwrite / draw</button>
            </div>
            {mode === "type" ? (
              <RichTextEditor key={selectedId ?? "none"} noteId={selectedId ?? "none"} value={content} onChange={setContent} />
            ) : (
              <div className="notes-drawing-panel">
                <section className="notes-diagram-library" aria-label="Trace a study diagram">
                  <div className="notes-diagram-heading"><strong>Trace a study diagram</strong><span>Choose a faculty and a guide to practise drawing.</span></div>
                  <div className="notes-diagram-selects">
                    <label>Faculty
                      <select value={faculty} onChange={(event) => {
                        const nextFaculty = event.target.value;
                        setFaculty(nextFaculty);
                        const first = diagrams.find((diagram) => diagram.faculty === nextFaculty);
                        if (first) setDiagramId(first.id);
                      }}>
                        {Array.from(new Set(diagrams.map((diagram) => diagram.faculty))).map((item) => <option key={item} value={item}>{item}</option>)}
                      </select>
                    </label>
                    <label>Diagram
                      <select value={selectedDiagram.id} onChange={(event) => setDiagramId(event.target.value)}>
                        {availableDiagrams.map((diagram) => <option key={diagram.id} value={diagram.id}>{diagram.title}</option>)}
                      </select>
                    </label>
                  </div>
                  <p className="notes-diagram-description">{selectedDiagram.description}</p>
                  <button type="button" className="notes-guide-toggle" onClick={() => setShowGuide((visible) => !visible)}>
                    {showGuide ? "Hide tracing guide" : "Show tracing guide"}
                  </button>
                </section>

                <div className="notes-drawing-tools notes-drawing-toolbar">
                  <div className="notes-tool-buttons" aria-label="Drawing tools">
                    <button type="button" className={tool === "pen" ? "active" : ""} onClick={() => setTool("pen")}>Pen</button>
                    <button type="button" className={tool === "eraser" ? "active" : ""} onClick={() => setTool("eraser")}>Eraser</button>
                    <button type="button" className={tool === "highlighter" ? "active" : ""} onClick={() => setTool("highlighter")}>Highlighter</button>
                    <button type="button" className={tool === "paint" ? "active" : ""} onClick={() => setTool("paint")}>Paint</button>
                    <button type="button" className={tool === "scroll" ? "active" : ""} aria-pressed={tool === "scroll"} onClick={() => setTool("scroll")}>Scroll page</button>
                  </div>
                  <div className="notes-colour-tools" aria-label="Ink colour">
                    {inkColours.map((colour) => <button key={colour} type="button" className={inkColour === colour ? "selected" : ""} style={{ backgroundColor: colour }} onClick={() => setInkColour(colour)} aria-label={"Choose colour " + colour} title={"Choose colour " + colour} />)}
                  </div>
                  <label className="notes-brush-size">Size
                    <input type="range" min="2" max="14" value={brushSize} onChange={(event) => setBrushSize(Number(event.target.value))} />
                  </label>
                  <button type="button" className="notes-clear-button" onClick={() => setStrokes([])}>Clear drawing</button>
                </div>

                <p className="notes-drawing-hint">Choose Scroll page to move through the whole notes page. Choose Pen, Eraser, Highlighter or Paint to draw again. Your existing drawing stays saved.</p>
                <div
                  className="notes-drawing-surface"
                  role="application"
                  aria-label="Scrollable handwriting and drawing page"
                  style={{ touchAction: tool === "scroll" ? "pan-y" : "none", overflowY: tool === "scroll" ? "visible" : "auto", height: tool === "scroll" ? "auto" : undefined, minHeight: tool === "scroll" ? 0 : undefined, cursor: tool === "scroll" ? "grab" : "crosshair" }}
                  onPointerDown={startDrawing}
                  onPointerMove={continueDrawing}
                  onPointerUp={stopDrawing}
                  onPointerCancel={stopDrawing}
                  onLostPointerCapture={stopDrawing}
                >
                  <svg className="notes-drawing-canvas" viewBox="0 0 1000 1200" preserveAspectRatio="none" aria-hidden="true">
                    <defs>
                      <pattern id="note-lines" width="1000" height="42" patternUnits="userSpaceOnUse"><path d="M0 41.5H1000" stroke="#eadfce" strokeWidth="1.5" /></pattern>
                      <mask id={drawingMaskId} maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1200">
                        <rect width="1000" height="1200" fill="white" />
                        {strokes.map((stroke, index) => <path key={"mask-" + index} d={strokePath(stroke)} fill="none" stroke={stroke.tool === "eraser" ? "black" : "white"} strokeWidth={stroke.size * 3} strokeLinecap="round" strokeLinejoin="round" />)}
                      </mask>
                    </defs>
                    <rect width="1000" height="1200" fill="#fffdf9" />
                    <rect width="1000" height="1200" fill="url(#note-lines)" />
                    {showGuide && <g opacity="0.75"><TraceDiagram diagramId={selectedDiagram.id} /></g>}
                    <g mask={"url(#" + drawingMaskId + ")"}>
                      {strokes.filter((stroke) => stroke.tool !== "eraser").map((stroke, index) => (
                        <path
                          key={"ink-" + index}
                          d={strokePath(stroke)}
                          fill="none"
                          stroke={stroke.color}
                          strokeWidth={stroke.size * 3}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          opacity={stroke.tool === "highlighter" ? 0.32 : 1}
                        />
                      ))}
                    </g>
                  </svg>
                </div>
              </div>
            )}
            <p className="notes-editor-footnote">Your changes are saved to your account automatically. You can return to this notebook from any page.</p>
          </> : <div className="notes-welcome"><span>✎</span><h2>A clear page awaits.</h2><p>Create a note to start collecting your learning, ideas and reminders.</p><button type="button" onClick={addNote} disabled={busy}>Create your first note</button></div>}
        </div>
      </section>
    </main>
  );
}
