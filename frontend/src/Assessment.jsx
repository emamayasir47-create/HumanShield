
import { useState, useRef } from "react";
import { ShieldCheck, ArrowLeft, ArrowRight, ClipboardList, Layers, Target, ListChecks, LogOut, Send } from "lucide-react";
import "./Assessment.css";

const API_URL = "https://humanshield-backend.vercel.app";

function Assessment({ token, onBack, onComplete }) {
  const [sessionId, setSessionId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const busy = useRef(false);

  const answeredCount = Object.keys(answers).length;

  const progress = questions.length
    ? Math.round((answeredCount / questions.length) * 100)
    : 0;

  const currentQuestion = questions[currentIndex];

  // START ASSESSMENT
  async function startAssessment() {
    if (busy.current) return;

    busy.current = true;
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/assessment/start`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Unable to start assessment"
        );
      }

      if (
        !data.session_id ||
        !Array.isArray(data.questions) ||
        data.questions.length !== 20
      ) {
        throw new Error("Invalid assessment response");
      }

      setSessionId(data.session_id);
      setQuestions(data.questions);
      setAnswers({});
      setCurrentIndex(0);
      setStarted(true);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      busy.current = false;
    }
  }

  // SELECT ANSWER
  function selectAnswer(questionId, option) {
    setAnswers((previous) => ({
      ...previous,
      [questionId]: option,
    }));
  }

  // PREVIOUS QUESTION
  function previousQuestion() {
    setCurrentIndex((previous) =>
      Math.max(previous - 1, 0)
    );
  }

  // NEXT QUESTION
  function nextQuestion() {
    setCurrentIndex((previous) =>
      Math.min(previous + 1, questions.length - 1)
    );
  }

  // SUBMIT ASSESSMENT
  async function submitAssessment() {
    if (busy.current) return;

    if (answeredCount !== questions.length) {
      setError("Please answer all questions before submitting.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to submit your assessment?"
    );

    if (!confirmed) return;

    busy.current = true;
    setSubmitting(true);
    setError("");

    const submission = {
      session_id: sessionId,
      answers: questions.map((question) => ({
        question_id: question.id,
        selected_answer: answers[question.id],
      })),
    };

    try {
      const response = await fetch(
        `${API_URL}/assessment/submit`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(submission),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Assessment submission failed"
        );
      }

      onComplete(data);

    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
      busy.current = false;
    }
  }

  function leaveAssessment() {
    if (
      !started ||
      window.confirm(
        "Leave assessment? Your current answers will be lost."
      )
    ) {
      onBack();
    }
  }

  // ASSESSMENT START PAGE
  if (!started) {
    return (
      <div className="assessment-page">
        <div className="assessment-intro">

          <button
            className="assessment-back-btn"
            onClick={onBack}
            disabled={loading}
          >
            <ArrowLeft size={18} /> Back to Dashboard
          </button>

          <div className="assessment-icon"><ShieldCheck aria-hidden="true" /></div>

          <h1>Cybersecurity Awareness Assessment</h1>

          <p>
            Evaluate your cybersecurity knowledge
            and discover areas where you need improvement.
          </p>

          <div className="assessment-info">

            <div>
              <ClipboardList size={22} /><h2>20</h2>
              <span>Questions</span>
            </div>

            <div>
              <Layers size={22} /><h2>4</h2>
              <span>Categories</span>
            </div>

            <div>
              <Target size={22} /><h2>100%</h2>
              <span>Maximum Score</span>
            </div>

          </div>

          <div className="assessment-instructions">

            <h2>Assessment Instructions</h2>

            <ul>
              <li>Answer all 20 multiple-choice questions.</li>
              <li>Each question has four options.</li>
              <li>Select only one answer per question.</li>
              <li>You can navigate between questions.</li>
              <li>All questions must be answered before submission.</li>
              <li>Results will be displayed after submission.</li>
            </ul>

            <h2>Assessment Categories</h2>

            <ul>
              <li>Phishing — 5 Questions</li>
              <li>Password Security — 5 Questions</li>
              <li>Social Engineering — 5 Questions</li>
              <li>Safe Browsing — 5 Questions</li>
            </ul>

          </div>

          {error && (
            <p className="assessment-error" role="alert">
              {error}
            </p>
          )}

          <button
            className="assessment-primary-btn"
            onClick={startAssessment}
            disabled={loading}
          >
            {loading ? "Loading Questions..." : "Begin Assessment"} <ArrowRight size={18} />
          </button>

        </div>
      </div>
    );
  }

  // ACTIVE ASSESSMENT PAGE
  return (
    <div className="assessment-page">

      <header className="assessment-header">

        <h2><ShieldCheck aria-hidden="true" /> HumanShield Assessment</h2>

        <button
          className="assessment-back-btn"
          onClick={leaveAssessment}
          disabled={submitting}
        >
          <LogOut size={17} /> Exit Assessment
        </button>

      </header>

      <div className="assessment-progress">

        <div className="progress-information">
          <span>
            Answered: {answeredCount} / {questions.length}
          </span>

          <span>{progress}% Complete</span>
        </div>

        <div
          className="assessment-progress-track"
          role="progressbar"
          aria-label="Assessment progress"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="assessment-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

      </div>

      <div className="assessment-layout">

        <main className="question-card">

          <div className="question-top">

            <span className="question-category">
              {currentQuestion.category}
            </span>

            <span>
              Question {currentIndex + 1} of {questions.length}
            </span>

          </div>

          <h2>{currentQuestion.question_text}</h2>

          <div
            className="question-options"
            role="group"
            aria-label="Answer options"
          >

            {["A", "B", "C", "D"].map((option) => (

              <button
                type="button"
                key={option}
                className={`question-option ${
                  answers[currentQuestion.id] === option
                    ? "selected"
                    : ""
                }`}
                aria-pressed={
                  answers[currentQuestion.id] === option
                }
                disabled={submitting}
                onClick={() =>
                  selectAnswer(currentQuestion.id, option)
                }
              >

                <span className="option-letter">
                  {option}
                </span>

                <span>
                  {currentQuestion[
                    `option_${option.toLowerCase()}`
                  ]}
                </span>

              </button>

            ))}

          </div>

          {error && (
            <p className="assessment-error" role="alert">
              {error}
            </p>
          )}

          <div className="question-navigation">

            <button
              className="assessment-secondary-btn"
              onClick={previousQuestion}
              disabled={currentIndex === 0 || submitting}
            >
              <ArrowLeft size={17} /> Previous
            </button>

            {currentIndex < questions.length - 1 ? (

              <button
                className="assessment-primary-btn"
                onClick={nextQuestion}
                disabled={submitting}
              >
                Next <ArrowRight size={17} />
              </button>

            ) : (

              <button
                className="assessment-submit-btn"
                onClick={submitAssessment}
                disabled={
                  submitting ||
                  answeredCount !== questions.length
                }
              >
                {submitting
                  ? "Submitting..."
                  : "Submit Assessment"}
              </button>

            )}

          </div>

        </main>

        <aside className="question-sidebar">

          <h3><ListChecks size={20} /> Question Navigator</h3>

          <div className="question-grid">

            {questions.map((question, index) => (

              <button
                key={question.id}
                disabled={submitting}
                className={`question-number ${
                  answers[question.id] ? "answered" : ""
                } ${
                  currentIndex === index ? "current" : ""
                }`}
                aria-label={`Question ${index + 1}`}
                aria-current={
                  currentIndex === index ? "step" : undefined
                }
                onClick={() => setCurrentIndex(index)}
              >
                {index + 1}
              </button>

            ))}

          </div>

          <div className="question-summary">

            <p>Answered: {answeredCount}</p>

            <p>
              Remaining: {questions.length - answeredCount}
            </p>

          </div>

          <button
            className="assessment-submit-btn"
            onClick={submitAssessment}
            disabled={
              submitting ||
              answeredCount !== questions.length
            }
          >
            {submitting
              ? "Submitting..."
              : "Submit Assessment"}
          </button>

        </aside>

      </div>

    </div>
  );
}

export default Assessment;
