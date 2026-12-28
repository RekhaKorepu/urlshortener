import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import type { ReactNode } from 'react'
import './Alert.css'

export type AlertVariant = 'success' | 'error' | 'info'

interface AlertProps {
  variant: AlertVariant
  children: ReactNode
  onDismiss?: () => void
}

export function Alert({ variant, children, onDismiss }: AlertProps) {
  const Icon =
    variant === 'success'
      ? CheckCircle2
      : variant === 'error'
        ? AlertCircle
        : Info

  return (
    <div className={`alert alert-${variant}`} role={variant === 'error' ? 'alert' : 'status'}>
      <div className="alert-body">
        <Icon size={18} className="alert-icon" aria-hidden="true" />
        <div>{children}</div>
      </div>
      {onDismiss && (
        <button
          type="button"
          className="alert-dismiss-btn"
          onClick={onDismiss}
          aria-label="Dismiss notification"
        >
          <X size={15} />
        </button>
      )}
    </div>
  )
}
