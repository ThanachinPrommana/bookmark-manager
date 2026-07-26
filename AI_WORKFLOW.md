# AI Workflow

## Tools and Models Used

| Tool / Model | Role |
|---|---|
| **Antigravity (Google DeepMind)** | Primary agentic coding assistant — researched codebase, generated code, wrote documentation |
| **Claude Sonnet (Anthropic)** | Underlying LLM powering the Antigravity agent |
| **Auth0** | External identity provider (PKCE Authorization Code flow) |
| **Prisma ORM** | Database schema generation and query building |

## Task Decomposition

The project was broken into 5 phases using a **Tracer Bullet** (vertical slice) methodology. Each phase delivered a small, end-to-end working increment rather than building all layers of one concern at once.

| Phase | Deliverable |
|---|---|
| **Phase 1** | Project scaffolding + Auth0 authentication (NestJS backend + Vite React frontend) |
| **Phase 2** | Collections CRUD API + frontend UI (Create, List, Delete) |
| **Phase 3** | Bookmarks CRUD API + frontend UI (Create, List, Delete) |
| **Phase 4** | Bookmark ↔ Collection relationship (move bookmark to collection, filter by collection, `onDelete: SetNull`) |
| **Phase 5** | Documentation, reflection, and repository cleanup |

### How the AI was directed

For each phase, I provided the agent with:
1. A specific **plan file** (e.g., `plans/bookmark-manager/02-collections.md`) describing the acceptance criteria.
2. **Steering corrections** when the AI generated code that did not match the intended design (see `API_DESIGN.md` Mistakes section).
3. **Context files** (`CONTEXT.md`, `DECISIONS.md`) that the agent was instructed to read before writing code, establishing the ubiquitous language.
4. **Security Prompt Template** (`/.agent/security-guardrails.txt`) which was injected into the agent's context during backend generation to strictly enforce IDOR protection proactively rather than reactively.

## AI Performance

### What the AI did well
- **Boilerplate generation**: NestJS modules, controllers, and services were generated quickly and followed best practices (constructor injection, `@Injectable()`, `@Controller()` decorators).
- **Security patterns**: The agent correctly applied the `ownerId` filter on all Prisma queries without being reminded every time, once the invariant was established in `DECISIONS.md`.
- **Schema design**: The `onDelete: SetNull` relation on the `Bookmark ↔ Collection` foreign key was correctly implemented once explicitly directed.

### Where human oversight was required
- **Library version hallucination**: The AI initially attempted to use library versions that do not exist (`react-router@8`, `@mui/material@9`). Human correction was needed to redirect to real stable versions.
- **Cascade vs. SetNull**: Left to its default behavior, the AI generated `onDelete: Cascade` for the collection–bookmark relation. The correct behavior (`SetNull`) required explicit instruction.
- **Over-eager abstraction**: In early drafts, the AI introduced unnecessary abstraction layers. I steered it toward a simpler, more direct approach appropriate for this MVP scope.

### Approximate Token Cost
> Estimated across all 5 phases using the Antigravity agent (Claude Sonnet).

| Phase | Estimated Input Tokens | Estimated Output Tokens |
|---|---|---|
| Phase 1 – Auth & Setup | ~15,000 | ~5,000 |
| Phase 2 – Collections | ~20,000 | ~8,000 |
| Phase 3 – Bookmarks Core | ~18,000 | ~7,000 |
| Phase 4 – Organization | ~22,000 | ~9,000 |
| Phase 5 – Documentation | ~10,000 | ~4,000 |
| **Total (est.)** | **~85,000** | **~33,000** |

> Note: Token counts are estimates based on approximate prompt + context sizes per session. Actual costs may vary.
