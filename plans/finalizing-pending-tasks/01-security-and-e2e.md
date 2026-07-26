---
status: done
mode: afk
---

# Phase 1: Security Enforcements & E2E Tests

**User stories**: 4, 5

## What to build

Implement the application-level IDOR check in the backend when assigning a bookmark to a collection (reject if ownerId doesn't match). Create the Supertest-based E2E test suite in NestJS to prove the system rejects unauthorized access across both collections and bookmarks.

## Acceptance criteria

- [x] `POST /bookmarks` and `PUT /bookmarks/:id` verify target collection ownership before assigning `collectionId`.
- [x] Throws `403 Forbidden` if user attempts to assign bookmark to a collection they don't own.
- [x] E2E tests verify unauthenticated requests are rejected (401).
- [x] E2E tests verify cross-user data access is blocked (404/403).
