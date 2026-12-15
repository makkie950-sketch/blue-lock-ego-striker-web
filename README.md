# BLUE LOCK – EGO STRIKER WEB

A browser-based 3D multiplayer football game project.

## Monorepo

- `apps/web` — React + TypeScript + Vite browser client.
- `apps/server` — Node.js server foundation.
- `packages/shared` — shared types and game constants.

## Technology

- React 19, TypeScript and Vite
- Three.js with React Three Fiber and Drei for the procedural 3D preview
- Rapier physics planned for a later gameplay phase
- Node.js multiplayer services planned for a later phase
- Supabase integration planned for persistence and authentication

## Getting started

Requirements: Node.js 20.19+ or 22.12+, npm 10+.

```bash
npm install
npm run dev:web
```

Run the server foundation separately:

```bash
npm run dev:server
```

## Current status

- Phase 1: monorepo scaffold created.
- Phase 2: responsive project interface and procedural 3D field preview added.
- Actual football controls, player models, match simulation, online multiplayer, authentication, character abilities, voice acting and synchronized cinematic systems are not implemented yet.

All character models, voice recordings, sound effects and other supplied assets will be added only after the owner is asked for the required files and specifications.

Free hosting providers have usage limits and may change their terms. Unlimited free hosting is not assumed.
