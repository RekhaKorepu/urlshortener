/**
 * URL management types aligned with the backend ShortenedUrl entity
 * and the /api/urls REST contract.
 */
export interface ShortenedUrl {
  id: string
  originalUrl: string
  shortCode: string
  shortUrl?: string | null
  createdAt: string
  expiresAt: string | null
}

export interface CreateUrlRequest {
  originalUrl: string
  expiresAt?: string | null
}

export interface UpdateUrlRequest {
  originalUrl: string
  expiresAt?: string | null
}

export interface UrlFormErrors {
  originalUrl?: string
  expiresAt?: string
}
