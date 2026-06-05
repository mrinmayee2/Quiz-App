// src/pages/ProfilePage.js
import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { getUserResults } from "../firebase/firestore";
import Navbar from "../components/Navbar";
import { FiMail, FiAward, FiTrendingUp, FiCheckCircle } from "react-icons/fi";

export default function ProfilePage() {
  const { currentUser, userProfile } = useAuth();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUserResults(currentUser.uid).then(r => {
      setResults(r);
      setLoading(false);
    });
  }, [currentUser]);

  const best = results.length
    ? Math.max(...results.map(r => r.percentage || 0))
    : 0;
  const avg = results.length
    ? Math.round(results.reduce((s, r) => s + (r.percentage || 0), 0) / results.length)
    : 0;

  return (
    <>
      <Navbar />
      <div className="main-content">
        <div style={{ maxWidth: "700px", margin: "0 auto" }}>
          {/* Profile card */}
          <div className="card" style={{ padding: "2.5rem", marginBottom: "1.5rem", textAlign: "center" }}>
            <div style={{
              width: "80px", height: "80px", borderRadius: "50%",
              background: "linear-gradient(135deg, var(--primary), var(--green))",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "2rem", fontWeight: 700, margin: "0 auto 1.2rem",
            }}>
              {(userProfile?.name || currentUser?.email || "?")[0].toUpperCase()}
            </div>

            <h2 style={{ fontSize: "1.5rem", marginBottom: "0.3rem" }}>
              {userProfile?.name || "User"}
            </h2>

            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "0.5rem", color: "var(--text-dim)", marginBottom: "1rem" }}>
              <FiMail size={14} />
              <span style={{ fontSize: "0.9rem" }}>{currentUser?.email}</span>
            </div>

            <span className={`badge ${userProfile?.role === "admin" ? "badge-purple" : "badge-green"}`}>
              {userProfile?.role === "admin" ? "👑 Admin" : "🎓 Student"}
            </span>
          </div>

          {/* Stats */}
          <div className="grid-3" style={{ marginBottom: "1.5rem" }}>
            {[
              { icon: <FiCheckCircle />, label: "Quizzes Taken", val: results.length, color: "var(--primary)" },
              { icon: <FiTrendingUp />, label: "Avg Score", val: `${avg}%`, color: "var(--green)" },
              { icon: <FiAward />, label: "Best Score", val: `${best}%`, color: "var(--yellow)" },
            ].map(s => (
              <div key={s.label} className="stat-card" style={{ textAlign: "center", alignItems: "center" }}>
                <div style={{ color: s.color, fontSize: "1.3rem" }}>{s.icon}</div>
                <div className="stat-value" style={{ color: s.color, fontSize: "1.6rem" }}>{s.val}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>

          {/* History */}
          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <div style={{ padding: "1.2rem 1.5rem", borderBottom: "1px solid var(--border)" }}>
              <h3 style={{ fontSize: "1rem" }}>Quiz History</h3>
            </div>
            {loading ? (
              <div style={{ padding: "2rem", textAlign: "center" }}>
                <div className="spinner" style={{ margin: "0 auto" }} />
              </div>
            ) : results.length === 0 ? (
              <div style={{ padding: "2.5rem", textAlign: "center", color: "var(--text-dim)" }}>
                No quizzes taken yet.
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Quiz</th>
                      <th>Score</th>
                      <th>Result</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map(r => (
                      <tr key={r.id}>
                        <td style={{ fontWeight: 500 }}>{r.quizTitle || r.quizId}</td>
                        <td>
                          <span style={{
                            color: r.percentage >= 70 ? "var(--green)" : r.percentage >= 40 ? "var(--yellow)" : "var(--accent)",
                            fontWeight: 700,
                          }}>{r.percentage}%</span>
                        </td>
                        <td>
                          <span className={`badge ${r.percentage >= 50 ? "badge-green" : "badge-red"}`}>
                            {r.percentage >= 50 ? "Pass" : "Fail"}
                          </span>
                        </td>
                        <td style={{ color: "var(--text-dim)", fontSize: "0.82rem" }}>
                          {r.timestamp?.toDate ? r.timestamp.toDate().toLocaleDateString() : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
