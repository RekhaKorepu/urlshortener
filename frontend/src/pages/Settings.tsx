import { LogOut, ShieldCheck, UserCircle2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/common/Button'
import { useAuth } from '../hooks/useAuth'
import './Settings.css'

export function Settings() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="settings-page">
      <section className="card" aria-labelledby="profile-heading">
        <div className="settings-card-header">
          <UserCircle2 size={20} color="#047857" aria-hidden="true" />
          <h2 id="profile-heading">Account Profile</h2>
        </div>
        <p className="settings-card-subtitle">
          Retrieved from the authenticated <code>/api/auth/me</code> endpoint.
        </p>

        <div className="settings-profile-grid">
          <div className="settings-field">
            <span className="settings-label">Full Name</span>
            <span className="settings-value">{user?.name ?? '—'}</span>
          </div>

          <div className="settings-field">
            <span className="settings-label">Email Address</span>
            <span className="settings-value">{user?.email ?? '—'}</span>
          </div>

          <div className="settings-field settings-field-full">
            <span className="settings-label">User ID</span>
            <span className="settings-value settings-mono">{user?.id ?? '—'}</span>
          </div>
        </div>
      </section>

      <section className="card" aria-labelledby="session-heading">
        <div className="settings-card-header">
          <ShieldCheck size={20} color="#047857" aria-hidden="true" />
          <h2 id="session-heading">Session</h2>
        </div>
        <p className="settings-card-subtitle">
          Your session uses a stateless JWT access token stored in browser
          local storage and sent via the <code>Authorization: Bearer</code>{' '}
          header.
        </p>

        <div className="settings-actions">
          <Button variant="danger" onClick={handleLogout}>
            <LogOut size={16} aria-hidden="true" />
            Sign Out of Linkly
          </Button>
        </div>
      </section>
    </div>
  )
}
