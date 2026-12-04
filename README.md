# The Ship Remembers

The Ship Remembers is a single-player, real-time spaceship crew game made for **AI Browser Game Jam 3**. Keep an aging ship running by routing power, repairing damage, salvaging supplies, and choosing your next jump.

**[Play in your browser on itch.io](https://divine950.itch.io/the-ship-remembers)**

## Run Locally

```powershell
npm ci
npm run dev
```

Open the local URL printed by Vite. Run `npm run build` to create a production build in `dist/`, then `npm run preview` to test it locally.

## Controls

- `WASD` / arrow keys: move
- `E`: interact with a nearby station or door
- `Tab`: open inventory
- `1-4`: select a crew role on the start screen
- `Space`: fire weapons when in combat
- `Esc`: pause

## Latest Updates

- Machine status signs keep a readable text size at every in-game zoom level.
- Holding a movement key against a wall no longer blocks movement along it.
- The first jump highlights the Pilot Console, and Galaxy Map destinations require confirmation before jumping.
- New runs start with optional hands-on ship training. Choose **Skip practice** for a normal launch, or **Esc > Replay Tutorial** to restart training after confirmation. The original guide is under **Esc > Debug > Legacy Text Tutorial**.
- The Galaxy Map can scroll on shorter screens so lower destinations stay accessible.
- The cinematic intro uses asset paths that also work when the game is hosted in a subdirectory.

## Multiplayer Prototype

`main` is the current LittleJS browser game and does not require a multiplayer server. The original Godot project was a working multiplayer test. It is preserved on the [`multiplayer-test` branch](../../tree/multiplayer-test), but does not reflect the current game. The server and its setup documentation are only on that branch.

## Credits

- Created by Divine for AI Browser Game Jam 3.
- Game design, implementation, and integration: Divine7865.
- Built with LittleJS by Frank Force and Vite.
- AI-assisted development: OpenAI Codex.
- Music created with Suno.
- Additional reference: `KilledByAPixel/LittleJS-AI` (MIT).
