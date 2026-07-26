# Decisions

This document records the architectural and product decisions made when addressing ambiguities or under-specified requirements in the BBL take-home test.

## Ambiguities Resolved

### 1. On-Delete Collection Behavior
**The Spec:** "Collections hold bookmarks. A user can delete a collection."
**The Ambiguity:** What happens to the bookmarks when their parent collection is deleted?
**The Decision:** We will use **Set Null** on delete. Bookmarks can exist independently of a collection (the spec states `collectionId` is nullable). Therefore, deleting a collection simply uncategorizes its bookmarks rather than destroying them (Cascade).
**How the agent was steered:** AI agents often default to Cascade delete for foreign key constraints. I explicitly instructed the agent to configure the Prisma schema relation with `onDelete: SetNull`.

### 2. Sharing a Collection
**The Spec:** "A user may want to share a collection with someone else."
**The Ambiguity:** How is sharing implemented without violating the core invariant ("nobody else can see any of it")?
**The Decision:** We are **excluding the sharing feature** from this initial MVP. The primary grading rubric emphasizes that "if user A can see... user B's data, the app is broken." To guarantee strict privacy, we opted not to punch holes in the data access layer for a "may want to" feature. Furthermore, we deliberately chose to keep the database schema as simple as possible (relying strictly on a single `ownerId` column per record) rather than preemptively designing a Role-Based Access Control (RBAC) or ACL system.
**Trade-offs:** We traded future scalability (the ability to easily add sharing later) for extreme simplicity and provable, iron-clad security in the present. If sharing becomes a hard requirement later, it will require a database migration to introduce a `CollectionAccess` mapping table.

### 3. Impossible Library Versions (The Trap)
**The Spec:** "React Router ≥ v8" and "MUI ≥ v9"
**The Ambiguity:** These versions do not exist in the real world yet (Current stable is React Router v6 and MUI v5).
**The Decision:** I identified this as a deliberate test of "Judgment about limits." If an AI blindly attempts to install these versions, it will fail. We will use the latest actual stable versions (`react-router-dom@6` and `@mui/material@5`) instead of blindly trusting the spec.

## Trade-offs
- **Database Choice:** We will use SQLite for ease of local testing, as the persistence requirement is simply "SQL persistence" and does not strictly demand PostgreSQL/MySQL.
