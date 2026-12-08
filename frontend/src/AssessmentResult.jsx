
import { useState } from "react";
import "./AssessmentResult.css";

function AssessmentResult({
  result,
  onBack,
  onRetake,
}) {
  const [feedbackFilter, setFeedbackFilter] =
    useState("all");

  // HANDLE MISSING RESULT
  if (!result) {
    return (
      <div className="result-page">
        <div className="result-empty">
          <h2>No Assessment Result Found</h2>

          <p>Please complete an assessment first.</p>

          <button
            className="result-primary-btn"
            onClick={onBack}
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // EXTRACT BACKEND RESULT
  const score = Number(result.score ?? 0);

  const totalQuestions =
    result.total_questions ?? 0;

  const correctAnswers =
    result.correct_answers ?? 0;

  const incorrectAnswers =
    result.incorrect_answers ??
    totalQuestions - correctAnswers;

  const awarenessLevel =
    result.awareness_level ?? "Not available";

  const categoryResults =
    Array.isArray(result.category_results)
      ? result.category_results
      : [];

  const questionFeedback =
    Array.isArray(result.question_feedback)
      ? result.question_feedback
      : [];

  const trainingRecommendations =
    Array.isArray(result.training_recommendations)
      ? result.training_recommendations
      : [];

  // SCORE COLOR
  function getScoreColor(value) {
    if (value >= 80) return "#22c55e";
    if (value >= 60) return "#38bdf8";
    if (value >= 40) return "#f59e0b";

    return "#ef4444";
  }

  // DISPLAY TEXT OR STRUCTURED FEEDBACK
  function formatValue(value) {
    if (value === null || value === undefined) {
      return "Not available";
    }

    if (typeof value === "object") {
      return JSON.stringify(value, null, 2);
    }

    return String(value);
  }

  // FILTER QUESTION FEEDBACK
  const filteredFeedback =
    questionFeedback.filter((question) => {
      if (feedbackFilter === "correct") {
        return question.is_correct === true;
      }

      if (feedbackFilter === "incorrect") {
        return question.is_correct === false;
      }

      return true;
    });

  return (
    <div className="result-page">

      {/* RESULT HEADER */}

      <header className="result-header">

        <div>
          <h1>🛡️ Assessment Results</h1>

          <p>
            Your cybersecurity awareness report
          </p>
        </div>

        <button
          className="result-secondary-btn"
          onClick={onBack}
        >
          ← Back to Dashboard
        </button>

      </header>

      {/* OVERALL SCORE */}

      <section className="result-overview">

        <div className="result-score-card">

          <h2>Overall Security Score</h2>

          <div
            className="result-score-circle"
            style={{
              background: `conic-gradient(
                ${getScoreColor(score)}
                ${Math.max(0, Math.min(score, 100))}%,
                #334155 0
              )`,
            }}
          >

            <div className="result-score-inner">

              <h1
                style={{
                  color: getScoreColor(score),
                }}
              >
                {score}%
              </h1>

              <span>Security Score</span>

            </div>

          </div>

          <h3
            className="result-awareness-level"
            style={{
              color: getScoreColor(score),
            }}
          >
            {awarenessLevel}
          </h3>

          <p>Cybersecurity Awareness Level</p>

        </div>

        {/* SUMMARY CARDS */}

        <div className="result-summary">

          <div className="result-stat-card">

            <span>📝</span>

            <h3>Total Questions</h3>

            <h2>{totalQuestions}</h2>

          </div>

          <div className="result-stat-card correct">

            <span>✅</span>

            <h3>Correct Answers</h3>

            <h2>{correctAnswers}</h2>

          </div>

          <div className="result-stat-card incorrect">

            <span>❌</span>

            <h3>Incorrect Answers</h3>

            <h2>{incorrectAnswers}</h2>

          </div>

          <div className="result-stat-card">

            <span>🎯</span>

            <h3>Awareness Level</h3>

            <h2>{awarenessLevel}</h2>

          </div>

        </div>

      </section>

      {/* CATEGORY-WISE PERFORMANCE */}

      <section className="result-section">

        <h2>📊 Category-wise Performance</h2>

        <p>
          Identify your strengths and weaknesses
          across cybersecurity categories.
        </p>

        {categoryResults.length === 0 && (
          <p>Category results are not available.</p>
        )}

        <div className="result-category-grid">

          {categoryResults.map((category) => (

            <div
              className="result-category-card"
              key={category.category}
            >

              <div className="result-category-header">

                <h3>{category.category}</h3>

                <strong
                  style={{
                    color: getScoreColor(category.score),
                  }}
                >
                  {category.score}%
                </strong>

              </div>

              <div className="result-category-track">

                <div
                  className="result-category-fill"
                  style={{
                    width: `${Math.max(
                      0,
                      Math.min(
                        Number(category.score) || 0,
                        100
                      )
                    )}%`,
                    background: getScoreColor(
                      category.score
                    ),
                  }}
                />

              </div>

              <div className="result-category-details">

                <p>
                  Total: {category.total_questions}
                </p>

                <p className="result-correct-text">
                  Correct: {category.correct_answers}
                </p>

                <p className="result-incorrect-text">
                  Incorrect: {category.incorrect_answers}
                </p>

              </div>

              <p>
                Awareness Level:{" "}

                <strong
                  style={{
                    color: getScoreColor(category.score),
                  }}
                >
                  {category.awareness_level}
                </strong>
              </p>

            </div>

          ))}

        </div>

      </section>

      {/* TRAINING RECOMMENDATIONS */}

      <section className="result-section">

        <h2>🎓 Personalized Training Recommendations</h2>

        <p>
          Recommended training based on your
          identified cybersecurity knowledge gaps.
        </p>

        {trainingRecommendations.length === 0 ? (

          <div className="result-empty">

            <p>
              No training recommendations were returned.
            </p>

          </div>

        ) : (

          <div className="result-training-grid">

            {trainingRecommendations.map(
              (training, index) => (

                <div
                  className="result-training-card"
                  key={`${training.category}-${index}`}
                >

                  <div className="result-training-header">

                    <span className="result-category-badge">
                      {training.category}
                    </span>

                    <span className="result-priority">
                      Priority: {formatValue(training.priority)}
                    </span>

                  </div>

                  <h3>{training.subcategory}</h3>

                  <div className="result-knowledge-gap">

                    <strong>Knowledge Gap</strong>

                    <p>
                      {formatValue(training.knowledge_gap)}
                    </p>

                  </div>

                  <div className="result-training-content">

                    <strong>Recommended Training</strong>

                    <p>
                      {formatValue(
                        training.recommended_training
                      )}
                    </p>

                  </div>

                </div>

              )
            )}

          </div>

        )}

      </section>

      {/* DETAILED QUESTION FEEDBACK */}

      <section className="result-section">

        <h2>📋 Detailed Question Feedback</h2>

        <p>
          Review your answers, understand your
          mistakes, and improve your knowledge.
        </p>

        {/* FEEDBACK FILTERS */}

        <div className="result-filters">

          <button
            className={
              feedbackFilter === "all" ? "active" : ""
            }
            onClick={() => setFeedbackFilter("all")}
          >
            All Questions ({questionFeedback.length})
          </button>

          <button
            className={
              feedbackFilter === "correct" ? "active" : ""
            }
            onClick={() => setFeedbackFilter("correct")}
          >
            Correct ({correctAnswers})
          </button>

          <button
            className={
              feedbackFilter === "incorrect" ? "active" : ""
            }
            onClick={() => setFeedbackFilter("incorrect")}
          >
            Incorrect ({incorrectAnswers})
          </button>

        </div>

        {filteredFeedback.length === 0 && (
          <div className="result-empty">
            <p>No questions available in this filter.</p>
          </div>
        )}

        <div className="result-feedback-list">

          {filteredFeedback.map((question) => (

            <article
              className={`result-feedback-card ${
                question.is_correct
                  ? "correct"
                  : "incorrect"
              }`}
              key={question.question_id}
            >

              <div className="result-feedback-header">

                <span className="result-category-badge">
                  {question.category}
                </span>

                <span className="result-difficulty">
                  {question.difficulty}
                </span>

                <span
                  className={`result-answer-status ${
                    question.is_correct
                      ? "correct"
                      : "incorrect"
                  }`}
                >
                  {question.is_correct
                    ? "✓ Correct"
                    : "✗ Incorrect"}
                </span>

              </div>

              <p className="result-question-code">
                Question ID: {question.question_code}
              </p>

              <h3>
                Question{" "}
                {questionFeedback.indexOf(question) + 1}:
                {" "}
                {question.question_text}
              </h3>

              <p>
                Topic: {question.subcategory}
              </p>

              <div className="result-answer-grid">

                <div
                  className={`result-answer-box ${
                    question.is_correct
                      ? "correct"
                      : "incorrect"
                  }`}
                >

                  <strong>Your Answer</strong>

                  <h3>{question.selected_answer}</h3>

                </div>

                <div className="result-answer-box correct">

                  <strong>Correct Answer</strong>

                  <h3>{question.correct_answer}</h3>

                </div>

              </div>

              {/* EXPLANATION */}

              <div className="result-explanation">

                <h4>💡 Explanation</h4>

                <p>
                  {formatValue(question.explanation)}
                </p>

              </div>

              {/* INCORRECT ANSWER ANALYSIS */}

              {!question.is_correct && (

                <>

                  <div className="result-knowledge-gap">

                    <h4>⚠️ Identified Knowledge Gap</h4>

                    <p>
                      {formatValue(question.knowledge_gap)}
                    </p>

                  </div>

                  <div className="result-distractor">

                    <h4>🔍 Answer Analysis</h4>

                    <p>
                      {formatValue(
                        question.distractor_analysis
                      )}
                    </p>

                  </div>

                  <div className="result-training-content">

                    <h4>📚 Recommended Training</h4>

                    <p>
                      {formatValue(
                        question.recommended_training
                      )}
                    </p>

                  </div>

                </>

              )}

            </article>

          ))}

        </div>

      </section>

      {/* RESULT ACTIONS */}

      <div className="result-actions">

        <button
          className="result-secondary-btn"
          onClick={onBack}
        >
          ← Back to Dashboard
        </button>

        <button
          className="result-primary-btn"
          onClick={onRetake}
        >
          ↻ Retake Assessment
        </button>

      </div>

      <footer className="result-footer">

        HumanShield — Cybersecurity Awareness Platform

      </footer>

    </div>
  );
}

export default AssessmentResult;
