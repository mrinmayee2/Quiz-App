// src/firebase/firestore.js
// ⚡ QuizCloud — Firestore database operations

import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  increment,
} from "firebase/firestore";

import { db } from "./config";

// ═══════════════════════════════════════
// QUIZZES
// ═══════════════════════════════════════

export async function getAllQuizzes() {
  const snap = await getDocs(collection(db, "quizzes"));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getQuiz(quizId) {
  const snap = await getDoc(doc(db, "quizzes", quizId));
  if (!snap.exists()) throw new Error("Quiz not found");
  return { id: snap.id, ...snap.data() };
}

export async function createQuiz(data) {
  const ref = await addDoc(collection(db, "quizzes"), {
    ...data,
    createdAt: serverTimestamp(),
    attemptCount: 0,
  });
  return ref.id;
}

export async function updateQuiz(quizId, data) {
  await updateDoc(doc(db, "quizzes", quizId), data);
}

export async function deleteQuiz(quizId) {
  await deleteDoc(doc(db, "quizzes", quizId));
}

// ═══════════════════════════════════════
// RESULTS
// ═══════════════════════════════════════

export async function saveResult(userId, quizId, data) {
  const ref = await addDoc(collection(db, "results"), {
    userId,
    quizId,
    ...data,
    timestamp: serverTimestamp(),
  });

  // Update user stats
  await updateDoc(doc(db, "users", userId), {
    totalScore: increment(data.score || 0),
    quizzesTaken: increment(1),
  });

  // Update quiz attempts
  await updateDoc(doc(db, "quizzes", quizId), {
    attemptCount: increment(1),
  });

  return ref.id;
}

export async function getUserResults(userId) {
  const q = query(
    collection(db, "results"),
    where("userId", "==", userId),
    orderBy("timestamp", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getAllResults() {
  const q = query(
    collection(db, "results"),
    orderBy("timestamp", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function hasUserTakenQuiz(userId, quizId) {
  const q = query(
    collection(db, "results"),
    where("userId", "==", userId),
    where("quizId", "==", quizId),
    limit(1)
  );
  const snap = await getDocs(q);
  return !snap.empty;
}

// ═══════════════════════════════════════
// LEADERBOARD (REAL-TIME)
// ═══════════════════════════════════════

export function subscribeLeaderboard(callback) {
  const q = query(
    collection(db, "users"),
    orderBy("totalScore", "desc"),
    limit(50)
  );

  return onSnapshot(q, (snap) => {
    const data = snap.docs.map((d, i) => ({
      id: d.id,
      rank: i + 1,
      ...d.data(),
    }));
    callback(data);
  });
}

// ═══════════════════════════════════════
// USERS
// ═══════════════════════════════════════

export async function getAllUsers() {
  const snap = await getDocs(collection(db, "users"));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getUserById(userId) {
  const snap = await getDoc(doc(db, "users", userId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

// ✅ THIS is your admin function (important)
export async function setUserAdmin(userId) {
  await updateDoc(doc(db, "users", userId), {
    role: "admin",
  });
}

// ✅ Create user doc after signup/login (VERY IMPORTANT)
export async function createUserDocument(user, extraData = {}) {
  const userRef = doc(db, "users", user.uid);
  const snap = await getDoc(userRef);

  if (!snap.exists()) {
    await setDoc(userRef, {
      uid: user.uid,
      name: user.displayName || "User",
      email: user.email,
      role: "student",
      totalScore: 0,
      quizzesTaken: 0,
      createdAt: serverTimestamp(),
      ...extraData,
    });
  }
}