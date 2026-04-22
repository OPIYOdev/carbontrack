// src/App.jsx
import React, { useState } from 'react'
import Overview from './components/Overview'
import FleetManager from './components/FleetManager'
import Calculator from './components/Calculator'
import AIAnalyst from './components/AIAnalyst'
import ScenarioModeler from './components/ScenarioModeler'
import PolicyReport from './components/PolicyReport'

const TABS = [
  { id: 'overview', label: 'Overview', component: Overview },
  { id: 'fleet', label: 'Fleet Manager', component: FleetManager },
  { id: 'calculator', label: 'Carbon Calculator', component: Calculator },
  { id: 'ai', label: 'AI Analyst', component: AIAnalyst },
  { id: 'scenarios', label: 'Scenario Modeler', component: ScenarioModeler },
  { id: 'report', label: 'Policy Report', component: PolicyReport },
]

const styles = {
  app: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    background: 'var(--surface-2)',
  },
  topbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 24px',
    background: 'var(--surface)',
    borderBottom: '0.5px solid var(--border)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  logo: { display: 'flex', alignItems: 'center', gap: '10px' },
  logoIcon: {
    width: '34px', height: '34px', borderRadius: '8px', background: 'var(--green-600)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  logoText: { fontSize: '15px', fontWeight: 600, letterSpacing: '-0.2px' },
  logoSub: { fontSize: '11px', color: 'var(--text-2)' },
  badge: {
    fontSize: '10px', padding: '3px 9px', borderRadius: '12px',
    background: 'var(--green-50)', color: 'var(--green-800)',
    border: '0.5px solid var(--green-100)', fontWeight: 500,
  },
  nav: {
    display: 'flex',
    gap: '0',
    padding: '0 20px',
    background: 'var(--surface)',
    borderBottom: '0.5px solid var(--border)',
    overflowX: 'auto',
  },
  navBtn: (active) => ({
    padding: '9px 16px',
    fontSize: '13px',
    border: 'none',
    background: 'none',
    cursor: 'pointer',
    color: active ? 'var(--green-600)' : 'var(--text-2)',
    borderBottom: active ? '2px solid var(--green-600)' : '2px solid transparent',
    fontWeight: active ? 600 : 400,
    whiteSpace: 'nowrap',
    transition: 'all .12s',
    fontFamily: 'var(--font)',
  }),
  main: {
    flex: 1,
    maxWidth: '960px',
    width: '100%',
    margin: '0 auto',
    padding: '20px 24px 40px',
  },
}

export default function App() {
  const [activeTab, setActiveTab] = useState('overview')
  const ActiveComponent = TABS.find((t) => t.id === activeTab)?.component || Overview

  return (
    <div style={styles.app}>
      {/* Top bar */}
      <div style={styles.topbar}>
        <div style={styles.logo}>
          <div style={styles.logoIcon}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="9" cy="9" r="7.5" stroke="#C0DD97" strokeWidth="1.5" />
              <circle cx="9" cy="9" r="3" fill="#C0DD97" />
              <path d="M9 2V9M9 9L13 5" stroke="#C0DD97" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <div style={styles.logoText}>EPRA CarbonTrack</div>
            <div style={styles.logoSub}>Transport Emission Intelligence Platform</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={styles.badge}>NDC 3.0 Aligned</span>
          <span style={{ ...styles.badge, background: 'var(--blue-50)', color: 'var(--blue-800)', borderColor: 'var(--blue-100)' }}>
            IPCC Tier 1
          </span>
        </div>
      </div>

      {/* Nav */}
      <div style={styles.nav}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            style={styles.navBtn(activeTab === tab.id)}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main content */}
      <div style={styles.main}>
        <ActiveComponent />
      </div>
    </div>
  )
}
