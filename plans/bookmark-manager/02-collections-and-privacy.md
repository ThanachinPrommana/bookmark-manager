---
status: DONE
mode: afk
---

# Phase 2: Collections Core & Privacy Invariant

**User stories**: 
- 2. As a user, I want to create a collection, so that I can group related bookmarks.
- 3. As a user, I want to view all my collections, so that I can see how my bookmarks are organized.
- 4. As a user, I want to edit a collection's name, so that I can fix typos or repurpose the category.
- 5. As a user, I want to delete a collection, so that I can remove obsolete groupings.
- 11. As a user, I want to be absolutely certain that no other user can access or discover my bookmarks or collections, so that my personal data remains completely private.

## What to build

Implement the Collections feature end-to-end. This is the first slice where the strict privacy invariant is enforced. Set up the Prisma schema, build the REST API endpoints for Collections, and create the frontend UI to manage them. Crucially, implement E2E tests proving cross-tenant data access is blocked.

## Acceptance criteria

- `[x]` Prisma schema includes `Collection` model.
- `[x]` Backend API supports creating, viewing, editing, and deleting collections.
- `[x]` EVERY backend database query for collections strictly enforces `ownerId`.
- `[x]` Frontend UI allows users to view and manage their collections.
- `[x]` E2E tests are written and pass, explicitly proving that User A cannot access or modify User B's collections (returns 403/404).
