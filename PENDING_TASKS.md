# Pending Tasks (Based on PDF Requirements)

This document tracks the missing requirements and areas for improvement identified during the review of the BBL take-home test submission against the original PDF spec.

## 🚨 1. Verification Harness (Automated Tests)
**Priority:** High (Worth 20 points in Rubric)
**Problem:** The submission lacks automated tests to prove the security claims (e.g., that `ownerId` filtering works and IDOR is prevented).
**Tasks:**
- [ ] Setup e2e testing environment for NestJS (using Jest/Supertest).
- [ ] Write test: "User cannot access another user's collection".
- [ ] Write test: "User cannot delete another user's bookmark".
- [ ] Write test: "Unauthenticated requests are rejected".
- [ ] Document in `README.md` how to run these tests.

## 🚨 2. Frontend Routing (Two Distinct Pages)
**Priority:** High (Explicit requirement in §3.2.5)
**Problem:** The frontend currently renders everything on a single root page (`/`). The spec requires two specific routes.
**Tasks:**
- [ ] Setup React Router routes in `App.tsx` for `/collections` and `/bookmarks`.
- [ ] Move the `CollectionList` logic to a dedicated `/collections` page.
- [ ] Move the `BookmarkList` logic to a dedicated `/bookmarks` page.
- [ ] Update navigation UI (e.g., a Sidebar or Navbar) to switch between these two pages.

## ⚠️ 3. Database Schema Completeness (`notes` field)
**Priority:** Medium
**Problem:** The `Bookmark` model in `schema.prisma` is missing the `notes?` field suggested by the spec, and no justification was provided.
**Tasks:**
- **Option A:** Add `notes String?` to the `Bookmark` model in `schema.prisma`, run migration, and update backend DTOs / frontend UI to support it.
- **Option B:** Add a clear justification in `DECISIONS.md` explaining why the `notes` field was deliberately excluded.

## 💡 4. Optional Bonuses (Optional but good for extra points)
**Priority:** Low
**Problem:** None of the optional bonuses (§3.4) have been implemented yet.
**Tasks (Choose any to implement):**
- [ ] **Dockerfile:** Containerise the backend, frontend, or both.
- [ ] **CI/CD:** Add a GitHub Actions pipeline (`.github/workflows`) to build and check the project on every push.
- [ ] **`/all` page:** Create a third frontend page showing collections together with the bookmarks inside them.
- [ ] **Full-text search:** Add a search bar to search across bookmark titles (and notes).
