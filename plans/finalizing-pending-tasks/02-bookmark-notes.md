---
status: done
mode: afk
---

# Phase 2: Bookmark Notes Feature

**User stories**: 1

## What to build

Add the optional `notes` field to the Prisma schema, update the backend API DTOs and services to handle it, and update the frontend React components to include a textarea for notes during creation and editing.

## Acceptance criteria

- [x] Prisma schema updated with `notes String?` on the `Bookmark` model.
- [x] Backend DTOs (`CreateBookmarkDto`, `UpdateBookmarkDto`) accept the `notes` field.
- [x] Frontend bookmark creation form includes a `notes` textarea.
- [x] Frontend bookmark edit form allows updating the `notes`.
- [x] Notes are displayed correctly on the frontend.
