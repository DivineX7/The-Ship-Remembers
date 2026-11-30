import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

const expected = [
  ["tiles_ship_32.png", 256, 64],
  ["doors_airlocks_32.png", 256, 32],
  ["systems_ship_32.png", 224, 32],
  ["room_props_64.png", 384, 64],
  ["room_props_96.png", 576, 96],
  ["crew_roles_32.png", 256, 128],
  ["enemy_raider_256x160.png", 256, 160],
  ["enemy_types_256x160.png", 1792, 160],
  ["hull_breach_states_64.png", 384, 64],
  ["hull_breach_fx_32.png", 256, 32],
  ["fire_set_32.png", 384, 32],
  ["hud_widgets_32.png", 512, 64],
  ["toast_panels_160x40.png", 640, 40],
  ["workshop_machines_64.png", 384, 64],
  ["inventory_items_32.png", 256, 32],
  ["inventory_ui_32.png", 256, 32],
  ["resource_crafting_icons_32.png", 256, 32],
  ["hull_breach_clamps_32.png", 128, 32],
  ["hull_breach_ui_32.png", 128, 32],
  ["room_alert_overlays_64.png", 256, 64],
  ["weapon_shield_fx_32.png", 512, 32],
  ["event_feedback_icons_32.png", 512, 32],
  ["action_progress_ui.png", 512, 64],
  ["debug_log_ui.png", 320, 128],
  ["hazards_32.png", 128, 32],
  ["hull_breach_tiles_32.png", 256, 32],
  ["system_damage_32.png", 288, 128],
  ["crew_engineer_32.png", 128, 64],
  ["storage_crate_filled_32.png", 32, 32],
];

const expectedAudio = [
  "music/clean/Dead Warrant Drift.mp3",
  "music/clean/01_peace_machine_chapel.wav",
  "music/clean/02_battle_iron_liturgy.wav",
  "music/clean/03_win_ritual_ascent.wav",
  "sfx/next_pack/01_ui_click.wav",
  "sfx/next_pack/08_shield_recharge_complete.wav",
  "sfx/next_pack/09_oxygen_low_alarm.wav",
  "sfx/next_pack/10_hull_critical_alarm.wav",
  "sfx/breach_start.wav",
  "sfx/breach_sealed.wav",
  "sfx/fire_start.wav",
  "sfx/crew_injured.wav",
  "sfx/weapon_ready.wav",
  "sfx/power_click.wav",
  "sfx/repair_done.wav",
  "sfx/reward_popup.wav",
  "sfx/scrap_processor_loop.ogg",
  "sfx/scrap_processor_start.wav",
  "sfx/scrap_processor_done.wav",
  "sfx/crafting_success.wav",
  "sfx/crafting_open.wav",
  "sfx/error_buzz.wav",
  "sfx/sector_cleared.wav",
  "sfx/boss_node_reveal.wav",
  "sfx/warning_incoming_enemy.wav",
  "sfx/galaxy_node_hover.wav",
  "sfx/galaxy_node_select.wav",
  "sfx/galaxy_jump_start.wav",
  "sfx/galaxy_jump_arrive.wav",
  "sfx/jump_select.wav",
  "sfx/jump_execute.wav",
  "sfx/galaxy_map_open.wav",
  "sfx/galaxy_map_close.wav",
  "sfx/shop_open.wav",
  "sfx/distress_signal.wav",
  "sfx/faction_checkpoint.wav",
  "sfx/upgrade_installed.wav",
  "sfx/inventory_open.wav",
  "sfx/inventory_close.wav",
  "sfx/inventory_invalid.wav",
  "sfx/inventory_slot_select.wav",
  "sfx/item_pickup.wav",
  "sfx/item_transfer.wav",
  "sfx/ship_storage_update.wav",
  "sfx/story_popup_open.wav",
  "sfx/next_pack/04_crew_selected.wav",
  "sfx/next_pack/05_task_started.wav",
  "sfx/next_pack/06_task_cancelled.wav",
];

function pngSize(buffer) {
  return {
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20),
  };
}

let failures = 0;
for (const [file, width, height] of expected) {
  const buffer = await readFile(join(root, "public", "assets", "graphics", file));
  const actual = pngSize(buffer);
  if (actual.width !== width || actual.height !== height) {
    console.error(`${file}: expected ${width}x${height}, got ${actual.width}x${actual.height}`);
    failures += 1;
  }
}

for (const file of expectedAudio) {
  const buffer = await readFile(join(root, "public", "assets", "audio", file));
  if (buffer.length <= 44) {
    console.error(`${file}: expected non-empty audio asset, got ${buffer.length} bytes`);
    failures += 1;
  }
}

if (failures) process.exit(1);
console.log(`asset check ok: ${expected.length} sheets, ${expectedAudio.length} audio files`);
