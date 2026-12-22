import { Link2 } from 'lucide-react'
import { BrowserRouter, Link } from 'react-router-dom'
import { AppRoutes } from './routes/AppRoutes'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <header className="app-header">
          <div className="container flex items-center justify-between">
            <Link to="/" className="app-brand">
              <Link2 size={22} className="app-brand-icon" aria-hidden="true" />
              <span>URL Shortener</span>
            </Link>
          </div>
        </header>

        <main className="app-main">
          <div className="container">
            <AppRoutes />
          </div>
        </main>

        <footer className="app-footer">
          <div className="container">URL Shortener — Foundation Setup</div>
        </footer>
      </div>
    </BrowserRouter>
  )
}

export default App
