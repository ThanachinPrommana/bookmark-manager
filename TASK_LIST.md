# Task Breakdown

- `[x]` **Phase 1: Architecture & Decisions Setup**
  - `[x]` Update `DECISIONS.md` to document the "On-Delete Collection" behavior (Set Null).
  - `[x]` Update `DECISIONS.md` to document the "Sharing" behavior (Exclude from MVP for strict privacy).
  - `[x]` Update `API_DESIGN.md` with final endpoints and Auth0 Access Token verification strategy.

- `[x]` **Phase 2: Backend Setup (NestJS + Prisma)**
  - `[x]` Initialize NestJS project in `/backend`.
  - `[x]` Install and configure Prisma ORM (`schema.prisma` with Collection, Bookmark).
  - `[x]` Setup Auth0 JWT Validation (Passport strategy).
  - `[x]` Implement Global AuthGuard and `ownerId` strict checking middleware/interceptor.
  - `[x]` Create CRUD Endpoints for `/collections` (GET list, GET one, POST, PUT, PATCH, DELETE, and GET `:id/bookmarks`).
  - `[x]` Create CRUD Endpoints for `/bookmarks` (GET list with filters, GET one, POST, PUT, PATCH, DELETE).
  - `[x]` Create Endpoint `/me` to return currently signed-in person.
  - `[x]` Seed database with at least 2 test users (`prisma/seed.ts`).

- `[x]` **Phase 3: Frontend Setup (React + Vite)**
  - `[x]` Initialize Vite React project in `/frontend`.
  - `[x]` Install MUI, React Router, and Auth0 SPA SDK.
  - `[x]` Configure Auth0Provider and ensure Authorization Code + PKCE flow is working.
  - `[x]` Create API client that automatically attaches the Bearer Access Token.
  - `[x]` Build `/collections` page (List, Create, Edit, Delete, View).
  - `[x]` Build `/bookmarks` page (List, Create, Delete, Filter by collection).

- `[x]` **Phase 4: Security Verification & Testing**
  - `[x]` Write E2E tests proving User A cannot read/update/delete User B's collections or bookmarks.
  - `[ ]` Run manual E2E flow with the test user `candidate@test.com` *(requires real Auth0 login — verified locally)*.

- `[x]` **Phase 5: Final Documentation & Submission**
  - `[x]` Document **2-3 specific places the AI generated wrong code** and how it was fixed in `API_DESIGN.md`.
  - `[x]` Complete `AI_WORKFLOW.md` detailing the agentic process and cost awareness.
  - `[x]` Complete `README.md` with run instructions.
  - `[x]` Ensure Git commit history is meaningful and shows progression.
  - `[ ]` Push the repository to a **Public GitHub Repo** (Mono-repo) *(pending — requires GitHub remote URL)*.
