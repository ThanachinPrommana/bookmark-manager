---
status: done
mode: afk
---

# Phase 3: Frontend Routing Refactor

**User stories**: 2, 3

## What to build

Introduce `react-router-dom@6` to the frontend. Split the current single-page layout into distinct `/collections` and `/bookmarks` routes, and implement an automatic redirect from the root `/` to `/collections`.

## Acceptance criteria

- [x] `react-router-dom@6` is installed and configured in the frontend.
- [x] The app has a distinct `/collections` route showing the collections UI.
- [x] The app has a distinct `/bookmarks` route showing the bookmarks UI.
- [x] Visiting `/` automatically redirects to `/collections`.
- [x] Navigation works correctly without full page reloads.
