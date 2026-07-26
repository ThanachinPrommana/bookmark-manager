---
status: done
mode: afk
---

# Phase 3: Bookmarks Core

**User stories**: 
- 7. As a user, I want to add a bookmark with a URL and title, so that I can save a link for later.
- 9. As a user, I want to view all my bookmarks, so that I can find what I saved.
- 11. As a user, I want to be absolutely certain that no other user can access or discover my bookmarks or collections, so that my personal data remains completely private.

## What to build

Implement the core Bookmark functionality end-to-end, treating them as uncategorized for now. Define the schema, build the API to add and list bookmarks, and wire up the frontend to display a list of all saved bookmarks. Continue enforcing the strict privacy invariant for bookmarks.

## Acceptance criteria

- [x] Prisma schema includes `Bookmark` model (without collection linkage enforced yet, or nullable).
- [x] Backend API supports creating and listing bookmarks.
- [x] Backend enforces `ownerId` filtering for all bookmark queries.
- [x] Frontend UI allows users to add a new bookmark and view the list of all their bookmarks.
- [x] E2E privacy tests are extended to ensure Bookmarks are also strictly isolated between users.
