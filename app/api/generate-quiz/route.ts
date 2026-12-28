import { courseCatalog } from "../../courses/data";
import { getOutputText, isRecord } from "../../lib/openai-response";
import { isGeneratedQuiz } from "../../practice/quiz-types";

const MAX_REQUEST_LENGTH = 4_000;
type Difficulty = "beginner" | "intermediate" | "advanced";

function isDifficulty(value: unknown): value is Difficulty {
  return (
    value === "beginner" ||
    value === "intermediate" ||
    value === "advanced"
  );
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return Response.json(
      { error: "The quiz generator is not configured with an OpenAI API key." },
      { status: 503 },
    );
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_LENGTH) {
    return Response.json({ error: "The request is too large." }, { status: 413 });
  }

  let body: unknown;
  try {
    const rawBody = await request.text();
    if (rawBody.length > MAX_REQUEST_LENGTH) {
      return Response.json({ error: "The request is too large." }, { status: 413 });
    }
    body = JSON.parse(rawBody);
  } catch {
    return Response.json(
      { error: "The request body must be valid JSON." },
      { status: 400 },
    );
  }

  if (!isRecord(body)) {
    return Response.json(
      { error: "The request body must be an object." },
      { status: 400 },
    );
  }

  const { courseId, difficulty, mode, questionCount, batchNumber } = body;
  if (typeof courseId !== "string" || courseId.length > 100) {
    return Response.json({ error: "Choose a valid course." }, { status: 400 });
  }
  if (!isDifficulty(difficulty)) {
    return Response.json(
      { error: "Choose a valid difficulty." },
      { status: 400 },
    );
  }
  if (mode !== "quiz" && mode !== "test" && mode !== "exam") {
    return Response.json(
      { error: "Choose practice quiz, timed test, or full examination." },
      { status: 400 },
    );
  }
  if (typeof questionCount !== "number" || !Number.isInteger(questionCount) || questionCount < 1 || questionCount > 10) {
    return Response.json(
      { error: "Each generation batch must contain between 1 and 10 questions." },
      { status: 400 },
    );
  }

  const course = courseCatalog.find((item) => item.id === courseId);
  if (!course) {
    return Response.json(
      { error: "That course is not in the catalog." },
      { status: 400 },
    );
  }

  let openAIResponse: Response;
  try {
    openAIResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        instructions: [
          "Create fair, original, university-level multiple-choice questions using general subject knowledge.",
          "The course catalog has no syllabus or lesson materials, so do not claim these questions match a particular university's curriculum.",
          "Each question must have exactly four plausible choices and one unambiguous correct answer.",
          "Explanations should briefly teach why the correct answer is right.",
        ].join(" "),
        input: `Create exactly ${questionCount} ${difficulty}-difficulty questions for the university course "${course.title}" (${course.discipline}, ${course.faculty}). The student selected ${mode} mode. This is generation batch ${typeof batchNumber === "number" ? batchNumber + 1 : 1}. Focus this batch on a varied set of concepts and avoid duplicate or near-duplicate questions within the batch.`,
        text: {
          format: {
            type: "json_schema",
            name: "practice_quiz",
            strict: true,
            schema: {
              type: "object",
              properties: {
                questions: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      prompt: { type: "string" },
                      choices: {
                        type: "array",
                        items: { type: "string" },
                      },
                      correctChoice: { type: "integer" },
                      explanation: { type: "string" },
                    },
                    required: [
                      "prompt",
                      "choices",
                      "correctChoice",
                      "explanation",
                    ],
                    additionalProperties: false,
                  },
                },
              },
              required: ["questions"],
              additionalProperties: false,
            },
          },
        },
        max_output_tokens: 4_000,
        store: false,
      }),
      signal: AbortSignal.timeout(60_000),
      cache: "no-store",
    });
  } catch {
    return Response.json(
      {
        error:
          "Could not connect to the quiz generator. Check the server connection and try again.",
      },
      { status: 502 },
    );
  }

  let providerBody: unknown;
  try {
    providerBody = await openAIResponse.json();
  } catch {
    return Response.json(
      { error: "The quiz generator returned an unreadable response." },
      { status: 502 },
    );
  }

  if (!openAIResponse.ok) {
    const providerError =
      isRecord(providerBody) && isRecord(providerBody.error)
        ? providerBody.error
        : null;
    const providerMessage =
      providerError && typeof providerError.message === "string"
        ? providerError.message
        : "";

    if (
      openAIResponse.status === 429 &&
      /credit|quota|billing/i.test(providerMessage)
    ) {
      return Response.json(
        {
          error:
            "OpenAI API credits are unavailable for this account. Add API credits, then try again.",
        },
        { status: 503 },
      );
    }

    return Response.json(
      {
        error:
          openAIResponse.status === 429
            ? "The quiz generator is busy. Please wait a moment and try again."
            : "The quiz generator could not create questions right now. Please try again.",
      },
      { status: 502 },
    );
  }

  const outputText = getOutputText(providerBody);
  if (!outputText) {
    return Response.json(
      { error: "The quiz generator did not return any questions." },
      { status: 502 },
    );
  }

  let generatedQuiz: unknown;
  try {
    generatedQuiz = JSON.parse(outputText);
  } catch {
    return Response.json(
      { error: "The quiz generator returned invalid question data." },
      { status: 502 },
    );
  }

  if (!isGeneratedQuiz(generatedQuiz, questionCount)) {
    return Response.json(
      { error: "The quiz generator returned incomplete or invalid questions." },
      { status: 502 },
    );
  }

  return Response.json({
    quiz: {
      courseTitle: course.title,
      questions: generatedQuiz.questions,
    },
  });
}
