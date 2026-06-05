// src/components/AIQuestionGenerator.js
// 🤖 BONUS FEATURE: AI-powered quiz question generator
// Uses OpenAI GPT to auto-generate questions from a topic
// Add your OpenAI API key to use this feature

import React, { useState } from "react";

export default function AIQuestionGenerator({ onQuestionsGenerated }) {
  const [topic, setTopic] = useState("");
  const [numQuestions, setNumQuestions] = useState(5);
  const [difficulty, setDifficulty] = useState("medium");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const OPENAI_KEY = process.env.REACT_APP_OPENAI_KEY || "";

  async function generateQuestions() {
    if (!topic.trim()) return setError("Enter a topic first.");
    if (!OPENAI_KEY) return setError("Add REACT_APP_OPENAI_KEY to your .env file.");
    setError("");
    setLoading(true);

    const prompt = `Generate exactly ${numQuestions} multiple-choice quiz questions about "${topic}" at ${difficulty} difficulty level.

Return ONLY a valid JSON array with no extra text, in this exact format:
[
  {
    "text": "Question here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctIndex": 0,
    "explanation": "Brief explanation why this is correct"
  }
]

Rules:
- correctIndex must be 0, 1, 2, or 3 (index of correct answer in options array)
- Each question must have exactly 4 options
- Questions should be clear and educational
- Difficulty: easy=factual recall, medium=understanding, hard=application/analysis`;

    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${OPENAI_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.7,
          max_tokens: 2000,
        }),
      });

      if (!response.ok) throw new Error(`OpenAI error: ${response.status}`);
      const data = await response.json();
      const text = data.choices[0].message.content.trim();

      // Parse JSON — strip any markdown backticks if present
      const clean = text.replace(/```json|```/g, "").trim();
      const questions = JSON.parse(clean);

      if (!Array.isArray(questions)) throw new Error("Invalid format returned.");
      onQuestionsGenerated(questions);
      setTopic("");
    } catch (e) {
      setError("Failed to generate questions. Check your API key or try again.");
      console.error(e);
    }
    setLoading(false);
  }

  return (
    <div style={{
      background: "linear-gradient(135deg, rgba(108,99,255,0.08), rgba(78,204,163,0.05))",
      border: "1px solid rgba(108,99,255,0.3)",
      borderRadius: "12px",
      padding: "1.5rem",
      marginBottom: "1.5rem",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.7rem", marginBottom: "1rem" }}>
        <span style={{ fontSize: "1.3rem" }}>🤖</span>
        <div>
          <h3 style={{ fontSize: "1rem", margin: 0 }}>AI Question Generator</h3>
          <p style={{ color: "var(--text-dim)", fontSize: "0.8rem", margin: 0 }}>
            Powered by OpenAI GPT — enter a topic to auto-generate questions
          </p>
        </div>
      </div>

      {error && (
        <div className="error-msg" style={{ marginBottom: "1rem" }}>{error}</div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr auto auto auto", gap: "0.8rem", alignItems: "end" }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Topic</label>
          <input
            className="form-input"
            value={topic}
            onChange={e => setTopic(e.target.value)}
            placeholder="e.g. Firebase Cloud Services, React Hooks, OSI Model..."
            onKeyDown={e => e.key === "Enter" && generateQuestions()}
          />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Count</label>
          <select className="form-select" style={{ width: "80px" }} value={numQuestions} onChange={e => setNumQuestions(+e.target.value)}>
            {[3, 5, 7, 10].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Difficulty</label>
          <select className="form-select" style={{ width: "100px" }} value={difficulty} onChange={e => setDifficulty(e.target.value)}>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
        <button
          className="btn btn-primary"
          onClick={generateQuestions}
          disabled={loading}
          style={{ whiteSpace: "nowrap", marginBottom: 0 }}
        >
          {loading ? (
            <>
              <span style={{
                width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)",
                borderTopColor: "white", borderRadius: "50%",
                animation: "spin 0.7s linear infinite", display: "inline-block",
              }} />
              Generating...
            </>
          ) : "✨ Generate"}
        </button>
      </div>

      {!OPENAI_KEY && (
        <p style={{ marginTop: "0.8rem", fontSize: "0.78rem", color: "var(--yellow)" }}>
          ⚠️ Add <code style={{ background: "var(--bg3)", padding: "1px 5px", borderRadius: 4 }}>REACT_APP_OPENAI_KEY=sk-...</code> to your <code style={{ background: "var(--bg3)", padding: "1px 5px", borderRadius: 4 }}>.env</code> file to enable AI generation.
        </p>
      )}
    </div>
  );
}
