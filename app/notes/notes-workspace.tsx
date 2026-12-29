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
                    <button type="button" className={tool === "scroll" ? "active" : ""} onClick={() => setTool("scroll")}>Scroll</button>
                  </div>
                  <div className="notes-colour-tools" aria-label="Ink colour">
                    {inkColours.map((colour) => <button key={colour} type="button" className={inkColour === colour ? "selected" : ""} style={{ backgroundColor: colour }} onClick={() => setInkColour(colour)} aria-label={"Choose colour " + colour} title={"Choose colour " + colour} />)}
                  </div>
                  <label className="notes-brush-size">Size
                    <input type="range" min="2" max="14" value={brushSize} onChange={(event) => setBrushSize(Number(event.target.value))} />
                  </label>
                  <button type="button" className="notes-clear-button" onClick={() => setStrokes([])}>Clear drawing</button>
                </div>

                <p className="notes-drawing-hint">Choose Scroll to move the paper with your finger, or choose a drawing tool to write. The pale guide stays underneath your writing.</p>
                <div
                  className="notes-drawing-surface"
                  role="application"
                  aria-label="Scrollable handwriting and drawing page"
                  style={{ touchAction: tool === "scroll" ? "pan-y" : "none", cursor: tool === "scroll" ? "grab" : "crosshair" }}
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
