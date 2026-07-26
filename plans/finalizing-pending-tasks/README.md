---
status: done
---

# Plan: Finalizing Pending Tasks

> Source PRD: `prds/2026-07-26-finalizing-pending-tasks-prd.md`

## Architectural decisions

Durable decisions that apply across all phases:

- **Routes**: Distinct `/collections` and `/bookmarks` on frontend. Root `/` redirects to `/collections`.
- **Schema**: Add `notes` field (String, optional) to `Bookmark` model.
- **Security**: IDOR check on Bookmark module to verify target collection ownership matches request user's ownerId.
- **Infrastructure**: Multi-stage Dockerfiles (frontend=Nginx, backend=Node alpine), docker-compose, and GitHub Actions CI.

## Phases

1. [01-security-and-e2e.md](./01-security-and-e2e.md) — Security Enforcements & E2E Tests
2. [02-bookmark-notes.md](./02-bookmark-notes.md) — Bookmark Notes Feature
3. [03-frontend-routing.md](./03-frontend-routing.md) — Frontend Routing Refactor
4. [04-infrastructure-cicd.md](./04-infrastructure-cicd.md) — Infrastructure & CI/CD Setup
