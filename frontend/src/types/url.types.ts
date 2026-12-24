/**
 * Placeholder types aligned with the backend ShortenedUrl entity.
 * Full URL management DTO integration will be added in the next milestone.
 */
export interface ShortenedUrl {
  id: string
  originalUrl: string
  shortCode: string
  shortUrl?: string
  createdAt: string
  expiresAt: string | null
}

export interface CreateUrlRequest {
  originalUrl: string
  expiresAt?: string | null
}
