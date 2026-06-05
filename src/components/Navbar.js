// src/components/Navbar.js
import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FiLogOut, FiUser, FiBarChart2, FiSettings } from "react-icons/fi";

export default function Navbar() {
  const { currentUser, userProfile, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <nav className="navbar">
      <Link to={currentUser ? "/dashboard" : "/"} className="navbar-logo">
        ⚡ QuizCloud
      </Link>

      {currentUser ? (
        <div className="navbar-links">
          <NavLink to="/dashboard" className={({isActive}) => "nav-link" + (isActive ? " active" : "")}>
            Dashboard
          </NavLink>
          <NavLink to="/leaderboard" className={({isActive}) => "nav-link" + (isActive ? " active" : "")}>
            Leaderboard
          </NavLink>
          {userProfile?.role === "admin" && (
            <>
              <NavLink to="/admin" className={({isActive}) => "nav-link" + (isActive ? " active" : "")}>
                Admin
              </NavLink>
              <NavLink to="/analytics" className={({isActive}) => "nav-link" + (isActive ? " active" : "")}>
                Analytics
              </NavLink>
            </>
          )}
          <NavLink to="/profile" className={({isActive}) => "nav-link" + (isActive ? " active" : "")}>
            <FiUser size={16} />
          </NavLink>
          <button
            onClick={handleLogout}
            style={{
              background: "transparent",
              border: "none",
              cursor: "pointer",
              color: "var(--text-dim)",
              display: "flex",
              alignItems: "center",
              padding: "0.5rem",
              borderRadius: "8px",
              transition: "all 0.2s",
            }}
            onMouseOver={e => e.currentTarget.style.color = "var(--accent)"}
            onMouseOut={e => e.currentTarget.style.color = "var(--text-dim)"}
          >
            <FiLogOut size={18} />
          </button>
        </div>
      ) : (
        <div className="navbar-links">
          <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
          <Link to="/signup" className="btn btn-primary btn-sm">Sign Up</Link>
        </div>
      )}
    </nav>
  );
}
