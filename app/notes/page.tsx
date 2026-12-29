import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { database } from "@/app/lib/database";
import { studentNotes } from "@/app/lib/auth-schema";
import { desc, eq } from "drizzle-orm";
import SiteHeader from "../site-header";
import SiteFooter from "../site-footer";
import NotesWorkspace from "./notes-workspace";

export const metadata: Metadata = {
  title: "My Notes | EduVanta",
  description: "A private notebook for your university notes, ideas and handwritten study pages.",
};

export const instant = false;

export default async function NotesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=%2Fnotes");

  const notes = await database
    .select()
    .from(studentNotes)
    .where(eq(studentNotes.userId, session.user.id))
    .orderBy(desc(studentNotes.updatedAt));

  const initialNotes = notes.map((note) => ({
    id: note.id,
    title: note.title,
    content: note.content,
    drawing: note.drawing,
    updatedAt: note.updatedAt.toISOString(),
  }));

  return (
    <>
      <SiteHeader activePage="courses" />
      <NotesWorkspace initialNotes={initialNotes} />
      <section className="notes-bottom-link"><Link href="/courses">← Return to the course catalogue</Link></section>
      <SiteFooter />
    </>
  );
}
