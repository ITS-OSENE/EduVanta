"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { Course } from "../courses/data";
import { isRecord } from "../lib/openai-response";
import { isGeneratedQuiz, type QuizQuestion } from "./quiz-types";

type QuizMode = "quiz" | "test" | "exam";
type Difficulty = "beginner" | "intermediate" | "advanced";
type QuizPhase = "setup" | "loading" | "active" | "results";

const difficultyOptions: { value: Difficulty; label: string }[] = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];
const questionOptions = [5, 10, 20, 30, 50, 75, 100, 150, 200, 300, 500, 750, 1000];
const BATCH_SIZE = 10;

function formatTime(seconds: number) {
  const safeSeconds = Math.max(0, seconds);
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const remainingSeconds = safeSeconds % 60;
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`
    : `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

export default function PracticeQuiz({ courses }: { courses: Course[] }) {
  const [courseId, setCourseId] = useState(courses[0]?.id ?? "");
  const [mode, setMode] = useState<QuizMode>("quiz");
  const [difficulty, setDifficulty] = useState<Difficulty>("intermediate");
  const [questionCount, setQuestionCount] = useState(20);
  const [phase, setPhase] = useState<QuizPhase>("setup");
  const [quiz, setQuiz] = useState<QuizQuestion[] | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [error, setError] = useState("");
  const selectedCourse = courses.find((course) => course.id === courseId);
  const currentQuestion = quiz?.[questionIndex];
  const isTimedOut =
    phase === "active" && mode !== "quiz" && remainingSeconds === 0;
  const showResults = phase === "results" || isTimedOut;
  const answeredCount = answers.filter((answer) => answer !== null).length;
  const score =
    quiz?.reduce(
      (total, question, index) =>
        total + (answers[index] === question.correctChoice ? 1 : 0),
      0,
    ) ?? 0;
  const batchCount = Math.ceil(questionCount / BATCH_SIZE);

  useEffect(() => {
    if (phase !== "active" || mode === "quiz" || remainingSeconds <= 0) return;
    const timer = window.setTimeout(() => {
      setRemainingSeconds((seconds) => Math.max(0, seconds - 1));
    }, 1_000);
    return () => window.clearTimeout(timer);
  }, [mode, phase, remainingSeconds]);

  async function startQuiz(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (phase === "loading") return;
    if (!selectedCourse) {
      setError("Choose a course before starting.");
      return;
    }

    setError("");
    setGenerationProgress(0);
    setPhase("loading");
    const generated: QuizQuestion[] = [];

    try {
      for (let batchNumber = 0; batchNumber < batchCount; batchNumber += 1) {
        const currentBatchCount = Math.min(BATCH_SIZE, questionCount - generated.length);
        const response = await fetch("/api/generate-quiz", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            courseId,
            difficulty,
            mode,
            questionCount: currentBatchCount,
            batchNumber,
          }),
          signal: AbortSignal.timeout(75_000),
          cache: "no-store",
        });

        let responseBody: unknown;
        try {
          responseBody = await response.json();
        } catch {
          throw new Error("The question generator returned an unreadable response. Please try again.");
        }
        if (!isRecord(responseBody)) {
          throw new Error("The question generator returned an invalid response. Please try again.");
        }
        if (!response.ok) {
          throw new Error(
            typeof responseBody.error === "string"
              ? responseBody.error
              : "Questions could not be generated. Please try again.",
          );
        }
        if (!isGeneratedQuiz(responseBody.quiz, currentBatchCount)) {
          throw new Error("A question batch was incomplete. Please try again.");
        }

        generated.push(...responseBody.quiz.questions);
        setGenerationProgress(generated.length);
      }
    } catch (caught) {
      setError(
        caught instanceof Error && caught.name === "TimeoutError"
          ? "Question generation took too long. Please try a smaller exam or try again."
          : caught instanceof Error
            ? caught.message
            : "Could not reach the question generator. Check your connection and try again.",
      );
      setPhase("setup");
      return;
    }

    setQuiz(generated);
    setAnswers(Array.from({ length: generated.length }, () => null));
    setQuestionIndex(0);
    setRemainingSeconds(mode === "quiz" ? 0 : questionCount * 90);
    setPhase("active");
  }

  function selectAnswer(choiceIndex: number) {
    setAnswers((currentAnswers) => {
      const nextAnswers = [...currentAnswers];
      nextAnswers[questionIndex] = choiceIndex;
      return nextAnswers;
    });
  }

  function returnToSetup() {
    setPhase("setup");
    setQuiz(null);
    setAnswers([]);
    setQuestionIndex(0);
    setRemainingSeconds(0);
    setGenerationProgress(0);
    setError("");
  }

  if (showResults && quiz) {
    return (
      <div className="practice-runner practice-results">
        <div className="practice-results-heading">
          <p className="eyebrow">ASSESSMENT COMPLETE</p>
          <h2>{score} <span>/ {quiz.length}</span></h2>
          <p>
            {selectedCourse?.title} · {mode === "exam" ? "Formal examination" : mode === "test" ? "Timed test" : "Practice quiz"}
          </p>
          <p>{answeredCount} of {quiz.length} questions answered</p>
        </div>
        <div className="practice-review">
          <h3>Review your answers</h3>
          <ol className="practice-review-list">
            {quiz.map((question, index) => {
              const isCorrect = answers[index] === question.correctChoice;
              return (
                <li className="practice-review-item" key={`${index}-${question.prompt}`}>
                  <div className="practice-review-question">
                    <span className={isCorrect ? "practice-result-mark is-correct" : "practice-result-mark"}>
                      {isCorrect ? "✓" : "×"}
                    </span>
                    <strong>{index + 1}. {question.prompt}</strong>
                  </div>
                  {answers[index] === null ? (
                    <p className="practice-answer-note">Not answered</p>
                  ) : (
                    <p className={isCorrect ? "practice-answer-note is-correct" : "practice-answer-note"}>
                      Your answer: {question.choices[answers[index] ?? 0]}
                    </p>
                  )}
                  {!isCorrect && (
                    <p className="practice-answer-note is-correct">
                      Correct answer: {question.choices[question.correctChoice]}
                    </p>
                  )}
                  <p className="practice-explanation">{question.explanation}</p>
                </li>
              );
            })}
          </ol>
        </div>
        <button className="practice-primary-button" onClick={returnToSetup} type="button">
          Create another assessment
        </button>
      </div>
    );
  }

  if (phase === "active" && quiz && currentQuestion) {
    const isLastQuestion = questionIndex === quiz.length - 1;
    const answeredSoFar = answers.filter((answer) => answer !== null).length;
    const assessmentLabel = mode === "exam" ? "FORMAL EXAMINATION" : mode === "test" ? "TIMED TEST" : "PRACTICE QUIZ";

    return (
      <div className="practice-runner">
        <div className="practice-runner-top">
          <div>
            <p className="eyebrow">{assessmentLabel}</p>
            <h2>{selectedCourse?.title}</h2>
          </div>
          {mode !== "quiz" && (
            <div className="practice-timer" aria-label={`${formatTime(remainingSeconds)} remaining`}>
              <span aria-hidden="true">◷</span> {formatTime(remainingSeconds)}
            </div>
          )}
        </div>
        <div className="practice-progress-row">
          <span>Question {questionIndex + 1} of {quiz.length}</span>
          <span>{answeredSoFar} answered</span>
        </div>
        <div className="practice-progress-track" role="progressbar" aria-label="Assessment progress" aria-valuemin={1} aria-valuemax={quiz.length} aria-valuenow={questionIndex + 1}>
          <span style={{ width: `${((questionIndex + 1) / quiz.length) * 100}%` }} />
        </div>
        <fieldset className="practice-question">
          <legend>{currentQuestion.prompt}</legend>
          <div className="practice-choices">
            {currentQuestion.choices.map((choice, index) => (
              <label className={`practice-choice${answers[questionIndex] === index ? " is-selected" : ""}`} key={`${index}-${choice}`}>
                <input checked={answers[questionIndex] === index} name={`question-${questionIndex}`} onChange={() => selectAnswer(index)} type="radio" value={index} />
                <span className="practice-choice-letter">{String.fromCharCode(65 + index)}</span>
                <span>{choice}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="practice-question-actions">
          <button className="practice-secondary-button" disabled={questionIndex === 0} onClick={() => setQuestionIndex((index) => index - 1)} type="button">← Previous</button>
          {isLastQuestion ? (
            <button className="practice-primary-button" onClick={() => setPhase("results")} type="button">Submit {mode === "exam" ? "examination" : mode === "test" ? "test" : "quiz"}</button>
          ) : (
            <button className="practice-primary-button" onClick={() => setQuestionIndex((index) => index + 1)} type="button">Next question →</button>
          )}
        </div>
        {mode !== "quiz" && !isLastQuestion && (
          <button className="practice-finish-link" onClick={() => setPhase("results")} type="button">Submit assessment now</button>
        )}
      </div>
    );
  }

  const modeLabel = mode === "exam" ? "examination" : mode === "test" ? "test" : "quiz";
  const durationSeconds = questionCount * 90;

  return (
    <form className="practice-setup-card" onSubmit={startQuiz}>
      <div className="practice-setup-heading">
        <span className="practice-setup-icon" aria-hidden="true">✦</span>
        <div>
          <p className="eyebrow">THE EDVANTA ASSESSMENT STUDIO</p>
          <h2>Build your assessment</h2>
        </div>
      </div>
      <div className="practice-form-grid">
        <label className="practice-field practice-course-field" htmlFor="practice-course">
          Course
          <select id="practice-course" onChange={(event) => setCourseId(event.target.value)} value={courseId}>
            {courses.map((course) => <option key={course.id} value={course.id}>{course.title} — {course.discipline}</option>)}
          </select>
        </label>
        <label className="practice-field" htmlFor="practice-difficulty">
          Difficulty
          <select id="practice-difficulty" onChange={(event) => {
            const value = event.target.value;
            if (value === "beginner" || value === "intermediate" || value === "advanced") setDifficulty(value);
          }} value={difficulty}>
            {difficultyOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
        <label className="practice-field" htmlFor="practice-question-count">
          Number of questions
          <select id="practice-question-count" onChange={(event) => setQuestionCount(Number(event.target.value))} value={questionCount}>
            {questionOptions.map((count) => <option key={count} value={count}>{count.toLocaleString()} questions</option>)}
          </select>
        </label>
      </div>
      <fieldset className="practice-mode-field">
        <legend>Choose your assessment</legend>
        <div className="practice-mode-options practice-mode-options-three">
          <button aria-pressed={mode === "quiz"} className={`practice-mode-card${mode === "quiz" ? " is-selected" : ""}`} onClick={() => setMode("quiz")} type="button">
            <span className="practice-mode-icon" aria-hidden="true">✎</span>
            <span><strong>Practice quiz</strong><small>Learn at your own pace</small></span>
            <span className="practice-mode-check" aria-hidden="true">{mode === "quiz" ? "✓" : ""}</span>
          </button>
          <button aria-pressed={mode === "test"} className={`practice-mode-card${mode === "test" ? " is-selected" : ""}`} onClick={() => setMode("test")} type="button">
            <span className="practice-mode-icon" aria-hidden="true">◷</span>
            <span><strong>Timed test</strong><small>Practice under time limits</small></span>
            <span className="practice-mode-check" aria-hidden="true">{mode === "test" ? "✓" : ""}</span>
          </button>
          <button aria-pressed={mode === "exam"} className={`practice-mode-card${mode === "exam" ? " is-selected" : ""}`} onClick={() => setMode("exam")} type="button">
            <span className="practice-mode-icon" aria-hidden="true">▤</span>
            <span><strong>Full examination</strong><small>Long-form exam session</small></span>
            <span className="practice-mode-check" aria-hidden="true">{mode === "exam" ? "✓" : ""}</span>
          </button>
        </div>
      </fieldset>
      <div className="practice-assessment-summary">
        <div><span>ASSESSMENT LENGTH</span><strong>{questionCount.toLocaleString()} questions</strong></div>
        <div><span>GENERATION</span><strong>{batchCount} small batches</strong></div>
        {mode !== "quiz" && <div><span>TIME ALLOWED</span><strong>{formatTime(durationSeconds)}</strong></div>}
      </div>
      {error && <p className="practice-error" role="alert">{error}</p>}
      <button className="practice-primary-button practice-generate-button" disabled={phase === "loading"} type="submit">
        Generate {modeLabel} <span aria-hidden="true">→</span>
      </button>
      <p className="practice-disclaimer">
        AI-generated from general subject knowledge. Questions may not match your university’s specific syllabus. Large assessments are prepared in batches; generation time depends on length and service availability.
      </p>
      {phase === "loading" && (
        <div className="practice-loading-overlay" role="status" aria-live="polite">
          <span className="practice-spinner" aria-hidden="true" />
          <strong>Preparing your {modeLabel}</strong>
          <span>{generationProgress.toLocaleString()} of {questionCount.toLocaleString()} questions ready · batch {Math.min(batchCount, Math.floor(generationProgress / BATCH_SIZE) + 1)} of {batchCount}</span>
          <div className="practice-generation-track"><span style={{ width: `${(generationProgress / questionCount) * 100}%` }} /></div>
        </div>
      )}
    </form>
  );
}
