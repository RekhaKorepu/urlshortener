import { CalendarClock, Check, Copy, ExternalLink, Link2, Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { ApiError } from '../../services/api'
import { urlService } from '../../services/urlService'
import type { ShortenedUrl, UrlFormErrors } from '../../types/url.types'
import {
  copyTextToClipboard,
  getFullShortUrl,
  getMinDateTimeLocal,
  toBackendDateTime,
  validateUrlForm,
} from '../../utils/urlUtils'
import { Alert } from '../common/Alert'
import { Button } from '../common/Button'
import { Input } from '../common/Input'
import './UrlForm.css'

interface UrlFormProps {
  compact?: boolean
  onCreated?: (created: ShortenedUrl) => void
}

export function UrlForm({ compact = false, onCreated }: UrlFormProps) {
  const [originalUrl, setOriginalUrl] = useState('')
  const [expiresAt, setExpiresAt] = useState('')
  const [fieldErrors, setFieldErrors] = useState<UrlFormErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [createdUrl, setCreatedUrl] = useState<ShortenedUrl | null>(null)
  const [copied, setCopied] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    setFormError(null)
    setSuccessMessage(null)
    setCopied(false)

    const errors = validateUrlForm(originalUrl, expiresAt)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) {
      return
    }

    setSubmitting(true)
    try {
      const created = await urlService.createUrl({
        originalUrl: originalUrl.trim(),
        expiresAt: toBackendDateTime(expiresAt),
      })

      setCreatedUrl(created)
      setOriginalUrl('')
      setExpiresAt('')
      setFieldErrors({})
      setSuccessMessage('Short URL created successfully.')
      onCreated?.(created)
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fieldErrors) {
          setFieldErrors(err.fieldErrors)
        }
        setFormError(err.message)
      } else {
        setFormError('Unable to create short URL right now. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleCopy = async () => {
    if (!createdUrl) return
    const fullUrl = getFullShortUrl(createdUrl)
    const ok = await copyTextToClipboard(fullUrl)
    if (ok) {
      setCopied(true)
      setFormError(null)
      setSuccessMessage('Short URL copied to clipboard.')
      setTimeout(() => setCopied(false), 2000)
    } else {
      setFormError('Could not copy automatically. Please copy the URL manually.')
    }
  }

  return (
    <form className="url-form" onSubmit={handleSubmit} noValidate>
      {successMessage && (
        <Alert variant="success" onDismiss={() => setSuccessMessage(null)}>
          {successMessage}
        </Alert>
      )}
      {formError && (
        <Alert variant="error" onDismiss={() => setFormError(null)}>
          {formError}
        </Alert>
      )}

      <div className={`url-form-grid${compact ? ' compact' : ''}`}>
        <Input
          label="Original URL"
          type="url"
          name="originalUrl"
          placeholder="https://example.com/very/long/path"
          value={originalUrl}
          onChange={(e) => {
            setOriginalUrl(e.target.value)
            if (fieldErrors.originalUrl) {
              setFieldErrors((prev) => ({ ...prev, originalUrl: undefined }))
            }
          }}
          error={fieldErrors.originalUrl}
          icon={<Link2 size={16} />}
          disabled={submitting}
          required
        />

        <Input
          label="Expiration Date (Optional)"
          type="datetime-local"
          name="expiresAt"
          min={getMinDateTimeLocal()}
          value={expiresAt}
          onChange={(e) => {
            setExpiresAt(e.target.value)
            if (fieldErrors.expiresAt) {
              setFieldErrors((prev) => ({ ...prev, expiresAt: undefined }))
            }
          }}
          error={fieldErrors.expiresAt}
          icon={<CalendarClock size={16} />}
          disabled={submitting}
        />

        {!compact && (
          <div className="url-form-submit">
            <Button type="submit" loading={submitting}>
              {!submitting && <Plus size={16} aria-hidden="true" />}
              {submitting ? 'Shortening...' : 'Shorten URL'}
            </Button>
          </div>
        )}
      </div>

      {compact && (
        <div className="url-form-actions-row">
          <Button type="submit" loading={submitting}>
            {!submitting && <Plus size={16} aria-hidden="true" />}
            {submitting ? 'Shortening...' : 'Create Short Link'}
          </Button>
        </div>
      )}

      {createdUrl && (
        <div className="url-result-card" role="status" aria-live="polite">
          <div className="url-result-info">
            <span className="url-result-label">Generated Short URL</span>
            <a
              href={getFullShortUrl(createdUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="url-result-link"
            >
              {getFullShortUrl(createdUrl)}
            </a>
          </div>
          <div className="url-result-actions">
            <a
              href={getFullShortUrl(createdUrl)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="ghost" aria-label="Open short URL in new tab">
                <ExternalLink size={16} aria-hidden="true" />
                Open
              </Button>
            </a>
            <Button variant="secondary" onClick={handleCopy}>
              {copied ? (
                <>
                  <Check size={16} aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy size={16} aria-hidden="true" />
                  Copy URL
                </>
              )}
            </Button>
          </div>
        </div>
      )}
    </form>
  )
}
