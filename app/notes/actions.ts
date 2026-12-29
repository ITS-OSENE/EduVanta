"use server";

import { and, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { database } from "@/app/lib/database";
import { studentNotes } from "@/app/lib/auth-schema";

async function requireStudentId() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Please sign in to use My Notes.");
  return session.user.id;
}

export async function createStudentNote() {
  const userId = await requireStudentId();
  const [note] = await database
    .insert(studentNotes)
    .values({ userId, title: "Untitled note", content: "", drawing: "[]" })
    .returning();
  revalidatePath("/notes");
  return note;
}

export async function saveStudentNote(input: {
  id: string;
  title: string;
  content: string;
  drawing: string;
}) {
  const userId = await requireStudentId();
  if (!input.id || input.title.length > 180 || input.content.length > 100000 || input.drawing.length > 500000) {
    throw new Error("This note is too large to save.");
  }

  const [note] = await database
    .update(studentNotes)
    .set({
      title: input.title.trim().slice(0, 180) || "Untitled note",
      content: input.content,
      drawing: input.drawing,
      updatedAt: new Date(),
    })
    .where(and(eq(studentNotes.id, input.id), eq(studentNotes.userId, userId)))
    .returning({ id: studentNotes.id });

  if (!note) throw new Error("This note could not be found.");
  revalidatePath("/notes");
  return { saved: true, updatedAt: new Date().toISOString() };
}

export async function deleteStudentNote(id: string) {
  const userId = await requireStudentId();
  await database
    .delete(studentNotes)
    .where(and(eq(studentNotes.id, id), eq(studentNotes.userId, userId)));
  revalidatePath("/notes");
  return { deleted: true };
}

export async function listStudentNotes() {
  const userId = await requireStudentId();
  return database
    .select()
    .from(studentNotes)
    .where(eq(studentNotes.userId, userId))
    .orderBy(desc(studentNotes.updatedAt));
}
