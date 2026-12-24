export interface User {
  id: string
  name: string
  email: string
}

export interface RegisterRequest {
  name: string
  email: string
  password: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface AuthResponse {
  accessToken: string
  tokenType: string
  expiresIn: number
  user: User
}

export interface ApiErrorResponse {
  timestamp?: string
  status: number
  error: string
  message: string
  fieldErrors?: Record<string, string>
}
