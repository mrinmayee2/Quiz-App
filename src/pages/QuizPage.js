// src/pages/QuizPage.js
import React, { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getQuiz, saveResult, hasUserTakenQuiz } from "../firebase/firestore";
import Navbar from "../components/Navbar";
import { FiClock, FiAlertTriangle } from "react-icons/fi";

const LETTERS = ["A", "B", "C", "D"];

export default function QuizPage() {
  const { quizId } = useParams();
  const { currentUser, userProfile } = useAuth();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Quiz state
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState(null);       // index of chosen answer
  const [answers, setAnswers] = useState([]);            // all answer records
  const [showFeedback, setShowFeedback] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [quizStarted, setQuizStarted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef(null);

  // Load quiz
  useEffect(() => {
    async function load() {
      try {
        const taken = await hasUserTakenQuiz(currentUser.uid, quizId);
        if (taken) {
          navigate("/dashboard");
          return;
        }
        const q = await getQuiz(quizId);
        setQuiz(q);
        setTimeLeft(q.timeLimit * 60); // convert mins → seconds
        setAnswers(new Array(q.questions.length).fill(null));
      } catch (e) {
        setError("Quiz not found.");
      }
      setLoading(false);
    }
    load();
  }, [quizId, currentUser, navigate]);

  // Submit quiz
  const submitQuiz = useCallback(async (answersData) => {
    if (submitting) return;
    setSubmitting(true);
    clearInterval(timerRef.current);

    const questions = quiz.questions;
    let correct = 0;
    let score = 0;
    const negativeMarking = quiz.negativeMarking || false;
    const pointsPerQ = quiz.pointsPerQuestion || 1;
    const penalty = quiz.penalty || 0.25;

    answersData.forEach((ans, i) => {
      if (ans !== null && ans === questions[i].correctIndex) {
        correct++;
        score += pointsPerQ;
      } else if (ans !== null && negativeMarking) {
        score -= penalty;
      }
    });

    score = Math.max(0, score);
    const percentage = Math.round((correct / questions.length) * 100);

    const resultData = {
      quizTitle: quiz.title,
      score: Math.round(score * 10) / 10,
      correct,
      total: questions.length,
      percentage,
      answers: answersData,
      timeTaken: quiz.timeLimit * 60 - timeLeft,
    };

    try {
      const resultId = await saveResult(currentUser.uid, quizId, resultData);
      navigate(`/result/${resultId}`, { state: { result: resultData, quiz } });
    } catch (e) {
      console.error("Failed to save result", e);
    }
  }, [quiz, currentUser, quizId, navigate, submitting, timeLeft]);

  // Countdown timer
  useEffect(() => {
    if (!quizStarted || !quiz) return;
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          submitQuiz(answers);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [quizStarted, quiz]);

  function formatTime(s) {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  }

  function handleAnswer(idx) {
    if (showFeedback) return;
    setSelected(idx);
    const updated = [...answers];
    updated[currentQ] = idx;
    setAnswers(updated);

    // Show feedback briefly then move on
    setShowFeedback(true);
    setTimeout(() => {
      setShowFeedback(false);
      setSelected(null);
      if (currentQ < quiz.questions.length - 1) {
        setCurrentQ(c => c + 1);
      } else {
        submitQuiz(updated);
      }
    }, 1000);
  }

  function handleNext() {
    if (selected === null) return; // Must select something
    const updated = [...answers];
    updated[currentQ] = selected;
    setAnswers(updated);
    if (currentQ < quiz.questions.length - 1) {
      setCurrentQ(c => c + 1);
      setSelected(null);
    } else {
      submitQuiz(updated);
    }
  }

  if (loading) return (
    <>
      <Navbar />
      <div className="loading-screen">
        <div className="spinner" />
        <p style={{ color: "var(--text-dim)" }}>Loading quiz...</p>
      </div>
    </>
  );

  if (error) return (
    <>
      <Navbar />
      <div className="main-content" style={{ textAlign: "center", paddingTop: "4rem" }}>
        <h2>{error}</h2>
      </div>
    </>
  );

  // START SCREEN
  if (!quizStarted) {
    return (
      <>
        <Navbar />
        <div className="main-content">
          <div className="quiz-container">
            <div className="card" style={{ padding: "3rem", textAlign: "center" }}>
              <div style={{ fontSize: "3rem", marginBottom: "1.5rem" }}>📋</div>
              <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>{quiz.title}</h1>
              <p style={{ color: "var(--text-dim)", marginBottom: "2rem" }}>
                {quiz.description || "Test your knowledge!"}
              </p>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem", marginBottom: "2.5rem" }}>
                {[
                  { icon: "📋", label: "Questions", val: quiz.questions.length },
                  { icon: "⏱️", label: "Time Limit", val: `${quiz.timeLimit} min` },
                  { icon: "⭐", label: "Points Each", val: quiz.pointsPerQuestion || 1 },
                ].map(({ icon, label, val }) => (
                  <div key={label} style={{
                    background: "var(--bg3)", border: "1px solid var(--border)",
                    borderRadius: "12px", padding: "1.2rem",
                  }}>
                    <div style={{ fontSize: "1.5rem", marginBottom: "0.3rem" }}>{icon}</div>
                    <div style={{ fontWeight: 700, fontSize: "1.2rem" }}>{val}</div>
                    <div style={{ color: "var(--text-dim)", fontSize: "0.8rem" }}>{label}</div>
                  </div>
                ))}
              </div>

              {quiz.negativeMarking && (
                <div style={{
                  background: "rgba(255,209,102,0.1)",
                  border: "1px solid rgba(255,209,102,0.3)",
                  borderRadius: "10px", padding: "0.8rem 1rem",
                  color: "var(--yellow)", marginBottom: "1.5rem",
                  display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.9rem",
                }}>
                  <FiAlertTriangle /> Negative marking enabled: -{quiz.penalty || 0.25} per wrong answer
                </div>
              )}

              <div style={{
                background: "rgba(108,99,255,0.08)", border: "1px solid rgba(108,99,255,0.2)",
                borderRadius: "10px", padding: "1rem", marginBottom: "2rem",
                textAlign: "left", fontSize: "0.85rem", color: "var(--text-dim)", lineHeight: 1.7,
              }}>
                <strong style={{ color: "var(--text)" }}>Instructions:</strong><br />
                • Read each question carefully before answering<br />
                • Quiz auto-submits when timer runs out<br />
                • Once submitted, you cannot retake this quiz<br />
                • Select your answer to proceed to the next question
              </div>

              <button className="btn btn-primary"
                style={{ fontSize: "1rem", padding: "0.9rem 3rem", justifyContent: "center" }}
                onClick={() => setQuizStarted(true)}>
                Start Quiz →
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  // SUBMITTING
  if (submitting) return (
    <>
      <Navbar />
      <div className="loading-screen">
        <div className="spinner" />
        <p style={{ color: "var(--text-dim)" }}>Calculating your score...</p>
      </div>
    </>
  );

  const question = quiz.questions[currentQ];
  const progress = ((currentQ) / quiz.questions.length) * 100;
  const timerClass = timeLeft < 60 ? "danger" : timeLeft < 120 ? "warning" : "";

  return (
    <>
      <Navbar />
      <div className="main-content">
        <div className="quiz-container">
          {/* Header */}
          <div className="quiz-header">
            <div>
              <h2 style={{ fontSize: "1rem", fontWeight: 600 }}>{quiz.title}</h2>
              <p style={{ color: "var(--text-dim)", fontSize: "0.8rem" }}>
                Question {currentQ + 1} of {quiz.questions.length}
              </p>
            </div>
            <div className={`timer ${timerClass}`}>
              <FiClock size={16} />
              {formatTime(timeLeft)}
            </div>
          </div>

          {/* Progress bar */}
          <div className="progress-bar-wrap">
            <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
          </div>

          {/* Question */}
          <div className="card">
            <div className="question-num">Q{currentQ + 1}</div>
            <div className="question-text">{question.text}</div>

            <div className="options-grid">
              {question.options.map((opt, idx) => {
                let cls = "option-btn";
                if (showFeedback) {
                  if (idx === question.correctIndex) cls += " correct";
                  else if (idx === selected) cls += " wrong";
                } else if (idx === selected) {
                  cls += " selected";
                }
                return (
                  <button
                    key={idx}
                    className={cls}
                    onClick={() => handleAnswer(idx)}
                    disabled={showFeedback}
                  >
                    <span className="option-letter">{LETTERS[idx]}</span>
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Question dots */}
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "1.5rem", justifyContent: "center" }}>
            {quiz.questions.map((_, i) => (
              <div key={i} style={{
                width: "10px", height: "10px", borderRadius: "50%",
                background: answers[i] !== null ? "var(--primary)" :
                             i === currentQ ? "var(--text-dim)" : "var(--bg3)",
                border: i === currentQ ? "2px solid var(--primary)" : "2px solid transparent",
                transition: "all 0.2s",
              }} />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
