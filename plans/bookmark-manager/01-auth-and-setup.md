---
status: done
mode: hitl
---

# Phase 1: Authentication & Initial Setup

**User stories**: 
- 1. As a user, I want to log in using my Auth0 credentials, so that my identity is verified securely.

## What to build

Scaffold the NestJS backend and React Vite frontend. Implement the Auth0 login flow on the frontend and secure the backend using an AuthGuard that validates the Auth0 access token signature using JWKS. Establish the initial cross-stack connectivity.

## Acceptance criteria

- [x] NestJS backend is initialized.
- [x] React (Vite) frontend is initialized.
- [x] User can log in via Auth0 on the frontend.
- [x] Frontend can obtain an Access Token.
- [x] Backend AuthGuard correctly validates the Access Token and extracts the `sub` claim as `ownerId`.
- [x] A protected test route verifies end-to-end authentication works.
