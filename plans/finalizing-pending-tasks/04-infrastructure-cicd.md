---
status: done
mode: afk
---

# Phase 4: Infrastructure & CI/CD Setup

**User stories**: 6, 7

## What to build

Create multi-stage Dockerfiles for the backend (Node Alpine) and frontend (Nginx), alongside a `docker-compose.yml` for local instantiation. Set up a GitHub Actions workflow for automated linting and testing.

## Acceptance criteria

- [x] `Dockerfile` for the backend uses a multi-stage Node Alpine build.
- [x] `Dockerfile` for the frontend uses a multi-stage Nginx build.
- [x] `docker-compose.yml` successfully spins up both services (and a DB if applicable).
- [x] A `.github/workflows/ci.yml` is created to run linting and tests automatically.
