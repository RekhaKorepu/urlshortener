import {
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Link2,
  ListChecks,
  LogOut,
  Menu,
  Settings,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import './AppLayout.css'

const PAGE_META: Record<string, { title: string; breadcrumb: string }> = {
  '/dashboard': { title: 'Dashboard', breadcrumb: 'Overview' },
  '/urls': { title: 'My URLs', breadcrumb: 'URL Management' },
  '/settings': { title: 'Settings', breadcrumb: 'Account' },
}

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/urls', label: 'My URLs', icon: ListChecks },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function AppLayout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const pageInfo = PAGE_META[location.pathname] ?? { title: 'Linkly', breadcrumb: 'Workspace' }
  const initials = (user?.name ?? 'U')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="layout-shell">
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar${collapsed ? ' collapsed' : ''}${mobileOpen ? ' mobile-open' : ''}`}
        aria-label="Primary navigation"
      >
        <div className="sidebar-header">
          <Link
            to="/dashboard"
            className="sidebar-brand"
            onClick={() => setMobileOpen(false)}
          >
            <span className="sidebar-logo" aria-hidden="true">
              <Link2 size={18} />
            </span>
            {!collapsed && <span>Linkly</span>}
          </Link>

          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
          </button>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
              title={collapsed ? label : undefined}
              onClick={() => setMobileOpen(false)}
            >
              <Icon size={19} aria-hidden="true" />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-user-avatar" aria-hidden="true">
              {initials}
            </div>
            {!collapsed && (
              <div className="sidebar-user-info">
                <span className="sidebar-user-name">{user?.name ?? 'User'}</span>
                <span className="sidebar-user-email">{user?.email ?? ''}</span>
              </div>
            )}
          </div>

          <button
            type="button"
            className="sidebar-logout"
            onClick={handleLogout}
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut size={18} aria-hidden="true" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      <div className="layout-main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileOpen ? <X size={19} /> : <Menu size={19} />}
            </button>

            <div className="topbar-heading">
              <div className="topbar-breadcrumbs">
                <span>Linkly</span>
                <ChevronRight size={12} aria-hidden="true" />
                <span>{pageInfo.breadcrumb}</span>
              </div>
              <h1 className="topbar-title">{pageInfo.title}</h1>
            </div>
          </div>

          <div className="topbar-right">
            <div className="topbar-profile">
              <span className="topbar-avatar" aria-hidden="true">
                {initials}
              </span>
              <span className="topbar-username">{user?.name}</span>
            </div>

            <button
              type="button"
              className="topbar-logout-btn"
              onClick={handleLogout}
              aria-label="Logout"
            >
              <LogOut size={16} aria-hidden="true" />
              <span className="topbar-logout-label">Logout</span>
            </button>
          </div>
        </header>

        <main className="layout-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
