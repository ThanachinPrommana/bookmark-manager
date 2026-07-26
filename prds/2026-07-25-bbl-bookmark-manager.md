# Product Requirements Document: BBL Bookmark Manager

## Problem Statement

The user needs a personal bookmark manager where they can save links and organize them into collections. The core problem is ensuring absolute data privacy: there is no public content, no shared feed, and under no circumstances can one user see, edit, or learn of the existence of another user's data.

## Solution

A full-stack application (NestJS backend, React/Vite frontend) that integrates with Auth0 for OIDC authentication. The system will rigorously enforce privacy by extracting the authenticated user's ID (`sub`) from the Auth0 Access Token and injecting it into every database query, ensuring users can only interact with their own data. 

## User Stories

1. As a user, I want to log in using my Auth0 credentials, so that my identity is verified securely.
2. As a user, I want to create a collection, so that I can group related bookmarks.
3. As a user, I want to view all my collections, so that I can see how my bookmarks are organized.
4. As a user, I want to edit a collection's name, so that I can fix typos or repurpose the category.
5. As a user, I want to delete a collection, so that I can remove obsolete groupings.
6. As a user, I want my bookmarks to become "Uncategorized" when their parent collection is deleted, so that I don't lose the links themselves.
7. As a user, I want to add a bookmark with a URL and title, so that I can save a link for later.
8. As a user, I want to assign a bookmark to a collection, so that it is categorized.
9. As a user, I want to view all my bookmarks, so that I can find what I saved.
10. As a user, I want to filter my bookmarks by a specific collection (or find uncategorized ones), so that I can find specific links faster.
11. As a user, I want to be absolutely certain that no other user can access or discover my bookmarks or collections, so that my personal data remains completely private.

## Implementation Decisions

- **Architecture:** The application will be split into a NestJS backend and a React (Vite) frontend.
- **Authentication Flow:** We will use the Authorization Code flow with PKCE (S256).
- **API Credential:** The backend API will accept the Auth0 **Access Token** as the Bearer credential.
- **Token Validation:** A global AuthGuard in NestJS will validate the token signature using a cached JWKS from Auth0 (via `jwks-rsa`) to avoid performance bottlenecks.
- **Data Persistence:** Database access will be managed via Prisma ORM using SQLite (for ease of local testing).
- **Schema Design:** 
  - `Collection`: `id`, `name`, `ownerId`, `createdAt`, `updatedAt`
  - `Bookmark`: `id`, `url`, `title`, `notes?`, `collectionId?`, `ownerId`, `createdAt`, `updatedAt`
- **On-Delete Behavior:** Deleting a `Collection` will trigger a `SetNull` action on associated bookmarks' foreign keys, turning them into "Uncategorized Bookmarks" rather than destroying them.
- **Privacy Invariant:** A strict privacy rule requires that all Prisma data queries (find, update, delete) must include a strict `where: { ownerId: req.user.ownerId }` clause.

## Testing Decisions

- **Focus:** Tests must focus on external behavior, particularly security boundaries and data access invariants.
- **Modules to be tested:** `AuthGuard`, `CollectionsService`, `BookmarksService`, and the E2E API layer.
- **Privacy Verification:** E2E tests MUST be written to prove the core invariant. The tests will simulate User A attempting to request (GET/PUT/DELETE) `/collections` or `/bookmarks` belonging to User B. The tests must assert that the API successfully blocks this (returning 403 or 404).

## Out of Scope

- Sharing collections or bookmarks with other users (explicitly excluded to guarantee strict data privacy for the MVP).
- Complex Role-Based Access Control (RBAC) mapping tables.
- Full-text search across titles and notes (Bonus feature).
- A specialized `/all` page view showing collections and nested bookmarks side-by-side (Bonus feature).
- Dockerization and CI/CD pipelines (Bonus features, deferred).

## Submission Requirements (Phase 5)

As part of the BBL take-home exercise, the following administrative and documentation tasks must be completed alongside the product implementation:
- **AI Workflow Reflection:** Complete `AI_WORKFLOW.md` detailing the agentic process, cost/token awareness, and what the AI did well or poorly.
- **Mistake Tracking:** Explicitly document 2-3 specific places where the AI generated incorrect code in `API_DESIGN.md` and explain how it was corrected.
- **Execution Instructions:** Complete `README.md` with setup/run instructions and a summary of completed vs. skipped features.
- **Commit History:** Ensure the Git commit history is messy but meaningful, showing progression, scaffolding, and bug fixes rather than a single massive commit.
- **Code Repository:** Push the final mono-repo to a Public GitHub Repository.

## Further Notes

This PRD is heavily informed by the take-home test rubric, which prioritizes the judgment layer (verification, process, security, and architectural decisions) over raw feature velocity. Any changes to the API contract must respect the strict privacy invariant.
