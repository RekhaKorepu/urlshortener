import { ArrowRight, Link2, Lock, Mail, ShieldCheck, Zap } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Alert } from '../components/common/Alert'
import { Button } from '../components/common/Button'
import { Input } from '../components/common/Input'
import { useAuth } from '../hooks/useAuth'
import { ApiError } from '../services/api'
import './AuthPages.css'

interface LocationState {
  registeredEmail?: string
  message?: string
}

interface LoginFieldErrors {
  email?: string
  password?: string
}

export function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const state = (location.state as LocationState | null) ?? null

  const [email, setEmail] = useState(state?.registeredEmail ?? '')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [successMessage] = useState<string | null>(state?.message ?? null)
  const [submitting, setSubmitting] = useState(false)

  const validate = (): boolean => {
    const errors: LoginFieldErrors = {}
    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      errors.email = 'Email address is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Enter a valid email address'
    }

    if (!password) {
      errors.password = 'Password is required'
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    setFormError(null)

    if (!validate()) {
      return
    }

    setSubmitting(true)
    try {
      await login({ email: email.trim(), password })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fieldErrors) {
          setFieldErrors(err.fieldErrors)
        }
        setFormError(err.message)
      } else {
        setFormError('Unable to sign in right now. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-brand-panel" aria-label="About Linkly">
        <Link to="/login" className="auth-brand-link">
          <span className="auth-brand-logo" aria-hidden="true">
            <Link2 size={21} />
          </span>
          <span>Linkly</span>
        </Link>

        <div className="auth-brand-copy">
          <h1>Shorten, organize, and manage links with confidence.</h1>
          <p>
            A clean, security-first URL Shortener &amp; Management Platform built
            for speed and simplicity.
          </p>

          <div className="auth-features">
            <div className="auth-feature-item">
              <span className="auth-feature-icon" aria-hidden="true">
                <ShieldCheck size={16} />
              </span>
              <span>Stateless JWT authentication with Spring Security</span>
            </div>
            <div className="auth-feature-item">
              <span className="auth-feature-icon" aria-hidden="true">
                <Zap size={16} />
              </span>
              <span>Fast, user-scoped link management workspace</span>
            </div>
          </div>
        </div>

        <p className="auth-brand-footer">
          Linkly – URL Shortener &amp; Management Platform
        </p>
      </section>

      <main className="auth-form-panel">
        <div className="auth-card">
          <div className="auth-mobile-brand">
            <span className="auth-mobile-logo" aria-hidden="true">
              <Link2 size={17} />
            </span>
            <span>Linkly</span>
          </div>

          <div className="auth-header">
            <h2>Welcome back</h2>
            <p>Sign in to your Linkly account to continue.</p>
          </div>

          {successMessage && <Alert variant="success">{successMessage}</Alert>}
          {formError && <Alert variant="error">{formError}</Alert>}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <Input
              label="Email Address"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: undefined }))
                }
              }}
              error={fieldErrors.email}
              icon={<Mail size={16} />}
              disabled={submitting}
              required
            />

            <Input
              label="Password"
              type="password"
              name="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }))
                }
              }}
              error={fieldErrors.password}
              icon={<Lock size={16} />}
              disabled={submitting}
              required
            />

            <Button type="submit" fullWidth loading={submitting}>
              {submitting ? 'Signing in...' : 'Sign In'}
              {!submitting && <ArrowRight size={16} aria-hidden="true" />}
            </Button>
          </form>

          <p className="auth-footer">
            Don&apos;t have an account? <Link to="/register">Create one</Link>
          </p>
        </div>
      </main>
    </div>
  )
}
