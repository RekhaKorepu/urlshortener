import type {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  User,
} from '../types/auth.types'
import { apiRequest } from './api'

export const authService = {
  register(payload: RegisterRequest): Promise<User> {
    return apiRequest<User>('/auth/register', {
      method: 'POST',
      body: payload,
      auth: false,
    })
  },

  login(payload: LoginRequest): Promise<AuthResponse> {
    return apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: payload,
      auth: false,
    })
  },

  getCurrentUser(): Promise<User> {
    return apiRequest<User>('/auth/me', {
      method: 'GET',
      auth: true,
    })
  },
}
