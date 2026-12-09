import { useEffect, useState } from 'react'
import './DashboardLayout.css'

const circle = (cx, cy, r) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`

const BED = ['M2 4v16', 'M2 8h18a2 2 0 0 1 2 2v10', 'M2 17h20', 'M6 8v9']

const ICONS = {
  dashboard: [
    'M5 3h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z',
    'M15 3h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z',
    'M5 13h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2z',
    'M15 13h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2z'
  ],
  home: ['M3 11l9-8 9 8', 'M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5', 'M10 21v-5h4v5'],
  rooms: BED,
  room: BED,
  building: ['M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16', 'M16 9h2a2 2 0 0 1 2 2v10', 'M3 21h18', 'M8 7h4', 'M8 11h4', 'M8 15h4'],
  tenants: [circle(9, 8, 3.5), 'M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6', circle(17, 9, 2.5), 'M17 14c2.8 0 4.5 1.9 4.5 5'],
  electricity: ['M13 2 4 14h7l-1 8 9-12h-7z'],
  billing: ['M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z', 'M14 2v5h5', 'M9 13h6', 'M9 17h6'],
  payments: ['M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z', 'M2 10h20'],
  cleaning: [
    'm9.06 11.9 8.07-8.06a2.85 2.85 0 1 1 4.03 4.03l-8.06 8.08',
    'M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-2.5 1.52-2 2.02 1.08 1.1 2.49 2.02 4 2.02 2.2 0 4-1.8 4-4.04a3.01 3.01 0 0 0-3-3.02z'
  ],
  announcements: ['m3 11 18-5v12L3 14v-3z', 'M11.6 16.8a3 3 0 1 1-5.8-1.6'],
  logout: ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'M16 17l5-5-5-5', 'M21 12H9'],
  profile: [circle(12, 8, 4), 'M4 21c0-4 3.6-7 8-7s8 3 8 7'],
  door: ['M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17', 'M3 21h18', 'M14.5 12h.01'],
  userCheck: [circle(9, 8, 3.5), 'M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6', 'M16 11l2 2 4-4'],
  clock: [circle(12, 12, 9), 'M12 7v5l3 2'],
  alert: [circle(12, 12, 9), 'M12 8v5', 'M12 16h.01'],
  checkCircle: [circle(12, 12, 9), 'M8 12l3 3 5-6'],
  search: [circle(11, 11, 7), 'M21 21l-4.3-4.3'],
  calendar: ['M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z', 'M3 10h18', 'M8 2v4', 'M16 2v4'],
  mail: ['M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z', 'm22 7-10 6L2 7'],
  phone: ['M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z'],
  eye: ['M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z', circle(12, 12, 3)],
  more: ['M12 5h.01', 'M12 12h.01', 'M12 19h.01'],
  chevron: ['M6 9l6 6 6-6'],
  menu: ['M4 6h16', 'M4 12h16', 'M4 18h16'],
  refresh: ['M21 12a9 9 0 1 1-3-6.7L21 8', 'M21 3v5h-5']
}

export function Icon({ name, size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {(ICONS[name] || []).map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  )
}

export function StatCard({ icon, label, value, note, dark, small }) {
  return (
    <div className={`stat-card${dark ? ' stat-card--dark' : ''}`}>
      <span className="stat-icon">
        <Icon name={icon} />
      </span>

      <div>
        <p className="stat-label">{label}</p>
        <p className={`stat-value${small ? ' stat-value--small' : ''}`}>
          {value}
        </p>
        {note && <p className="stat-note">{note}</p>}
      </div>
    </div>
  )
}

export function PageHeader({ icon, title, subtitle, children }) {
  return (
    <div className="dash-page-header">
      <div className="page-header-main">
        {icon && (
          <span className="page-header-icon">
            <Icon name={icon} size={26} />
          </span>
        )}

        <div>
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>

      {children && <div className="page-header-actions">{children}</div>}
    </div>
  )
}

export function Pill({ tone = 'neutral', icon, children }) {
  return (
    <span className={`pill pill--${tone}`}>
      {icon && <Icon name={icon} size={14} />}
      {children}
    </span>
  )
}

export function Avatar({ name, src, size = 40 }) {
  const initials = (name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0].toUpperCase())
    .join('')

  return (
    <span
      className="avatar"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {src ? (
        <img src={src} alt="" />
      ) : (
        initials || <Icon name="profile" size={size * 0.55} />
      )}
    </span>
  )
}

export function InfoLine({ icon, children }) {
  return (
    <p className="info-line">
      <span className="info-line-icon">
        <Icon name={icon} size={18} />
      </span>
      <span>{children}</span>
    </p>
  )
}

function DashboardLayout({
  portal,
  items,
  activeKey,
  onNavigate,
  onLogout,
  children
}) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    function onKey(event) {
      if (event.key === 'Escape') setOpen(false)
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function go(key) {
    setOpen(false)
    onNavigate(key)
  }

  return (
    <div className="dashboard">
      {open && (
        <div className="dash-overlay" onClick={() => setOpen(false)} />
      )}

      <aside className={`dash-sidebar${open ? ' is-open' : ''}`}>
        <div className="dash-brand">
          <span className="dash-brand-mark">
            <Icon name="home" />
          </span>

          <span className="dash-brand-text">
            <strong>Boarding House</strong>
            <small>{portal} portal</small>
          </span>
        </div>

        <nav className="dash-nav" aria-label={`${portal} navigation`}>
          {items.map(item => (
            <button
              key={item.key}
              className="dash-nav-item"
              title={item.label}
              aria-current={activeKey === item.key ? 'page' : undefined}
              onClick={() => go(item.key)}
            >
              <Icon name={item.icon} />
              <span className="dash-nav-label">{item.label}</span>
            </button>
          ))}
        </nav>

        <button
          className="dash-nav-item dash-logout"
          title="Logout"
          onClick={onLogout}
        >
          <Icon name="logout" />
          <span className="dash-nav-label">Logout</span>
        </button>
      </aside>

      <div className="dash-content">
        <header className="dash-topbar">
          <button
            className="dash-icon-btn"
            aria-label="Open menu"
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            <Icon name="menu" />
          </button>

          <span className="dash-topbar-title">Boarding House {portal}</span>
        </header>

        <main className="dash-main">{children}</main>
      </div>
    </div>
  )
}

export default DashboardLayout