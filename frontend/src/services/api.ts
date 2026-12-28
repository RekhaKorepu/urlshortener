import type { ApiErrorResponse } from '../types/auth.types'

const TOKEN_STORAGE_KEY = 'linkly_access_token'
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '/api'

export class ApiError extends Error {
  readonly status: number
  readonly error: string
  readonly fieldErrors?: Record<string, string>

  constructor(payload: ApiErrorResponse) {
    super(payload.message || 'An unexpected error occurred')
    this.name = 'ApiError'
    this.status = payload.status
    this.error = payload.error
    this.fieldErrors = payload.fieldErrors
  }
}

type UnauthorizedHandler = () => void
let onUnauthorized: UnauthorizedHandler | null = null

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  onUnauthorized = handler
}

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

export function setStoredToken(token: string): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, token)
}

export function clearStoredToken(): void {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
  } catch {
    // Ignore storage removal errors in restricted environments
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown
  auth?: boolean
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, auth = true, headers: customHeaders, ...rest } = options
  const headers = new Headers(customHeaders)

  if (body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  if (auth) {
    const token = getStoredToken()
    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    }
  }

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...rest,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError({
      status: 0,
      error: 'Network Error',
      message: 'Unable to reach the server. Please verify the backend is running.',
    })
  }

  if (response.status === 204) {
    return undefined as T
  }

  const contentType = response.headers.get('content-type') ?? ''
  const isJson = contentType.includes('application/json')

  let data: unknown = null
  if (isJson) {
    try {
      data = await response.json()
    } catch {
      data = null
    }
  }

  if (!response.ok) {
    const errorPayload = data as Partial<ApiErrorResponse> | null
    const apiError = new ApiError({
      status: errorPayload?.status ?? response.status,
      error: errorPayload?.error ?? (response.statusText || 'Request Failed'),
      message:
        errorPayload?.message ??
        (response.status === 401
          ? 'Your session has expired. Please sign in again.'
          : response.status === 403
            ? 'You do not have permission to perform this action.'
            : response.status === 404
              ? 'The requested resource was not found.'
              : 'Request could not be completed.'),
      fieldErrors: errorPayload?.fieldErrors,
    })

    if (response.status === 401 && auth && onUnauthorized) {
      onUnauthorized()
    }

    throw apiError
  }

  return data as T
}
