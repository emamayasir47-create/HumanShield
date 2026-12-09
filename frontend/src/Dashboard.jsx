
import React, { useEffect, useState } from "react";
import {
  ShieldCheck, LayoutDashboard, ClipboardCheck,
  ShieldAlert, BookOpen, ChartNoAxesCombined,
  UserRound, LogOut, GraduationCap, ArrowRight,
  MailWarning, LockKeyhole, Fingerprint, GlobeLock
} from "lucide-react";

import "./Dashboard.css";
import Training from "./Training";
import ProgressAnalytics from "./ProgressAnalytics";

const API_URL = "https://humanshield-backend.vercel.app";

const categories = [
  { name: "Phishing", icon: MailWarning },
  { name: "Password Security", icon: LockKeyhole },
  { name: "Social Engineering", icon: Fingerprint },
  { name: "Safe Browsing", icon: GlobeLock }
];

const menuItems = [
  { icon: LayoutDashboard, name: "Dashboard" },
  { icon: ClipboardCheck, name: "Assessment" },
  { icon: ShieldAlert, name: "Risk Profile" },
  { icon: BookOpen, name: "Training" },
  { icon: ChartNoAxesCombined, name: "Progress" },
  { icon: UserRound, name: "Profile" }
];

function getScoreColor(score) {
  if (score == null) return "#778276";
  if (score < 40) return "#ef4444";
  if (score < 60) return "#f59e0b";
  if (score < 80) return "#60a5fa";
  return "#b4e52e";
}

function Dashboard({ user, token, onLogout, onStartAssessment }) {
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [summary, setSummary] = useState(null);
  const [trainingProgress, setTrainingProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [trainingError, setTrainingError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      setError("Please login again.");
      return;
    }

    const controller = new AbortController();

    async function loadDashboard() {
      setLoading(true);
      setError("");
      setTrainingError("");

      try {
        const response = await fetch(
          `${API_URL}/dashboard/summary`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            },
            signal: controller.signal
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            typeof data.detail === "string"
              ? data.detail
              : "Unable to load dashboard"
          );
        }

        if (!controller.signal.aborted) {
          setSummary(data);

          if (data.training_progress) {
            setTrainingProgress(data.training_progress);
          } else {
            try {
              const trainingResponse = await fetch(
                `${API_URL}/training/progress`,
                {
                  headers: {
                    Authorization: `Bearer ${token}`
                  },
                  signal: controller.signal
                }
              );

              if (!trainingResponse.ok) {
                throw new Error("Training progress unavailable");
              }

              const progress = await trainingResponse.json();

              if (!controller.signal.aborted) {
                setTrainingProgress(progress);
              }
            } catch (err) {
              if (!controller.signal.aborted) {
                setTrainingError(err.message);
              }
            }
          }
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => controller.abort();
  }, [token, refreshKey, activeTab]);

  const securityScore = summary?.security_score ?? null;
  const riskLevel = summary?.risk_level ?? "Pending";
  const awarenessLevel =
    summary?.awareness_level ?? "Not assessed yet";

  const totalAssessments = summary?.total_assessments ?? 0;
  const categoryResults = summary?.category_results ?? [];

  const completedModules =
    trainingProgress?.completed_modules ?? 0;

  const totalModules =
    trainingProgress?.total_modules ?? 4;

  const progressPercentage =
    trainingProgress?.progress_percentage ?? 0;

  const riskColor = {
    high: "#ef4444",
    medium: "#f59e0b",
    low: "#b4e52e"
  }[String(riskLevel).toLowerCase()] || "#a4afa0";

  function handleProgressChange() {
    setRefreshKey(previous => previous + 1);
  }

  function renderRiskProfile() {
    return (
      <section className="risk-section">
        <div className="dash-section-heading">
          <ShieldAlert size={23} />
          <h2>Category-wise Risk Profile</h2>
        </div>

        <p className="dash-section-description">
          Understand your cybersecurity strengths and weaknesses.
        </p>

        {categories.map(({ name, icon: Icon }) => {
          const result = categoryResults.find(
            item => item.category === name
          );

          const score = result?.score ?? null;
          const color = getScoreColor(score);

          return (
            <div className="risk-item" key={name}>
              <div className="risk-label">
                <span className="risk-category">
                  <Icon size={19} />
                  {name}
                </span>

                <strong style={{ color }}>
                  {loading
                    ? "Loading..."
                    : error
                    ? "Unavailable"
                    : score !== null
                    ? `${score}% — ${result.awareness_level}`
                    : "Not assessed"}
                </strong>
              </div>

              <div className="risk-bar">
                <div
                  className="risk-bar-fill"
                  style={{
                    width: `${Math.max(0, Math.min(100, score ?? 0))}%`,
                    backgroundColor: color
                  }}
                />
              </div>

              {result?.correct_answers != null &&
                result?.total_questions != null && (
                  <p className="risk-correct">
                    {result.correct_answers} / {result.total_questions}
                    {" "}correct answers
                  </p>
                )}
            </div>
          );
        })}
      </section>
    );
  }

  return (
    <div className="dashboard-container">

      <aside className="dashboard-sidebar">
        <h2>
          <ShieldCheck size={29} />
          Human<span>Shield</span>
        </h2>

        <div className="dash-sidebar-caption">
          WORKSPACE
        </div>

        <div className="sidebar-menu">
          {menuItems.map(({ icon: Icon, name }) => (
            <button
              key={name}
              className={`menu-item ${
                activeTab === name ? "active" : ""
              }`}
              onClick={() => {
                if (name === "Assessment") {
                  onStartAssessment?.();
                } else {
                  setActiveTab(name);
                }
              }}
            >
              <Icon size={19} />
              {name}
            </button>
          ))}
        </div>

        <button className="logout-btn" onClick={onLogout}>
          <LogOut size={19} />
          Logout
        </button>
      </aside>

      <main className="dashboard-main">

        <header className="dashboard-header">
          <div>
            <div className="dash-eyebrow">
              HUMANSHIELD WORKSPACE
            </div>
            <h1>{activeTab}</h1>
          </div>

          <span className="dash-user">
            <UserRound size={19} />
            {user?.name || "Student"}
          </span>
        </header>

        {error && (
          <p className="dash-error" role="alert">
            {error}
          </p>
        )}

        {activeTab === "Dashboard" ? (
          <>
            <section className="welcome-section">
              <div className="dash-welcome-content">
                <div className="dash-eyebrow">
                  YOUR CYBERSECURITY JOURNEY
                </div>

                <h1>
                  Welcome, {user?.name || "Student"}!
                </h1>

                <p>
                  Improve your cybersecurity awareness,
                  strengthen your digital habits and become
                  your own HumanShield.
                </p>
              </div>

              <ShieldCheck
                className="dash-welcome-shield"
                aria-hidden="true"
              />
            </section>

            <div className="dashboard-stats">

              <div className="stat-card">
                <span className="dashboard-stat-icon">
                  <ShieldCheck />
                </span>

                <h3>Cybersecurity Awareness Score</h3>

                <h2>
                  {loading ? "..." : error ? "--"
                    : securityScore !== null
                    ? `${securityScore}%` : "--"}
                </h2>

                <p>
                  {error ? "Unavailable" : awarenessLevel}
                </p>
              </div>

              <div className="stat-card">
                <span className="dashboard-stat-icon">
                  <ShieldAlert />
                </span>

                <h3>Risk Level</h3>

                <h2 style={{ color: riskColor }}>
                  {loading ? "..." : error ? "--" : riskLevel}
                </h2>

                <p>Based on latest assessment</p>
              </div>

              <div className="stat-card">
                <span className="dashboard-stat-icon">
                  <ClipboardCheck />
                </span>

                <h3>Assessments</h3>

                <h2>
                  {loading ? "..." : error ? "--" : totalAssessments}
                </h2>

                <p>Completed assessments</p>
              </div>

              <div className="stat-card">
                <span className="dashboard-stat-icon">
                  <GraduationCap />
                </span>

                <h3>Training Progress</h3>

                <h2>
                  {trainingError || error ? "--"
                    : !trainingProgress ? "..."
                    : `${completedModules} / ${totalModules}`}
                </h2>

                <p>
                  {trainingError || error
                    ? "Progress unavailable"
                    : "Modules completed"}
                </p>

                {trainingProgress && !trainingError && !error && (
                  <>
                    <div className="dash-training-bar">
                      <div
                        style={{
                          width: `${progressPercentage}%`
                        }}
                      />
                    </div>

                    <p>{progressPercentage}% completed</p>
                  </>
                )}
              </div>

            </div>

            <section className="assessment-section">
              <div className="dash-section-heading">
                <ClipboardCheck size={24} />
                <h2>Cybersecurity Awareness Assessment</h2>
              </div>

              <p>
                Identify your cybersecurity weaknesses and
                receive personalized training recommendations.
              </p>

              <button
                className="assessment-btn"
                onClick={() => onStartAssessment?.()}
              >
                {totalAssessments > 0
                  ? "Retake Assessment"
                  : "Start Assessment"}
                <ArrowRight size={18} />
              </button>
            </section>

            {renderRiskProfile()}
          </>
        ) : activeTab === "Risk Profile" ? (
          renderRiskProfile()
        ) : activeTab === "Training" ? (
          <Training
            token={token}
            onProgressUpdate={handleProgressChange}
          />
        ) : activeTab === "Progress" ? (
          <ProgressAnalytics
            token={token}
            progress={trainingProgress}
            error={trainingError}
            onStartAssessment={onStartAssessment} onTraining={() => setActiveTab("Training")}
          />
        ) : activeTab === "Profile" ? (
          <section className="profile-section">
            <h2>User Profile</h2>
            <p>Name: {user?.name || "Not available"}</p>
            <p>Email: {user?.email || "Not available"}</p>
            <p>Role: {user?.role || "Not available"}</p>
          </section>
        ) : null}

      </main>
    </div>
  );
}

export default Dashboard;
