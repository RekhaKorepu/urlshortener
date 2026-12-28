import type { ShortenedUrl, UrlFormErrors } from '../types/url.types'

/**
 * Validates original URL and optional expiration date-time input.
 */
export function validateUrlForm(
  originalUrl: string,
  expiresAtInput: string,
): UrlFormErrors {
  const errors: UrlFormErrors = {}
  const trimmedUrl = originalUrl.trim()

  if (!trimmedUrl) {
    errors.originalUrl = 'Original URL is required.'
  } else {
    try {
      const parsed = new URL(trimmedUrl)
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        errors.originalUrl = 'URL must start with http:// or https://.'
      }
    } catch {
      errors.originalUrl = 'Enter a valid URL (e.g., https://example.com).'
    }
  }

  if (expiresAtInput) {
    const expiryDate = new Date(expiresAtInput)
    if (Number.isNaN(expiryDate.getTime())) {
      errors.expiresAt = 'Enter a valid expiration date and time.'
    } else if (expiryDate.getTime() <= Date.now()) {
      errors.expiresAt = 'Expiration date must be in the future.'
    }
  }

  return errors
}

/**
 * Normalizes a datetime-local value (YYYY-MM-DDTHH:mm) into an ISO-like
 * LocalDateTime string accepted by Spring Boot (YYYY-MM-DDTHH:mm:ss).
 */
export function toBackendDateTime(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  return trimmed.length === 16 ? `${trimmed}:00` : trimmed
}

/**
 * Converts a backend date-time string into datetime-local input format.
 */
export function toDateTimeLocalValue(value: string | null | undefined): string {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return value.slice(0, 16)
  }
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/**
 * Returns the minimum allowed datetime-local string (current local minute).
 */
export function getMinDateTimeLocal(): string {
  const now = new Date()
  now.setSeconds(0, 0)
  return toDateTimeLocalValue(now.toISOString())
}

/**
 * Builds the full short URL using the backend shortUrl when provided,
 * otherwise combining the current origin with the public /r/{shortCode} route.
 */
export function getFullShortUrl(url: Pick<ShortenedUrl, 'shortCode' | 'shortUrl'>): string {
  if (url.shortUrl && /^https?:\/\//i.test(url.shortUrl)) {
    return url.shortUrl
  }
  if (url.shortUrl && url.shortUrl.startsWith('/')) {
    return `${window.location.origin}${url.shortUrl}`
  }
  return `${window.location.origin}/r/${url.shortCode}`
}

/**
 * Formats an ISO date-time string consistently for display.
 */
export function formatDateTime(value: string | null | undefined): string {
  if (!value) return 'Never'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

/**
 * Returns true if the URL has an expiration date in the past.
 */
export function isUrlExpired(expiresAt: string | null | undefined): boolean {
  if (!expiresAt) return false
  const date = new Date(expiresAt)
  return !Number.isNaN(date.getTime()) && date.getTime() < Date.now()
}

/**
 * Copies text to clipboard using the Clipboard API with graceful error handling.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!navigator.clipboard || !navigator.clipboard.writeText) {
    return false
  }
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
