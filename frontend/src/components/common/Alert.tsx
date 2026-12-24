import { AlertCircle, CheckCircle2, Info } from 'lucide-react'
import type { ReactNode } from 'react'
import './Alert.css'

export type AlertVariant = 'success' | 'error' | 'info'

interface AlertProps {
  variant: AlertVariant
  children: ReactNode
}

export function Alert({ variant, children }: AlertProps) {
  const Icon =
    variant === 'success'
      ? CheckCircle2
      : variant === 'error'
        ? AlertCircle
        : Info

  return (
    <div className={`alert alert-${variant}`} role={variant === 'error' ? 'alert' : 'status'}>
      <Icon size={18} className="alert-icon" aria-hidden="true" />
      <div>{children}</div>
    </div>
  )
}
