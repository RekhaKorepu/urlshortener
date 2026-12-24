import {
  ArrowRight,
  Link2,
  ListChecks,
  PlusCircle,
  Settings,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Alert } from '../components/common/Alert'
import { Button } from '../components/common/Button'
import { EmptyState } from '../components/common/EmptyState'
import { Input } from '../components/common/Input'
import { useAuth } from '../hooks/useAuth'
import './Dashboard.css'

export function Dashboard() {
  const { user } = useAuth()
  const firstName = user?.name.trim().split(/\s+/)[0] || 'there'

  return (
    <div className="dashboard">
      <section className="dashboard-welcome" aria-label="Welcome">
        <div className="dashboard-welcome-text">
          <h2>Welcome back, {firstName}</h2>
          <p>
            You are signed in to Linkly with JWT-protected access. Create and
            manage your shortened URLs from this workspace once the URL
            management endpoints are connected.
          </p>
        </div>

        <Link to="/urls">
          <Button variant="primary">
            View My URLs
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </Link>
      </section>

      <div className="dashboard-grid">
        <section className="card" aria-labelledby="create-url-heading">
          <div className="section-header">
            <h3 id="create-url-heading" className="section-title">
              <PlusCircle size={20} className="section-title-icon" aria-hidden="true" />
              Shorten a URL
            </h3>
          </div>

          <div className="shorten-form-preview">
            <Alert variant="info">
              URL shortening API integration is scheduled for the next
              milestone. No backend URL controller is present in this branch
              yet.
            </Alert>

            <div className="shorten-form-row">
              <Input
                label="Original Long URL"
                type="url"
                placeholder="https://example.com/very/long/path"
                icon={<Link2 size={16} />}
                disabled
              />
              <Button variant="primary" disabled>
                Create Short Link
              </Button>
            </div>
          </div>
        </section>

        <section className="card" aria-labelledby="quick-nav-heading">
          <div className="section-header">
            <h3 id="quick-nav-heading" className="section-title">
              Quick Navigation
            </h3>
          </div>

          <div className="quick-nav-list">
            <Link to="/urls" className="quick-nav-card">
              <div className="quick-nav-left">
                <span className="quick-nav-icon" aria-hidden="true">
                  <ListChecks size={18} />
                </span>
                <div>
                  <div className="quick-nav-title">My URLs</div>
                  <div className="quick-nav-subtitle">
                    Browse and manage your shortened links
                  </div>
                </div>
              </div>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>

            <Link to="/settings" className="quick-nav-card">
              <div className="quick-nav-left">
                <span className="quick-nav-icon" aria-hidden="true">
                  <Settings size={18} />
                </span>
                <div>
                  <div className="quick-nav-title">Account Settings</div>
                  <div className="quick-nav-subtitle">
                    Review your profile and active session
                  </div>
                </div>
              </div>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>

      <section className="card" aria-labelledby="recent-urls-heading">
        <div className="section-header">
          <h3 id="recent-urls-heading" className="section-title">
            <Link2 size={20} className="section-title-icon" aria-hidden="true" />
            Recent URLs
          </h3>
          <Link to="/urls">Go to My URLs</Link>
        </div>

        <EmptyState
          icon={<Link2 size={22} />}
          title="No shortened URLs loaded yet"
          description="URL management integration will be connected in the next milestone. Real records from your PostgreSQL database will appear here once enabled."
        />
      </section>
    </div>
  )
}
