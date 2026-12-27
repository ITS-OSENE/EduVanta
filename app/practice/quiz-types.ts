import { isRecord } from "../lib/openai-response";

export type QuizQuestion = {
  prompt: string;
  choices: string[];
  correctChoice: number;
  explanation: string;
};

export type GeneratedQuiz = {
  questions: QuizQuestion[];
};

export function isGeneratedQuiz(
  value: unknown,
  expectedCount: number,
): value is GeneratedQuiz {
  if (!isRecord(value) || !Array.isArray(value.questions)) return false;
  if (value.questions.length !== expectedCount) return false;

  return value.questions.every((question) => {
    if (!isRecord(question)) return false;

    const correctChoice = question.correctChoice;
    return (
      typeof question.prompt === "string" &&
      question.prompt.trim().length > 0 &&
      question.prompt.length <= 500 &&
      Array.isArray(question.choices) &&
      question.choices.length === 4 &&
      question.choices.every(
        (choice) =>
          typeof choice === "string" &&
          choice.trim().length > 0 &&
          choice.length <= 300,
      ) &&
      typeof correctChoice === "number" &&
      Number.isInteger(correctChoice) &&
      correctChoice >= 0 &&
      correctChoice < 4 &&
      typeof question.explanation === "string" &&
      question.explanation.trim().length > 0 &&
      question.explanation.length <= 800
    );
  });
}
