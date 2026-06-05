// src/pages/LeaderboardPage.js
import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { subscribeLeaderboard } from "../firebase/firestore";
import Navbar from "../components/Navbar";

export default function LeaderboardPage() {
  const { currentUser } = useAuth();
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    // Real-time listener — updates automatically
    const unsubscribe = subscribeLeaderboard((data) => {
      setLeaderboard(data);
      setLastUpdated(new Date());
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const medals = { 1: "🥇", 2: "🥈", 3: "🥉" };
  const rankClass = { 1: "top-1", 2: "top-2", 3: "top-3" };

  const myRank = leaderboard.findIndex((u) => u.id === currentUser?.uid) + 1;

  return (
    <>
      <Navbar />
      <div className="main-content">
        <div style={{ maxWidth: "700px", margin: "0 auto" }}>
          <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <h1>🏆 Leaderboard</h1>
              <p style={{ color: "var(--text-dim)" }}>
                Real-time rankings — updates live via Firebase
              </p>
            </div>
            {lastUpdated && (
              <div style={{ fontSize: "0.75rem", color: "var(--text-dim)", textAlign: "right" }}>
                <span style={{
                  display: "inline-block", width: "8px", height: "8px",
                  borderRadius: "50%", background: "var(--green)",
                  marginRight: "5px", animation: "pulse 2s infinite",
                }} />
                Live
              </div>
            )}
          </div>

          {/* My rank banner */}
          {myRank > 0 && (
            <div style={{
              background: "linear-gradient(135deg, rgba(108,99,255,0.15), rgba(78,204,163,0.1))",
              border: "1px solid rgba(108,99,255,0.3)",
              borderRadius: "12px", padding: "1rem 1.5rem",
              marginBottom: "1.5rem",
              display: "flex", alignItems: "center", gap: "1rem",
            }}>
              <span style={{ fontSize: "1.5rem" }}>📍</span>
              <div>
                <div style={{ fontWeight: 600 }}>Your Position</div>
                <div style={{ color: "var(--text-dim)", fontSize: "0.85rem" }}>
                  You are ranked #{myRank} out of {leaderboard.length} players
                </div>
              </div>
              <div style={{
                marginLeft: "auto",
                fontFamily: "Syne", fontSize: "1.8rem", fontWeight: 800,
                color: "var(--primary)",
              }}>
                #{myRank}
              </div>
            </div>
          )}

          {loading ? (
            <div className="loading-screen" style={{ minHeight: "200px" }}>
              <div className="spinner" />
            </div>
          ) : leaderboard.length === 0 ? (
            <div className="card" style={{ textAlign: "center", padding: "3rem" }}>
              <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>🏜️</div>
              <h3>No scores yet</h3>
              <p style={{ color: "var(--text-dim)" }}>Complete a quiz to appear on the leaderboard!</p>
            </div>
          ) : (
            <div>
              {leaderboard.map((user) => {
                const isMe = user.id === currentUser?.uid;
                return (
                  <div
                    key={user.id}
                    className={`leaderboard-row ${rankClass[user.rank] || ""}`}
                    style={isMe ? {
                      borderColor: "var(--primary)",
                      background: "rgba(108,99,255,0.08)",
                    } : {}}
                  >
                    {/* Rank */}
                    <div className={`rank-num ${user.rank === 1 ? "gold" : user.rank === 2 ? "silver" : user.rank === 3 ? "bronze" : ""}`}>
                      {medals[user.rank] || `#${user.rank}`}
                    </div>

                    {/* Avatar */}
                    <div className="avatar">
                      {(user.name || "?")[0].toUpperCase()}
                    </div>

                    {/* Name & stats */}
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: "0.95rem" }}>
                        {user.name}
                        {isMe && <span className="badge badge-purple" style={{ marginLeft: "0.5rem", fontSize: "0.7rem" }}>You</span>}
                      </div>
                      <div style={{ color: "var(--text-dim)", fontSize: "0.8rem" }}>
                        {user.quizzesTaken || 0} quizzes taken
                      </div>
                    </div>

                    {/* Score */}
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontFamily: "Syne", fontWeight: 800, fontSize: "1.2rem", color: "var(--primary)" }}>
                        {user.totalScore}
                      </div>
                      <div style={{ color: "var(--text-dim)", fontSize: "0.75rem" }}>points</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
