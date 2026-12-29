"use client";

import { useState } from "react";
import { listStudentNotes } from "./actions";
import NotesWorkspace from "./notes-workspace";

type Note = {
  id: string;
  title: string;
  content: string;
  drawing: string;
  updatedAt: string;
};

export default function NotesLauncher() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notes, setNotes] = useState<Note[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function showNotebook() {
    setOpen(true);
    if (notes !== null || loading) return;
    setLoading(true);
    setError(null);
    try {
      const savedNotes = await listStudentNotes();
      setNotes(savedNotes.map((note) => ({
        id: note.id,
        title: note.title,
        content: note.content,
        drawing: note.drawing,
        updatedAt: note.updatedAt.toISOString(),
      })));
    } catch {
      // Keep the notebook open and explain the problem. Redirecting here
      // made database or session errors look like an unexpected sign-out.
      setError("We couldn't load your notes. Please make sure you're signed in on this same EduVanta preview address, then try again. If it still fails, the preview database may need its notes table migration.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className="notes-floating-trigger"
        onClick={showNotebook}
        aria-label="Open My Notes notebook"
        title="My Notes"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none">
          <path d="M6.5 3.75h8l4 4v12.5H6.5a2 2 0 0 1-2-2v-12.5a2 2 0 0 1 2-2Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/>
          <path d="M14.5 3.9v4h4M8.5 12h7M8.5 15.5h7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <span>My Notes</span>
      </button>

      {open && (
        <div className="notes-modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setOpen(false);
        }}>
          <section className="notes-modal" role="dialog" aria-modal="true" aria-label="My Notes notebook">
            <div className="notes-modal-bar">
              <span><span aria-hidden="true">✎</span> My study notebook</span>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close notebook">×</button>
            </div>
            {loading || notes === null && !error ? (
              <div className="notes-modal-loading">Opening your notebook…</div>
            ) : error ? (
              <div className="notes-modal-loading" role="alert">
                <p>{error}</p>
                <button type="button" onClick={showNotebook}>Try again</button>
                <a href="/login?callbackUrl=%2F">Sign in</a>
              </div>
            ) : (
              <NotesWorkspace initialNotes={notes ?? []} />
            )}
          </section>
        </div>
      )}
    </>
  );
}
