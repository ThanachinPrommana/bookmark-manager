# API Design

## Resources

### 1. Collections (`/collections`)
- `GET /collections`: List collections owned by the user.
- `GET /collections/:id`: View a specific collection.
- `POST /collections`: Create a new collection.
- `PUT /collections/:id`: Replace a collection entirely.
- `PATCH /collections/:id`: Update specific fields of a collection.
- `DELETE /collections/:id`: Delete a collection.
- `GET /collections/:id/bookmarks`: List bookmarks belonging to a collection.

### 2. Bookmarks (`/bookmarks`)
- `GET /bookmarks`: List bookmarks owned by the user. Supports filtering (e.g., `?collectionId=null` to find Uncategorized Bookmarks).
- `GET /bookmarks/:id`: View a specific bookmark.
- `POST /bookmarks`: Create a new bookmark.
- `PUT /bookmarks/:id`: Replace a bookmark entirely.
- `PATCH /bookmarks/:id`: Update specific fields of a bookmark.
- `DELETE /bookmarks/:id`: Delete a bookmark.

### 3. User (`/me`)
- `GET /me`: Returns information about the currently signed-in person.

## Authentication

**Verification from Auth0 Discovery Document (`/.well-known/openid-configuration`):**
- **Flow**: `authorization_code` is listed in `grant_types_supported`.
- **PKCE**: `S256` is listed in `code_challenge_methods_supported`.
- **Scopes**: `openid`, `profile`, `email` are all present in `scopes_supported`.
- **Public Client**: `token_endpoint_auth_methods_supported` includes `none`, which is required for a React SPA using PKCE without a client secret.

The API will enforce OIDC authentication on every route.

## Privacy Invariant Enforcement

The core requirement is: **"Everything in this app is private to the person who created it."**

This is enforced in the API layer through the following mechanisms:
1. **Global AuthGuard:** Every single route (except Auth0 callbacks) is protected by a NestJS guard that verifies the Auth0 JWT Access Token.
2. **Owner ID Extraction:** Upon successful token validation, the `sub` claim (the Auth0 user ID) is extracted and injected into the request object as `req.user.ownerId`.
3. **Strict DB Queries (Where Clause):** Every single Prisma query (find, update, delete) MUST explicitly include a filter for `ownerId: req.user.ownerId`. We never query a record by its `id` alone.
   - Example: `prisma.bookmark.findFirst({ where: { id: bookmarkId, ownerId: userId } })`
4. **No Cross-User Access:** If User A attempts to access User B's collection ID, the database query will return null/Not Found because User A's `ownerId` does not match the record. This prevents IDOR (Insecure Direct Object Reference) vulnerabilities.

## Mistakes & Corrections

The following mistakes were made by the AI during code generation and were caught and corrected by the human developer.

---

### Mistake 1: Using Non-Existent Library Versions

**Phase:** Phase 1 (Setup)

**What the AI did:**
The AI agent read the spec literally and attempted to scaffold the project with `react-router@8` and `@mui/material@9` — versions that do not exist in the npm registry at the time of development (stable versions are `react-router-dom@6` and `@mui/material@5`).

**How it was caught:**
I identified this as a deliberate test of engineering judgment in the take-home spec. Installing non-existent packages would cause `npm install` to fail with a 404 from the npm registry.

**How it was fixed:**
I explicitly instructed the agent to use the latest *actual* stable versions instead of blindly trusting the spec. The decision was documented in `DECISIONS.md` (Decision #3).

**Impact:** High — would have caused the entire project setup to fail.

---

### Mistake 2: Defaulting to `onDelete: Cascade` for the Collection Relation

**Phase:** Phase 2–3 (Collections & Bookmarks)

**What the AI did:**
When generating the Prisma schema for the `Bookmark` model, the AI's first draft used `onDelete: Cascade` on the `collection` relation. This means deleting a Collection would also permanently delete all bookmarks within it.

```prisma
// AI's incorrect first draft
collection Collection? @relation(fields: [collectionId], references: [id], onDelete: Cascade)
```

**How it was caught:**
The spec states "Collections hold bookmarks. A user can delete a collection." — it does not say bookmarks should be deleted too. Furthermore, `collectionId` is nullable, which signals that bookmarks can exist independently of a collection ("Uncategorized" state).

**How it was fixed:**
I directed the agent to use `onDelete: SetNull`, which simply nullifies the `collectionId` on the bookmark records when a parent collection is deleted, preserving the bookmarks as "Uncategorized." The decision rationale was documented in `DECISIONS.md` (Decision #1).

```prisma
// Corrected version
collection Collection? @relation(fields: [collectionId], references: [id], onDelete: SetNull)
```

**Impact:** High — the wrong behavior would have caused silent, irreversible data loss.

---

### Mistake 3: Missing `ownerId` Filter on `update` and `delete` Prisma Queries

**Phase:** Phase 3 (Bookmarks Core)

**What the AI did:**
In an early draft of `BookmarksService`, the `update()` and `remove()` methods used `prisma.bookmark.update({ where: { id } })` and `prisma.bookmark.delete({ where: { id } })` without including an `ownerId` filter in the `where` clause. This would allow User A to update or delete User B's bookmarks if they knew the ID — a classic **IDOR (Insecure Direct Object Reference)** vulnerability.

```typescript
// AI's insecure first draft
async remove(id: string, ownerId: string) {
  return this.prisma.bookmark.delete({ where: { id } }); // ❌ No ownerId check
}
```

**How it was caught:**
I reviewed the generated code against the Privacy Invariant documented in `API_DESIGN.md`: *"Every single Prisma query MUST explicitly include a filter for `ownerId`."*

**How it was fixed:**
I directed the agent to add a `findOne(id, ownerId)` ownership check before every mutation. This uses a `findFirst({ where: { id, ownerId } })` query that returns `null` if the record belongs to another user, throwing a `NotFoundException` before any mutation can occur.

```typescript
// Corrected version — ownership verified before delete
async remove(id: string, ownerId: string) {
  await this.findOne(id, ownerId); // ✅ Throws NotFoundException if not owner
  return this.prisma.bookmark.delete({ where: { id } });
}
```

**Impact:** Critical — without this fix, any authenticated user could delete any other user's data.

