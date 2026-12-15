# BLUE LOCK – EGO STRIKER WEB

A browser-based 3D multiplayer football game project.

## Project structure

- `apps/web` — React + TypeScript + Vite client.
- `apps/server` — Node.js multiplayer server foundation.
- `packages/shared` — shared types and game constants.

## Technology

- React, TypeScript and Vite
- Three.js via React Three Fiber (to be integrated in a later phase)
- Rapier physics (to be integrated in a later phase)
- Node.js and WebSocket multiplayer foundation
- Supabase integration planned for persistence and authentication

## Getting started

Requirements: Node.js 20.19+ or 22.12+, npm 10+.

```bash
npm install
npm run dev:web
```

Run the server separately:

```bash
npm run dev:server
```

## Current status

Phase 1: repository scaffold. Gameplay, networking, authentication, 3D assets, voice assets and cinematic systems are not implemented yet.

All character models, voice recordings, sound effects and other supplied assets will be added only after the project requests the required files and specifications from the owner.

## Important

Free hosting providers have usage limits and may change their terms. Deployment choices will be evaluated against the project's actual requirements; unlimited free hosting is not assumed.
