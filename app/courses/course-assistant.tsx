"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import type { Course } from "./data";

type AttachmentFrame = {
  timestamp: string;
  data: string;
};

type PreparedAttachment = {
  id: string;
  name: string;
  kind: "image" | "video" | "file";
  mimeType: string;
  data?: string;
  frames?: AttachmentFrame[];
};

type AttachmentPreview = {
  id: string;
  name: string;
  kind: PreparedAttachment["kind"];
  preview?: string;
};

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  attachments?: AttachmentPreview[];
};

const welcomeMessage =
  "I can explain concepts, walk through examples, quiz you, or help plan your study. I use general subject knowledge—not this course’s syllabus or materials.";
const maxAttachments = 4;
const maxRequestLength = 12_000_000;
const maxDocumentSize = 8 * 1024 * 1024;
const maxImageSize = 20 * 1024 * 1024;
const maxVideoSize = 50 * 1024 * 1024;
const maxVideoDuration = 10 * 60;

const assistantActions = [
  {
    id: "quiz",
    title: "Quiz me on this course",
    description: "Practice key ideas",
    prompt: "Quiz me on this subject with a few questions, one at a time.",
    icon: "✧",
  },
  {
    id: "explain",
    title: "Explain step by step",
    description: "Break down a difficult concept",
    prompt: "Explain the key ideas in this subject step by step, with a simple example.",
    icon: "◈",
  },
  {
    id: "study-plan",
    title: "Make a study plan",
    description: "Plan your next study session",
    prompt: "Help me make a practical study plan for this subject.",
    icon: "▤",
  },
  {
    id: "detailed",
    title: "Detailed answer",
    description: "Get a thorough explanation",
    prompt: "Give me a detailed explanation of an important topic in this subject.",
    icon: "◎",
  },
] as const;

const documentTypes: Record<string, string> = {
  csv: "text/csv",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  html: "text/html",
  json: "application/json",
  md: "text/markdown",
  odt: "application/vnd.oasis.opendocument.text",
  pdf: "application/pdf",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  rtf: "application/rtf",
  tsv: "text/tab-separated-values",
  txt: "text/plain",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  xml: "application/xml",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("The selected file could not be read."));
      }
    });
    reader.addEventListener("error", () => {
      reject(new Error("The selected file could not be read."));
    });
    reader.readAsDataURL(blob);
  });
}

async function prepareImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("This image could not be prepared for the AI.");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    const compressed = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new Error("This image could not be prepared for the AI."));
        },
        "image/jpeg",
        0.82,
      );
    });
    return readBlobAsDataUrl(compressed);
  } finally {
    bitmap.close();
  }
}

function waitForMediaEvent(video: HTMLVideoElement, eventName: string) {
  return new Promise<void>((resolve, reject) => {
    video.addEventListener(eventName, () => resolve(), { once: true });
    video.addEventListener(
      "error",
      () => reject(new Error("This video format could not be read in your browser.")),
      { once: true },
    );
  });
}

async function prepareVideo(file: File): Promise<AttachmentFrame[]> {
  const objectUrl = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.preload = "metadata";
  video.muted = true;
  video.src = objectUrl;

  try {
    await waitForMediaEvent(video, "loadedmetadata");
    if (
      !Number.isFinite(video.duration) ||
      video.duration <= 0 ||
      video.duration > maxVideoDuration ||
      video.videoWidth <= 0 ||
      video.videoHeight <= 0
    ) {
      throw new Error("Choose a video up to 10 minutes long.");
    }

    const scale = Math.min(1, 768 / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("This video could not be prepared for the AI.");

    const frames: AttachmentFrame[] = [];
    for (const position of [0.15, 0.4, 0.65, 0.9]) {
      const seconds = video.duration * position;
      const seekComplete = waitForMediaEvent(video, "seeked");
      video.currentTime = seconds;
      await seekComplete;
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const frame = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (result) => {
            if (result) resolve(result);
            else reject(new Error("This video could not be prepared for the AI."));
          },
          "image/jpeg",
          0.72,
        );
      });
      frames.push({
        timestamp: `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`,
        data: await readBlobAsDataUrl(frame),
      });
    }

    return frames;
  } finally {
    video.removeAttribute("src");
    video.load();
    URL.revokeObjectURL(objectUrl);
  }
}

async function prepareAttachment(file: File): Promise<PreparedAttachment> {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const base = { id: crypto.randomUUID(), name: file.name };

  if (["jpg", "jpeg", "png", "webp", "gif"].includes(extension)) {
    if (file.size > maxImageSize) throw new Error("Images must be 20 MB or smaller.");
    return {
      ...base,
      kind: "image",
      mimeType: "image/jpeg",
      data: await prepareImage(file),
    };
  }

  const videoTypes: Record<string, string> = {
    mp4: "video/mp4",
    mov: "video/quicktime",
    webm: "video/webm",
  };
  if (extension in videoTypes) {
    if (file.size > maxVideoSize) throw new Error("Videos must be 50 MB or smaller.");
    return {
      ...base,
      kind: "video",
      mimeType: videoTypes[extension],
      frames: await prepareVideo(file),
    };
  }

  const mimeType = documentTypes[extension];
  if (!mimeType) {
    throw new Error("Choose an image, video, PDF, or supported study document.");
  }
  if (file.size > maxDocumentSize) {
    throw new Error("Documents must be 8 MB or smaller.");
  }
  return {
    ...base,
    kind: "file",
    mimeType,
    data: await readBlobAsDataUrl(file.slice(0, file.size, mimeType)),
  };
}

function getAttachmentPreview(attachment: PreparedAttachment): AttachmentPreview {
  return {
    id: attachment.id,
    name: attachment.name,
    kind: attachment.kind,
    preview:
      attachment.kind === "image"
        ? attachment.data
        : attachment.kind === "video"
          ? attachment.frames?.[0]?.data
          : undefined,
  };
}

export default function CourseAssistant({
  course,
  onClose,
}: {
  course: Course;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const attachMenuRef = useRef<HTMLDivElement>(null);
  const attachButtonRef = useRef<HTMLButtonElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: welcomeMessage },
  ]);
  const [question, setQuestion] = useState("");
  const [attachments, setAttachments] = useState<PreparedAttachment[]>([]);
  const [isPreparing, setIsPreparing] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isAttachMenuOpen, setIsAttachMenuOpen] = useState(false);
  const [actionSearch, setActionSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
      inputRef.current?.focus();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending, error]);

  useEffect(() => {
    if (!isAttachMenuOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !attachMenuRef.current?.contains(event.target) &&
        !attachButtonRef.current?.contains(event.target)
      ) {
        setIsAttachMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsAttachMenuOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isAttachMenuOpen]);

  async function handleFilesSelected(event: ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    if (selectedFiles.length === 0) return;

    const remainingSlots = maxAttachments - attachments.length;
    if (selectedFiles.length > remainingSlots) {
      setError(`You can attach up to ${maxAttachments} items per message.`);
    } else {
      setError("");
    }

    setIsPreparing(true);
    setIsAttachMenuOpen(false);
    const prepared: PreparedAttachment[] = [];
    const rejected: string[] = [];
    for (const file of selectedFiles.slice(0, remainingSlots)) {
      try {
        prepared.push(await prepareAttachment(file));
      } catch (fileError) {
        rejected.push(
          `${file.name}: ${
            fileError instanceof Error
              ? fileError.message
              : "This file could not be prepared."
          }`,
        );
      }
    }

    setAttachments((current) => [...current, ...prepared].slice(0, maxAttachments));
    if (rejected.length > 0) setError(rejected.join(" "));
    setIsPreparing(false);
  }

  function chooseAssistantAction(prompt: string) {
    setQuestion(prompt);
    setIsAttachMenuOpen(false);
    inputRef.current?.focus();
  }

  async function sendQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = question.trim();
    if ((!content && attachments.length === 0) || isSending || isPreparing) {
      return;
    }

    const previews = attachments.map(getAttachmentPreview);
    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content, attachments: previews },
    ];
    const requestBody = {
      courseId: course.id,
      messages: nextMessages.slice(-12).map(({ role, content: messageContent }) => ({
        role,
        content: messageContent,
      })),
      attachments: attachments.map(({ name, kind, mimeType, data, frames }) => ({
        name,
        kind,
        mimeType,
        ...(data ? { data } : {}),
        ...(frames ? { frames } : {}),
      })),
    };
    if (JSON.stringify(requestBody).length > maxRequestLength) {
      setError("These attachments are too large to send together. Try fewer or smaller files.");
      return;
    }

    setMessages(nextMessages);
    setError("");
    setIsSending(true);

    try {
      const response = await fetch("/api/course-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      let result: unknown;
      try {
        result = await response.json();
      } catch {
        setMessages(messages);
        setError("The assistant returned an unreadable response. Please try again.");
        return;
      }

      if (!isRecord(result)) {
        setMessages(messages);
        setError("The assistant returned an invalid response. Please try again.");
        return;
      }

      if (!response.ok) {
        setMessages(messages);
        setError(
          typeof result.error === "string"
            ? result.error
            : "The assistant could not answer. Please try again.",
        );
        return;
      }

      if (typeof result.answer !== "string") {
        setMessages(messages);
        setError("The assistant returned no answer. Please try again.");
        return;
      }

      setQuestion("");
      setAttachments([]);
      setMessages([
        ...nextMessages,
        { role: "assistant", content: result.answer },
      ]);
    } catch {
      setMessages(messages);
      setError("Could not connect to the assistant. Check your connection and try again.");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <dialog
      aria-describedby="course-ai-disclaimer"
      aria-labelledby="course-ai-title"
      className="course-ai-dialog"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
      ref={dialogRef}
    >
      <div className="course-ai-panel">
        <header className="course-ai-header">
          <div className="course-ai-heading">
            <span className="course-ai-icon" aria-hidden="true">✦</span>
            <div>
              <p>COURSE AI HELPER</p>
              <h2 id="course-ai-title">{course.title}</h2>
              <span>{course.facultyLabel} · {course.discipline}</span>
            </div>
          </div>
          <button
            aria-label="Close course assistant"
            className="course-ai-close"
            onClick={onClose}
            type="button"
          >
            ×
          </button>
        </header>

        <p className="course-ai-disclaimer" id="course-ai-disclaimer">
          Replies use general subject knowledge; this course has no materials
          connected yet. Your questions and attachments are sent to OpenAI.
        </p>

        <div aria-live="polite" className="course-ai-messages" role="log">
          {messages.map((message, index) => (
            <article
              className={`course-ai-message course-ai-message-${message.role}`}
              key={`${message.role}-${index}`}
            >
              <span>{message.role === "user" ? "You" : "EduVanta AI"}</span>
              <p>{message.content}</p>
              {message.attachments && message.attachments.length > 0 && (
                <div className="course-ai-message-attachments">
                  {message.attachments.map((attachment) => (
                    <div className="course-ai-message-attachment" key={attachment.id}>
                      {attachment.preview ? (
                        <Image
                          alt={`Preview of ${attachment.name}`}
                          height={58}
                          src={attachment.preview}
                          unoptimized
                          width={58}
                        />
                      ) : (
                        <span aria-hidden="true">
                          {attachment.kind === "video" ? "▶" : "FILE"}
                        </span>
                      )}
                      <small>{attachment.name}</small>
                    </div>
                  ))}
                </div>
              )}
            </article>
          ))}
          {isSending && (
            <div className="course-ai-thinking" role="status">
              <span className="course-ai-spinner" aria-hidden="true" />
              Thinking…
            </div>
          )}
          {error && <p className="course-ai-error" role="alert">{error}</p>}
          <div ref={messagesEndRef} />
        </div>

        {messages.length === 1 && (
          <div className="course-ai-suggestions" aria-label="Suggested questions">
            {[
              "Explain a core concept",
              "Quiz me on this subject",
              "Help me make a study plan",
            ].map((prompt) => (
              <button
                key={prompt}
                onClick={() => setQuestion(prompt)}
                type="button"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        <form className="course-ai-form" onSubmit={sendQuestion}>
          <label className="visually-hidden" htmlFor="course-ai-question">
            Ask a question about this course
          </label>
          {attachments.length > 0 && (
            <div aria-label="Attachments to send" className="course-ai-attachments">
              {attachments.map((attachment) => (
                <div className="course-ai-attachment" key={attachment.id}>
                  {attachment.kind === "image" && attachment.data ? (
                    <Image
                      alt=""
                      height={42}
                      src={attachment.data}
                      unoptimized
                      width={42}
                    />
                  ) : (
                    <span aria-hidden="true">
                      {attachment.kind === "video" ? "▶" : "FILE"}
                    </span>
                  )}
                  <span className="course-ai-attachment-name">{attachment.name}</span>
                  <button
                    aria-label={`Remove ${attachment.name}`}
                    disabled={isSending}
                    onClick={() => {
                      setAttachments((current) =>
                        current.filter((item) => item.id !== attachment.id),
                      );
                    }}
                    type="button"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
          <textarea
            disabled={isSending}
            id="course-ai-question"
            maxLength={2000}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Ask a question about this course…"
            ref={inputRef}
            rows={3}
            value={question}
          />
          <input
            accept="image/*,video/mp4,video/quicktime,video/webm,.pdf,.txt,.md,.json,.html,.xml,.doc,.docx,.rtf,.odt,.ppt,.pptx,.csv,.tsv,.xls,.xlsx"
            aria-hidden="true"
            className="visually-hidden"
            disabled={isSending || isPreparing || attachments.length >= maxAttachments}
            multiple
            onChange={handleFilesSelected}
            ref={fileInputRef}
            tabIndex={-1}
            type="file"
          />
          <div className="course-ai-form-footer">
            <div className="course-ai-attach-menu-wrap" ref={attachMenuRef}>
              <button
                aria-expanded={isAttachMenuOpen}
                aria-controls="course-ai-action-menu"
                aria-label={isAttachMenuOpen ? "Close add menu" : "Open add menu"}
                className="course-ai-attach-button"
                disabled={isSending || isPreparing}
                onClick={() => {
                  setActionSearch("");
                  setIsAttachMenuOpen((open) => !open);
                }}
                ref={attachButtonRef}
                title="Add to your message"
                type="button"
              >
                {isAttachMenuOpen ? "×" : "+"}
              </button>
              {isAttachMenuOpen && (
                <div
                  aria-label="Add to your message"
                  className="course-ai-action-menu"
                  id="course-ai-action-menu"
                  role="group"
                >
                  <div>
                    <button
                      className="course-ai-action"
                      disabled={isSending || isPreparing || attachments.length >= maxAttachments}
                      onClick={() => fileInputRef.current?.click()}
                      type="button"
                    >
                      <span className="course-ai-action-icon course-ai-action-icon-file" aria-hidden="true">↥</span>
                      <span className="course-ai-action-copy">
                        <strong>Add photos &amp; files</strong>
                        <small>Upload from your computer</small>
                      </span>
                      <kbd>＋</kbd>
                    </button>
                    {assistantActions
                      .filter((action) =>
                        `${action.title} ${action.description}`
                          .toLowerCase()
                          .includes(actionSearch.trim().toLowerCase()),
                      )
                      .map((action) => (
                        <button
                          className="course-ai-action"
                          key={action.id}
                          onClick={() => chooseAssistantAction(action.prompt)}
                          type="button"
                        >
                          <span className="course-ai-action-icon" aria-hidden="true">{action.icon}</span>
                          <span className="course-ai-action-copy">
                            <strong>{action.title}</strong>
                            <small>{action.description}</small>
                          </span>
                        </button>
                      ))}
                    {assistantActions.every(
                      (action) =>
                        !`${action.title} ${action.description}`
                          .toLowerCase()
                          .includes(actionSearch.trim().toLowerCase()),
                    ) && actionSearch.trim() && (
                      <p className="course-ai-action-empty">No matching study actions.</p>
                    )}
                  </div>
                  <label className="course-ai-action-search">
                    <span className="visually-hidden">Search study actions</span>
                    <input
                      onChange={(event) => setActionSearch(event.target.value)}
                      placeholder="Search study actions"
                      type="search"
                      value={actionSearch}
                    />
                  </label>
                </div>
              )}
            </div>
            <span>
              {isPreparing
                ? "Preparing attachments…"
                : "AI can make mistakes. Videos are shared as key frames."}
            </span>
            <button
              disabled={
                (!question.trim() && attachments.length === 0) ||
                isSending ||
                isPreparing
              }
              type="submit"
            >
              {isSending ? "Sending…" : "Send"}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
