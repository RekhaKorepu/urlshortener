import type {
  CreateUrlRequest,
  ShortenedUrl,
  UpdateUrlRequest,
} from '../types/url.types'
import { apiRequest } from './api'

/**
 * URL management API service.
 * Expects the backend REST contract under /api/urls (proxied via Vite):
 *  - POST   /api/urls      -> ShortenedUrl
 *  - GET    /api/urls      -> ShortenedUrl[]
 *  - GET    /api/urls/{id} -> ShortenedUrl
 *  - PUT    /api/urls/{id} -> ShortenedUrl
 *  - DELETE /api/urls/{id} -> 204 No Content
 */
export const urlService = {
  createUrl(payload: CreateUrlRequest): Promise<ShortenedUrl> {
    return apiRequest<ShortenedUrl>('/urls', {
      method: 'POST',
      body: payload,
      auth: true,
    })
  },

  getAllUrls(): Promise<ShortenedUrl[]> {
    return apiRequest<ShortenedUrl[]>('/urls', {
      method: 'GET',
      auth: true,
    })
  },

  getUrlById(id: string): Promise<ShortenedUrl> {
    return apiRequest<ShortenedUrl>(`/urls/${encodeURIComponent(id)}`, {
      method: 'GET',
      auth: true,
    })
  },

  updateUrl(id: string, payload: UpdateUrlRequest): Promise<ShortenedUrl> {
    return apiRequest<ShortenedUrl>(`/urls/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: payload,
      auth: true,
    })
  },

  deleteUrl(id: string): Promise<void> {
    return apiRequest<void>(`/urls/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      auth: true,
    })
  },
}
