# Task Breakdown

- `[x]` **Phase 1: Architecture & Decisions Setup**
  - `[x]` Update `DECISIONS.md` to document the "On-Delete Collection" behavior (Set Null).
  - `[x]` Update `DECISIONS.md` to document the "Sharing" behavior (Exclude from MVP for strict privacy).
  - `[x]` Update `API_DESIGN.md` with final endpoints and Auth0 Access Token verification strategy.

- `[ ]` **Phase 2: Backend Setup (NestJS + Prisma)**
  - `[ ]` Initialize NestJS project in `/backend`.
  - `[ ]` Install and configure Prisma ORM (`schema.prisma` with User, Collection, Bookmark).
  - `[ ]` Setup Auth0 JWT Validation (Passport strategy).
  - `[ ]` Implement Global AuthGuard and `ownerId` strict checking middleware/interceptor.
  - `[ ]` Create CRUD Endpoints for `/collections` (GET list, GET one, POST, PUT, PATCH, DELETE, and GET `:id/bookmarks`).
  - `[ ]` Create CRUD Endpoints for `/bookmarks` (GET list with filters, GET one, POST, PUT, PATCH, DELETE).
  - `[ ]` Create Endpoint `/me` to return currently signed-in person.
  - `[ ]` Seed database with at least 2 test users.

- `[ ]` **Phase 3: Frontend Setup (React + Vite)**
  - `[ ]` Initialize Vite React project in `/frontend`.
  - `[ ]` Install MUI, React Router, and Auth0 SPA SDK.
  - `[ ]` Configure Auth0Provider and ensure Authorization Code + PKCE flow is working.
  - `[ ]` Create API client that automatically attaches the Bearer Access Token.
  - `[ ]` Build `/collections` page (List, Create, Delete, View).
  - `[ ]` Build `/bookmarks` page (List, Create, Delete, Filter).

- `[ ]` **Phase 4: Security Verification & Testing**
  - `[ ]` Write E2E tests proving User A cannot read/update/delete User B's collections or bookmarks.
  - `[ ]` Run manual E2E flow with the test user `candidate@test.com`.

- `[ ]` **Phase 5: Final Documentation & Submission**
  - `[ ]` Document **2-3 specific places the AI generated wrong code** and how it was fixed in `API_DESIGN.md` (Mandatory grading signal).
  - `[ ]` Complete `AI_WORKFLOW.md` detailing the agentic process and cost awareness.
  - `[ ]` Complete `README.md` with run instructions.
  - `[ ]` Ensure Git commit history is meaningful and shows progression (as required by the grading rubric).
  - `[ ]` Push the repository to a **Public GitHub Repo** (Mono-repo).
