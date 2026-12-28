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

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
}

export default function PracticeQuiz({ courses }: { courses: Course[] }) {
  const [courseId, setCourseId] = useState(courses[0]?.id ?? "");
  const [mode, setMode] = useState<QuizMode>("quiz");
  const [difficulty, setDifficulty] = useState<Difficulty>("intermediate");
  const [questionCount, setQuestionCount] = useState(5);
  const [phase, setPhase] = useState<QuizPhase>("setup");
  const [quiz, setQuiz] = useState<QuizQuestion[] | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [error, setError] = useState("");
  const [generationProgress, setGenerationProgress] = useState({ completed: 0, total: 0 });
  const selectedCourse = courses.find((course) => course.id === courseId);
  const currentQuestion = quiz?.[questionIndex];
  const isTimedOut =
    phase === "active" && mode !== "quiz" && remainingSeconds === 0;
  const showResults = phase === "results" || isTimedOut;
  const score =
    quiz?.reduce(
      (total, question, index) =>
        total + (answers[index] === question.correctChoice ? 1 : 0),
      0,
    ) ?? 0;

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

    const totalBatches = Math.ceil(questionCount / 10);
    const generatedQuestions: QuizQuestion[] = [];
    setError("");
    setGenerationProgress({ completed: 0, total: totalBatches });
    setPhase("loading");

    try {
      const concurrency = 3;
      for (let batchStart = 0; batchStart < totalBatches; batchStart += concurrency) {
        const batchNumbers = Array.from(
          { length: Math.min(concurrency, totalBatches - batchStart) },
          (_, offset) => batchStart + offset,
        );
        const batchResults = await Promise.all(batchNumbers.map(async (batchNumber) => {
          const batchSize = Math.min(10, questionCount - batchNumber * 10);
          const response = await fetch("/api/generate-quiz", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ courseId, difficulty, mode, questionCount: batchSize, batchNumber }),
          });
          let responseBody: unknown;
          try { responseBody = await response.json(); }
          catch { throw new Error("The question generator returned an unreadable response."); }
          if (!response.ok) {
            throw new Error(isRecord(responseBody) && typeof responseBody.error === "string"
              ? responseBody.error : "A question batch could not be generated. Please try again.");
          }
          if (!isRecord(responseBody) || !isGeneratedQuiz(responseBody.quiz, batchSize)) {
            throw new Error("The question generator returned an incomplete batch. Please try again.");
          }
          return responseBody.quiz.questions;
        }));
        batchResults.forEach((questions) => generatedQuestions.push(...questions));
        setGenerationProgress({ completed: Math.min(batchStart + concurrency, totalBatches), total: totalBatches });
      }    } catch (generationError) {
      setError(generationError instanceof Error ? generationError.message
        : "Could not generate the questions. Check your connection and try again.");
      setPhase("setup");
      setGenerationProgress({ completed: 0, total: 0 });
      return;
    }

    setQuiz(generatedQuestions);
    setAnswers(Array.from({ length: questionCount }, () => null));
    setQuestionIndex(0);
    setRemainingSeconds(mode === "quiz" ? 0 : questionCount * 90);
    setPhase("active");
    setGenerationProgress({ completed: 0, total: 0 });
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
    setError("");
  }

  if (showResults && quiz) {
    return (
      <div className="practice-runner practice-results">
        <div className="practice-results-heading">
          <p className="eyebrow">SESSION COMPLETE</p>
          <h2>{score} <span>/ {quiz.length}</span></h2>
          <p>
            {selectedCourse?.title} · {mode === "exam" ? "Full examination" : mode === "test" ? "Timed test" : "Practice quiz"}
          </p>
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
                    <strong>{question.prompt}</strong>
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
          Start another session
        </button>
      </div>
    );
  }

  if (phase === "active" && quiz && currentQuestion) {
    const isLastQuestion = questionIndex === quiz.length - 1;
    const answeredCount = answers.filter((answer) => answer !== null).length;

    return (
      <div className="practice-runner">
        <div className="practice-runner-top">
          <div>
            <p className="eyebrow">{mode === "exam" ? "FULL EXAMINATION" : mode === "test" ? "TIMED TEST" : "PRACTICE QUIZ"}</p>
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
          <span>{answeredCount} answered</span>
        </div>
        <div
          className="practice-progress-track"
          role="progressbar"
          aria-label="Quiz progress"
          aria-valuemin={1}
          aria-valuemax={quiz.length}
          aria-valuenow={questionIndex + 1}
        >
          <span style={{ width: `${((questionIndex + 1) / quiz.length) * 100}%` }} />
        </div>
        <fieldset className="practice-question">
          <legend>{currentQuestion.prompt}</legend>
          <div className="practice-choices">
            {currentQuestion.choices.map((choice, index) => (
              <label
                className={`practice-choice${answers[questionIndex] === index ? " is-selected" : ""}`}
                key={`${index}-${choice}`}
              >
                <input
                  checked={answers[questionIndex] === index}
                  name={`question-${questionIndex}`}
                  onChange={() => selectAnswer(index)}
                  type="radio"
                  value={index}
                />
                <span className="practice-choice-letter">{String.fromCharCode(65 + index)}</span>
                <span>{choice}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="practice-question-actions">
          <button
            className="practice-secondary-button"
            disabled={questionIndex === 0}
            onClick={() => setQuestionIndex((index) => index - 1)}
            type="button"
          >
            ← Previous
          </button>
          {isLastQuestion ? (
            <button
              className="practice-primary-button"
              onClick={() => setPhase("results")}
              type="button"
            >
              Finish {mode === "exam" ? "examination" : mode === "test" ? "test" : "quiz"}
            </button>
          ) : (
            <button
              className="practice-primary-button"
              onClick={() => setQuestionIndex((index) => index + 1)}
              type="button"
            >
              Next question →
            </button>
          )}
        </div>
        {mode !== "quiz" && !isLastQuestion && (
          <button
            className="practice-finish-link"
            onClick={() => setPhase("results")}
            type="button"
          >
            Finish test now
          </button>
        )}
      </div>
    );
  }

  return (
    <form className="practice-setup-card" onSubmit={startQuiz}>
      <div className="practice-setup-heading">
        <span className="practice-setup-icon" aria-hidden="true">✦</span>
        <div>
          <p className="eyebrow">MAKE IT YOURS</p>
          <h2>What are you studying?</h2>
        </div>
      </div>
      <div className="practice-form-grid">
        <label className="practice-field practice-course-field" htmlFor="practice-course">
          Course
          <select
            id="practice-course"
            onChange={(event) => setCourseId(event.target.value)}
            value={courseId}
          >
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.title} — {course.discipline}
              </option>
            ))}
          </select>
        </label>
        <label className="practice-field" htmlFor="practice-difficulty">
          Difficulty
          <select
            id="practice-difficulty"
            onChange={(event) => {
              const value = event.target.value;
              if (
                value === "beginner" ||
                value === "intermediate" ||
                value === "advanced"
              ) {
                setDifficulty(value);
              }
            }}
            value={difficulty}
          >
            {difficultyOptions.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </label>
        <label className="practice-field" htmlFor="practice-question-count">
          Number of questions
          <select
            id="practice-question-count"
            onChange={(event) => setQuestionCount(Number(event.target.value))}
            value={questionCount}
          >
            {[5, 10, 20, 30, 50, 75, 100, 150, 200, 300, 500, 750, 1000].map((count) => (
              <option key={count} value={count}>{count.toLocaleString()} questions</option>
            ))}
          </select>
        </label>
      </div>
      <fieldset className="practice-mode-field">
        <legend>Choose your session</legend>
        <div className="practice-mode-options">
          <button
            aria-pressed={mode === "quiz"}
            className={`practice-mode-card${mode === "quiz" ? " is-selected" : ""}`}
            onClick={() => setMode("quiz")}
            type="button"
          >
            <span className="practice-mode-icon" aria-hidden="true">✎</span>
            <span><strong>Practice quiz</strong><small>Go at your own pace</small></span>
            <span className="practice-mode-check" aria-hidden="true">{mode === "quiz" ? "✓" : ""}</span>
          </button>
          <button
            aria-pressed={mode === "test"}
            className={`practice-mode-card${mode === "test" ? " is-selected" : ""}`}
            onClick={() => setMode("test")}
            type="button"
          >
            <span className="practice-mode-icon" aria-hidden="true">◷</span>
            <span>
              <strong>Timed test</strong>
              <small>90 seconds per question</small>
            </span>
            <span className="practice-mode-check" aria-hidden="true">{mode === "test" ? "✓" : ""}</span>
          </button>
          <button aria-pressed={mode === "exam"} className={`practice-mode-card${mode === "exam" ? " is-selected" : ""}`} onClick={() => setMode("exam")} type="button">
            <span className="practice-mode-icon" aria-hidden="true">▤</span>
            <span><strong>Full examination</strong><small>Formal timed exam · review after submission</small></span>
            <span className="practice-mode-check" aria-hidden="true">{mode === "exam" ? "✓" : ""}</span>
          </button>
        </div>
      </fieldset>
      {error && <p className="practice-error" role="alert">{error}</p>}
      <button
        className="practice-primary-button practice-generate-button"
        disabled={phase === "loading"}
        type="submit"
      >
        {phase === "loading"
          ? "Generating questions…"
          : <>Generate {mode === "exam" ? "examination" : mode === "test" ? "test" : "quiz"} <span aria-hidden="true">→</span></>}
      </button>
      <p className="practice-disclaimer">
        AI-generated from general subject knowledge. Questions may not match your university’s specific syllabus.
      </p>
      {phase === "loading" && (
        <div className="practice-loading-overlay" role="status" aria-live="polite">
          <span className="practice-spinner" aria-hidden="true" />
          <strong>Preparing your questions</strong>
          <span>{generationProgress.total > 1 ? `Generating batch ${generationProgress.completed + 1} of ${generationProgress.total} · ${Math.round((generationProgress.completed / generationProgress.total) * 100)}% complete` : "Preparing your questions. This can take a few seconds."}</span>
          {generationProgress.total > 1 && <div className="practice-generation-track" aria-label="Question generation progress"><span style={{ width: `${(generationProgress.completed / generationProgress.total) * 100}%` }} /></div>}
        </div>
      )}
    </form>
  );
}
