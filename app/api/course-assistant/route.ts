import { courseCatalog } from "../../courses/data";
import { getOutputText, isRecord } from "../../lib/openai-response";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type AttachmentFrame = {
  timestamp: string;
  data: string;
};

type ChatAttachment = {
  name: string;
  kind: "image" | "video" | "file";
  mimeType: string;
  data?: string;
  frames?: AttachmentFrame[];
};

const maxRequestLength = 16_000_000;
const maxAttachmentDataLength = 11_200_000;
const maxTotalAttachmentDataLength = 12_000_000;
const maxMessageLength = 3_000;
const maxHistoryLength = 12;
const maxAttachments = 4;

const imageTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const videoTypes = new Set(["video/mp4", "video/quicktime", "video/webm"]);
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

function isUnknownArray(value: unknown): value is unknown[] {
  return Array.isArray(value);
}

function isDataUrl(
  value: unknown,
  mimeType: string,
  maxLength = maxAttachmentDataLength,
): value is string {
  if (typeof value !== "string" || value.length > maxLength) return false;
  const match = /^data:([^;,]+);base64,([A-Za-z0-9+/]*={0,2})$/.exec(value);
  return Boolean(match && match[1] === mimeType && match[2].length > 0);
}

function isAttachment(value: unknown): value is ChatAttachment {
  if (
    !isRecord(value) ||
    typeof value.name !== "string" ||
    value.name.trim().length === 0 ||
    value.name.length > 200 ||
    typeof value.mimeType !== "string"
  ) {
    return false;
  }

  const extension = value.name.split(".").pop()?.toLowerCase() ?? "";
  if (value.kind === "image") {
    return (
      imageTypes.has(value.mimeType) &&
      isDataUrl(value.data, value.mimeType) &&
      value.data.startsWith("data:image/")
    );
  }

  if (value.kind === "file") {
    return (
      documentTypes[extension] === value.mimeType &&
      isDataUrl(value.data, value.mimeType)
    );
  }

  if (
    value.kind === "video" &&
    videoTypes.has(value.mimeType) &&
    isUnknownArray(value.frames) &&
    value.frames.length > 0 &&
    value.frames.length <= 4
  ) {
    return value.frames.every(
      (frame) =>
        isRecord(frame) &&
        typeof frame.timestamp === "string" &&
        frame.timestamp.length <= 12 &&
        isDataUrl(frame.data, "image/jpeg", 1_500_000),
    );
  }

  return false;
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "The course assistant is not configured yet. Add OPENAI_API_KEY on the server." },
      { status: 503 },
    );
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > maxRequestLength) {
    return Response.json({ error: "This conversation is too long. Start a new chat." }, { status: 413 });
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return Response.json(
      { error: "The request could not be read. Please try again." },
      { status: 400 },
    );
  }
  if (rawBody.length > maxRequestLength) {
    return Response.json({ error: "This conversation is too long. Start a new chat." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: "Send a valid chat request." }, { status: 400 });
  }

  if (
    !isRecord(body) ||
    typeof body.courseId !== "string" ||
    !isUnknownArray(body.messages) ||
    body.messages.length === 0 ||
    body.messages.length > maxHistoryLength ||
    (body.attachments !== undefined && !isUnknownArray(body.attachments))
  ) {
    return Response.json({ error: "The course or chat history is invalid." }, { status: 400 });
  }

  const course = courseCatalog.find((item) => item.id === body.courseId);
  if (!course) {
    return Response.json({ error: "That course could not be found." }, { status: 404 });
  }

  const attachments = body.attachments ?? [];
  if (attachments.length > maxAttachments || !attachments.every(isAttachment)) {
    return Response.json(
      { error: "One or more attachments are invalid or unsupported." },
      { status: 400 },
    );
  }

  const attachmentDataLength = attachments.reduce((total, attachment) => {
    if (!isRecord(attachment)) return total;
    if (typeof attachment.data === "string") {
      return total + attachment.data.length;
    }
    if (!isUnknownArray(attachment.frames)) return total;
    return (
      total +
      attachment.frames.reduce(
        (frameTotal, frame) =>
          frameTotal +
          (isRecord(frame) && typeof frame.data === "string"
            ? frame.data.length
            : 0),
        0,
      )
    );
  }, 0);
  if (attachmentDataLength > maxTotalAttachmentDataLength) {
    return Response.json(
      { error: "These attachments are too large. Try fewer or smaller files." },
      { status: 413 },
    );
  }

  const messages: ChatMessage[] = [];
  for (const item of body.messages) {
    if (
      !isRecord(item) ||
      (item.role !== "user" && item.role !== "assistant") ||
      typeof item.content !== "string" ||
      item.content.length > maxMessageLength
    ) {
      return Response.json({ error: "A chat message is empty or too long." }, { status: 400 });
    }

    messages.push({ role: item.role, content: item.content.trim() });
  }

  const latestMessage = messages[messages.length - 1];
  if (
    latestMessage?.role !== "user" ||
    (!latestMessage.content && attachments.length === 0)
  ) {
    return Response.json({ error: "Send a question to continue the conversation." }, { status: 400 });
  }

  let openAIResponse: Response;
  try {
    const input = messages.map((message, index) => {
      if (index !== messages.length - 1 || attachments.length === 0) {
        return {
          role: message.role,
          content: message.content,
        };
      }

      const content: Record<string, string>[] = [
        {
          type: "input_text",
          text:
            message.content ||
            "Please help me understand the attached study material.",
        },
      ];
      for (const attachment of attachments) {
        const safeFilename = attachment.name.replace(/[\\/:*?"<>|]/g, "_");
        if (attachment.kind === "image" && attachment.data) {
          content.push({
            type: "input_image",
            image_url: attachment.data,
            detail: "auto",
          });
        } else if (attachment.kind === "file" && attachment.data) {
          content.push({
            type: "input_file",
            filename: safeFilename,
            file_data: attachment.data,
          });
        } else if (attachment.kind === "video" && attachment.frames) {
          content.push({
            type: "input_text",
            text: `Key frames from the video "${safeFilename}" (audio is not included):`,
          });
          for (const frame of attachment.frames) {
            content.push({
              type: "input_text",
              text: `Video frame at ${frame.timestamp}.`,
            });
            content.push({
              type: "input_image",
              image_url: frame.data,
              detail: "auto",
            });
          }
        }
      }
      return { role: message.role, content };
    });

    openAIResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        instructions: [
          "You are EduVanta's university-level course study assistant.",
          `The selected course is "${course.title}" in ${course.discipline}, within ${course.faculty}.`,
          "No syllabus, lectures, or other official course materials are connected unless the student attaches them. If files are attached, distinguish their contents from general subject knowledge; never claim the attachments came from this course's institution or instructor.",
          "Help the student learn with clear explanations, worked examples, study suggestions, and practice questions when useful.",
          "If a question depends on a course-specific policy, grading, or syllabus, say that you do not have that information and suggest checking with their instructor.",
        ].join(" "),
        input,
        max_output_tokens: 700,
        store: false,
      }),
      signal: AbortSignal.timeout(45_000),
      cache: "no-store",
    });
  } catch {
    return Response.json(
      { error: "Could not reach OpenAI. Check your connection and try again." },
      { status: 502 },
    );
  }

  let responseBody: unknown;
  try {
    responseBody = await openAIResponse.json();
  } catch {
    return Response.json({ error: "OpenAI returned an unreadable response." }, { status: 502 });
  }

  if (!openAIResponse.ok) {
    const providerError =
      isRecord(responseBody) &&
      isRecord(responseBody.error) &&
      typeof responseBody.error.message === "string"
        ? responseBody.error.message.slice(0, 300)
        : `OpenAI returned status ${openAIResponse.status}.`;
    return Response.json({ error: providerError }, { status: 502 });
  }

  const answer = getOutputText(responseBody);
  if (!answer) {
    return Response.json({ error: "OpenAI did not return a text answer. Try again." }, { status: 502 });
  }

  return Response.json({ answer });
}
