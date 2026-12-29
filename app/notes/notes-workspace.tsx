"use client";

import { useEffect, useRef, useState } from "react";
import { createStudentNote, deleteStudentNote, saveStudentNote } from "./actions";

type Note = {
  id: string;
  title: string;
  content: string;
  drawing: string;
  updatedAt: string;
};

type Point = { x: number; y: number };
type Stroke = Point[];

function readStrokes(value: string): Stroke[] {
  try {
    const parsed: unknown = JSON.parse(value || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((stroke): stroke is Stroke =>
      Array.isArray(stroke) && stroke.every((point) =>
        point !== null &&
        typeof point === "object" &&
        Number.isFinite((point as Point).x) &&
        Number.isFinite((point as Point).y)
      )
    );
  } catch {
    return [];
  }
}

function strokePath(stroke: Stroke) {
  return stroke.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x * 1000} ${point.y * 420}`).join(" ");
}

export default function NotesWorkspace({ initialNotes }: { initialNotes: Note[] }) {
  const [notes, setNotes] = useState(initialNotes);
  const [selectedId, setSelectedId] = useState<string | null>(initialNotes[0]?.id ?? null);
  const [title, setTitle] = useState(initialNotes[0]?.title ?? "");
  const [content, setContent] = useState(initialNotes[0]?.content ?? "");
  const [strokes, setStrokes] = useState<Stroke[]>(readStrokes(initialNotes[0]?.drawing ?? "[]"));
  const [mode, setMode] = useState<"type" | "draw">("type");
  const [status, setStatus] = useState("All changes saved");
  const [busy, setBusy] = useState(false);
  const activeStroke = useRef(false);
  const activePointerId = useRef<number | null>(null);
  const skipSave = useRef(true);

  const selectedNote = notes.find((note) => note.id === selectedId) ?? null;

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
    if (!rect.width || !rect.height) return { x: 0, y: 0 };
    return {
      x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)),
    };
  }

  function startDrawing(event: React.PointerEvent<HTMLDivElement>) {
    if (mode !== "draw") return;
    if (event.pointerType === "mouse" && event.button !== 0) return;

    // Prevent touch scrolling while writing. Pointer capture is helpful when
    // available, but some browsers reject it for SVG/touch pointers.
    event.preventDefault();
    activeStroke.current = true;
    activePointerId.current = event.pointerId;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Continue drawing inside the page even when pointer capture is unsupported.
    }
    // Read the pointer coordinates immediately. React may run the state
    // updater after the event handler, when event.currentTarget is no longer set.
    const firstPoint = pointFromEvent(event);
    setStrokes((current) => [...current, [firstPoint]]);
  }

  function continueDrawing(event: React.PointerEvent<HTMLDivElement>) {
    if (!activeStroke.current || activePointerId.current !== event.pointerId) return;
    event.preventDefault();
    const point = pointFromEvent(event);
    setStrokes((current) => {
      if (current.length === 0) return [[point]];
      const lastStroke = current[current.length - 1];
      const previousPoint = lastStroke[lastStroke.length - 1];
      // Ignore extremely small pointer movements to keep drawing smooth and
      // prevent long writing sessions from generating huge saved notes.
      if (previousPoint && Math.hypot(point.x - previousPoint.x, point.y - previousPoint.y) < 0.001) {
        return current;
      }
      return current.map((stroke, index) =>
        index === current.length - 1 ? [...stroke, point] : stroke
      );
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
                <span>{note.content.trim().slice(0, 68) || "Start writing your thoughts…"}</span>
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
              <textarea className="notes-writing-area" value={content} onChange={(event) => setContent(event.target.value)} placeholder="Start writing your notes here…&#10;&#10;You can add definitions, lecture points, examples, questions and revision reminders." />
            ) : (
              <div className="notes-drawing-panel">
                <div className="notes-drawing-tools"><span>Use your mouse, finger or stylus to write.</span><button type="button" onClick={() => setStrokes([])}>Clear page</button></div>
                <div
                  className="notes-drawing-surface"
                  role="application"
                  aria-label="Handwriting and drawing area"
                  onPointerDown={startDrawing}
                  onPointerMove={continueDrawing}
                  onPointerUp={stopDrawing}
                  onPointerCancel={stopDrawing}
                  onLostPointerCapture={stopDrawing}
                >
                  <svg
                    className="notes-drawing-canvas"
                    viewBox="0 0 1000 420"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    style={{ pointerEvents: "none" }}
                  >
                    <defs><pattern id="note-lines" width="1000" height="36" patternUnits="userSpaceOnUse"><path d="M0 35.5H1000" stroke="#eadfce" strokeWidth="1" /></pattern></defs>
                    <rect width="1000" height="420" fill="#fffdf9" />
                    <rect width="1000" height="420" fill="url(#note-lines)" />
                    {strokes.map((stroke, index) => <path key={index} d={strokePath(stroke)} fill="none" stroke="#4d2637" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />)}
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
