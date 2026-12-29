CREATE TABLE "student_note" (
  "id" text PRIMARY KEY NOT NULL,
  "userId" text NOT NULL,
  "title" varchar(180) DEFAULT 'Untitled note' NOT NULL,
  "content" text DEFAULT '' NOT NULL,
  "drawing" text DEFAULT '[]' NOT NULL,
  "createdAt" timestamp DEFAULT now() NOT NULL,
  "updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "student_note" ADD CONSTRAINT "student_note_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "student_note_userId_updatedAt_idx" ON "student_note" USING btree ("userId", "updatedAt");