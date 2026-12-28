import { Link2, PlusCircle, RefreshCw, Search, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Alert } from '../components/common/Alert'
import { Button } from '../components/common/Button'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import { EmptyState } from '../components/common/EmptyState'
import { EditUrlModal } from '../components/url/EditUrlModal'
import { UrlForm } from '../components/url/UrlForm'
import { UrlTable } from '../components/url/UrlTable'
import { ApiError } from '../services/api'
import { urlService } from '../services/urlService'
import type { ShortenedUrl, UpdateUrlRequest } from '../types/url.types'
import { getFullShortUrl } from '../utils/urlUtils'
import './MyUrls.css'

interface Notification {
  variant: 'success' | 'error'
  message: string
}

export function MyUrls() {
  const [urls, setUrls] = useState<ShortenedUrl[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [notification, setNotification] = useState<Notification | null>(null)
  const [editingUrl, setEditingUrl] = useState<ShortenedUrl | null>(null)
  const [deletingUrl, setDeletingUrl] = useState<ShortenedUrl | null>(null)
  const [deleting, setDeleting] = useState(false)

  const showNotification = useCallback((variant: 'success' | 'error', message: string) => {
    setNotification({ variant, message })
  }, [])

  const fetchUrls = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const data = await urlService.getAllUrls()
      const sorted = [...data].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      setUrls(sorted)
    } catch (err) {
      if (err instanceof ApiError) {
        setLoadError(err.message)
      } else {
        setLoadError('Unable to load your shortened URLs.')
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
        setUrls(sorted)
      })
      .catch((err) => {
        if (!active) return
        if (err instanceof ApiError) {
          setLoadError(err.message)
        } else {
          setLoadError('Unable to load your shortened URLs.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const filteredUrls = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return urls
    return urls.filter((url) => {
      const fullShortUrl = getFullShortUrl(url).toLowerCase()
      return (
        url.originalUrl.toLowerCase().includes(query) ||
        url.shortCode.toLowerCase().includes(query) ||
        fullShortUrl.includes(query)
      )
    })
  }, [urls, searchQuery])

  const handleSaveEdit = async (id: string, payload: UpdateUrlRequest) => {
    await urlService.updateUrl(id, payload)
    await fetchUrls()
    showNotification('success', 'Shortened URL updated successfully.')
  }

  const handleConfirmDelete = async () => {
    if (!deletingUrl) return
    setDeleting(true)
    try {
      await urlService.deleteUrl(deletingUrl.id)
      setUrls((prev) => prev.filter((item) => item.id !== deletingUrl.id))
      setDeletingUrl(null)
      showNotification('success', 'Shortened URL deleted successfully.')
    } catch (err) {
      if (err instanceof ApiError) {
        showNotification('error', err.message)
      } else {
        showNotification('error', 'Failed to delete URL. Please try again.')
      }
    } finally {
      setDeleting(false)
    }
  }

  const handleCopyFeedback = (ok: boolean) => {
    if (ok) {
      showNotification('success', 'Short URL copied to clipboard.')
    } else {
      showNotification('error', 'Could not copy automatically. Please copy the URL manually.')
    }
  }

  return (
    <div className="my-urls-page">
      <section className="card" aria-labelledby="new-url-heading">
        <div className="section-header">
          <h2 id="new-url-heading" className="section-title">
            <PlusCircle size={20} className="section-title-icon" aria-hidden="true" />
            Create Short URL
          </h2>
        </div>

        <UrlForm onCreated={() => void fetchUrls()} />
      </section>

      <section className="card" aria-labelledby="manage-urls-heading">
        <div className="section-header">
          <h2 id="manage-urls-heading" className="section-title">
            <Link2 size={20} className="section-title-icon" aria-hidden="true" />
            Saved URLs
          </h2>
          <Button variant="secondary" onClick={() => void fetchUrls()} disabled={loading}>
            <RefreshCw size={15} aria-hidden="true" />
            Refresh
          </Button>
        </div>

        {notification && (
          <div className="my-urls-notification">
            <Alert variant={notification.variant} onDismiss={() => setNotification(null)}>
              {notification.message}
            </Alert>
          </div>
        )}

        <div className="my-urls-toolbar">
          <div className="search-bar">
            <span className="search-icon" aria-hidden="true">
              <Search size={16} />
            </span>
            <input
              type="search"
              className="search-input"
              placeholder="Search by original URL, short code, or short URL..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search shortened URLs"
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {!loading && !loadError && (
            <span className="urls-count">
              {filteredUrls.length} of {urls.length}{' '}
              {urls.length === 1 ? 'URL' : 'URLs'}
            </span>
          )}
        </div>

        {loadError && <Alert variant="error">{loadError}</Alert>}

        {!loadError && loading && (
          <div className="my-urls-loading" role="status" aria-live="polite">
            <span className="spinner" aria-hidden="true" />
            <span>Loading your URLs...</span>
          </div>
        )}

        {!loadError && !loading && urls.length === 0 && (
          <EmptyState
            icon={<Link2 size={22} />}
            title="No shortened URLs yet"
            description="Create your first short link using the form above to start managing it here."
          />
        )}

        {!loadError && !loading && urls.length > 0 && filteredUrls.length === 0 && (
          <EmptyState
            icon={<Search size={22} />}
            title="No matching URLs"
            description={`No URLs match "${searchQuery.trim()}". Try a different term or clear your search.`}
            action={
              <Button variant="secondary" onClick={() => setSearchQuery('')}>
                Clear Search
              </Button>
            }
          />
        )}

        {!loadError && !loading && filteredUrls.length > 0 && (
          <UrlTable
            urls={filteredUrls}
            onEdit={(url) => setEditingUrl(url)}
            onDelete={(url) => setDeletingUrl(url)}
            onCopyFeedback={handleCopyFeedback}
          />
        )}
      </section>

      <EditUrlModal
        url={editingUrl}
        onClose={() => setEditingUrl(null)}
        onSave={handleSaveEdit}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingUrl)}
        title="Delete Shortened URL"
        message="This will permanently remove the shortened URL and stop future redirects. Are you sure you want to continue?"
        targetLabel={deletingUrl ? `${getFullShortUrl(deletingUrl)} → ${deletingUrl.originalUrl}` : undefined}
        confirmLabel="Delete URL"
        loading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => {
          if (!deleting) setDeletingUrl(null)
        }}
      />
    </div>
  )
}
