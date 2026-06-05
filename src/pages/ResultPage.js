// src/pages/ResultPage.js
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { FiHome, FiAward, FiCheckCircle, FiXCircle } from "react-icons/fi";

export default function ResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { result, quiz } = location.state || {};
  const [animatedPct, setAnimatedPct] = useState(0);

  useEffect(() => {
    if (!result) { navigate("/dashboard"); return; }
    // Animate score ring
    let start = 0;
    const interval = setInterval(() => {
      start += 2;
      if (start >= result.percentage) {
        setAnimatedPct(result.percentage);
        clearInterval(interval);
      } else {
        setAnimatedPct(start);
      }
    }, 15);
    return () => clearInterval(interval);
  }, [result, navigate]);

  if (!result) return null;

  const grade =
    result.percentage >= 90 ? { label: "Excellent! 🎉", color: "var(--green)" } :
    result.percentage >= 70 ? { label: "Great Job! 👍", color: "var(--primary)" } :
    result.percentage >= 50 ? { label: "Good Effort 📚", color: "var(--yellow)" } :
    { label: "Keep Practicing 💪", color: "var(--accent)" };

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return m > 0 ? `${m}m ${sec}s` : `${sec}s`;
  };

  return (
    <>
      <Navbar />
      <div className="main-content">
        <div style={{ maxWidth: "600px", margin: "0 auto" }}>
          {/* Score card */}
          <div className="card" style={{ textAlign: "center", padding: "3rem", marginBottom: "1.5rem" }}>
            {/* Score ring */}
            <div className="score-ring"
              style={{ "--pct": `${animatedPct * 3.6}deg` }}>
              <div className="score-ring-inner">
                <div className="score-pct">{animatedPct}%</div>
                <div style={{ fontSize: "0.75rem", color: "var(--text-dim)" }}>Score</div>
              </div>
            </div>

            <h2 style={{ fontSize: "1.8rem", marginBottom: "0.3rem" }}>{grade.label}</h2>
            <p style={{ color: "var(--text-dim)", marginBottom: "2rem" }}>{quiz?.title}</p>

            {/* Stats row */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.8rem", marginBottom: "2rem" }}>
              {[
                { label: "Score", val: result.score, color: "var(--primary)" },
                { label: "Correct", val: result.correct, color: "var(--green)" },
                { label: "Wrong", val: result.total - result.correct, color: "var(--accent)" },
                { label: "Time", val: formatTime(result.timeTaken || 0), color: "var(--yellow)" },
              ].map(({ label, val, color }) => (
                <div key={label} style={{
                  background: "var(--bg3)", borderRadius: "10px", padding: "1rem 0.5rem",
                  border: "1px solid var(--border)",
                }}>
                  <div style={{ fontFamily: "Syne", fontWeight: 800, fontSize: "1.3rem", color }}>{val}</div>
                  <div style={{ color: "var(--text-dim)", fontSize: "0.75rem" }}>{label}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
              <Link to="/dashboard" className="btn btn-primary">
                <FiHome size={15} /> Dashboard
              </Link>
              <Link to="/leaderboard" className="btn btn-outline">
                <FiAward size={15} /> Leaderboard
              </Link>
            </div>
          </div>

          {/* Answer review */}
          {quiz?.questions && (
            <div className="card" style={{ padding: "1.5rem" }}>
              <h3 style={{ marginBottom: "1.2rem", fontSize: "1rem" }}>Answer Review</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {quiz.questions.map((q, i) => {
                  const userAns = result.answers[i];
                  const correct = userAns === q.correctIndex;
                  return (
                    <div key={i} style={{
                      background: "var(--bg3)",
                      border: `1px solid ${correct ? "rgba(78,204,163,0.3)" : "rgba(255,107,107,0.3)"}`,
                      borderRadius: "10px",
                      padding: "1rem",
                    }}>
                      <div style={{ display: "flex", gap: "0.5rem", alignItems: "flex-start", marginBottom: "0.7rem" }}>
                        {correct
                          ? <FiCheckCircle size={16} color="var(--green)" style={{ marginTop: 2, flexShrink: 0 }} />
                          : <FiXCircle size={16} color="var(--accent)" style={{ marginTop: 2, flexShrink: 0 }} />
                        }
                        <span style={{ fontSize: "0.9rem", lineHeight: 1.4 }}>{q.text}</span>
                      </div>
                      <div style={{ fontSize: "0.82rem", color: "var(--text-dim)", paddingLeft: "1.4rem" }}>
                        {userAns === null && <div style={{ color: "var(--yellow)" }}>⚡ Not answered</div>}
                        {userAns !== null && !correct && (
                          <div style={{ color: "var(--accent)" }}>
                            Your answer: {q.options[userAns]}
                          </div>
                        )}
                        <div style={{ color: "var(--green)" }}>
                          Correct: {q.options[q.correctIndex]}
                        </div>
                        {q.explanation && (
                          <div style={{ marginTop: "0.3rem", color: "var(--text-dim)", fontStyle: "italic" }}>
                            💡 {q.explanation}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
