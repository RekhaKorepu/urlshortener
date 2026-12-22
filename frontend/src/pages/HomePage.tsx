import { FolderTree, Layers, Server } from 'lucide-react'
import './HomePage.css'

export function HomePage() {
  return (
    <section className="home-page">
      <div className="home-hero">
        <h1>URL Shortener</h1>
        <p>
          Project foundation is configured with React, TypeScript, Vite, React
          Router, Lucide React, and standard CSS. Feature modules will be added
          in upcoming tasks.
        </p>
      </div>

      <div className="home-grid">
        <article className="card">
          <div className="home-card-header">
            <Layers size={20} aria-hidden="true" />
            <h2>Frontend Stack</h2>
          </div>
          <p className="home-card-text">
            React with TypeScript, Vite dev server on port <code>5173</code>,
            React Router, and plain CSS with design tokens.
          </p>
        </article>

        <article className="card">
          <div className="home-card-header">
            <Server size={20} aria-hidden="true" />
            <h2>Backend Proxy</h2>
          </div>
          <p className="home-card-text">
            Requests to <code>/api</code> are proxied to the Spring Boot server
            at <code>http://localhost:8080</code> during local development.
          </p>
        </article>

        <article className="card">
          <div className="home-card-header">
            <FolderTree size={20} aria-hidden="true" />
            <h2>Folder Structure</h2>
          </div>
          <p className="home-card-text">
            Organized into <code>components</code>, <code>pages</code>,{' '}
            <code>services</code>, <code>context</code>, <code>hooks</code>,{' '}
            <code>routes</code>, <code>types</code>, and <code>utils</code>.
          </p>
        </article>
      </div>
    </section>
  )
}
