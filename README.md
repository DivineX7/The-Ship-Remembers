# Routine Drift

Browser version of the former Godot `SpaceShipCrewSimulator` prototype, rebuilt on LittleJS.

The original Godot project was moved to:

```text
backup/godot-prototype/
```

## Run

```powershell
npm install
npm run dev
```

Open the local Vite URL shown by the command.

## Controls

- `WASD` / arrow keys: move
- `E`: use nearby station
- `1-5`: switch active crew role
- `M`: toggle tactical map
- `Space`: fire weapons when in combat
- `Esc`: pause

## Jam Scope

This is now the active web build. The player routes a small crew through ship systems, bulkheads, hazards, salvage, and raider pressure until the jump vector locks.

## Credits

- LittleJS engine by Frank Force.
- Live tuning and lightweight game-feel patterns were adapted for this Vite build after reviewing `KilledByAPixel/LittleJS-AI` (MIT).
