import {
  ArrowRight,
  Link2,
  ListChecks,
  PlusCircle,
  Settings,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert } from '../components/common/Alert'
import { Button } from '../components/common/Button'
import { EmptyState } from '../components/common/EmptyState'
import { UrlForm } from '../components/url/UrlForm'
import { UrlTable } from '../components/url/UrlTable'
import { useAuth } from '../hooks/useAuth'
import { ApiError } from '../services/api'
import { urlService } from '../services/urlService'
import type { ShortenedUrl } from '../types/url.types'
import './Dashboard.css'

const RECENT_LIMIT = 5

export function Dashboard() {
  const { user } = useAuth()
  const firstName = user?.name.trim().split(/\s+/)[0] || 'there'

  const [urls, setUrls] = useState<ShortenedUrl[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [copyMessage, setCopyMessage] = useState<{ variant: 'success' | 'error'; text: string } | null>(null)

  const loadUrls = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await urlService.getAllUrls()
      const sorted = [...data].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      setUrls(sorted.slice(0, RECENT_LIMIT))
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Unable to load recent URLs.')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    urlService
      .getAllUrls()
      .then((data) => {
        if (!active) return
        const sorted = [...data].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
        setUrls(sorted.slice(0, RECENT_LIMIT))
      })
      .catch((err) => {
        if (!active) return
        if (err instanceof ApiError) {
          setError(err.message)
        } else {
          setError('Unable to load recent URLs.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const handleCopyFeedback = (ok: boolean) => {
    if (ok) {
      setCopyMessage({ variant: 'success', text: 'Short URL copied to clipboard.' })
    } else {
      setCopyMessage({
        variant: 'error',
        text: 'Could not copy automatically. Please copy the URL manually.',
      })
    }
    setTimeout(() => setCopyMessage(null), 2500)
  }

  return (
    <div className="dashboard">
      <section className="dashboard-welcome" aria-label="Welcome">
        <div className="dashboard-welcome-text">
          <h2>Welcome back, {firstName}</h2>
          <p>
            Create new short links quickly or open My URLs to search, edit, and
            manage your saved links.
          </p>
        </div>

        <Link to="/urls">
          <Button variant="primary">
            Manage My URLs
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </Link>
      </section>

      <div className="dashboard-grid">
        <section className="card" aria-labelledby="create-url-heading">
          <div className="section-header">
            <h3 id="create-url-heading" className="section-title">
              <PlusCircle size={20} className="section-title-icon" aria-hidden="true" />
              Quick URL Shortener
            </h3>
          </div>

          <UrlForm compact onCreated={() => void loadUrls()} />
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
                    Search, edit, copy, and delete your links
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
          <Link to="/urls">View all</Link>
        </div>

        {copyMessage && (
          <div style={{ marginBottom: '1rem' }}>
            <Alert variant={copyMessage.variant} onDismiss={() => setCopyMessage(null)}>
              {copyMessage.text}
            </Alert>
          </div>
        )}

        {error && (
          <Alert variant="error" onDismiss={() => setError(null)}>
            {error}
          </Alert>
        )}

        {!error && loading && (
          <div className="loading-state" role="status" aria-live="polite">
            <span className="spinner" aria-hidden="true" />
            <span>Loading recent URLs...</span>
          </div>
        )}

        {!error && !loading && urls.length === 0 && (
          <EmptyState
            icon={<Link2 size={22} />}
            title="No shortened URLs yet"
            description="Create your first short link above and it will appear right here."
          />
        )}

        {!error && !loading && urls.length > 0 && (
          <UrlTable
            urls={urls}
            showActions={false}
            onCopyFeedback={handleCopyFeedback}
          />
        )}
      </section>
    </div>
  )
}
