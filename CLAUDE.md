# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install       # Install dependencies
npm run dev       # Start with nodemon (hot-reload on file changes)
npm start         # Start production server (node server.js)
```

No build or lint steps are configured. No test suite exists.

## Architecture

This is a minimal WebSocket chat server (`server.js` is the only application file). It runs on port 8080 and handles real-time messaging between connected clients.

**Message protocol** — all messages are JSON over WebSocket:

| Direction | Shape | Description |
|-----------|-------|-------------|
| Client → Server | `{ type: 'join_room', name: string }` | Register a username |
| Client → Server | `{ type: 'chat', name: string, text: string }` | Send a chat message |
| Server → Client | `{ type: 'system', text: string }` | Join/leave announcements |
| Server → Client | `{ type: 'chat', name: string, text: string }` | Broadcast chat message |

**Client tracking** — `clients: Map<WebSocket, string>` maps each socket to its display name, set on `join`.

**Known bug** — the `ws.on('close', ...)` listener is registered inside the `message` handler, so it attaches a new close listener on every incoming message. The close handler should be moved to the top-level `connection` callback alongside the `message` listener.

## Related Project: tp-battle-web

The frontend client lives at `C:\Sunso\tp-battle-web\tp-battle-web`.

## Permissions
- Allow reading all files in the project without asking
- Allow modifying files in src/ without confirmation
- Do not ask for permission on file reads

**Commands:**
```bash
npm install       # Install dependencies
npm run dev       # Start Vite dev server (http://localhost:5173)
npm run build     # TypeScript compile + Vite bundle
npm run lint      # Run ESLint
npm run preview   # Preview production build
```

**Architecture** — React + TypeScript SPA (Vite) with two screens:

- `App.tsx` — state-based routing: shows `<StartPage>` until a nickname is set, then `<BattleRoom>`
- `StartPage.tsx` — nickname entry (max 10 chars), calls `onJoin(nickname)` on submit
- `BattleRoom.tsx` — connects to `ws://localhost:8080` via `useWebSocket` hook, renders system notices (auto-dismiss after 3s) and chat messages
- `hooks/useWebSocket.js` — establishes WebSocket connection, parses JSON messages, cleans up on unmount

The web client connects to this API server at `ws://localhost:8080`. Both must be running for the app to work.
