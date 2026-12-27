"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { Course } from "../courses/data";
import { isRecord } from "../lib/openai-response";
import { isGeneratedQuiz, type QuizQuestion } from "./quiz-types";

type QuizMode = "quiz" | "test";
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
  const selectedCourse = courses.find((course) => course.id === courseId);
  const currentQuestion = quiz?.[questionIndex];
  const isTimedOut =
    phase === "active" && mode === "test" && remainingSeconds === 0;
  const showResults = phase === "results" || isTimedOut;
  const score =
    quiz?.reduce(
      (total, question, index) =>
        total + (answers[index] === question.correctChoice ? 1 : 0),
      0,
    ) ?? 0;

  useEffect(() => {
    if (phase !== "active" || mode !== "test" || remainingSeconds <= 0) return;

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
    setPhase("loading");

    let response: Response;
    try {
      response = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, difficulty, mode, questionCount }),
      });
    } catch {
      setError("Could not reach the quiz generator. Check your connection and try again.");
      setPhase("setup");
      return;
    }

    let responseBody: unknown;
    try {
      responseBody = await response.json();
    } catch {
      setError("The quiz generator returned an unreadable response. Please try again.");
      setPhase("setup");
      return;
    }

    if (!isRecord(responseBody)) {
      setError("The quiz generator returned an invalid response. Please try again.");
      setPhase("setup");
      return;
    }

    if (!response.ok) {
      setError(
        typeof responseBody.error === "string"
          ? responseBody.error
          : "The quiz could not be generated. Please try again.",
      );
      setPhase("setup");
      return;
    }

    if (!isGeneratedQuiz(responseBody.quiz, questionCount)) {
      setError("The quiz generator returned incomplete questions. Please try again.");
      setPhase("setup");
      return;
    }

    setQuiz(responseBody.quiz.questions);
    setAnswers(Array.from({ length: questionCount }, () => null));
    setQuestionIndex(0);
    setRemainingSeconds(mode === "test" ? questionCount * 90 : 0);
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
    setError("");
  }

  if (showResults && quiz) {
    return (
      <div className="practice-runner practice-results">
        <div className="practice-results-heading">
          <p className="eyebrow">SESSION COMPLETE</p>
          <h2>{score} <span>/ {quiz.length}</span></h2>
          <p>
            {selectedCourse?.title} · {mode === "test" ? "Timed test" : "Practice quiz"}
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
            <p className="eyebrow">{mode === "test" ? "TIMED TEST" : "PRACTICE QUIZ"}</p>
            <h2>{selectedCourse?.title}</h2>
          </div>
          {mode === "test" && (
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
              Finish {mode === "test" ? "test" : "quiz"}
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
        {mode === "test" && !isLastQuestion && (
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
            onChange={(event) => setQuestionCount(Number(event.target.value) === 10 ? 10 : 5)}
            value={questionCount}
          >
            <option value={5}>5 questions</option>
            <option value={10}>10 questions</option>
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
              <small>
                {Math.floor((questionCount * 90) / 60)} min
                {(questionCount * 90) % 60 > 0 ? ` ${(questionCount * 90) % 60} sec` : ""}
                {" · 90 sec per question"}
              </small>
            </span>
            <span className="practice-mode-check" aria-hidden="true">{mode === "test" ? "✓" : ""}</span>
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
          : <>Generate {mode === "test" ? "test" : "quiz"} <span aria-hidden="true">→</span></>}
      </button>
      <p className="practice-disclaimer">
        AI-generated from general subject knowledge. Questions may not match your university’s specific syllabus.
      </p>
      {phase === "loading" && (
        <div className="practice-loading-overlay" role="status" aria-live="polite">
          <span className="practice-spinner" aria-hidden="true" />
          <strong>Preparing your questions</strong>
          <span>This can take a few seconds.</span>
        </div>
      )}
    </form>
  );
}
