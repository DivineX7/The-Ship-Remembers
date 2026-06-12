# SpaceShipCrewSimulator Prototype

Godot 4.6.x prototype for a top-down crew-and-ship combat game.

## Run

Open this folder in Godot or run:

```powershell
.\Godot_v4.6.3-stable_win64_console.exe --path .
```

## Controls

- `WASD` or arrow keys: move selected crew member
- Left-click floor: move there
- Left-click a system, fire or breach: walk there and use/repair it
- Left-click a bulkhead: toggle open/sealed
- `Test: hull breach`: create a random hull breach on the player ship
- Hull breaches briefly show a red playfield alert naming the affected room
- `Spawn enemy`: bring in the enemy ship and start combat
- `Spawn heavy`: bring in a stronger non-lethal raider that can strip shields and create one active hull breach
- Left-click active enemy ship: walk to weapons and fire when charged
- `E`: interact with nearby system, fire, breach, bulkhead, med device or console
- Pilot Console: power allocation and evasive manoeuvres menu

## Prototype Scope

- 40x40 prototype tile grid for fullscreen readability
- 1920x1080 prototype viewport tuned for fullscreen testing
- 5 ship rooms: Weapons, Pilot, Corridor, Medbay, Tech
- 1 crew member: Engineer
- Larger combat layout with player ship on the left and enemy exterior view on the right
- Systems: Reactor, Weapons, Shields, Life Support, Engines, Med Device, Pilot Console
- Standby start with combat triggered by the Spawn enemy button
- Real-time combat after an enemy is spawned, no pause
- Heavy enemy test mode can cause hull breaches, but caps player destruction for prototype safety
- Fires, staged hull breaches, system damage, room pressure/oxygen, healing and power allocation
- Hull breaches open a playfield repair popup with an `X` close button: isolate room, align emergency patch, lock clamps, weld/test
- The hull breach popup remains briefly after final repair and then closes automatically
- Bulkheads are physical passage blockers and also gate room atmosphere equalization
- Weapon charge and shield status bars
- Code-drawn room decorations and a more humanoid top-down character placeholder
- Generated placeholder sounds for player weapon fire, enemy fire, shield impact and hull impact
- Enemy is visible only from outside
- After the enemy is disabled, choose one of two jump nodes; the prototype ends after that

## Automated Smoke Test

```powershell
.\Godot_v4.6.3-stable_win64_console.exe --headless --path . --script res://tests/smoke_test.gd
```

## Optional Multiplayer Browser Sync

This prototype has a small WebSocket vertical slice for browser multiplayer tests. It synchronizes player positions and hull-breach world state. Breach spawn, clamp state, patch/weld progress, removal, room atmosphere snapshots and bulkhead state are relayed through the WebSocket server. Ship systems, weapons, fires, combat and power allocation are still local prototype simulation.

If no WebSocket server is running, the game continues to work as normal singleplayer. Multiplayer starts only when the in-game `MP` row is connected.

### Local WebSocket Server

```powershell
cd server
npm install
npm start
```

The server listens on:

```text
ws://localhost:8080/ws
```

Health check:

```text
http://localhost:8080/health
```

### Local Godot Desktop Test

Start the prototype:

```powershell
.\Godot_v4.6.3-stable_win64_console.exe --path .
```

Then:

1. Start the WebSocket server.
2. Start two Godot clients or one Godot client plus a later Web export.
3. In each client, keep the default MP URL `ws://localhost:8080/ws`.
4. Press `Connect`.
5. Move the local crew member. Other clients should see a blue remote-player marker.
6. Open the pause menu and use `Test hull breach`; both clients should see the same breach.
7. Repair the breach from either client; patch/clamp/weld progress should update on both clients.

### Later Browser/Web Test

After installing Godot Web export templates and creating a Web export preset:

```powershell
.\tools\publish_web.ps1
cd deploy\web
python -m http.server 9090
```

`publish_web.ps1` runs the smoke test, exports the Godot Web build to `build/web`, then mirrors it into `deploy/web` so the files can be committed and deployed by `spaceship-update`.

Open two browser tabs at:

```text
http://localhost:9090
```

Use:

```text
ws://localhost:8080/ws
```

For a VPS by IP without a domain, use:

```text
ws://SERVER_IP:8080/ws
```

If the web build is served over HTTPS, browsers require secure WebSockets:

```text
wss://your-domain.example/ws
```

### Docker Compose Starting Point

```powershell
cd deploy
docker compose up -d
```

This starts the WebSocket server on port `8080` using `deploy/docker-compose.yml`.

For the VPS flow:

```powershell
.\tools\publish_web.ps1
git add scripts/main.gd README.md tools/publish_web.ps1 deploy/web
git commit -m "Update web build"
git push
```

Then on the server:

```bash
spaceship-update
```

The current VPS test URL is:

```text
https://95.217.219.113.sslip.io
```

The raw IP on HTTP redirects there so Godot Web runs in a secure browser context. Multiplayer uses the same host automatically as `wss://95.217.219.113.sslip.io/ws`.

### Hetzner Deployment Open Points

- Point a domain at the VPS if HTTPS browser hosting is needed.
- Put Caddy, nginx or Traefik in front of the WebSocket server for TLS and `wss://`.
- Open firewall ports `80`, `443` and, only if testing directly by IP, `8080`.
- Serve the Godot Web export as static files.
- Keep expanding server authority before syncing combat, systems, fire and power allocation.
