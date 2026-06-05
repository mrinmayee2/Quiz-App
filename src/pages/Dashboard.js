import React, { useEffect, useState } from "react";
import { getAllQuizzes } from "../firebase/firestore";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const [quizzes, setQuizzes] = useState([]);

  useEffect(() => {
    loadQuizzes();
  }, []);

  async function loadQuizzes() {
    const data = await getAllQuizzes();
    console.log("Quizzes:", data); // DEBUG
    setQuizzes(data);
  }

  return (
    <div style={{ padding: "20px", color: "white" }}>
      <h1>Dashboard</h1>

      {quizzes.length === 0 ? (
        <p>No quizzes yet</p>
      ) : (
        quizzes.map((quiz) => (
          <div key={quiz.id} style={{ border: "1px solid white", margin: "10px", padding: "10px" }}>
            <h3>{quiz.title}</h3>

            <Link to={`/quiz/${quiz.id}`}>
              <button>Start Quiz</button>
            </Link>
          </div>
        ))
      )}
    </div>
  );
}