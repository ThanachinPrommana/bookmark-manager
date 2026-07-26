# BBL Bookmark Manager

A full-stack bookmark management application built as a take-home exercise for the **Full-Stack Developer role at Bangkok Bank (BBL)**.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Backend** | NestJS (Node.js + TypeScript) |
| **Database** | SQLite via Prisma ORM |
| **Frontend** | React + Vite (TypeScript) |
| **Authentication** | Auth0 (PKCE Authorization Code Flow) |
| **Styling** | Material UI (MUI) v5 |
| **Routing** | React Router v6 |

---

## Prerequisites

- Node.js v18+
- npm v9+
- An Auth0 account (tenant already configured — see `.env` files)

---

## Setup & Run

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPO_URL>
cd BBL
```

### 2. Backend

```bash
cd backend

# Install dependencies
npm install

# Run database migrations (creates the SQLite dev.db file)
npx prisma migrate deploy

# Generate the Prisma client
npx prisma generate

# Start the development server
npm run start:dev
```

The backend API will be available at: **http://localhost:4000**

#### Backend Environment Variables (`backend/.env`)

| Variable | Value |
|---|---|
| `AUTH0_DOMAIN` | `dev-yg.us.auth0.com` |
| `AUTH0_AUDIENCE` | `https://bbl-candidate-test-api` |
| `PORT` | `4000` |
| `DATABASE_URL` | `file:./dev.db` |

### 3. Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will be available at: **http://localhost:3000**

#### Frontend Environment Variables (`frontend/.env`)

| Variable | Value |
|---|---|
| `VITE_AUTH0_DOMAIN` | `dev-yg.us.auth0.com` |
| `VITE_AUTH0_CLIENT_ID` | `H9F6QG5SzTKMv0tbmgxLj9LjG1EKVllA` |
| `VITE_AUTH0_AUDIENCE` | `https://bbl-candidate-test-api` |
| `VITE_API_URL` | `http://localhost:4000` |

---

## API Overview

All API routes require a valid Auth0 Access Token in the `Authorization: Bearer <token>` header.

**Rationale:** We accept the Auth0 Access Token (rather than the ID Token) because Access Tokens are explicitly designed for authorizing API access to third-party resources, whereas ID Tokens are strictly meant for client-side user authentication.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/me` | Get current user info |
| `GET` | `/collections` | List all user's collections |
| `POST` | `/collections` | Create a collection |
| `PATCH` | `/collections/:id` | Update a collection |
| `DELETE` | `/collections/:id` | Delete a collection |
| `GET` | `/bookmarks` | List all bookmarks (supports `?collectionId=` filter) |
| `POST` | `/bookmarks` | Create a bookmark |
| `PATCH` | `/bookmarks/:id` | Update a bookmark |
| `DELETE` | `/bookmarks/:id` | Delete a bookmark |

For full API design documentation, see [`API_DESIGN.md`](./API_DESIGN.md).

---

## Completed Features

- ✅ **Authentication** — Auth0 PKCE login/logout flow, JWT access token verification on every API route
- ✅ **Collections CRUD** — Create, read, update, and delete collections
- ✅ **Bookmarks CRUD** — Create, read, update, and delete bookmarks
- ✅ **Bookmark Organization** — Assign bookmarks to collections; filter by collection
- ✅ **Uncategorized Bookmarks** — Bookmarks become uncategorized (not deleted) when their parent collection is removed (`onDelete: SetNull`)
- ✅ **Privacy Invariant** — Every API query is scoped to the authenticated user's `ownerId`; no user can access another user's data (IDOR protection)

## Skipped / Out of Scope

- ❌ **Collection Sharing** — The spec mentions "a user may want to share a collection." This was deliberately excluded from the MVP to preserve the strict privacy model. See `DECISIONS.md` for full rationale.
- ❌ **Bookmark Tags** — Not mentioned in the core spec.
- ❌ **Pagination** — List endpoints return all records; pagination was not scoped for this exercise.

---

## Key Design Decisions

See [`DECISIONS.md`](./DECISIONS.md) for the full log of architectural and product decisions, including:
- Why we used `onDelete: SetNull` instead of `onDelete: Cascade`
- Why collection sharing was excluded from the MVP
- How we handled impossible library version numbers in the spec

---

## AI Workflow

See [`AI_WORKFLOW.md`](./AI_WORKFLOW.md) for a full reflection on how the AI agent was used, including task decomposition, what the AI did well, and where human correction was needed.
