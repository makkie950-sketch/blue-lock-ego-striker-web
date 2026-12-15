# BLUE LOCK – EGO STRIKER WEB

An unofficial fan-made, choice-driven interactive story prototype inspired by the Blue Lock universe.

## Current direction
- Interactive story mode with three original, fan-made First Selection-inspired chapters.
- Chapter-specific choices, narrative outcomes, persistent attribute changes, and route flags.
- Individual player decisions: players in the same room choose independently and maintain separate story state.
- Choices affect personal attributes and route flags.
- Selectable Blue Lock striker archive with signature weapons and play-style references for Isagi, Bachira, Chigiri, Kunigami, Nagi, and Barou.
- Each player can advance their own chapter independently while staying in the same room.
- Cinematic presentation is planned for key story moments; this is not a real-time football-control game.

## Monorepo
- `apps/web`: React + TypeScript + Vite story interface and multiplayer room panel.
- `apps/server`: Node.js HTTP + WebSocket room server.
- `packages/shared`: shared story choice and player-state types.

## Multiplayer room MVP
- Create a room and receive a six-character room code.
- Join a room by code; maximum eight players per room.
- Room player list updates live, including connection and choice-submitted status.
- Each player's choice and attribute changes are stored separately on the server.
- Other players can see whether someone has chosen, but not that player's selected option or private result.
- Host status transfers to another connected player if the host disconnects.

The room server currently stores data in memory only. Rooms and player state reset when the server restarts. Disconnected players are shown as offline; reconnect/recovery and persistent accounts are not implemented yet.

A WebSocket integration test verifies two players can join the same room, make different choices, and advance chapters independently.

## Development
Requirements: Node.js 20.19+.

Install dependencies from the repository root:

```bash
npm install
```

Start the web app and multiplayer server in separate terminals:

```bash
npm run dev:web
npm run dev:server
```

The web app defaults to connecting to `ws://<current-hostname>:3001/ws` (or `wss://` on HTTPS). Set `VITE_WS_URL` in the web app environment when the server is hosted at a different address.

Run the multiplayer integration test and build all workspaces:

```bash
npm test
npm run build
```

## Not implemented yet
Persistent database storage, account authentication, reconnect/rejoin, additional branching chapters and long-form character relationship arcs, synchronized cinematics, user-uploaded voice performances, and English subtitle tracks remain future work. The room server has passed an automated two-player WebSocket integration test and the repository CI typecheck/build workflow.

## Assets and fan-project note
Character artwork, voice performances, and other user-supplied assets will be integrated in later phases. This is an unofficial fan project and is not affiliated with or endorsed by the creators or rights holders of Blue Lock.
