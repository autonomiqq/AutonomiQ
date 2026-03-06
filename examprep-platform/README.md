# Examprep Platform Monorepo

A production-ready monorepo for the Examprep Platform.

## Tech Stack
- **Frontend**: Next.js 14 (App Router, Tailwind CSS, TypeScript)
- **Exam Engine**: Express Microservice (TypeScript)
- **Database**: Supabase (PostgreSQL)
- **Reverse Proxy**: Nginx
- **Containerization**: Docker & Docker Compose
- **CI/CD**: GitHub Actions

## Project Structure
```
examprep-platform/
├── frontend/          # Next.js App
├── exam-engine/       # Express Microservice
├── nginx/             # Reverse Proxy Config
├── .github/           # CI/CD Workflows
└── docker-compose.yml # Orchestration
```

## Setup Instructions

### Prerequisites
- Node.js 20+
- pnpm 9+
- Docker & Docker Compose

### Local Development
1. Clone the repository.
2. Install dependencies:
   ```bash
   pnpm install
   ```
3. Copy `.env.example` to `.env` in both `frontend/` and `exam-engine/` and fill in your keys.
4. Run all services in development mode:
   ```bash
   pnpm dev
   ```

### Docker Deployment
1. Build and start services:
   ```bash
   docker-compose up --build
   ```
2. Access the platform at `http://localhost`.
   - Frontend: `http://localhost`
   - Exam Engine API: `http://localhost/api/v1/exams`

## CI/CD
- **Lint & Test**: Runs on every PR and push to `main`.
- **Docker Build & Push**: Builds images and pushes to GHCR on merge to `main`.
- **Deploy**: Triggers on new release tags.
