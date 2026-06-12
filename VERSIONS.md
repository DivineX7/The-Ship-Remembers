# Version History

Diese Datei ist die zentrale Aenderungshistorie fuer Build-Versionen. Neue Eintraege kommen oben dazu.

## `0.1005` - Gameplay SFX Hooks

Commit: noch nicht erstellt
Datum: `2026-06-12`

- Power-Click-Sound bei erfolgreicher Energieaenderung angebunden.
- Error-Buzz-Sound bei direkt sichtbaren Fehleraktionen angebunden.
- Crew-Healed-Sound nach Medbay-Behandlung angebunden.
- Crew-Injury-Sound bei Health-Schwellen und Down-State angebunden.
- Jump-Select- und Jump-Execute-Sounds fuer Jump-Auswahl und Sprungabschluss angebunden.
- Weapon-Charged- und Weapon-Ready-Sounds bei vollem Waffencharge angebunden.
- Shield-Recharge-Complete-Sound bei vollstaendig regenerierten Schilden angebunden.
- Godot-Build-Version auf `0.1005`.

## `0.1004` - Pilot Console Power Controls

Commit: `854bb3e`
Datum: `2026-06-12`

- Power Controls aus dem allgemeinen HUD in die Pilot Console verschoben.
- Webexport aktualisiert.
- Godot-Build-Version auf `0.1004`.

## `0.1003` - Breach Warning, Repair UI und Audio Fixes

Commits:

- `77394de` - Add fire hazard sound effects
- `d6d244f` - Add breach warning and severity-aware repair UI
- `6fc8596` - Fix WAV loop handling and bump build version

Datum: `2026-06-12`

- Fire-Hazard-Soundeffekte angebunden.
- Hullenbruch-Warnung erweitert.
- Reparatur-UI fuer unterschiedliche Breach-Schweregrade ausgebaut.
- WAV-Loop-Handling korrigiert.
- Webexport aktualisiert.
- Godot-Build-Version auf `0.1003`.

## `0.1002` - Build Version Increment

Commit: `a73a086`
Datum: `2026-06-12`

- Godot-Build-Version von `0.1001` auf `0.1002` erhoeht.
- Webexport-Paket aktualisiert.

## `0.1001` - Multiplayer Breach Sync

Commits:

- `c354133` - multiplayer-music and sync
- `478b791` - multiplayer-Breach-Sync and much more

Datum: `2026-06-12`

- Multiplayer-Protokoll um serverseitigen World-State erweitert.
- `server/src/world_state.js` hinzugefuegt.
- Hullenbruch-Spawn ueber `request_spawn_breach`.
- Hullenbruch-Reparatur ueber `request_breach_action`.
- Server-Broadcasts fuer:
  - `world_state`
  - `hazard_spawned`
  - `hazard_updated`
  - `hazard_removed`
  - `room_state_updated`
  - `bulkhead_updated`
- Server-Tests fuer World-State und Protokoll ergaenzt.
- Musik-/Sync-Verbesserungen im Client.
- Webexport aktualisiert.
- Godot-Build-Version auf `0.1001`.

## Vor `0.1001` - Browser Deploy, UI, Remote Sync und Prototypbasis

Commits:

- `986f3d2` - Enable pilot power menu on web
- `46cf065` - Refresh web export
- `be80e08` - small fix
- `428ebec` - Publish web build
- `de71784` - small stuff
- `dcf2bb2` - Clamp HUD layout and add room prop visuals
- `019117e` - Move debug actions into pause overlay
- `660f19a` - Add pause return to mode menu
- `19a783e` - Add character selection for game modes
- `4086d24` - Add singleplayer multiplayer start menu
- `1a61df9` - Improve multiplayer remote sync
- `8f1c6b4` - Reduce multiplayer latency with remote interpolation
- `8d97077` - Initial commit

Datum: `2026-06-12`

Grobe Zusammenfassung:

- Godot-Prototypbasis erstellt.
- Startmenue fuer Singleplayer/Multiplayer aufgebaut.
- Charakterauswahl hinzugefuegt.
- Remote-Spieler-Sync verbessert und interpoliert.
- Pause-/Debugmenue aufgebaut.
- HUD-Layout geklemmt und Webansicht verbessert.
- Raumprops und visuelle Deko ergaenzt.
- Webexport erzeugt und `deploy/web` eingerichtet.
- Caddy/Docker-Deployment vorbereitet.
- `tools/publish_web.ps1` fuer Smoke-Test + Webexport + Deploy-Sync hinzugefuegt.
