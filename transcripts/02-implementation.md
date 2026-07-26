# Transcript: Implementation Phases (Auth, Collections, Bookmarks)

**Sessions:** 
- Implementing Authentication and Project Setup
- Implementing Collections and Privacy
- Implementing Core Bookmark Functionality
- Implementing Bookmark Organization Phase

**Objective:** Write the core functionality of the BBL Bookmark Manager following the 4 implementation phases.

## User Request
The user systematically requested the AI to execute the plans created in the previous step, phase by phase.

## AI Actions & Collaboration

### Phase 1: Authentication and Project Setup
- Configured Auth0 for the React frontend and NestJS backend.
- Created `JwtAuthGuard` and `JwtStrategy` in NestJS using `jwks-rsa` to validate Auth0 tokens.
- Set up Prisma schema for SQLite database.
- Implemented user login/logout flow in React with `@auth0/auth0-react`.

### Phase 2: Collections and Privacy
- Generated REST APIs in NestJS (`/collections`) to Create, Read, Update, and Delete Collections.
- Enforced strict IDOR protection by ensuring every database query filters by `ownerId` (extracted from the JWT token).
- Built the UI in React using Material UI (MUI) to display, add, and manage collections.

### Phase 3 & 4: Bookmarks Core & Organization
- Extended Prisma schema with the `Bookmark` model, linked to `Collection` with a one-to-many relationship.
- Used `onDelete: SetNull` so that deleting a collection wouldn't cascade and delete the bookmarks inside it (making them "Uncategorized" instead).
- Created REST APIs (`/bookmarks`) supporting filtering by `collectionId`.
- Built the Bookmark list UI, Add Bookmark form, and Sidebar navigation to switch between different Collections and the "Uncategorized" view.

## Challenges Solved
- Ensuring seamless token passing between Frontend and Backend.
- Properly configuring Prisma's relations to meet the requirement that bookmarks outlive their parent collections.
