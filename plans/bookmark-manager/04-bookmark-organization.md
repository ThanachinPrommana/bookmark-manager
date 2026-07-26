---
status: todo
mode: afk
---

# Phase 4: Bookmark Organization

**User stories**: 
- 6. As a user, I want my bookmarks to become "Uncategorized" when their parent collection is deleted, so that I don't lose the links themselves.
- 8. As a user, I want to assign a bookmark to a collection, so that it is categorized.
- 10. As a user, I want to filter my bookmarks by a specific collection (or find uncategorized ones), so that I can find specific links faster.

## What to build

Connect the Bookmarks and Collections models. Allow users to assign bookmarks to specific collections. Implement the specific database behavior that nullifies the `collectionId` on a bookmark when its parent collection is deleted, rather than cascading the delete. Update the UI to support filtering and assignment.

## Acceptance criteria

- [ ] Prisma schema defines the relationship between `Bookmark` and `Collection` with `SetNull` on delete.
- [ ] Backend API supports filtering bookmarks by `collectionId`.
- [ ] Deleting a collection turns its bookmarks into "Uncategorized" instead of deleting them.
- [ ] Frontend UI allows selecting a collection when creating/editing a bookmark.
- [ ] Frontend UI allows filtering the bookmark view by clicking on a collection (or viewing uncategorized).
