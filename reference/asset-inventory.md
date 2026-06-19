# Asset Inventory

Visual target is the Godot backup under `backup/godot-prototype`.

| Sheet | Size | Grid | Purpose |
| --- | ---: | --- | --- |
| `tiles_ship_32.png` | 256x64 | 8x2 @ 32px | Floors, hull panels, grates, vents, stripes, consoles |
| `doors_airlocks_32.png` | 256x32 | 8x1 @ 32px | Airlocks, open/closed/warning doors, bulkhead variants |
| `systems_ship_32.png` | 224x32 | 7x1 @ 32px | Compact system icons: reactor, pilot, weapons, shields, life support, engines, medbay |
| `system_damage_32.png` | 288x128 | 9x4 @ 32px | Machine damage states: ok, light, heavy, offline for ship systems and workshop machines |
| `room_props_64.png` | 384x64 | 6x1 @ 64px | In-room props for console/core/bed silhouettes |
| `room_props_96.png` | 576x96 | 6x1 @ 96px | Large system panel icons used by Godot UI |
| `workshop_machines_64.png` | 384x64 | 6x1 @ 64px | Scrap processor, storage/crafting machines |
| `crew_roles_32.png` | 256x128 | 8x4 @ 32px | Crew role rows and animation frames |
| `enemy_raider_256x160.png` | 256x160 | 1x1 | Raider scanner sprite |
| `enemy_types_256x160.png` | 1792x160 | 7x1 @ 256x160 | Enemy scanner sprites: pirate scout, corsair, breach cutter, scrap hulk, Accord cutter, Alternative gunboat, blockade frigate |
| `hull_breach_states_64.png` | 384x64 | 6x1 @ 64px | Crack/hole/rupture/patched/sealed breach states |
| `hull_breach_fx_32.png` | 256x32 | 8x1 @ 32px | Leak and spark overlays |
| `fire_set_32.png` | 384x32 | 12x1 @ 32px | Fire and smoke frames |
| `hud_widgets_32.png` | 512x64 | 16x2 @ 32px | HUD/status icons |
| `toast_panels_160x40.png` | 640x40 | 4x1 @ 160x40 | Toast/reward panel skins |
| `galaxy_map_nodes.svg` | 640x64 | 10x1 @ 64px | Galaxy route node icons for start, events, raiders, upgrades and boss |
| `storage_crate_filled_32.png` | 32x32 | 1x1 @ 32px | Filled workshop storage crate shown when any item is stored |

Canonical LittleJS frame names live in `src/assets.js`.

## Frame Map Notes

`tiles_ship_32.png` uses the Godot frame meanings below:

| Frame | Meaning |
| ---: | --- |
| 0 | Floor panel |
| 1 | Wall panel A |
| 2 | Vent |
| 3 | Crate/storage block |
| 4 | Wall panel B |
| 5 | Orange/red console |
| 6 | Blue console |
| 10 | Warning stripe |
| 11 | Pipe run |
| 12 | Med bed fallback |
| 13 | Reactor core fallback |
| 15 | Green/default console |

`systems_ship_32.png`: reactor 0, pilot 1, weapons 2, shields 3, life support 4, engines 5, medbay 6.

`system_damage_32.png`: columns reactor 0, pilot 1, weapons 2, shields 3, life support 4, engines 5, medbay 6, scrap processor 7, research table 8. Rows are ok 0, light damage 1, heavy damage 2, offline 3.

`enemy_types_256x160.png`: pirate scout 0, corsair raider 1, breach cutter 2, scrap hulk 3, Accord patrol cutter 4, Alternative gunboat 5, blockade frigate 6.

`doors_airlocks_32.png`: airlock 0, open bulkhead 1, closed bulkhead 2, warning bulkhead 3.

`crew_roles_32.png`: engineer row 0, pilot row 1, medical droid row 2, security row 3. Columns 0-2 are used for idle/walk in the current LittleJS port.
