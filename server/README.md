# Prototype Multiplayer Server

This Node.js WebSocket server belongs to the historical Godot multiplayer test on `multiplayer-test`. The prototype worked for the synchronized systems listed below. The current LittleJS game on `main` is single-player and does not use this server.

## Run and Test

From the repository root:

```powershell
cd server
npm ci
npm test
npm start
```

- WebSocket: `ws://localhost:8080/ws`
- Health check: `http://localhost:8080/health`

## Protocol

The documented Godot client uses protocol version `2`, and this server package is version `0.1.0`.

- On join: `welcome` and `world_state`.
- Client requests: `position`, `request_spawn_breach`, and `request_breach_action`.
- Server events: `position`, `player_joined`, `player_left`, `world_state`, `hazard_spawned`, `hazard_updated`, `hazard_removed`, `room_state_updated`, `bulkhead_updated`, and `error`.

The server owns the synchronized state for hazards, rooms, bulkheads, and the next hazard ID. Combat, weapon fire, system damage, power distribution, fire, and crew health were still simulated locally by the client.

The original Docker and Caddy configuration is in [deploy/](../deploy/). For the Godot client and web export instructions, see the [prototype README](../README.md).
