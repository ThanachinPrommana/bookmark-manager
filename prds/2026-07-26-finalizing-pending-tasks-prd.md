## Problem Statement

The current implementation of the BBL Bookmark Manager MVP successfully covers basic CRUD operations but is missing a few critical requirements outlined in the initial specification. Specifically, the system lacks automated tests to verify the security claims (like IDOR prevention). The frontend currently renders everything on a single root page rather than utilizing distinct routing. Furthermore, a vulnerability exists where a user could potentially assign a bookmark to another user's collection, and the data schema is missing a highly useful `notes` field for context. The project also lacks infrastructure for CI/CD and containerization which are expected for a production-ready application.

## Solution

We will finalize the pending tasks by applying targeted fixes and enhancements across the stack. We will introduce an application-level IDOR check when assigning collections to ensure absolute data privacy. We will add a `notes` field to the `Bookmark` schema and propagate it through the API to the UI. We will refactor the frontend to use React Router, separating the UI into `/collections` and `/bookmarks`. We will implement a robust E2E testing suite in NestJS to automatically verify our security constraints. Finally, we will containerize the app with Docker and set up a GitHub Actions CI pipeline.

## User Stories

1. As a user, I want to add optional notes to my bookmarks, so that I can remember why I saved a specific URL or what part of the page was important.
2. As a user, I want to navigate between my collections and my bookmarks using distinct URLs (`/collections` and `/bookmarks`), so that I can easily bookmark the app's pages or use browser navigation history effectively.
3. As a user, I want the system to automatically redirect me from the home page (`/`) to the collections page, so that I can see my high-level categorization immediately upon logging in.
4. As a security-conscious user, I want the system to definitively block any attempts to view or modify my bookmarks and collections by unauthorized users, so that my private data remains private.
5. As a developer, I want an automated E2E test suite, so that I can mathematically prove the system is secure against IDOR and unauthorized access without manual testing.
6. As a developer, I want a Dockerfile and docker-compose setup, so that I can easily spin up the entire stack locally without installing global dependencies.
7. As a developer, I want a CI/CD pipeline, so that every push is automatically linted and tested for regressions.

## Implementation Decisions

- **Schema Changes:** Add an optional `notes` field (`String?`) to the `Bookmark` Prisma model.
- **Security / API Contracts:** The `POST /bookmarks` and `PUT /bookmarks/:id` endpoints will enforce an application-level IDOR check. Before assigning a `collectionId` to a bookmark, the `BookmarksService` will fetch the target collection and assert that `collection.ownerId === request.user.ownerId`. If it doesn't match, it will throw a `ForbiddenException`.
- **Frontend Architecture:** Introduce `react-router-dom@6` to manage client-side routing.
- **UI Updates:** Update the bookmark creation and edit forms to include a textarea for the `notes` field.
- **Infrastructure:** Use multi-stage Dockerfiles for both frontend (Nginx) and backend (Node alpine) to minimize image size. Use GitHub Actions for the CI pipeline.

## Testing Decisions

- **Philosophy:** E2E tests should focus on external behavior and API contracts rather than implementation details. They must emulate real HTTP requests using Supertest.
- **Modules Tested:** The `Bookmarks` and `Collections` modules will be tested extensively for authorization and IDOR.
- **Specific Tests to Write:**
  - Verify that unauthenticated requests are rejected with a 401 Unauthorized.
  - Verify that a user cannot read another user's resources (expect 404 Not Found to obscure existence).
  - Verify that a user cannot delete another user's resources (expect 404).
  - Verify that a user cannot assign a bookmark to a collection they do not own (expect 403 Forbidden).

## Out of Scope

- A dedicated `/all` page combining collections and bookmarks visually.
- Full-text search functionality across bookmarks and notes.
- Sharing collections with other users.

## Further Notes

- This PRD finalizes the MVP scope of the BBL take-home test requirements. The decisions made here heavily prioritize security and absolute privacy over feature bloat.
