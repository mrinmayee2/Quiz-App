import React, { useState, useEffect } from "react";
import {
  getAllQuizzes,
  createQuiz,
  deleteQuiz,
  getAllUsers,
  setUserAdmin,
} from "../firebase/firestore";

export default function AdminPage() {
  const [quizzes, setQuizzes] = useState([]);
  const [users, setUsers] = useState([]);
  const [quizForm, setQuizForm] = useState({
    title: "",
    questions: [],
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const q = await getAllQuizzes();
    const u = await getAllUsers();
    setQuizzes(q);
    setUsers(u);
  }

  // ➕ Add Question
  function addQuestion() {
    setQuizForm({
      ...quizForm,
      questions: [
        ...quizForm.questions,
        {
          text: "",
          options: ["", "", "", ""],
          correctIndex: 0,
        },
      ],
    });
  }

  // ✏ Update Question
  function updateQuestion(qi, field, value) {
    const qs = [...quizForm.questions];
    qs[qi][field] = value;
    setQuizForm({ ...quizForm, questions: qs });
  }

  // ✏ Update Option
  function updateOption(qi, oi, value) {
    const qs = [...quizForm.questions];
    qs[qi].options[oi] = value;
    setQuizForm({ ...quizForm, questions: qs });
  }

  // ❌ Delete Question
  function removeQuestion(qi) {
    const qs = quizForm.questions.filter((_, i) => i !== qi);
    setQuizForm({ ...quizForm, questions: qs });
  }

  // 💾 Save Quiz
  async function handleSave() {
    if (!quizForm.title || quizForm.questions.length === 0) {
      alert("Add title and at least one question");
      return;
    }

    await createQuiz(quizForm);
    alert("Quiz Saved!");

    setQuizForm({ title: "", questions: [] });
    loadData();
  }

  // 👑 Make Admin
  async function makeAdmin(uid) {
    await setUserAdmin(uid);
    loadData();
  }

  return (
    <div style={{ padding: "20px", color: "white" }}>
      <h1>Admin Panel</h1>

      {/* CREATE QUIZ */}
      <h2>Create Quiz</h2>

      <input
        placeholder="Quiz Title"
        value={quizForm.title}
        onChange={(e) =>
          setQuizForm({ ...quizForm, title: e.target.value })
        }
      />

      <br /><br />

      <button onClick={addQuestion}>➕ Add Question</button>

      {quizForm.questions.map((q, qi) => (
        <div key={qi} style={{ border: "1px solid white", margin: "10px", padding: "10px" }}>
          
          <input
            placeholder="Question"
            value={q.text}
            onChange={(e) => updateQuestion(qi, "text", e.target.value)}
          />

          {q.options.map((opt, oi) => (
            <div key={oi}>
              <input
                type="radio"
                name={`correct-${qi}`}
                checked={q.correctIndex === oi}
                onChange={() => updateQuestion(qi, "correctIndex", oi)}
              />

              <input
                placeholder={`Option ${oi + 1}`}
                value={opt}
                onChange={(e) => updateOption(qi, oi, e.target.value)}
              />
            </div>
          ))}

          <button onClick={() => removeQuestion(qi)}>❌ Delete</button>
        </div>
      ))}

      <button onClick={handleSave}>💾 Save Quiz</button>

      <hr />

      {/* QUIZ LIST */}
      <h2>Quizzes</h2>
      {quizzes.map((q) => (
        <div key={q.id}>
          {q.title}
          <button onClick={() => deleteQuiz(q.id)}>Delete</button>
        </div>
      ))}

      <hr />

      {/* USERS */}
      <h2>Users</h2>
      {users.map((u) => (
        <div key={u.id}>
          {u.name} ({u.role})
          {u.role !== "admin" && (
            <button onClick={() => makeAdmin(u.id)}>Make Admin</button>
          )}
        </div>
      ))}
    </div>
  );
}