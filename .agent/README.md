# Agent Tools

This folder contains custom commands, hooks, or subagents used in this project.

## Reusable Capability: `security-guardrails.txt`

**Definition:** A prompt template / set of custom instructions that strictly enforces IDOR (Insecure Direct Object Reference) protection rules on every generated database query and API endpoint.

**When and Why we invoked it:** 
We invoked this prompt template at the beginning of "Phase 2: Backend Setup" and anytime the agent was instructed to create or modify the NestJS Controllers and Services. 
Why? Because AI coding agents are notoriously prone to forgetting ownership checks (e.g., generating `prisma.bookmark.findUnique({ where: { id } })` instead of checking the `ownerId`). By injecting this prompt template into the context window during backend generation, we steered the agent to implement the required privacy invariant proactively, rather than having to fix data leaks after the fact.
