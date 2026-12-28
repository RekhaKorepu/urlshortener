import { ArrowRight, Link2, Lock, Mail, ShieldCheck, User, Zap } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert } from '../components/common/Alert'
import { Button } from '../components/common/Button'
import { Input } from '../components/common/Input'
import { useAuth } from '../hooks/useAuth'
import { ApiError } from '../services/api'
import './AuthPages.css'

interface RegisterFieldErrors {
  name?: string
  email?: string
  password?: string
  confirmPassword?: string
}

export function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const validate = (): boolean => {
    const errors: RegisterFieldErrors = {}
    const trimmedName = name.trim()
    const trimmedEmail = email.trim()

    if (!trimmedName) {
      errors.name = 'Full name is required'
    } else if (trimmedName.length > 100) {
      errors.name = 'Name must not exceed 100 characters'
    }

    if (!trimmedEmail) {
      errors.email = 'Email address is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Enter a valid email address'
    } else if (trimmedEmail.length > 255) {
      errors.email = 'Email must not exceed 255 characters'
    }

    if (!password) {
      errors.password = 'Password is required'
    } else if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters'
    } else if (password.length > 72) {
      errors.password = 'Password must not exceed 72 characters'
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your password'
    } else if (confirmPassword !== password) {
      errors.confirmPassword = 'Passwords do not match'
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    setFormError(null)
    setSuccessMessage(null)

    if (!validate()) {
      return
    }

    setSubmitting(true)
    try {
      const createdUser = await register({
        name: name.trim(),
        email: email.trim(),
        password,
      })

      setSuccessMessage('Account created successfully. Redirecting to sign in...')
      setTimeout(() => {
        navigate('/login', {
          replace: true,
          state: {
            registeredEmail: createdUser.email,
            message: 'Your account has been created. Sign in to get started.',
          },
        })
      }, 900)
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fieldErrors) {
          setFieldErrors(err.fieldErrors)
        }
        setFormError(err.message)
      } else {
        setFormError('Unable to create account right now. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-brand-panel" aria-label="About Linkly">
        <Link to="/register" className="auth-brand-link">
          <span className="auth-brand-logo" aria-hidden="true">
            <Link2 size={21} />
          </span>
          <span>Linkly</span>
        </Link>

        <div className="auth-brand-copy">
          <h1>Create your Linkly workspace in seconds.</h1>
          <p>
            Manage your shortened links securely in one clean, focused
            dashboard.
          </p>

          <div className="auth-features">
            <div className="auth-feature-item">
              <span className="auth-feature-icon" aria-hidden="true">
                <ShieldCheck size={16} />
              </span>
              <span>BCrypt-hashed passwords and private ownership</span>
            </div>
            <div className="auth-feature-item">
              <span className="auth-feature-icon" aria-hidden="true">
                <Zap size={16} />
              </span>
              <span>Clean interface designed for everyday productivity</span>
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
            <h2>Create an account</h2>
            <p>Start managing your links with Linkly.</p>
          </div>

          {successMessage && <Alert variant="success">{successMessage}</Alert>}
          {formError && <Alert variant="error">{formError}</Alert>}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <Input
              label="Full Name"
              type="text"
              name="name"
              autoComplete="name"
              placeholder="Jane Doe"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (fieldErrors.name) {
                  setFieldErrors((prev) => ({ ...prev, name: undefined }))
                }
              }}
              error={fieldErrors.name}
              icon={<User size={16} />}
              disabled={submitting}
              required
            />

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
              autoComplete="new-password"
              placeholder="At least 8 characters"
              hint="Must be between 8 and 72 characters."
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

            <Input
              label="Confirm Password"
              type="password"
              name="confirmPassword"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value)
                if (fieldErrors.confirmPassword) {
                  setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }))
                }
              }}
              error={fieldErrors.confirmPassword}
              icon={<Lock size={16} />}
              disabled={submitting}
              required
            />

            <Button type="submit" fullWidth loading={submitting}>
              {submitting ? 'Creating account...' : 'Create Account'}
              {!submitting && <ArrowRight size={16} aria-hidden="true" />}
            </Button>
          </form>

          <p className="auth-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </main>
    </div>
  )
}
