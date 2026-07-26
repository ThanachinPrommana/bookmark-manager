---
status: active
---

# Plan: BBL Bookmark Manager

> Source PRD: `prds/2026-07-25-bbl-bookmark-manager.md`

## Architectural decisions

Durable decisions that apply across all phases:

- **Architecture:** NestJS Backend + React (Vite) Frontend.
- **Authentication:** Auth0 OIDC (Authorization Code flow with PKCE S256). API expects Auth0 Access Token (Bearer) and validates via JWKS (`jwks-rsa`).
- **Database:** Prisma ORM with SQLite.
- **Privacy Invariant:** All queries (find, update, delete) MUST include `where: { ownerId: req.user.ownerId }`.
- **Key Models:**
  - `Collection` (id, name, ownerId, createdAt, updatedAt)
  - `Bookmark` (id, url, title, notes?, collectionId?, ownerId, createdAt, updatedAt)

## Phases

1. [01-auth-and-setup.md](./01-auth-and-setup.md) — Authentication & Initial Setup
2. [02-collections-and-privacy.md](./02-collections-and-privacy.md) — Collections Core & Privacy Invariant
3. [03-bookmarks-core.md](./03-bookmarks-core.md) — Bookmarks Core
4. [04-bookmark-organization.md](./04-bookmark-organization.md) — Bookmark Organization
5. [05-documentation.md](./05-documentation.md) — Documentation & Submission
