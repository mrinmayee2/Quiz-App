// src/pages/AnalyticsPage.js
import React, { useState, useEffect } from "react";
import { getAllResults, getAllQuizzes, getAllUsers } from "../firebase/firestore";
import Navbar from "../components/Navbar";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  LineChart, Line, PieChart, Pie, Cell, ResponsiveContainer, Legend,
} from "recharts";

const COLORS = ["#6c63ff", "#4ecca3", "#ffd166", "#ff6b6b", "#a78bfa"];

export default function AnalyticsPage() {
  const [results, setResults] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [r, q, u] = await Promise.all([getAllResults(), getAllQuizzes(), getAllUsers()]);
      setResults(r);
      setQuizzes(q);
      setUsers(u);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return (
    <>
      <Navbar />
      <div className="loading-screen"><div className="spinner" /></div>
    </>
  );

  // ── Compute analytics ──
  const totalAttempts = results.length;
  const avgScore = results.length
    ? Math.round(results.reduce((s, r) => s + (r.percentage || 0), 0) / results.length)
    : 0;
  const passRate = results.length
    ? Math.round((results.filter(r => r.percentage >= 50).length / results.length) * 100)
    : 0;

  // Per-quiz stats
  const quizStatsMap = {};
  results.forEach(r => {
    if (!quizStatsMap[r.quizId]) {
      quizStatsMap[r.quizId] = { title: r.quizTitle || r.quizId, attempts: 0, totalPct: 0 };
    }
    quizStatsMap[r.quizId].attempts++;
    quizStatsMap[r.quizId].totalPct += r.percentage || 0;
  });

  const quizChartData = Object.values(quizStatsMap).map(q => ({
    name: q.title.length > 20 ? q.title.slice(0, 18) + "…" : q.title,
    attempts: q.attempts,
    avgScore: Math.round(q.totalPct / q.attempts),
  }));

  // Score distribution
  const distBuckets = { "0-20": 0, "21-40": 0, "41-60": 0, "61-80": 0, "81-100": 0 };
  results.forEach(r => {
    const p = r.percentage || 0;
    if (p <= 20) distBuckets["0-20"]++;
    else if (p <= 40) distBuckets["21-40"]++;
    else if (p <= 60) distBuckets["41-60"]++;
    else if (p <= 80) distBuckets["61-80"]++;
    else distBuckets["81-100"]++;
  });
  const distData = Object.entries(distBuckets).map(([range, count]) => ({ range, count }));

  // Attempts over time (last 7 days)
  const now = new Date();
  const dayLabels = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (6 - i));
    return d.toLocaleDateString("en-US", { weekday: "short" });
  });
  const timeData = dayLabels.map((day, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (6 - i));
    const count = results.filter(r => {
      if (!r.timestamp?.toDate) return false;
      const rd = r.timestamp.toDate();
      return rd.toDateString() === d.toDateString();
    }).length;
    return { day, attempts: count };
  });

  const customTooltipStyle = {
    background: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px",
    color: "var(--text)", fontSize: "0.85rem",
  };

  return (
    <>
      <Navbar />
      <div className="main-content">
        <div className="page-header">
          <h1>📊 Analytics Dashboard</h1>
          <p style={{ color: "var(--text-dim)" }}>Insights into platform performance</p>
        </div>

        {/* KPI cards */}
        <div className="grid-4" style={{ marginBottom: "2rem" }}>
          {[
            { label: "Total Attempts", val: totalAttempts, icon: "📝", color: "var(--primary)" },
            { label: "Avg Score", val: `${avgScore}%`, icon: "📈", color: "var(--green)" },
            { label: "Pass Rate", val: `${passRate}%`, icon: "✅", color: "var(--yellow)" },
            { label: "Total Users", val: users.length, icon: "👥", color: "var(--accent)" },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div className="stat-icon">{s.icon}</div>
              <div className="stat-value" style={{ color: s.color }}>{s.val}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem", marginBottom: "1.5rem" }}>
          {/* Attempts over time */}
          <div className="card">
            <h3 style={{ marginBottom: "1.2rem", fontSize: "1rem" }}>Daily Attempts (Last 7 Days)</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={timeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="day" tick={{ fill: "#8888aa", fontSize: 12 }} />
                <YAxis tick={{ fill: "#8888aa", fontSize: 12 }} allowDecimals={false} />
                <Tooltip contentStyle={customTooltipStyle} />
                <Line type="monotone" dataKey="attempts" stroke="#6c63ff" strokeWidth={2} dot={{ fill: "#6c63ff" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Score distribution */}
          <div className="card">
            <h3 style={{ marginBottom: "1.2rem", fontSize: "1rem" }}>Score Distribution</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={distData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="range" tick={{ fill: "#8888aa", fontSize: 11 }} />
                <YAxis tick={{ fill: "#8888aa", fontSize: 12 }} allowDecimals={false} />
                <Tooltip contentStyle={customTooltipStyle} />
                <Bar dataKey="count" fill="#4ecca3" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Per-quiz breakdown */}
        {quizChartData.length > 0 && (
          <div className="card" style={{ marginBottom: "1.5rem" }}>
            <h3 style={{ marginBottom: "1.2rem", fontSize: "1rem" }}>Quiz Performance Breakdown</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={quizChartData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis type="number" tick={{ fill: "#8888aa", fontSize: 12 }} />
                <YAxis dataKey="name" type="category" width={120} tick={{ fill: "#8888aa", fontSize: 11 }} />
                <Tooltip contentStyle={customTooltipStyle} />
                <Legend />
                <Bar dataKey="attempts" fill="#6c63ff" name="Attempts" radius={[0, 4, 4, 0]} />
                <Bar dataKey="avgScore" fill="#ffd166" name="Avg Score %" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Recent results table */}
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "1.2rem 1.5rem", borderBottom: "1px solid var(--border)" }}>
            <h3 style={{ fontSize: "1rem" }}>Recent Activity</h3>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Quiz</th>
                  <th>Score</th>
                  <th>Correct</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {results.slice(0, 15).map(r => {
                  const user = users.find(u => u.id === r.userId);
                  return (
                    <tr key={r.id}>
                      <td>{user?.name || r.userId.slice(0, 8) + "..."}</td>
                      <td style={{ color: "var(--text-dim)" }}>{r.quizTitle || r.quizId}</td>
                      <td>
                        <span style={{
                          color: r.percentage >= 70 ? "var(--green)" : r.percentage >= 40 ? "var(--yellow)" : "var(--accent)",
                          fontWeight: 600,
                        }}>
                          {r.percentage}%
                        </span>
                      </td>
                      <td style={{ color: "var(--text-dim)" }}>{r.correct}/{r.total}</td>
                      <td style={{ color: "var(--text-dim)", fontSize: "0.82rem" }}>
                        {r.timestamp?.toDate ? r.timestamp.toDate().toLocaleString() : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
