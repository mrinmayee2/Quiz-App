// src/pages/LandingPage.js
import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

export default function LandingPage() {
  const features = [
    { icon: "⚡", title: "Real-time Leaderboard", desc: "Watch rankings update live as students complete quizzes using Firebase Realtime sync." },
    { icon: "⏱️", title: "Timed Quizzes", desc: "Auto-submit when time runs out. Configurable per quiz. Pressure builds performance." },
    { icon: "🧠", title: "Smart Scoring", desc: "Instant results with optional negative marking. Detailed breakdown of every answer." },
    { icon: "🛡️", title: "Secure Auth", desc: "Firebase Authentication with Email/Password and Google Sign-In. JWT-secured sessions." },
    { icon: "📊", title: "Analytics Dashboard", desc: "Track avg scores, attempt trends, and quiz difficulty with beautiful charts." },
    { icon: "☁️", title: "Cloud-Native", desc: "Serverless architecture on Google Firebase. Scales to millions automatically." },
  ];

  return (
    <>
      <Navbar />
      <div style={{ paddingTop: "64px" }}>
        {/* Hero */}
        <section style={{
          minHeight: "90vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: "4rem 2rem",
          background: "radial-gradient(ellipse at 50% 0%, rgba(108,99,255,0.2) 0%, transparent 60%)",
          position: "relative",
          overflow: "hidden",
        }}>
          {/* Background grid */}
          <div style={{
            position: "absolute", inset: 0,
            backgroundImage: "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
            backgroundSize: "50px 50px",
            pointerEvents: "none",
          }} />

          <div className="badge badge-purple" style={{ marginBottom: "1.5rem", fontSize: "0.85rem" }}>
            🔥 Cloud-Native Quiz Platform
          </div>

          <h1 style={{
            fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
            lineHeight: 1.1,
            marginBottom: "1.5rem",
            maxWidth: "800px",
          }}>
            The{" "}
            <span style={{ background: "linear-gradient(135deg, #6c63ff, #4ecca3)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Smartest
            </span>{" "}
            Way to Run Assessments
          </h1>

          <p style={{
            color: "var(--text-dim)",
            fontSize: "1.15rem",
            maxWidth: "560px",
            lineHeight: 1.7,
            marginBottom: "2.5rem",
          }}>
            A scalable, real-time, cloud-powered assessment platform built on Firebase. Login, take quizzes, see results instantly, compete on leaderboards.
          </p>

          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", justifyContent: "center" }}>
            <Link to="/signup" className="btn btn-primary" style={{ fontSize: "1rem", padding: "0.85rem 2rem" }}>
              Get Started Free →
            </Link>
            <Link to="/login" className="btn btn-outline" style={{ fontSize: "1rem", padding: "0.85rem 2rem" }}>
              Sign In
            </Link>
          </div>

          {/* Tech badges */}
          <div style={{ display: "flex", gap: "0.7rem", flexWrap: "wrap", justifyContent: "center", marginTop: "3rem" }}>
            {["Firebase", "React", "Firestore", "Cloud Auth", "Serverless"].map(t => (
              <span key={t} style={{
                background: "var(--bg3)",
                border: "1px solid var(--border)",
                borderRadius: "6px",
                padding: "0.3rem 0.8rem",
                fontSize: "0.8rem",
                color: "var(--text-dim)",
              }}>{t}</span>
            ))}
          </div>
        </section>

        {/* Features */}
        <section style={{ padding: "5rem 2rem", maxWidth: "1100px", margin: "0 auto" }}>
          <h2 style={{ textAlign: "center", fontSize: "2rem", marginBottom: "0.7rem" }}>Enterprise-grade Features</h2>
          <p style={{ textAlign: "center", color: "var(--text-dim)", marginBottom: "3rem" }}>
            Everything your classroom or organization needs
          </p>

          <div className="grid-3">
            {features.map(f => (
              <div key={f.title} className="card" style={{ padding: "1.8rem" }}>
                <div style={{ fontSize: "2rem", marginBottom: "1rem" }}>{f.icon}</div>
                <h3 style={{ marginBottom: "0.5rem", fontSize: "1.05rem" }}>{f.title}</h3>
                <p style={{ color: "var(--text-dim)", fontSize: "0.9rem", lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section style={{
          padding: "5rem 2rem",
          textAlign: "center",
          background: "linear-gradient(135deg, rgba(108,99,255,0.1), rgba(78,204,163,0.1))",
          borderTop: "1px solid var(--border)",
          borderBottom: "1px solid var(--border)",
        }}>
          <h2 style={{ fontSize: "2.2rem", marginBottom: "1rem" }}>Ready to start?</h2>
          <p style={{ color: "var(--text-dim)", marginBottom: "2rem" }}>Create your account and run your first quiz in minutes.</p>
          <Link to="/signup" className="btn btn-primary" style={{ fontSize: "1rem", padding: "0.85rem 2.5rem" }}>
            Create Free Account
          </Link>
        </section>
      </div>
    </>
  );
}
