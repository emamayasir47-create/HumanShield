import React, { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  Legend,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { ChartNoAxesCombined, TrendingUp, ClipboardList, Target, GraduationCap, BarChart3, Lightbulb, ArrowRight, ShieldCheck } from "lucide-react";
import "./Progress.css";
import "./ProgressResponsive.css";

const API_URL = "https://humanshield-backend.vercel.app";

export default function Progress({
  token,
  progress,
  error,
  onTraining,
}) {
  const [compactChart, setCompactChart] = useState(() => window.matchMedia("(max-width: 768px)").matches);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 768px)");
    const update = () => setCompactChart(query.matches);
    query.addEventListener("change", update);
    update();
    return () => query.removeEventListener("change", update);
  }, []);

  const [analysis, setAnalysis] = useState(null);
  const [analysisLoading, setAnalysisLoading] = useState(true);
  const [analysisError, setAnalysisError] = useState("");

  useEffect(() => {
    if (!token) {
      setAnalysis(null);
      setAnalysisLoading(false);
      setAnalysisError("Please login again.");
      return;
    }

    const controller = new AbortController();

    async function fetchProgressAnalysis() {
      setAnalysisLoading(true);
      setAnalysisError("");
      setAnalysis(null);

      try {
        const response = await fetch(
          `${API_URL}/progress/analysis`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            typeof data.detail === "string"
              ? data.detail
              : "Unable to load progress analysis."
          );
        }

        if (!controller.signal.aborted) {
          setAnalysis(data);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setAnalysisError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setAnalysisLoading(false);
        }
      }
    }

    fetchProgressAnalysis();

    return () => controller.abort();
  }, [token]);

  const modules = progress?.modules ?? [];
  const total = progress?.total_modules ?? 0;
  const completed = progress?.completed_modules ?? 0;

  const inProgress = modules.filter(
    (m) => m.status === "in_progress"
  ).length;

  const percentage = progress?.progress_percentage ?? 0;
  const history = analysis?.history ?? [];
  const categoryResults = analysis?.category_results ?? [];

  const chartData = history.map((item) => ({
    attempt: `Attempt ${item.attempt}`,
    score: item.score,
    correct: item.correct_answers,
    total: item.total_questions,
    date: item.created_at,
  }));

  const date = (value) =>
    value ? new Date(value).toLocaleString() : "\u2014";

  const formatScore = (value) =>
    value === null || value === undefined
      ? "\u2014"
      : `${value}%`;

  const formatChange = (value) =>
    value === null || value === undefined
      ? "\u2014"
      : `${value > 0 ? "+" : ""}${value} points`;

  const changeColor = (value) =>
    value > 0
      ? "#afe52c"
      : value < 0
      ? "#fca5a5"
      : "#a4afa0";

  function getAwarenessLevel(score) {
    if (score === null || score === undefined)
      return "Not assessed";

    if (score < 40) return "Very Weak";
    if (score < 60) return "Weak";
    if (score < 80) return "Moderate";
    if (score < 100) return "Strong";

    return "Excellent";
  }

  function getAwarenessClass(score) {
    if (score === null || score === undefined)
      return "not-assessed";

    if (score < 40) return "very-weak";
    if (score < 60) return "weak";
    if (score < 80) return "moderate";
    if (score < 100) return "strong";

    return "excellent";
  }

  function ChartTooltip({ active, payload }) {
    if (!active || !payload?.length) return null;

    const item = payload[0].payload;

    return (
      <div className="hp-chart-tooltip">
        <h3>{item.attempt}</h3>

        <p>
          Score: <strong>{item.score}%</strong>
        </p>

        <p>
          Correct answers: {item.correct}/{item.total}
        </p>

        <p>
          Awareness: {getAwarenessLevel(item.score)}
        </p>

        <p>{date(item.date)}</p>
      </div>
    );
  }

  return (
    <div className="hp">

      {/* Assessment Progress Analysis */}

      <section className="hp-card">
        <h2 className="hp-title"><ChartNoAxesCombined size={23} />Assessment Progress Analysis</h2>

        <p>
          Monitor your cybersecurity awareness performance
          across assessments.
        </p>

        {analysisLoading ? (
          <p role="status">
            Loading assessment analysis...
          </p>
        ) : analysisError ? (
          <p role="alert" style={{ color: "#fca5a5" }}>
            {analysisError}
          </p>
        ) : analysis?.total_assessments === 0 ? (
          <p>
            Complete your first assessment to view your
            performance analysis.
          </p>
        ) : analysis ? (
          <div className="hp-grid">
            {[
              ["Total Assessments", analysis.total_assessments],
              ["First Score", formatScore(analysis.first_score)],
              ["Latest Score", formatScore(analysis.latest_score)],
              ["Best Score", formatScore(analysis.best_score)],
              ["Previous Score", formatScore(analysis.previous_score)],
              ["Average Score", formatScore(analysis.average_score)],
            ].map(([label, value]) => (
              <section className="hp-card" key={label}>
                <h3>{label}</h3>
                <h2>{value}</h2>
              </section>
            ))}

            <section className="hp-card">
              <h3>Overall Improvement</h3>

              <h2
                style={{
                  color: changeColor(
                    analysis.overall_improvement
                  ),
                }}
              >
                {formatChange(analysis.overall_improvement)}
              </h2>

              <p>First vs latest assessment</p>
            </section>

            <section className="hp-card">
              <h3>Latest Change</h3>

              <h2
                style={{
                  color: changeColor(analysis.latest_change),
                }}
              >
                {formatChange(analysis.latest_change)}
              </h2>

              <p>Previous vs latest assessment</p>
            </section>
          </div>
        ) : null}
      </section>

      {/* Personalized Performance Feedback */}
      <section className="hp-card">
        <h2 className="hp-title"><Lightbulb size={23} />Personalized Performance Feedback</h2>
        <p>Recommendations based on your assessment and training performance.</p>
        {analysisLoading ? <p role="status">Loading feedback...</p> : analysisError ? (
          <p role="alert">{analysisError}</p>
        ) : !analysis?.total_assessments ? (
          <p>Complete your first assessment to receive personalized performance feedback.</p>
        ) : (() => {
          const valid = categoryResults.filter(c => Number.isFinite(c.latest_score));
          const best = valid.length ? Math.max(...valid.map(c => c.latest_score)) : null;
          const weakest = valid.length ? Math.min(...valid.map(c => c.latest_score)) : null;
          const names = score => valid.filter(c => c.latest_score === score).map(c => c.category).join(", ");
          const focus = valid.filter(c => c.latest_score < 60).sort((a,b) => a.latest_score-b.latest_score);
          const change = analysis.overall_improvement;
          const training = progress ?? analysis.training_progress;
          const allDone = training?.total_modules > 0 && training.completed_modules === training.total_modules;
          return <>
            <div className="hp-feedback-grid">
              <article className="hp-feedback-item">
                <h3>Overall Performance</h3>
                <strong style={{color: changeColor(change)}}>{analysis.total_assessments < 2 || !Number.isFinite(change) ? "Baseline established" : change > 0 ? `Improved by ${change} percentage points` : change < 0 ? `Declined by ${Math.abs(change)} percentage points` : "No change"}</strong>
                <p>Latest score: {formatScore(analysis.latest_score)}. First score: {formatScore(analysis.first_score)}.</p>
              </article>
              <article className="hp-feedback-item">
                <h3>Best Performing Categories</h3>
                <strong>{best === null ? "Not assessed" : `${names(best)} — ${best}%`}</strong>
                <p>{best === null ? "Category data unavailable." : `Awareness level: ${getAwarenessLevel(best)}.`}</p>
              </article>
              <article className="hp-feedback-item">
                <h3>Lowest Scoring Categories</h3>
                <strong>{weakest === null ? "Not assessed" : `${names(weakest)} — ${weakest}%`}</strong>
                <p>{focus.length ? `Priority review: ${focus.map(c => c.category).join(", ")}.` : valid.length ? "Maintain your knowledge through regular practice." : "Category data unavailable."}</p>
              </article>
              <article className="hp-feedback-item">
                <h3>Training Completion</h3>
                <strong>{training ? formatScore(training.progress_percentage) : "Unavailable"}</strong>
                <p>{training ? `${training.completed_modules} of ${training.total_modules} modules completed.` : "Training data unavailable."}</p>
              </article>
            </div>
            <div className="hp-feedback-action">
              <h3 className="hp-title"><Target size={20} />Recommended Next Action</h3>
              <p>{focus.length ? `Review ${focus.map(c => c.category).join(", ")}. ` : "Continue practicing safe cybersecurity habits. "}{allDone ? "Review relevant training lessons and retake the assessment to measure your learning." : training ? "Complete remaining training modules, then retake the assessment." : "Check your training status and retake the assessment after reviewing the lessons."}</p>
              <button className="hp-button" onClick={onTraining}> {allDone ? "Review Training" : "Go to Training"} <ArrowRight size={17} /></button>
            </div>
          </>;
        })()}
      </section>

      {/* Assessment Performance Graph */}

      <section className="hp-card">
        <h2 className="hp-title"><TrendingUp size={23} />Assessment Performance Trend</h2>

        <p>
          Track your cybersecurity awareness scores
          across assessment attempts.
        </p>

        {analysisLoading ? (
          <p role="status">
            Loading performance graph...
          </p>
        ) : analysisError ? (
          <p role="alert" style={{ color: "#fca5a5" }}>
            {analysisError}
          </p>
        ) : chartData.length === 0 ? (
          <div className="hp-empty">
            <h3>No performance data available</h3>

            <p>
              Complete an assessment to view your
              performance graph.
            </p>
          </div>
        ) : (
          <>
            <div className="hp-chart-container">
              <ResponsiveContainer
                width="100%"
                height="100%" minWidth={0}
              >
                <LineChart
                  data={chartData}
                  margin={{
                    top: 20,
                    right: compactChart ? 10 : 25,
                    left: 0,
                    bottom: 15,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#30382c"
                  />

                  <XAxis
                    dataKey="attempt"
                    stroke="#a4afa0"
                    tick={{ fontSize: 12 }}
                    padding={{ left: compactChart ? 5 : 15, right: compactChart ? 5 : 15 }}
                    tickFormatter={(value) => compactChart ? value.replace("Attempt ", "#") : value}
                  />

                  <YAxis
                    width={compactChart ? 42 : 60}
                    domain={[0, 100]}
                    ticks={[0, 20, 40, 60, 80, 100]}
                    tickFormatter={(value) => `${value}%`}
                    stroke="#a4afa0"
                    tick={{ fontSize: 12 }}
                  />

                  <Tooltip
                    content={<ChartTooltip />}
                  />

                  <Line
                    type="linear"
                    dataKey="score"
                    name="Awareness Score"
                    stroke="#afe52c"
                    strokeWidth={3}
                    dot={{
                      r: 5,
                      fill: "#afe52c",
                      stroke: "#171d17",
                      strokeWidth: 2,
                    }}
                    activeDot={{
                      r: 8,
                      fill: "#72846b",
                    }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="hp-chart-legend">
              <span className="hp-legend-dot" />
              Cybersecurity Awareness Score
            </div>

            {chartData.length === 1 && (
              <p className="hp-chart-note">
                Complete another assessment to compare
                your performance over time.
              </p>
            )}
          </>
        )}
      </section>

      {/* Category-wise Improvement Analysis */}
      <section className="hp-card">
        <h2 className="hp-title"><BarChart3 size={23} />Category-wise Improvement Analysis</h2>
        <p>Compare your first and latest assessment scores across cybersecurity categories.</p>
        {analysisLoading ? (
          <p role="status">Loading category comparison...</p>
        ) : analysisError ? (
          <p role="alert" style={{ color: "#fca5a5" }}>{analysisError}</p>
        ) : (analysis?.total_assessments ?? 0) < 2 ? (
          <div className="hp-empty">
            <h3>Not enough assessments to compare</h3>
            <p>Complete at least two assessments to view category-wise improvement.</p>
          </div>
        ) : categoryResults.length === 0 ? (
          <div className="hp-empty"><p>No category comparison data available.</p></div>
        ) : (
          <>
            <div className="hp-category-scroll">
              <div className="hp-category-chart">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <BarChart layout={compactChart ? "vertical" : "horizontal"} data={categoryResults} margin={{ top: 15, right: compactChart ? 18 : 20, left: 0, bottom: 15 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#30382c" />
                    {compactChart ? <>
                      <XAxis type="number" domain={[0, 100]} ticks={[0, 50, 100]} tickFormatter={(value) => `${value}%`} tick={{ fontSize: 10 }} stroke="#a4afa0" />
                      <YAxis type="category" dataKey="category" width={compactChart ? 105 : 100} interval={0} tick={{ fontSize: 10 }} stroke="#a4afa0" />
                    </> : <>
                      <XAxis dataKey="category" interval={0} tick={{ fontSize: 12 }} stroke="#a4afa0" />
                    <YAxis domain={[0, 100]} ticks={[0, 20, 40, 60, 80, 100]} tickFormatter={(value) => `${value}%`} stroke="#a4afa0" />
                    </>}
                    <Tooltip formatter={(value, name) => [formatScore(value), name]} contentStyle={{ background: "#171d17", border: "1px solid #30382c", borderRadius: 10 }} labelStyle={{ color: "#f3f5f1" }} cursor={{ fill: "#ffffff08" }} />
                    <Legend wrapperStyle={compactChart ? { fontSize: 10 } : undefined} />
                    <Bar dataKey="first_score" name="First Assessment" fill="#72846b" radius={compactChart ? [0, 4, 4, 0] : [4, 4, 0, 0]} maxBarSize={48} />
                    <Bar dataKey="latest_score" name="Latest Assessment" fill="#afe52c" radius={compactChart ? [0, 4, 4, 0] : [4, 4, 0, 0]} maxBarSize={48} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="hp-table-wrapper" role="region" aria-label="Category improvement comparison" tabIndex={0}>
              <table className="hp-table hp-category-table">
                <thead><tr>
                  <th scope="col">Category</th>
                  <th scope="col">First Score</th>
                  <th scope="col">Latest Score</th>
                  <th scope="col">Improvement</th>
                  <th scope="col">Status</th>
                </tr></thead>
                <tbody>
                  {categoryResults.map((item) => (
                    <tr key={item.category}>
                      <td>{item.category}</td>
                      <td>{formatScore(item.first_score)}</td>
                      <td>{formatScore(item.latest_score)}</td>
                      <td><strong style={{ color: changeColor(item.improvement) }}>{formatChange(item.improvement)}</strong></td>
                      <td><strong style={{ color: changeColor(item.improvement) }}>
                        {item.improvement == null ? "Unavailable" : item.improvement > 0 ? "Improved" : item.improvement < 0 ? "Declined" : "No Change"}
                      </strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="hp-chart-note">Improvement is measured in percentage points: latest score minus first score.</p>
          </>
        )}
      </section>

      {/* Assessment History Table */}

      <section className="hp-card">
        <h2 className="hp-title"><ClipboardList size={23} />Assessment History</h2>

        <p>
          Review your previous cybersecurity assessments
          and track your performance over time.
        </p>

        {analysisLoading ? (
          <p role="status">
            Loading assessment history...
          </p>
        ) : analysisError ? (
          <p role="alert" style={{ color: "#fca5a5" }}>
            {analysisError}
          </p>
        ) : history.length === 0 ? (
          <div className="hp-empty">
            <h3>No assessments completed yet</h3>

            <p>
              Complete your first cybersecurity awareness
              assessment to view your history here.
            </p>
          </div>
        ) : (
          <div
            className="hp-table-wrapper"
            role="region"
            aria-label="Assessment history"
            tabIndex={0}
          >
            <table className="hp-table">
              <thead>
                <tr>
                  <th scope="col">Attempt</th>
                  <th scope="col">Date and Time</th>
                  <th scope="col">Total Questions</th>
                  <th scope="col">Correct</th>
                  <th scope="col">Incorrect</th>
                  <th scope="col">Score</th>
                  <th scope="col">Awareness Level</th>
                </tr>
              </thead>

              <tbody>
                {history.map((item) => (
                  <tr key={item.id}>
                    <td>
                      Assessment {item.attempt}
                    </td>

                    <td>{date(item.created_at)}</td>

                    <td>{item.total_questions}</td>

                    <td className="hp-correct">
                      {item.correct_answers}
                    </td>

                    <td className="hp-incorrect">
                      {item.total_questions -
                        item.correct_answers}
                    </td>

                    <td>
                      <strong>
                        {formatScore(item.score)}
                      </strong>
                    </td>

                    <td>
                      <span
                        className={`hp-awareness ${getAwarenessClass(
                          item.score
                        )}`}
                      >
                        {getAwarenessLevel(item.score)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Existing Training Progress */}

      {error ? (
        <section className="hp-card" role="alert">
          {error}
        </section>
      ) : !progress ? (
        <section className="hp-card" role="status">
          Loading training progress...
        </section>
      ) : (
        <>
          <section className="hp-card">
            <h2 className="hp-title"><GraduationCap size={23} />Training Progress</h2>

            <p>
              Track your cybersecurity training journey.
            </p>

            <h2>{percentage}% completed</h2>

            <div
              className="hp-track"
              role="progressbar"
              aria-label="Training completion"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percentage}
            >
              <div
                style={{ width: `${percentage}%` }}
              />
            </div>

            <p>
              {completed} of {total} modules completed
            </p>
          </section>

          <div className="hp-grid">
            {[
              ["Total Modules", total],
              ["Completed", completed],
              ["In Progress", inProgress],
              ["Remaining", total - completed],
            ].map(([label, value]) => (
              <section className="hp-card" key={label}>
                <h3>{label}</h3>
                <h2>{value}</h2>
              </section>
            ))}
          </div>

          <section className="hp-card">
            <h2 className="hp-title"><ShieldCheck size={23} />Category-wise Training Status</h2>

            {modules.map((m) => (
              <article
                className="hp-module"
                key={m.category}
              >
                <div className="hp-heading">
                  <h3>{m.category}</h3>

                  <strong
                    className={`hp-status ${m.status}`}
                  >
                    {m.is_completed
                      ? "Completed"
                      : m.status === "in_progress"
                      ? "In Progress"
                      : "Not Started"}
                  </strong>
                </div>

                <p>Started: {date(m.started_at)}</p>

                <p>Completed: {date(m.completed_at)}</p>
              </article>
            ))}

            <button
              className="hp-button"
              onClick={onTraining}
            >
              Go to Training <ArrowRight size={17} />
            </button>
          </section>
        </>
      )}
    </div>
  );
}
