# URL Shortener

A full-stack URL Shortener monorepo built with **Spring Boot** (Java 21) and **React** (TypeScript + Vite).

## Project Structure

```text
url-shortener/
├── backend/        # Spring Boot 4.2.1 REST API (Maven, Java 21, PostgreSQL)
├── frontend/       # React 19 + TypeScript + Vite + React Router + Plain CSS
├── docs/           # Project documentation
├── .gitignore      # Monorepo gitignore rules
└── README.md
```

## Prerequisites

- **Java 21** (JDK)
- **PostgreSQL** running locally on `localhost:5432`
- **Node.js** & **npm**

## Database Setup

Create the local PostgreSQL database:

```sql
CREATE DATABASE url_shortener_db;
```

Set the database password environment variable before starting the backend:

**PowerShell (Windows):**
```powershell
$env:DB_PASSWORD="your_postgres_password"
```

Optional environment variables (defaults shown):

| Variable | Default |
| --- | --- |
| `DB_URL` | `jdbc:postgresql://localhost:5432/url_shortener_db` |
| `DB_USERNAME` | `postgres` |
| `DB_PASSWORD` | *(required — no default)* |
| `SERVER_PORT` | `8080` |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` |

## Running the Backend

From the `backend/` directory:

```powershell
.\mvnw.cmd spring-boot:run
```

Build and package:

```powershell
.\mvnw.cmd clean package
```

The backend runs on `http://localhost:8080`.

## Running the Frontend

From the `frontend/` directory:

```powershell
npm install
npm run dev
```

Build for production:

```powershell
npm run build
```

The frontend runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:8080`.
