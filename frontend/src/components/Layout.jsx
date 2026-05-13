import React, { useState } from 'react'
import { Outlet, NavLink, useLocation } from 'react-router-dom'
import './Layout.css'

const NAV = [
  { to: '/classifier', icon: '⬡', label: 'Classifier' },
  { to: '/dashboard',  icon: '◈', label: 'Dashboard' },
  { to: '/historique', icon: '◉', label: 'Historique' },
  { to: '/dataset',    icon: '◎', label: 'Dataset' },
]

export default function Layout() {
  const [open, setOpen] = useState(true)

  return (
    <div className={`layout ${open ? 'open' : 'closed'}`}>
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="logo">
            <span className="logo-icon">⬡</span>
            {open && <span className="logo-text">MedVision<em>AI</em></span>}
          </div>
          <button className="toggle-btn" onClick={() => setOpen(o => !o)}>
            {open ? '←' : '→'}
          </button>
        </div>

        <nav className="sidebar-nav">
          {NAV.map(n => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) =>
              `nav-item ${isActive ? 'active' : ''}`
            }>
              <span className="nav-icon">{n.icon}</span>
              {open && <span className="nav-label">{n.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="version-tag">
            <span className="dot pulse"></span>
            {open && <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--text3)' }}>v1.0 · HONORIS</span>}
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content">
        <div className="scan-line-effect"></div>
        <Outlet />
      </main>
    </div>
  )
}
