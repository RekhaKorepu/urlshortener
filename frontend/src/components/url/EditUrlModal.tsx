import { CalendarClock, Link2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { ApiError } from '../../services/api'
import type { ShortenedUrl, UpdateUrlRequest, UrlFormErrors } from '../../types/url.types'
import {
  getMinDateTimeLocal,
  toBackendDateTime,
  toDateTimeLocalValue,
  validateUrlForm,
} from '../../utils/urlUtils'
import { Alert } from '../common/Alert'
import { Button } from '../common/Button'
import { Input } from '../common/Input'
import { Modal } from '../common/Modal'

interface EditUrlModalProps {
  url: ShortenedUrl | null
  onClose: () => void
  onSave: (id: string, payload: UpdateUrlRequest) => Promise<void>
}

interface EditUrlFormProps {
  url: ShortenedUrl
  onClose: () => void
  onSave: (id: string, payload: UpdateUrlRequest) => Promise<void>
}

function EditUrlForm({ url, onClose, onSave }: EditUrlFormProps) {
  const [originalUrl, setOriginalUrl] = useState(url.originalUrl)
  const [expiresAt, setExpiresAt] = useState(toDateTimeLocalValue(url.expiresAt))
  const [fieldErrors, setFieldErrors] = useState<UrlFormErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (saving) return
    setFormError(null)

    const errors = validateUrlForm(originalUrl, expiresAt)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) {
      return
    }

    setSaving(true)
    try {
      await onSave(url.id, {
        originalUrl: originalUrl.trim(),
        expiresAt: toBackendDateTime(expiresAt),
      })
      onClose()
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fieldErrors) {
          setFieldErrors(err.fieldErrors)
        }
        setFormError(err.message)
      } else {
        setFormError('Unable to update URL right now. Please try again.')
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="url-form" onSubmit={handleSubmit} noValidate>
      <div className="url-result-card">
        <div className="url-result-info">
          <span className="url-result-label">Short Code</span>
          <span className="url-result-link">{url.shortCode}</span>
        </div>
      </div>

      {formError && (
        <Alert variant="error" onDismiss={() => setFormError(null)}>
          {formError}
        </Alert>
      )}

      <Input
        label="Original URL"
        type="url"
        name="editOriginalUrl"
        value={originalUrl}
        onChange={(e) => {
          setOriginalUrl(e.target.value)
          if (fieldErrors.originalUrl) {
            setFieldErrors((prev) => ({ ...prev, originalUrl: undefined }))
          }
        }}
        error={fieldErrors.originalUrl}
        icon={<Link2 size={16} />}
        disabled={saving}
        required
      />

      <Input
        label="Expiration Date (Optional)"
        type="datetime-local"
        name="editExpiresAt"
        min={getMinDateTimeLocal()}
        value={expiresAt}
        onChange={(e) => {
          setExpiresAt(e.target.value)
          if (fieldErrors.expiresAt) {
            setFieldErrors((prev) => ({ ...prev, expiresAt: undefined }))
          }
        }}
        error={fieldErrors.expiresAt}
        hint="Leave blank for no expiration."
        icon={<CalendarClock size={16} />}
        disabled={saving}
      />

      <div className="url-form-actions-row">
        <Button variant="secondary" onClick={onClose} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" loading={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </form>
  )
}

export function EditUrlModal({ url, onClose, onSave }: EditUrlModalProps) {
  return (
    <Modal isOpen={Boolean(url)} title="Edit Shortened URL" onClose={onClose}>
      {url && <EditUrlForm key={url.id} url={url} onClose={onClose} onSave={onSave} />}
    </Modal>
  )
}
