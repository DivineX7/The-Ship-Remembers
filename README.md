# SpaceShipCrewSimulator

Technische Projektdokumentation fuer den Godot-Prototyp.

- Aktuelle Build-Version: `0.1023`
- Godot: `4.6.x`
- Multiplayer-Protokoll: `2`
- WebSocket-Server: `server` Paketversion `0.1.0`
- Game Design: [GAME_DESIGN.md](GAME_DESIGN.md)
- Versionshistorie: [VERSIONS.md](VERSIONS.md)

## Projektstruktur

```text
assets/                 Grafik, SFX und Musik
build/                  lokale Build-Ausgaben
deploy/                 Caddy/Docker/Webdeploy-Dateien
deploy/web/             aktueller Godot-Webexport
scenes/main.tscn        Godot-Hauptszene
scripts/main.gd         zentrale Godot-Prototyp-Logik
scripts/ui/             ausgelagerte UI-Helfer und Controls
server/src/server.js    WebSocket-Server
server/src/world_state.js
                        serverseitiger Multiplayer-World-State
server/test/            Node-Tests fuer Server/Protokoll
tests/smoke_test.gd     Godot-Headless-Smoke-Test
tools/publish_web.ps1   Smoke-Test + Webexport + deploy/web Sync
```

## Lokaler Start

Godot Desktop:

```powershell
.\Godot_v4.6.3-stable_win64_console.exe --path .
```

Godot Headless Smoke-Test:

```powershell
.\Godot_v4.6.3-stable_win64_console.exe --headless --path . --script res://tests/smoke_test.gd
```

## Server

Der Multiplayer-Server ist ein kleiner Node/WebSocket-Server.

Installieren und starten:

```powershell
cd server
npm install
npm start
```

Testen:

```powershell
cd server
npm test
```

Lokale Endpoints:

```text
ws://localhost:8080/ws
http://localhost:8080/health
```

## Multiplayer-Protokoll

Aktuelle Protokollversion im Godot-Client:

```gdscript
const MULTIPLAYER_PROTOCOL_VERSION := 2
```

Der Server sendet beim Join:

- `welcome`
- `world_state`

Aktuell genutzte Client-Requests:

- `position`
- `request_spawn_breach`
- `request_breach_action`

Aktuell genutzte Server-Events:

- `position`
- `player_joined`
- `player_left`
- `world_state`
- `hazard_spawned`
- `hazard_updated`
- `hazard_removed`
- `room_state_updated`
- `bulkhead_updated`
- `error`

Serverseitig autoritativ synchronisiert:

- `hazards`
- `roomStates`
- `bulkheads`
- `nextHazardId`

Noch lokal im Client simuliert:

- Combat/Enemy State
- Waffenfeuer
- Systemschaden
- Energieverteilung
- Feuer
- Crew-HP als gemeinsamer Multiplayer-Zustand

## Webexport

Webexport vorbereiten:

```powershell
.\tools\publish_web.ps1
```

Der Script:

1. startet den Godot-Smoke-Test,
2. exportiert nach `build/web`,
3. spiegelt den Export nach `deploy/web`.

Lokaler Webtest:

```powershell
cd deploy\web
python -m http.server 9090
```

Dann oeffnen:

```text
http://localhost:9090
```

## Deployment

Docker/Caddy-Dateien:

```text
deploy/docker-compose.yml
deploy/Caddyfile
```

Aktuelle VPS-Testadresse:

```text
https://95.217.219.113.sslip.io
```

Bei HTTPS nutzt der Webclient automatisch:

```text
wss://95.217.219.113.sslip.io/ws
```

VPS-Update-Flow:

```powershell
.\tools\publish_web.ps1
git add <changed-files> deploy/web
git commit -m "Update web build"
git push
```

Auf dem Server:

```bash
spaceship-update
```

## Tests

Vor einem Commit mindestens ausfuehren:

```powershell
cd server
npm test
```

```powershell
.\Godot_v4.6.3-stable_win64_console.exe --headless --path . --script res://tests/smoke_test.gd
```

## Externe Tools Im Projektordner

Im Repository-Ordner liegen Shortcuts/Binaries fuer:

- Godot `4.6.3`
- Pixelorama
- Krita
- Tiled
- Audacity
- Blender
- Visual Studio Code

## Dokumentationsregel

- `README.md`: technische Nutzung, Projektstruktur, Server, Tests, Export, Deploy.
- `GAME_DESIGN.md`: Spielidee, Core Loop, Rollen, Systeme, Progression, Designentscheidungen.
- `VERSIONS.md`: Versionsnummern und Aenderungshistorie.
