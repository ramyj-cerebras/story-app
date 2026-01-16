import React from "react"
import { Link, Outlet, useLocation } from "react-router-dom"
import { useAuth } from "../contexts/AuthContext"

export default function Layout() {
  const { user, logout } = useAuth()
  const location = useLocation()

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <Link to="/" className="logo">
            📚 Story Co-Writer
          </Link>
          <nav className="nav">
            <Link to="/" className={location.pathname === "/" ? "active" : ""}>
              Dashboard
            </Link>
            <Link to="/stories/new" className={location.pathname === "/stories/new" ? "active" : ""}>
              New Story
            </Link>
            <Link to="/characters/new" className={location.pathname === "/characters/new" ? "active" : ""}>
              New Character
            </Link>
          </nav>
          <div className="user-menu">
            <span className="user-email">{user?.email}</span>
            <button onClick={logout} className="logout-btn">
              Logout
            </button>
          </div>
        </div>
      </header>
      <main className="main">
        <Outlet />
      </main>
    </div>
  )
}
