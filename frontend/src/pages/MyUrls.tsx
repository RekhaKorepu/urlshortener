import { ArrowLeft, Link2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '../components/common/Button'
import { EmptyState } from '../components/common/EmptyState'

export function MyUrls() {
  return (
    <section className="card" aria-label="My URLs">
      <EmptyState
        icon={<Link2 size={22} />}
        title="URL Management Coming in the Next Milestone"
        description="The frontend service structure and types are prepared in src/services/urlService.ts and src/types/url.types.ts. Once the backend URL management controller is added, your shortened URLs will be listed and editable here."
        action={
          <Link to="/dashboard">
            <Button variant="secondary">
              <ArrowLeft size={16} aria-hidden="true" />
              Back to Dashboard
            </Button>
          </Link>
        }
      />
    </section>
  )
}
