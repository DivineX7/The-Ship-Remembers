# SpaceShipCrewSimulator: Multiplayer Test

This branch preserves a working Godot multiplayer experiment. It is a historical prototype and does not represent the current game. The active single-player game, **The Ship Remembers**, was made for **AI Browser Game Jam 3** and is maintained on [`main`](../../tree/main). [Play the current game on itch.io](https://divine950.itch.io/the-ship-remembers).

## Prototype Setup

- Last documented build: `0.1031`
- Godot: `4.6.x`
- Server setup and protocol: [server/README.md](server/README.md)
- [Game design](GAME_DESIGN.md) and [version history](VERSIONS.md)

Open the project in Godot or run it with the Godot console executable from the repository root:

```powershell
.\Godot_v4.6.3-stable_win64_console.exe --path .
```

Run the client smoke test:

```powershell
.\Godot_v4.6.3-stable_win64_console.exe --headless --path . --script res://tests/smoke_test.gd
```

## Web Export

`tools/publish_web.ps1` runs the Godot smoke test, exports to `build/web`, and copies the result to `deploy/web`.

```powershell
.\tools\publish_web.ps1
cd deploy\web
python -m http.server 9090
```

Open `http://localhost:9090` for the local web test. The original deployment configuration is preserved in [deploy/](deploy/).
