# BLUE LOCK – EGO STRIKER WEB

An unofficial fan-made, choice-driven interactive story prototype inspired by the Blue Lock universe.

## Current direction
- Interactive story mode beginning with a fan-made adaptation of the First Selection.
- Individual player decisions: players in the same room will be able to choose independently and develop separate story routes.
- Choices are designed to affect personal attributes, relationships, and later narrative events.
- Cinematic presentation is planned for story moments; this is not a real-time football-control game.

## Monorepo
- `apps/web`: React + TypeScript + Vite story interface.
- `apps/server`: Node.js server foundation; authoritative multiplayer rooms and player-specific story state are planned next.
- `packages/shared`: shared story choice and player-state types.

## Current prototype
The web app contains the opening First Selection scenario, three independent choice paths, a personal result panel, and prototype attribute feedback. The current UI is a frontend prototype; persistent accounts, live multiplayer rooms, synchronized story events, cinematic assets, and voice/subtitle uploads are not implemented yet.

## Development
Requirements: Node.js 20.19+.

```bash
npm install
npm run dev:web
```

Build:

```bash
npm run build
```

## Assets
Character artwork, voice performances, and other user-supplied assets will be integrated in later phases. This is an unofficial fan project and is not affiliated with or endorsed by the creators or rights holders of Blue Lock.
