import { Check, Copy, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { ShortenedUrl } from '../../types/url.types'
import {
  copyTextToClipboard,
  formatDateTime,
  getFullShortUrl,
  isUrlExpired,
} from '../../utils/urlUtils'
import './UrlTable.css'

interface UrlTableProps {
  urls: ShortenedUrl[]
  showActions?: boolean
  onEdit?: (url: ShortenedUrl) => void
  onDelete?: (url: ShortenedUrl) => void
  onCopyFeedback?: (ok: boolean, shortUrl: string) => void
}

export function UrlTable({
  urls,
  showActions = true,
  onEdit,
  onDelete,
  onCopyFeedback,
}: UrlTableProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const handleCopy = async (url: ShortenedUrl) => {
    const fullUrl = getFullShortUrl(url)
    const ok = await copyTextToClipboard(fullUrl)
    if (ok) {
      setCopiedId(url.id)
      setTimeout(() => {
        setCopiedId((current) => (current === url.id ? null : current))
      }, 2000)
    }
    onCopyFeedback?.(ok, fullUrl)
  }

  return (
    <>
      <div className="url-table-wrapper">
        <table className="url-table">
          <thead>
            <tr>
              <th>Original URL</th>
              <th>Short URL</th>
              <th>Created</th>
              <th>Expires</th>
              {showActions && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {urls.map((url) => {
              const fullShortUrl = getFullShortUrl(url)
              const expired = isUrlExpired(url.expiresAt)
              const isCopied = copiedId === url.id

              return (
                <tr key={url.id}>
                  <td className="url-cell-original">
                    <a
                      href={url.originalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="url-original-link"
                      title={url.originalUrl}
                    >
                      {url.originalUrl}
                    </a>
                  </td>
                  <td>
                    <div className="url-short-group">
                      <a
                        href={fullShortUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="url-short-text"
                        title={`Open ${fullShortUrl}`}
                      >
                        {fullShortUrl}
                      </a>
                      <button
                        type="button"
                        className={`icon-action-btn${isCopied ? ' is-copied' : ''}`}
                        onClick={() => handleCopy(url)}
                        aria-label={`Copy short URL ${fullShortUrl}`}
                        title={isCopied ? 'Copied!' : 'Copy short URL'}
                      >
                        {isCopied ? <Check size={15} /> : <Copy size={15} />}
                      </button>
                    </div>
                  </td>
                  <td>
                    <span className="url-date">{formatDateTime(url.createdAt)}</span>
                  </td>
                  <td>
                    <span className="url-date">
                      {formatDateTime(url.expiresAt)}
                      {expired ? (
                        <span className="url-badge url-badge-expired">Expired</span>
                      ) : (
                        <span className="url-badge url-badge-active">Active</span>
                      )}
                    </span>
                  </td>
                  {showActions && (
                    <td>
                      <div className="url-actions">
                        {onEdit && (
                          <button
                            type="button"
                            className="icon-action-btn"
                            onClick={() => onEdit(url)}
                            aria-label={`Edit URL ${url.shortCode}`}
                            title="Edit URL"
                          >
                            <Pencil size={15} />
                          </button>
                        )}
                        {onDelete && (
                          <button
                            type="button"
                            className="icon-action-btn is-danger"
                            onClick={() => onDelete(url)}
                            aria-label={`Delete URL ${url.shortCode}`}
                            title="Delete URL"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="url-mobile-list">
        {urls.map((url) => {
          const fullShortUrl = getFullShortUrl(url)
          const expired = isUrlExpired(url.expiresAt)
          const isCopied = copiedId === url.id

          return (
            <article key={url.id} className="url-mobile-card">
              <div className="url-mobile-row">
                <span className="url-mobile-label">Original URL</span>
                <a
                  href={url.originalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="url-original-link"
                  title={url.originalUrl}
                >
                  {url.originalUrl}
                </a>
              </div>

              <div className="url-mobile-row">
                <span className="url-mobile-label">Short URL</span>
                <div className="url-short-group">
                  <a
                    href={fullShortUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="url-short-text"
                    title={`Open ${fullShortUrl}`}
                  >
                    {fullShortUrl}
                  </a>
                  <button
                    type="button"
                    className={`icon-action-btn${isCopied ? ' is-copied' : ''}`}
                    onClick={() => handleCopy(url)}
                    aria-label={`Copy short URL ${fullShortUrl}`}
                  >
                    {isCopied ? <Check size={15} /> : <Copy size={15} />}
                  </button>
                </div>
              </div>

              <div className="url-mobile-dates">
                <div className="url-mobile-row">
                  <span className="url-mobile-label">Created</span>
                  <span className="url-date">{formatDateTime(url.createdAt)}</span>
                </div>
                <div className="url-mobile-row">
                  <span className="url-mobile-label">Expires</span>
                  <span className="url-date">
                    {formatDateTime(url.expiresAt)}
                    {expired ? (
                      <span className="url-badge url-badge-expired">Expired</span>
                    ) : (
                      <span className="url-badge url-badge-active">Active</span>
                    )}
                  </span>
                </div>
              </div>

              {showActions && (onEdit || onDelete) && (
                <div className="url-mobile-actions">
                  {onEdit && (
                    <button
                      type="button"
                      className="icon-action-btn"
                      onClick={() => onEdit(url)}
                      aria-label={`Edit URL ${url.shortCode}`}
                    >
                      <Pencil size={15} />
                    </button>
                  )}
                  {onDelete && (
                    <button
                      type="button"
                      className="icon-action-btn is-danger"
                      onClick={() => onDelete(url)}
                      aria-label={`Delete URL ${url.shortCode}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              )}
            </article>
          )
        })}
      </div>
    </>
  )
}
