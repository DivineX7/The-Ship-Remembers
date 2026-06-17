extends Node2D

const BreachRepairRigScript := preload("res://scripts/ui/breach_repair_rig.gd")
const PopupWindowManagerScript := preload("res://scripts/ui/popup_window_manager.gd")
const BUILD_VERSION := "0.1031"
const TILE_SIZE := 100
const GRID_W := 24
const GRID_H := 15
const SHIP_OFFSET := Vector2(24, 92)
const INTERACT_RANGE := 54.0
const CREW_RADIUS := 10.0
const ENEMY_RECT := Rect2(1160, 84, 430, 260)
const HUD_RECT := Rect2(1160, 376, 600, 650)
const HUD_SAFE_MARGIN := 12.0
const HUD_MIN_WIDTH := 320.0
const HUD_MIN_HEIGHT := 220.0
const SPRITE_SOURCE_SIZE := 32.0
const HULL_BREACH_SOURCE_SIZE := 64.0
const REACTOR_BOOST_DURATION := 120.0
const AUTO_FIRE_DELAY := 2.0
const FIRE_INSULATION_METAL_COST := 3
const INVENTORY_SLOT_COUNT := 12
const STORAGE_CRATE_COUNT := 3
const STORAGE_CRATE_SLOT_COUNT := INVENTORY_SLOT_COUNT * 2
const INVENTORY_ITEM_COLUMNS := 8
const INVENTORY_UI_COLUMNS := 8
const INVENTORY_UI_FRAME_EMPTY := 0
const INVENTORY_UI_FRAME_SELECTED := 1
const INVENTORY_UI_FRAME_STORAGE := 2
const INVENTORY_SLOT_ICON_LABEL_RESERVE := 7.0
const INVENTORY_TARGET_FLASH_DURATION := 0.55
const DEVICE_SCRAP_PROCESSOR_INPUT_1 := "scrap_processor_input_1"
const DEVICE_SCRAP_PROCESSOR_INPUT_2 := "scrap_processor_input_2"
const DEVICE_SCRAP_PROCESSOR_OUTPUT_1 := "scrap_processor_output_1"
const DEVICE_SCRAP_PROCESSOR_OUTPUT_2 := "scrap_processor_output_2"
const DEVICE_SCRAP_PROCESSOR_INPUT := DEVICE_SCRAP_PROCESSOR_INPUT_1
const DEVICE_SCRAP_PROCESSOR_OUTPUT := DEVICE_SCRAP_PROCESSOR_OUTPUT_1
const SCRAP_PROCESSOR_INPUT_SLOT_KEYS := [DEVICE_SCRAP_PROCESSOR_INPUT_1, DEVICE_SCRAP_PROCESSOR_INPUT_2]
const SCRAP_PROCESSOR_OUTPUT_SLOT_KEYS := [DEVICE_SCRAP_PROCESSOR_OUTPUT_1, DEVICE_SCRAP_PROCESSOR_OUTPUT_2]
const DEVICE_CRAFTING_TABLE_INPUT_1 := "crafting_table_input_1"
const DEVICE_CRAFTING_TABLE_INPUT_2 := "crafting_table_input_2"
const DEVICE_CRAFTING_TABLE_INPUT := DEVICE_CRAFTING_TABLE_INPUT_1
const CRAFTING_TABLE_INPUT_SLOT_KEYS := [DEVICE_CRAFTING_TABLE_INPUT_1, DEVICE_CRAFTING_TABLE_INPUT_2]
const FIRE_INSULATION_RESEARCH_DURATION := 3.0
const POPUP_BREACH := "breach"
const POPUP_PILOT_POWER := "pilot_power"
const POPUP_SCRAP_PROCESSOR := "scrap_processor"
const POPUP_CRAFTING_TABLE := "crafting_table"
const POPUP_STORAGE_CRATE := "storage_crate"
const POPUP_INVENTORY := "inventory"
const POPUP_PAUSE := "pause"
const POPUP_GALAXY_STORY := "galaxy_story"
const POPUP_GALAXY_EVENT := "galaxy_event"
const POPUP_GALAXY_MAP := "galaxy_map"
const BREACH_SEVERITIES := ["crack", "hole", "rupture"]
const BREACH_POPUP_SIZE := Vector2(520, 244)
const HULL_BREACH_ALERT_DURATION := 2.6
const HEAVY_BREACH_WARNING_DURATION := 1.15
const FLOATING_EVENT_DURATION := 1.8
const TOAST_DURATION := 2.0
const REWARD_POPUP_DURATION := 3.0
const GALAXY_STORY_TEXT := "The Padisah is dead.\n\nThe Alliance is breaking apart while the Regent tries to hold the surviving systems together. Pirate crews are raiding the outer lanes, and The Alternative is turning forgotten stations into free territory.\n\nYour crew holds an Alliance Warrant: broad autonomy to salvage, trade, negotiate, fight, and decide its own methods as long as the jump lanes stay open.\n\nYour ship is small, underpowered, and officially expendable. But the lanes are failing, and someone has to keep them open.\n\nA hostile contact is closing in.\nKeep the reactor alive. Survive the first fight. Choose where the crew jumps next."
const GALAXY_WARNING_TEXT := "WARNING: Unidentified raider on intercept vector.\nCombat imminent."
const GALAXY_LEVEL_1_NODE_COUNT := 3
const GALAXY_LEVEL_2_NODE_COUNT := 5
const GALAXY_MAP_COLUMNS := 4
const GALAXY_MAP_UI_COLUMNS := 4
const GALAXY_MAP_FACTION_COLUMNS := 4
const SYSTEM_FLASH_DURATION := 0.65
const CREW_INJURY_SOUND_THRESHOLDS := [75.0, 50.0, 25.0]
const MULTIPLAYER_DEFAULT_URL := "ws://localhost:8080/ws"
const MULTIPLAYER_PROTOCOL_VERSION := 2
const MULTIPLAYER_SEND_INTERVAL := 0.033
const MULTIPLAYER_REMOTE_TIMEOUT := 8.0
const MULTIPLAYER_REMOTE_SMOOTHING := 18.0
const MULTIPLAYER_REMOTE_INTERPOLATION_DELAY := 0.075
const MULTIPLAYER_REMOTE_EXTRAPOLATE_SECONDS := 0.12
const MULTIPLAYER_REMOTE_SNAP_DISTANCE := 220.0
const MULTIPLAYER_REMOTE_SAMPLE_LIMIT := 8
const WEB_HUD_REFRESH_INTERVAL := 0.1
const GAME_MODE_MENU := "menu"
const GAME_MODE_SINGLEPLAYER := "singleplayer"
const GAME_MODE_MULTIPLAYER := "multiplayer"
const CHARACTER_ENGINEER := "engineer"
const CHARACTER_PILOT := "pilot"
const CHARACTER_MEDICAL_DOCTOR := "medical_doctor"
const CHARACTER_SECURITY_OFFICER := "security_officer"
const CHARACTER_QUARTERMASTER := "quartermaster"

var character_options := [
	{"id": CHARACTER_ENGINEER, "name": "Mara", "role": "Engineer", "crew_index": 0, "sprite_row": -1, "color": Color8(255, 183, 88), "bonus": "Repair + Reactor"},
	{"id": CHARACTER_PILOT, "name": "Ivo", "role": "Pilot", "crew_index": 1, "sprite_row": 0, "color": Color8(96, 202, 255), "bonus": "Pilot + Engines"},
	{"id": CHARACTER_MEDICAL_DOCTOR, "name": "Nia", "role": "Medical Doctor", "crew_index": 2, "sprite_row": 1, "color": Color8(116, 232, 170), "bonus": "Medbay + Healing"},
	{"id": CHARACTER_SECURITY_OFFICER, "name": "Rook", "role": "Security Officer", "crew_index": 3, "sprite_row": 2, "color": Color8(238, 92, 86), "bonus": "Fire response"},
	{"id": CHARACTER_QUARTERMASTER, "name": "Sera", "role": "Quartermaster", "crew_index": 4, "sprite_row": 3, "color": Color8(126, 222, 210), "bonus": "Extra salvage"}
]

const EVENT_ICON_REACTOR := 1
const EVENT_ICON_LOCK := 3
const EVENT_ICON_WARNING := 4
const EVENT_ICON_CHECK := 6
const EVENT_ICON_SHIELD := 7
const EVENT_ICON_IMPACT := 8
const EVENT_ICON_DAMAGE := 9
const EVENT_ICON_POWER := 12
const EVENT_ICON_ENEMY := 13

var ship_map: Array = []
var rooms: Array = []
var room_colors: Dictionary = {}
var room_states: Dictionary = {}
var bulkheads: Array = []
var systems: Dictionary = {}
var system_order: Array = []
var power_order: Array = []
var power_alloc: Dictionary = {}
var crew: Array = []
var active_crew := 0
var hazards: Array = []
var next_hazard_id := 1

var ship_hull := 100.0
var oxygen := 100.0
var shield_points := 32.0
var shield_max := 50.0
var enemy_hull := 80.0
var enemy_hull_max := 80.0
var weapon_charge := 35.0
var auto_fire_enabled := true
var auto_fire_delay_timer := 0.0
var enemy_fire_timer := 4.5
var fire_damage_timer := 2.0
var pilot_focus_timer := 0.0
var shield_tune_timer := 0.0
var reactor_boost_timer := 0.0
var reactor_boost_bonus := 0
var pilot_evasive_active := false
var item_definitions: Dictionary = {}
var ship_storage: Dictionary = {"scrap": 0, "metal": 0}
var storage_crate_defs: Array = [
	{"label": "Storage Crate 1", "grid": Vector2i(21, 8)},
	{"label": "Storage Crate 2", "grid": Vector2i(22, 8)},
	{"label": "Storage Crate 3", "grid": Vector2i(21, 10)}
]
var storage_crates: Array = []
var scrap_processor_input: Dictionary = {
	DEVICE_SCRAP_PROCESSOR_INPUT_1: {"scrap": 0},
	DEVICE_SCRAP_PROCESSOR_INPUT_2: {"scrap": 0}
}
var scrap_processor_output: Dictionary = {
	DEVICE_SCRAP_PROCESSOR_OUTPUT_1: {"metal": 0},
	DEVICE_SCRAP_PROCESSOR_OUTPUT_2: {"metal": 0}
}
var crafting_table_input: Dictionary = {
	DEVICE_CRAFTING_TABLE_INPUT_1: {"metal": 0},
	DEVICE_CRAFTING_TABLE_INPUT_2: {"metal": 0}
}
var inventory_selected_slot := -1
var inventory_drag_payload: Dictionary = {}
var inventory_target_popup_flash_timers: Dictionary = {}
var scrap_processor_enabled := true
var scrap_processing_active := false
var scrap_processing_progress := 0.0
var scrap_processing_duration := 6.0
var crafting_research_active := false
var crafting_research_progress := 0.0
var crafting_research_duration := FIRE_INSULATION_RESEARCH_DURATION
var fire_insulation_built := false
var game_phase := "standby"
var game_paused := false
var enemy_active := false
var enemy_variant := "standard"
var galaxy_node_type_defs: Dictionary = {}
var galaxy_nodes_by_level: Dictionary = {}
var galaxy_completed_nodes: Array = []
var galaxy_current_level := 0
var galaxy_selected_node_id := ""
var galaxy_current_encounter := ""
var galaxy_run_active := false
var galaxy_story_seen := false
var galaxy_map_unlocked := false
var galaxy_sector_cleared := false
var heavy_breach_warning_timer := 0.0
var heavy_breach_warning_duration := 0.0
var heavy_breach_warning_sys_key := ""
var current_task: Dictionary = {}
var active_breach_id := -1
var breach_popup_close_timer := 0.0
var breach_popup_complete_message := ""
var breach_popup_anchor_world := Vector2.ZERO
var has_breach_popup_anchor := false
var popup_window_manager
var hull_breach_alert_timer := 0.0
var event_log: Array = []
var floating_events: Array = []
var toast_events: Array = []
var reward_popup_events: Array = []
var system_flash_timers: Dictionary = {}
var atlas_icon_cache: Dictionary = {}
var multiplayer_socket: WebSocketPeer
var multiplayer_enabled := false
var multiplayer_connected := false
var multiplayer_client_id := ""
var multiplayer_status := "MP offline"
var multiplayer_url := MULTIPLAYER_DEFAULT_URL
var multiplayer_send_timer := 0.0
var remote_players: Dictionary = {}
var hud_refresh_timer := 0.0
var game_mode := GAME_MODE_MENU
var selected_character_id := CHARACTER_ENGINEER
var move_path: Array[Vector2] = []
var queued_action: Dictionary = {}
var selected_destination := Vector2.ZERO
var has_destination := false
var shield_hit_flash := 0.0
var hull_hit_flash := 0.0
var weapon_fire_flash := 0.0
var camera_offset := Vector2.ZERO
var map_view_active := false
var shake_timer := 0.0
var shake_duration := 0.0
var shake_strength := 0.0
var ship_draw_offset := Vector2.ZERO

var hud_layer: CanvasLayer
var hud_panel: PanelContainer
var version_label: Label
var ship_label: Label
var crew_label: Label
var task_label: Label
var ship_prompt_label: Label
var hull_breach_alert_label: Label
var log_label: Label
var pause_button: Button
var pause_overlay: Control
var pause_backdrop: ColorRect
var pause_panel: PanelContainer
var pause_title_label: Label
var pause_resume_button: Button
var pause_menu_button: Button
var start_run_button: Button
var galaxy_map_button: Button
var phase_label: Label
var reward_label: Label
var breach_test_button: Button
var spawn_enemy_button: Button
var spawn_heavy_enemy_button: Button
var breach_panel: PanelContainer
var breach_title_label: Label
var breach_status_label: Label
var breach_containment_label: Label
var breach_repair_rig
var isolate_room_button: Button
var align_patch_button: Button
var clamp_buttons: Array[Button] = []
var weld_button: Button
var close_breach_panel_button: Button
var node_a_button: Button
var node_b_button: Button
var galaxy_story_panel: PanelContainer
var galaxy_story_title_label: Label
var galaxy_story_body_label: Label
var galaxy_story_continue_button: Button
var galaxy_story_kind := ""
var galaxy_event_panel: PanelContainer
var galaxy_event_title_label: Label
var galaxy_event_body_label: Label
var galaxy_event_buttons_box: VBoxContainer
var galaxy_map_panel: PanelContainer
var galaxy_map_title_label: Label
var galaxy_map_status_label: Label
var galaxy_map_background_rect: TextureRect
var galaxy_map_nodes_box: VBoxContainer
var galaxy_map_close_button: Button
var music_volume_label: Label
var music_volume_slider: HSlider
var music_mute_button: Button
var sfx_volume_label: Label
var sfx_volume_slider: HSlider
var sfx_mute_button: Button
var multiplayer_row: HBoxContainer
var multiplayer_url_edit: LineEdit
var multiplayer_connect_button: Button
var multiplayer_status_label: Label
var start_overlay: Control
var start_backdrop: ColorRect
var start_panel: PanelContainer
var start_title_label: Label
var character_hint_label: Label
var character_buttons: Dictionary = {}
var start_singleplayer_button: Button
var start_multiplayer_button: Button
var power_labels: Dictionary = {}
var power_icons: Dictionary = {}
var hud_power_buttons: Array[Button] = []
var pilot_power_menu: PanelContainer
var pilot_power_summary_label: Label
var pilot_power_hit_chance_label: Label
var pilot_evasive_button: Button
var pilot_auto_fire_button: Button
var pilot_power_labels: Dictionary = {}
var pilot_power_minus_buttons: Dictionary = {}
var pilot_power_plus_buttons: Dictionary = {}
var scrap_processor_menu: PanelContainer
var scrap_processor_status_label: Label
var scrap_processor_resource_label: Label
var scrap_processor_bonus_label: Label
var scrap_processor_progress_bar: ProgressBar
var scrap_processor_button: Button
var scrap_processor_inventory_slots: Dictionary = {}
var scrap_processor_inventory_labels: Dictionary = {}
var scrap_processor_inventory_icons: Dictionary = {}
var scrap_processor_inventory_backgrounds: Dictionary = {}
var crafting_table_menu: PanelContainer
var crafting_table_resource_label: Label
var crafting_table_recipe_label: Label
var crafting_table_status_label: Label
var crafting_table_effect_label: Label
var crafting_table_progress_bar: ProgressBar
var crafting_table_button: Button
var crafting_table_inventory_slots: Dictionary = {}
var crafting_table_inventory_labels: Dictionary = {}
var crafting_table_inventory_icons: Dictionary = {}
var crafting_table_inventory_backgrounds: Dictionary = {}
var storage_crate_menu: PanelContainer
var storage_crate_title_label: Label
var storage_crate_summary_label: Label
var storage_crate_grid: GridContainer
var storage_crate_slot_buttons: Array[Button] = []
var storage_crate_slot_backgrounds: Array[TextureRect] = []
var storage_crate_slot_icons: Array[TextureRect] = []
var storage_crate_slot_labels: Array[Label] = []
var active_storage_crate_index := -1
var inventory_menu: PanelContainer
var inventory_grid: GridContainer
var inventory_slot_buttons: Array[Button] = []
var inventory_slot_backgrounds: Array[TextureRect] = []
var inventory_slot_item_icons: Array[TextureRect] = []
var inventory_slot_amount_labels: Array[Label] = []
var inventory_storage_slots: Dictionary = {}
var inventory_storage_labels: Dictionary = {}
var inventory_storage_icons: Dictionary = {}
var inventory_device_slots: Dictionary = {}
var inventory_device_labels: Dictionary = {}
var inventory_device_icons: Dictionary = {}
var inventory_device_backgrounds: Dictionary = {}
var inventory_drag_preview: Control
var inventory_drag_preview_background: TextureRect
var inventory_drag_preview_icon: TextureRect
var inventory_drag_preview_amount_label: Label
var room_world_labels: Array = []
var system_world_labels: Dictionary = {}
var crew_world_labels: Array = []
var enemy_name_label: Label
var sound_players: Dictionary = {}
var music_player: AudioStreamPlayer
var music_tracks: Dictionary = {}
var current_music_key := ""
var music_volume_percent := 0
var music_last_nonzero_percent := 10
var sfx_volume_percent := 0
var sfx_last_nonzero_percent := 10
var oxygen_low_alarm_active := false
var hull_critical_alarm_active := false
var audio_enabled := true
var audio_user_started := false
var tile_texture: Texture2D
var system_texture: Texture2D
var hazard_texture: Texture2D
var hull_breach_state_texture: Texture2D
var hull_breach_fx_texture: Texture2D
var hull_breach_tile_texture: Texture2D
var hull_breach_clamp_texture: Texture2D
var hull_breach_ui_texture: Texture2D
var door_texture: Texture2D
var crew_texture: Texture2D
var crew_roles_texture: Texture2D
var enemy_texture: Texture2D
var event_feedback_texture: Texture2D
var toast_panel_texture: Texture2D
var hud_widget_texture: Texture2D
var action_progress_texture: Texture2D
var debug_log_texture: Texture2D
var weapon_shield_fx_texture: Texture2D
var fire_texture: Texture2D
var system_damage_texture: Texture2D
var room_alert_texture: Texture2D
var room_prop_texture_64: Texture2D
var room_prop_texture_96: Texture2D
var workshop_machine_texture: Texture2D
var resource_crafting_icon_texture: Texture2D
var inventory_items_texture: Texture2D
var inventory_ui_texture: Texture2D
var galaxy_map_nodes_texture: Texture2D
var galaxy_map_factions_texture: Texture2D
var galaxy_map_ui_texture: Texture2D
var galaxy_map_background_texture: Texture2D

const SOUND_RATE := 22050
const MUSIC_PATHS := {
	"peace": "res://assets/audio/music/clean/01_peace_machine_chapel.wav",
	"battle": "res://assets/audio/music/clean/02_battle_iron_liturgy.wav",
	"win": "res://assets/audio/music/clean/03_win_ritual_ascent.wav"
}
const SFX_PATHS := {
	"ui_click": "res://assets/audio/sfx/next_pack/01_ui_click.wav",
	"map_open": "res://assets/audio/sfx/next_pack/02_map_open.wav",
	"map_close": "res://assets/audio/sfx/next_pack/03_map_close.wav",
	"crew_selected": "res://assets/audio/sfx/next_pack/04_crew_selected.wav",
	"task_started": "res://assets/audio/sfx/next_pack/05_task_started.wav",
	"task_cancelled": "res://assets/audio/sfx/next_pack/06_task_cancelled.wav",
	"weapon_charged": "res://assets/audio/sfx/next_pack/07_weapon_charged.wav",
	"shield_recharge_complete": "res://assets/audio/sfx/next_pack/08_shield_recharge_complete.wav",
	"oxygen_low_alarm": "res://assets/audio/sfx/next_pack/09_oxygen_low_alarm.wav",
	"hull_critical_alarm": "res://assets/audio/sfx/next_pack/10_hull_critical_alarm.wav",
	"fire_start": "res://assets/audio/sfx/fire_start.wav",
	"fire_out": "res://assets/audio/sfx/fire_out.wav",
	"crew_injured": "res://assets/audio/sfx/crew_injured.wav",
	"crew_healed": "res://assets/audio/sfx/crew_healed.wav",
	"weapon_ready": "res://assets/audio/sfx/weapon_ready.wav",
	"jump_select": "res://assets/audio/sfx/jump_select.wav",
	"jump_execute": "res://assets/audio/sfx/jump_execute.wav",
	"power_click": "res://assets/audio/sfx/power_click.wav",
	"error_buzz": "res://assets/audio/sfx/error_buzz.wav",
	"inventory_open": "res://assets/audio/sfx/inventory_open.wav",
	"inventory_close": "res://assets/audio/sfx/inventory_close.wav",
	"inventory_slot_select": "res://assets/audio/sfx/inventory_slot_select.wav",
	"inventory_invalid": "res://assets/audio/sfx/inventory_invalid.wav",
	"item_pickup": "res://assets/audio/sfx/item_pickup.wav",
	"item_transfer": "res://assets/audio/sfx/item_transfer.wav",
	"ship_storage_update": "res://assets/audio/sfx/ship_storage_update.wav",
	"scrap_processor_start": "res://assets/audio/sfx/scrap_processor_start.wav",
	"scrap_processor_loop": "res://assets/audio/sfx/scrap_processor_loop.ogg",
	"scrap_processor_done": "res://assets/audio/sfx/scrap_processor_done.wav",
	"crafting_open": "res://assets/audio/sfx/crafting_open.wav",
	"crafting_success": "res://assets/audio/sfx/crafting_success.wav",
	"upgrade_installed": "res://assets/audio/sfx/upgrade_installed.wav",
	"galaxy_map_open": "res://assets/audio/sfx/galaxy_map_open.wav",
	"galaxy_map_close": "res://assets/audio/sfx/galaxy_map_close.wav",
	"galaxy_node_hover": "res://assets/audio/sfx/galaxy_node_hover.wav",
	"galaxy_node_select": "res://assets/audio/sfx/galaxy_node_select.wav",
	"galaxy_jump_start": "res://assets/audio/sfx/galaxy_jump_start.wav",
	"galaxy_jump_arrive": "res://assets/audio/sfx/galaxy_jump_arrive.wav",
	"story_popup_open": "res://assets/audio/sfx/story_popup_open.wav",
	"warning_incoming_enemy": "res://assets/audio/sfx/warning_incoming_enemy.wav",
	"reward_popup": "res://assets/audio/sfx/reward_popup.wav",
	"sector_cleared": "res://assets/audio/sfx/sector_cleared.wav",
	"boss_node_reveal": "res://assets/audio/sfx/boss_node_reveal.wav",
	"boss_warning": "res://assets/audio/sfx/boss_warning.wav",
	"faction_checkpoint": "res://assets/audio/sfx/faction_checkpoint.wav",
	"anomaly_pulse": "res://assets/audio/sfx/anomaly_pulse.wav",
	"shop_open": "res://assets/audio/sfx/shop_open.wav",
	"distress_signal": "res://assets/audio/sfx/distress_signal.wav"
}
const LOOPING_SFX_KEYS := {
	"scrap_processor_loop": true
}


func _ready() -> void:
	randomize()
	if OS.has_feature("web"):
		Engine.max_fps = 60
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	multiplayer_url = get_default_multiplayer_url()
	load_graphics()
	setup_item_definitions()
	setup_storage_crates()
	setup_galaxy_map_data()
	build_rooms()
	build_map()
	setup_room_states()
	setup_bulkheads()
	setup_systems()
	setup_crew()
	popup_window_manager = PopupWindowManagerScript.new(self)
	update_camera(0.0)
	build_world_labels()
	build_hud()
	setup_audio()
	setup_music()
	add_log("Prototype online. WASD or left-click to move.")
	add_log("Use Spawn enemy when you want to start combat.")
	queue_redraw()


func _process(delta: float) -> void:
	update_inventory_drag_preview()
	update_inventory_target_popup_flashes(delta)
	if game_mode == GAME_MODE_MENU:
		update_music_state()
		update_hud()
		queue_redraw()
		return
	if game_paused:
		update_multiplayer(0.0)
		update_hud()
		queue_redraw()
		return
	handle_movement(delta)
	update_queued_action()
	update_task(delta)
	update_scrap_processing(delta)
	update_crafting_research(delta)
	update_combat(delta)
	update_environment(delta)
	update_alert_sounds()
	update_timers(delta)
	update_crafting_table_menu_state()
	update_scrap_processor_menu_state()
	update_storage_crate_menu_state()
	update_pilot_power_menu_state()
	update_camera(delta)
	update_world_labels()
	update_music_state()
	update_multiplayer(delta)
	update_remote_player_motion(delta)
	refresh_hud(delta)
	queue_redraw()


func _input(event: InputEvent) -> void:
	if popup_window_manager != null and popup_window_manager.handle_input(event):
		return
	if inventory_drag_payload.is_empty():
		return
	if event is InputEventMouseButton:
		var mouse_event := event as InputEventMouseButton
		if not mouse_event.pressed and mouse_event.button_index == MOUSE_BUTTON_LEFT:
			complete_inventory_drag(get_viewport().get_mouse_position())
			get_viewport().set_input_as_handled()


func _unhandled_input(event: InputEvent) -> void:
	if game_mode == GAME_MODE_MENU:
		return
	if event is InputEventKey and event.pressed and not event.echo:
		ensure_audio_from_user_action()
		if event.keycode == KEY_ESCAPE:
			if close_inventory_menu():
				get_viewport().set_input_as_handled()
				return
			if close_crafting_table_menu():
				get_viewport().set_input_as_handled()
				return
			if close_storage_crate_menu():
				get_viewport().set_input_as_handled()
				return
			if close_scrap_processor_menu():
				get_viewport().set_input_as_handled()
				return
			if close_pilot_power_menu():
				get_viewport().set_input_as_handled()
				return
			if close_galaxy_story_popup():
				get_viewport().set_input_as_handled()
				return
			if close_galaxy_event_popup():
				get_viewport().set_input_as_handled()
				return
			if close_galaxy_map_menu():
				get_viewport().set_input_as_handled()
				return
			toggle_pause()
			get_viewport().set_input_as_handled()
			return
		if event.keycode == KEY_TAB:
			toggle_inventory_menu()
			get_viewport().set_input_as_handled()
			return
		if game_paused:
			return
		if event.keycode == KEY_1:
			set_active_crew(0)
		elif event.keycode == KEY_2:
			set_active_crew(1)
		elif event.keycode == KEY_3:
			set_active_crew(2)
		elif event.keycode == KEY_M:
			toggle_map_view()
		elif event.keycode == KEY_E:
			interact_nearby()
	elif not game_paused and event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT:
		ensure_audio_from_user_action()
		handle_left_click(event.position)


func load_graphics() -> void:
	tile_texture = load_png_texture("res://assets/graphics/tiles_ship_32.png")
	system_texture = load_png_texture("res://assets/graphics/systems_ship_32.png")
	hazard_texture = load_png_texture("res://assets/graphics/hazards_32.png")
	hull_breach_state_texture = load_png_texture("res://assets/graphics/hull_breach_states_64.png")
	hull_breach_fx_texture = load_png_texture("res://assets/graphics/hull_breach_fx_32.png")
	hull_breach_tile_texture = load_png_texture("res://assets/graphics/hull_breach_tiles_32.png")
	hull_breach_clamp_texture = load_png_texture("res://assets/graphics/hull_breach_clamps_32.png")
	hull_breach_ui_texture = load_png_texture("res://assets/graphics/hull_breach_ui_32.png")
	door_texture = load_png_texture("res://assets/graphics/doors_airlocks_32.png")
	crew_texture = load_png_texture("res://assets/graphics/crew_engineer_32.png")
	crew_roles_texture = load_png_texture("res://assets/graphics/crew_roles_32.png")
	enemy_texture = load_png_texture("res://assets/graphics/enemy_raider_256x160.png")
	event_feedback_texture = load_png_texture("res://assets/graphics/event_feedback_icons_32.png")
	toast_panel_texture = load_png_texture("res://assets/graphics/toast_panels_160x40.png")
	hud_widget_texture = load_png_texture("res://assets/graphics/hud_widgets_32.png")
	action_progress_texture = load_png_texture("res://assets/graphics/action_progress_ui.png")
	debug_log_texture = load_png_texture("res://assets/graphics/debug_log_ui.png")
	weapon_shield_fx_texture = load_png_texture("res://assets/graphics/weapon_shield_fx_32.png")
	fire_texture = load_png_texture("res://assets/graphics/fire_set_32.png")
	system_damage_texture = load_png_texture("res://assets/graphics/system_damage_32.png")
	room_alert_texture = load_png_texture("res://assets/graphics/room_alert_overlays_64.png")
	room_prop_texture_64 = load_png_texture("res://assets/graphics/room_props_64.png")
	room_prop_texture_96 = load_png_texture("res://assets/graphics/room_props_96.png")
	workshop_machine_texture = load_png_texture("res://assets/graphics/workshop_machines_64.png")
	resource_crafting_icon_texture = load_png_texture("res://assets/graphics/resource_crafting_icons_32.png")
	inventory_items_texture = load_png_texture("res://assets/graphics/inventory_items_32.png")
	inventory_ui_texture = load_png_texture("res://assets/graphics/inventory_ui_32.png")
	galaxy_map_nodes_texture = load_png_texture("res://assets/graphics/galaxy_map_nodes_32.png")
	galaxy_map_factions_texture = load_png_texture("res://assets/graphics/galaxy_map_factions_32.png")
	galaxy_map_ui_texture = load_png_texture("res://assets/graphics/galaxy_map_ui_32.png")
	galaxy_map_background_texture = load_png_texture("res://assets/graphics/galaxy_map_background.png")


func load_png_texture(path: String) -> Texture2D:
	if ResourceLoader.exists(path):
		var resource := ResourceLoader.load(path)
		if resource is Texture2D:
			return resource

	var image := Image.new()
	var error := image.load(path)
	if error != OK:
		push_warning("Could not load graphic: " + path)
		return null
	return ImageTexture.create_from_image(image)


func atlas_source_sized(frame: int, columns: int, source_size: float) -> Rect2:
	var x := float(frame % columns) * source_size
	var y := float(int(floor(float(frame) / float(columns)))) * source_size
	return Rect2(Vector2(x, y), Vector2(source_size, source_size))


func atlas_source(frame: int, columns: int) -> Rect2:
	return atlas_source_sized(frame, columns, SPRITE_SOURCE_SIZE)


func draw_atlas_frame(texture: Texture2D, frame: int, columns: int, rect: Rect2, modulate: Color = Color.WHITE) -> bool:
	if texture == null:
		return false
	draw_texture_rect_region(texture, rect, atlas_source(frame, columns), modulate)
	return true


func draw_atlas_frame_sized(texture: Texture2D, frame: int, columns: int, rect: Rect2, source_size: float, modulate: Color = Color.WHITE) -> bool:
	if texture == null:
		return false
	draw_texture_rect_region(texture, rect, atlas_source_sized(frame, columns, source_size), modulate)
	return true


func make_atlas_icon(texture: Texture2D, frame: int, columns: int, source_size: float = SPRITE_SOURCE_SIZE) -> Texture2D:
	if texture == null:
		return null
	var cache_key: String = str(texture.get_instance_id()) + ":" + str(frame) + ":" + str(columns) + ":" + str(int(source_size))
	if atlas_icon_cache.has(cache_key):
		return atlas_icon_cache[cache_key]
	var atlas := AtlasTexture.new()
	atlas.atlas = texture
	atlas.region = atlas_source_sized(frame, columns, source_size)
	atlas_icon_cache[cache_key] = atlas
	return atlas


func draw_tile_frame(frame: int, rect: Rect2, modulate: Color = Color.WHITE) -> bool:
	return draw_atlas_frame(tile_texture, frame, 8, rect, modulate)


func draw_tile_cell(frame: int, cell: Vector2i, inset: float = 0.0, modulate: Color = Color.WHITE) -> bool:
	return draw_tile_frame(frame, cell_rect(cell, inset), modulate)


func system_frame(sys_key: String) -> int:
	match sys_key:
		"reactor":
			return 0
		"pilot":
			return 1
		"weapons":
			return 2
		"shields":
			return 3
		"life_support":
			return 4
		"engines":
			return 5
		"medbay":
			return 6
		"scrap_processor":
			return 1
		"crafting_table":
			return 1
		_:
			return 1


func room_prop_frame_for_system(sys_key: String) -> int:
	match sys_key:
		"pilot":
			return 0
		"reactor":
			return 1
		"medbay":
			return 2
		"weapons":
			return 3
		"life_support":
			return 4
		"engines":
			return 5
		"scrap_processor":
			return -1
		"crafting_table":
			return -1
		_:
			return -1


func make_system_panel_icon(sys_key: String) -> Texture2D:
	if sys_key == "scrap_processor":
		var processor_icon := make_atlas_icon(workshop_machine_texture, 1, 6, 64.0)
		if processor_icon != null:
			return processor_icon
	if sys_key == "crafting_table":
		var crafting_icon := make_atlas_icon(workshop_machine_texture, 3, 6, 64.0)
		if crafting_icon != null:
			return crafting_icon
	var prop_frame := room_prop_frame_for_system(sys_key)
	if prop_frame >= 0:
		var prop_icon := make_atlas_icon(room_prop_texture_96, prop_frame, 6, 96.0)
		if prop_icon != null:
			return prop_icon
	return make_atlas_icon(system_texture, system_frame(sys_key), 7)


func setup_item_definitions() -> void:
	item_definitions = {
		"scrap": {
			"id": "scrap",
			"name": "Scrap",
			"max_stack": 99,
			"icon_frame": 0,
			"description": "Raw salvage from fights and events. Drag it to Recycler Scrap, then process it into Metal."
		},
		"metal": {
			"id": "metal",
			"name": "Metal",
			"max_stack": 99,
			"icon_frame": 1,
			"description": "Processed crafting material. Drag it to Upgrade Metal to craft ship upgrades."
		}
	}
	ship_storage["scrap"] = int(ship_storage.get("scrap", 0))
	ship_storage["metal"] = int(ship_storage.get("metal", 0))


func is_valid_item(item_id: String) -> bool:
	return item_definitions.has(String(item_id))


func get_item_definition(item_id: String) -> Dictionary:
	if not is_valid_item(item_id):
		return {}
	return item_definitions[String(item_id)]


func get_item_icon(item_id: String) -> Texture2D:
	var definition := get_item_definition(item_id)
	if definition.is_empty():
		return null
	return make_atlas_icon(inventory_items_texture, int(definition.get("icon_frame", 0)), INVENTORY_ITEM_COLUMNS)


func get_item_tooltip(item_id: String, amount: int = 0) -> String:
	var definition := get_item_definition(item_id)
	if definition.is_empty():
		return ""
	var item_name := String(definition.get("name", item_id))
	var amount_text := " x" + str(amount) if amount > 0 else ""
	var description := String(definition.get("description", ""))
	return item_name + amount_text + "\n" + description


func get_fire_insulation_tooltip() -> String:
	return "Fire-Retardant Insulation\nCost: %d Metal\nResearch time: %d seconds\nEffect: reduces fire chance from hits and system damage by 50%%.\nLoad Metal into the Research Inputs, then start research." % [FIRE_INSULATION_METAL_COST, int(round(FIRE_INSULATION_RESEARCH_DURATION))]


func inventory_create_empty() -> Array:
	var result: Array = []
	for _i in range(INVENTORY_SLOT_COUNT):
		result.append({"item_id": "", "amount": 0})
	return result


func inventory_create_starting() -> Array:
	var result: Array = inventory_create_empty()
	result[0] = {"item_id": "scrap", "amount": 3}
	return result


func storage_crate_create_empty() -> Array:
	var result: Array = []
	for _i in range(STORAGE_CRATE_SLOT_COUNT):
		result.append({"item_id": "", "amount": 0})
	return result


func setup_storage_crates() -> void:
	storage_crates.clear()
	for _i in range(STORAGE_CRATE_COUNT):
		storage_crates.append(storage_crate_create_empty())


func setup_galaxy_map_data() -> void:
	galaxy_node_type_defs = {
		"small_enemy": {
			"label": "Small Enemy",
			"risk": "Low",
			"reward": "Scrap",
			"icon_frame": 0,
			"sfx": "warning_incoming_enemy",
			"description": "A light pirate scout blocks the lane. Lower risk, reliable Scrap salvage."
		},
		"heavy_enemy": {
			"label": "Heavy Enemy",
			"risk": "High",
			"reward": "More Scrap",
			"icon_frame": 1,
			"sfx": "boss_warning",
			"description": "A heavier raider with stronger weapons. Higher danger, better salvage."
		},
		"distress_signal": {
			"label": "Distress Signal",
			"risk": "Medium",
			"reward": "Scrap or Trouble",
			"icon_frame": 2,
			"sfx": "distress_signal",
			"description": "A damaged ship broadcasts a looping distress call. Help may pay off, but it could be a trap."
		},
		"wreck": {
			"label": "Wreck",
			"risk": "Medium",
			"reward": "Scrap",
			"icon_frame": 3,
			"sfx": "galaxy_node_select",
			"description": "A derelict hull drifts near the lane. Salvage is likely; hull damage is possible."
		},
		"shop": {
			"label": "Shop",
			"risk": "Safe",
			"reward": "Supplies",
			"icon_frame": 4,
			"sfx": "shop_open",
			"description": "A small trade buoy offers basic repairs and spare material."
		},
		"faction_checkpoint": {
			"label": "Faction Checkpoint",
			"risk": "Medium",
			"reward": "Faction Aid",
			"icon_frame": 5,
			"sfx": "faction_checkpoint",
			"description": "A patrol demands papers. Your Alliance Warrant may turn suspicion into help."
		},
		"anomaly": {
			"label": "Anomaly",
			"risk": "High",
			"reward": "Metal",
			"icon_frame": 6,
			"sfx": "anomaly_pulse",
			"description": "Sensor noise and static arcs hide useful material and system hazards."
		},
		"upgrade_cache": {
			"label": "Upgrade Cache",
			"risk": "Medium",
			"reward": "Metal",
			"icon_frame": 7,
			"sfx": "galaxy_node_select",
			"description": "An old service cache contains refined parts for workshop research."
		},
		"sector_exit": {
			"label": "Sector Exit / Boss",
			"risk": "Boss",
			"reward": "Sector Clear",
			"icon_frame": 8,
			"sfx": "boss_node_reveal",
			"description": "A pirate blockade guards the only stable exit vector."
		}
	}
	reset_galaxy_run_state()


func reset_galaxy_run_state() -> void:
	galaxy_nodes_by_level = {
		1: [
			make_galaxy_node("l1_small_enemy", "small_enemy", 1),
			make_galaxy_node("l1_distress", "distress_signal", 1),
			make_galaxy_node("l1_wreck", "wreck", 1)
		],
		2: [
			make_galaxy_node("l2_heavy_enemy", "heavy_enemy", 2),
			make_galaxy_node("l2_anomaly", "anomaly", 2),
			make_galaxy_node("l2_upgrade_cache", "upgrade_cache", 2),
			make_galaxy_node("l2_checkpoint", "faction_checkpoint", 2),
			make_galaxy_node("l2_shop", "shop", 2)
		],
		3: [
			make_galaxy_node("sector_exit", "sector_exit", 3)
		]
	}
	galaxy_completed_nodes.clear()
	galaxy_current_level = 0
	galaxy_selected_node_id = ""
	galaxy_current_encounter = ""
	galaxy_run_active = false
	galaxy_story_seen = false
	galaxy_map_unlocked = false
	galaxy_sector_cleared = false


func make_galaxy_node(node_id: String, node_type: String, level: int) -> Dictionary:
	var definition: Dictionary = galaxy_node_type_defs.get(node_type, {})
	return {
		"id": node_id,
		"type": node_type,
		"level": level,
		"label": String(definition.get("label", node_type.capitalize())),
		"risk": String(definition.get("risk", "Unknown")),
		"reward": String(definition.get("reward", "Unknown")),
		"description": String(definition.get("description", "")),
		"icon_frame": int(definition.get("icon_frame", 0)),
		"done": false
	}


func get_galaxy_node_by_id(node_id: String) -> Dictionary:
	for level in galaxy_nodes_by_level.keys():
		for node in galaxy_nodes_by_level[level]:
			if String(node.get("id", "")) == node_id:
				return node
	return {}


func set_galaxy_node_done(node_id: String) -> void:
	if node_id == "":
		return
	for level in galaxy_nodes_by_level.keys():
		var nodes: Array = galaxy_nodes_by_level[level]
		for i in range(nodes.size()):
			if String(nodes[i].get("id", "")) == node_id:
				nodes[i]["done"] = true
				galaxy_nodes_by_level[level] = nodes
				if not galaxy_completed_nodes.has(node_id):
					galaxy_completed_nodes.append(node_id)
				return


func get_galaxy_available_nodes() -> Array:
	if not galaxy_map_unlocked and galaxy_current_level == 0:
		return []
	if galaxy_sector_cleared:
		return []
	var level := galaxy_current_level
	if level < 1:
		level = 1
	if not galaxy_nodes_by_level.has(level):
		return []
	return galaxy_nodes_by_level[level]


func ensure_storage_crates() -> void:
	while storage_crates.size() < STORAGE_CRATE_COUNT:
		storage_crates.append(storage_crate_create_empty())
	for crate_index in range(STORAGE_CRATE_COUNT):
		if not (storage_crates[crate_index] is Array) or (storage_crates[crate_index] as Array).size() != STORAGE_CRATE_SLOT_COUNT:
			storage_crates[crate_index] = storage_crate_create_empty()


func storage_crate_is_valid_index(crate_index: int) -> bool:
	return crate_index >= 0 and crate_index < STORAGE_CRATE_COUNT


func storage_crate_get_inventory(crate_index: int) -> Array:
	ensure_storage_crates()
	if not storage_crate_is_valid_index(crate_index):
		return storage_crate_create_empty()
	return storage_crates[crate_index]


func storage_crate_get_slot(crate_index: int, slot_index: int) -> Dictionary:
	var inventory: Array = storage_crate_get_inventory(crate_index)
	if slot_index < 0 or slot_index >= inventory.size():
		return {}
	return inventory[slot_index]


func storage_crate_count_item(crate_index: int, item_id: String) -> int:
	if not is_valid_item(item_id) or not storage_crate_is_valid_index(crate_index):
		return 0
	var total := 0
	for slot in storage_crate_get_inventory(crate_index):
		if String((slot as Dictionary).get("item_id", "")) == String(item_id):
			total += max(0, int((slot as Dictionary).get("amount", 0)))
	return total


func storage_crates_count_item(item_id: String) -> int:
	var total := 0
	for crate_index in range(STORAGE_CRATE_COUNT):
		total += storage_crate_count_item(crate_index, item_id)
	return total


func storage_crate_add_to_slot(crate_index: int, slot_index: int, item_id: String, amount: int) -> bool:
	if not storage_crate_is_valid_index(crate_index) or slot_index < 0 or slot_index >= STORAGE_CRATE_SLOT_COUNT or not is_valid_item(item_id) or amount <= 0:
		play_sound("inventory_invalid")
		return false
	var max_stack := get_item_max_stack(item_id)
	var inventory: Array = storage_crate_get_inventory(crate_index)
	var slot: Dictionary = inventory[slot_index]
	var slot_item := String(slot.get("item_id", ""))
	var slot_amount: int = max(0, int(slot.get("amount", 0)))
	if slot_item != "" and slot_item != String(item_id):
		play_sound("inventory_invalid")
		return false
	if slot_amount + amount > max_stack:
		play_sound("inventory_invalid")
		return false
	inventory[slot_index] = {"item_id": String(item_id), "amount": slot_amount + amount}
	storage_crates[crate_index] = inventory
	update_resource_menus()
	play_ship_storage_update_sound()
	return true


func storage_crate_add_item_partial(crate_index: int, item_id: String, amount: int) -> int:
	if not storage_crate_is_valid_index(crate_index) or not is_valid_item(item_id) or amount <= 0:
		return amount
	var max_stack := get_item_max_stack(item_id)
	var remaining := amount
	var inventory: Array = storage_crate_get_inventory(crate_index)
	for i in range(inventory.size()):
		if remaining <= 0:
			break
		var slot: Dictionary = inventory[i]
		if String(slot.get("item_id", "")) != String(item_id):
			continue
		var slot_amount: int = max(0, int(slot.get("amount", 0)))
		var add_amount: int = min(remaining, max(0, max_stack - slot_amount))
		if add_amount <= 0:
			continue
		slot["amount"] = slot_amount + add_amount
		inventory[i] = slot
		remaining -= add_amount
	for i in range(inventory.size()):
		if remaining <= 0:
			break
		var slot: Dictionary = inventory[i]
		if String(slot.get("item_id", "")) != "" and int(slot.get("amount", 0)) > 0:
			continue
		var add_amount: int = min(remaining, max_stack)
		inventory[i] = {"item_id": String(item_id), "amount": add_amount}
		remaining -= add_amount
	storage_crates[crate_index] = inventory
	return remaining


func storage_crate_add_item(crate_index: int, item_id: String, amount: int) -> bool:
	var remaining := storage_crate_add_item_partial(crate_index, item_id, amount)
	if remaining != amount:
		update_resource_menus()
		play_ship_storage_update_sound()
	if remaining > 0:
		play_sound("inventory_invalid")
	return remaining <= 0


func storage_crates_add_item(item_id: String, amount: int) -> bool:
	if not is_valid_item(item_id) or amount <= 0:
		return false
	var remaining := amount
	for crate_index in range(STORAGE_CRATE_COUNT):
		remaining = storage_crate_add_item_partial(crate_index, item_id, remaining)
		if remaining <= 0:
			break
	if remaining != amount:
		update_resource_menus()
		play_ship_storage_update_sound()
	if remaining > 0:
		play_sound("inventory_invalid")
	return remaining <= 0


func storage_crate_remove_from_slot(crate_index: int, slot_index: int, amount: int) -> bool:
	if not storage_crate_is_valid_index(crate_index) or slot_index < 0 or slot_index >= STORAGE_CRATE_SLOT_COUNT or amount <= 0:
		play_sound("inventory_invalid")
		return false
	var inventory: Array = storage_crate_get_inventory(crate_index)
	var slot: Dictionary = inventory[slot_index]
	var slot_amount: int = max(0, int(slot.get("amount", 0)))
	if slot_amount < amount:
		play_sound("inventory_invalid")
		return false
	slot_amount -= amount
	if slot_amount <= 0:
		inventory[slot_index] = {"item_id": "", "amount": 0}
	else:
		slot["amount"] = slot_amount
		inventory[slot_index] = slot
	storage_crates[crate_index] = inventory
	update_resource_menus()
	play_ship_storage_update_sound()
	return true


func get_storage_crate_grid(crate_index: int) -> Vector2i:
	if not storage_crate_is_valid_index(crate_index):
		return Vector2i.ZERO
	return Vector2i(storage_crate_defs[crate_index].get("grid", Vector2i.ZERO))


func get_storage_crate_label(crate_index: int) -> String:
	if not storage_crate_is_valid_index(crate_index):
		return "Storage Crate"
	return String(storage_crate_defs[crate_index].get("label", "Storage Crate"))


func get_storage_crate_world_position(crate_index: int) -> Vector2:
	return cell_center(get_storage_crate_grid(crate_index))


func active_crew_near_storage_crate(crate_index: int) -> bool:
	if crew.is_empty() or active_crew < 0 or active_crew >= crew.size() or not storage_crate_is_valid_index(crate_index):
		return false
	var actor: Dictionary = crew[active_crew]
	return Vector2(actor.get("pos", Vector2.ZERO)).distance_to(get_storage_crate_world_position(crate_index)) <= INTERACT_RANGE


func ensure_crew_inventory(index: int) -> Array:
	if index < 0 or index >= crew.size():
		return inventory_create_empty()
	var member: Dictionary = crew[index]
	var inventory_value = member.get("inventory", [])
	if not (inventory_value is Array) or (inventory_value as Array).size() != INVENTORY_SLOT_COUNT:
		member["inventory"] = inventory_create_empty()
		crew[index] = member
	return member["inventory"]


func get_active_inventory() -> Array:
	return ensure_crew_inventory(active_crew)


func inventory_find_slot(item_id: String) -> int:
	if not is_valid_item(item_id):
		return -1
	var inventory := get_active_inventory()
	for i in range(inventory.size()):
		var slot: Dictionary = inventory[i]
		if String(slot.get("item_id", "")) == String(item_id) and int(slot.get("amount", 0)) > 0:
			return i
	return -1


func inventory_count_item(item_id: String) -> int:
	if not is_valid_item(item_id):
		return 0
	var inventory: Array = get_active_inventory()
	var count: int = 0
	for slot in inventory:
		if String(slot.get("item_id", "")) == String(item_id):
			count += max(0, int(slot.get("amount", 0)))
	return count


func inventory_has_space(item_id: String, amount: int) -> bool:
	if not is_valid_item(item_id) or amount <= 0:
		return false
	var definition: Dictionary = get_item_definition(item_id)
	var max_stack: int = max(1, int(definition.get("max_stack", 1)))
	var inventory: Array = get_active_inventory()
	var free_space: int = 0
	for slot in inventory:
		var slot_item := String(slot.get("item_id", ""))
		var slot_amount: int = max(0, int(slot.get("amount", 0)))
		if slot_item == "":
			free_space += max_stack
		elif slot_item == String(item_id):
			free_space += max(0, max_stack - slot_amount)
		if free_space >= amount:
			return true
	return false


func inventory_add_item(item_id: String, amount: int) -> bool:
	if not inventory_has_space(item_id, amount):
		play_sound("inventory_invalid")
		return false
	var definition: Dictionary = get_item_definition(item_id)
	var max_stack: int = max(1, int(definition.get("max_stack", 1)))
	var remaining: int = amount
	var inventory: Array = get_active_inventory()
	for i in range(inventory.size()):
		if remaining <= 0:
			break
		var slot: Dictionary = inventory[i]
		if String(slot.get("item_id", "")) != String(item_id):
			continue
		var slot_amount: int = max(0, int(slot.get("amount", 0)))
		var add_amount: int = min(remaining, max(0, max_stack - slot_amount))
		if add_amount <= 0:
			continue
		slot["amount"] = slot_amount + add_amount
		inventory[i] = slot
		remaining -= add_amount
	for i in range(inventory.size()):
		if remaining <= 0:
			break
		var slot: Dictionary = inventory[i]
		if String(slot.get("item_id", "")) != "" and int(slot.get("amount", 0)) > 0:
			continue
		var add_amount: int = min(remaining, max_stack)
		inventory[i] = {"item_id": String(item_id), "amount": add_amount}
		remaining -= add_amount
	var member: Dictionary = crew[active_crew]
	member["inventory"] = inventory
	crew[active_crew] = member
	update_inventory_menu_ui()
	play_sound("item_pickup")
	return remaining <= 0


func inventory_remove_item(item_id: String, amount: int) -> bool:
	if not is_valid_item(item_id) or amount <= 0:
		play_sound("inventory_invalid")
		return false
	if inventory_count_item(item_id) < amount:
		play_sound("inventory_invalid")
		return false
	var remaining: int = amount
	var inventory: Array = get_active_inventory()
	for i in range(inventory.size() - 1, -1, -1):
		if remaining <= 0:
			break
		var slot: Dictionary = inventory[i]
		if String(slot.get("item_id", "")) != String(item_id):
			continue
		var slot_amount: int = max(0, int(slot.get("amount", 0)))
		var remove_amount: int = min(remaining, slot_amount)
		slot_amount -= remove_amount
		remaining -= remove_amount
		if slot_amount <= 0:
			inventory[i] = {"item_id": "", "amount": 0}
		else:
			slot["amount"] = slot_amount
			inventory[i] = slot
	var member: Dictionary = crew[active_crew]
	member["inventory"] = inventory
	crew[active_crew] = member
	if inventory_selected_slot >= 0:
		var selected_inventory := get_active_inventory()
		if inventory_selected_slot >= selected_inventory.size() or int((selected_inventory[inventory_selected_slot] as Dictionary).get("amount", 0)) <= 0:
			inventory_selected_slot = -1
	update_inventory_menu_ui()
	return remaining <= 0


func inventory_add_to_slot(slot_index: int, item_id: String, amount: int) -> bool:
	if not is_valid_item(item_id) or amount <= 0:
		play_sound("inventory_invalid")
		return false
	var inventory: Array = get_active_inventory()
	if slot_index < 0 or slot_index >= inventory.size():
		play_sound("inventory_invalid")
		return false
	var definition: Dictionary = get_item_definition(item_id)
	var max_stack: int = max(1, int(definition.get("max_stack", 1)))
	var slot: Dictionary = inventory[slot_index]
	var slot_item := String(slot.get("item_id", ""))
	var slot_amount: int = max(0, int(slot.get("amount", 0)))
	if slot_item != "" and slot_item != String(item_id):
		play_sound("inventory_invalid")
		return false
	if slot_amount + amount > max_stack:
		play_sound("inventory_invalid")
		return false
	inventory[slot_index] = {"item_id": String(item_id), "amount": slot_amount + amount}
	var member: Dictionary = crew[active_crew]
	member["inventory"] = inventory
	crew[active_crew] = member
	update_inventory_menu_ui()
	play_sound("item_pickup")
	return true


func inventory_remove_from_slot(slot_index: int, amount: int) -> bool:
	var inventory: Array = get_active_inventory()
	if slot_index < 0 or slot_index >= inventory.size() or amount <= 0:
		play_sound("inventory_invalid")
		return false
	var slot: Dictionary = inventory[slot_index]
	var slot_amount: int = max(0, int(slot.get("amount", 0)))
	if slot_amount < amount:
		play_sound("inventory_invalid")
		return false
	slot_amount -= amount
	if slot_amount <= 0:
		inventory[slot_index] = {"item_id": "", "amount": 0}
	else:
		slot["amount"] = slot_amount
		inventory[slot_index] = slot
	var member: Dictionary = crew[active_crew]
	member["inventory"] = inventory
	crew[active_crew] = member
	if inventory_selected_slot == slot_index and slot_amount <= 0:
		inventory_selected_slot = -1
	update_inventory_menu_ui()
	return true


func ship_storage_count(item_id: String) -> int:
	if not is_valid_item(item_id):
		return 0
	return max(0, int(ship_storage.get(String(item_id), 0)))


func ship_storage_add(item_id: String, amount: int) -> bool:
	if not is_valid_item(item_id) or amount <= 0:
		return false
	ship_storage[String(item_id)] = ship_storage_count(item_id) + amount
	update_resource_menus()
	play_ship_storage_update_sound()
	return true


func ship_storage_remove(item_id: String, amount: int) -> bool:
	if not is_valid_item(item_id) or amount <= 0:
		return false
	if ship_storage_count(item_id) < amount:
		return false
	ship_storage[String(item_id)] = ship_storage_count(item_id) - amount
	update_resource_menus()
	play_ship_storage_update_sound()
	return true


func create_scrap_processor_input_storage(input_1_amount: int = 0, input_2_amount: int = 0) -> Dictionary:
	return {
		DEVICE_SCRAP_PROCESSOR_INPUT_1: {"scrap": max(0, input_1_amount)},
		DEVICE_SCRAP_PROCESSOR_INPUT_2: {"scrap": max(0, input_2_amount)}
	}


func create_scrap_processor_output_storage(output_1_amount: int = 0, output_2_amount: int = 0) -> Dictionary:
	return {
		DEVICE_SCRAP_PROCESSOR_OUTPUT_1: {"metal": max(0, output_1_amount)},
		DEVICE_SCRAP_PROCESSOR_OUTPUT_2: {"metal": max(0, output_2_amount)}
	}


func is_scrap_processor_input_slot(device_key: String) -> bool:
	return SCRAP_PROCESSOR_INPUT_SLOT_KEYS.has(String(device_key))


func is_scrap_processor_output_slot(device_key: String) -> bool:
	return SCRAP_PROCESSOR_OUTPUT_SLOT_KEYS.has(String(device_key))


func is_scrap_processor_slot(device_key: String) -> bool:
	return is_scrap_processor_input_slot(device_key) or is_scrap_processor_output_slot(device_key)


func ensure_scrap_processor_storage() -> void:
	if scrap_processor_input.has("scrap"):
		var legacy_input_amount: int = max(0, int(scrap_processor_input.get("scrap", 0)))
		scrap_processor_input = create_scrap_processor_input_storage(legacy_input_amount, 0)
	for input_key in SCRAP_PROCESSOR_INPUT_SLOT_KEYS:
		if not scrap_processor_input.has(input_key) or not (scrap_processor_input[input_key] is Dictionary):
			scrap_processor_input[input_key] = {"scrap": 0}
		else:
			var input_slot: Dictionary = scrap_processor_input[input_key]
			input_slot["scrap"] = max(0, int(input_slot.get("scrap", 0)))
			scrap_processor_input[input_key] = input_slot
	if scrap_processor_output.has("metal"):
		var legacy_output_amount: int = max(0, int(scrap_processor_output.get("metal", 0)))
		scrap_processor_output = create_scrap_processor_output_storage(legacy_output_amount, 0)
	for output_key in SCRAP_PROCESSOR_OUTPUT_SLOT_KEYS:
		if not scrap_processor_output.has(output_key) or not (scrap_processor_output[output_key] is Dictionary):
			scrap_processor_output[output_key] = {"metal": 0}
		else:
			var output_slot: Dictionary = scrap_processor_output[output_key]
			output_slot["metal"] = max(0, int(output_slot.get("metal", 0)))
			scrap_processor_output[output_key] = output_slot


func get_scrap_processor_slot_storage(device_key: String) -> Dictionary:
	ensure_scrap_processor_storage()
	if is_scrap_processor_input_slot(device_key):
		return scrap_processor_input[String(device_key)]
	if is_scrap_processor_output_slot(device_key):
		return scrap_processor_output[String(device_key)]
	return {}


func get_item_max_stack(item_id: String) -> int:
	var definition: Dictionary = get_item_definition(item_id)
	return max(1, int(definition.get("max_stack", 1)))


func scrap_processor_total_input_scrap() -> int:
	var total := 0
	for input_key in SCRAP_PROCESSOR_INPUT_SLOT_KEYS:
		total += device_storage_count(String(input_key), "scrap")
	return total


func scrap_processor_total_output_metal() -> int:
	var total := 0
	for output_key in SCRAP_PROCESSOR_OUTPUT_SLOT_KEYS:
		total += device_storage_count(String(output_key), "metal")
	return total


func scrap_processor_output_has_space() -> bool:
	var max_stack := get_item_max_stack("metal")
	for output_key in SCRAP_PROCESSOR_OUTPUT_SLOT_KEYS:
		if device_storage_count(String(output_key), "metal") < max_stack:
			return true
	return false


func scrap_processor_remove_one_input_scrap() -> bool:
	for input_key in SCRAP_PROCESSOR_INPUT_SLOT_KEYS:
		if device_storage_count(String(input_key), "scrap") > 0:
			return device_storage_remove(String(input_key), "scrap", 1)
	return false


func scrap_processor_add_output_metal() -> bool:
	var max_stack := get_item_max_stack("metal")
	for output_key in SCRAP_PROCESSOR_OUTPUT_SLOT_KEYS:
		if device_storage_count(String(output_key), "metal") < max_stack and device_storage_add(String(output_key), "metal", 1):
			return true
	return false


func create_crafting_table_input_storage(input_1_amount: int = 0, input_2_amount: int = 0) -> Dictionary:
	return {
		DEVICE_CRAFTING_TABLE_INPUT_1: {"metal": max(0, input_1_amount)},
		DEVICE_CRAFTING_TABLE_INPUT_2: {"metal": max(0, input_2_amount)}
	}


func is_crafting_table_input_slot(device_key: String) -> bool:
	return CRAFTING_TABLE_INPUT_SLOT_KEYS.has(String(device_key))


func ensure_crafting_table_storage() -> void:
	if crafting_table_input.has("metal"):
		var legacy_input_amount: int = max(0, int(crafting_table_input.get("metal", 0)))
		crafting_table_input = create_crafting_table_input_storage(legacy_input_amount, 0)
	for input_key in CRAFTING_TABLE_INPUT_SLOT_KEYS:
		if not crafting_table_input.has(input_key) or not (crafting_table_input[input_key] is Dictionary):
			crafting_table_input[input_key] = {"metal": 0}
		else:
			var input_slot: Dictionary = crafting_table_input[input_key]
			input_slot["metal"] = max(0, int(input_slot.get("metal", 0)))
			crafting_table_input[input_key] = input_slot


func get_crafting_table_slot_storage(device_key: String) -> Dictionary:
	ensure_crafting_table_storage()
	if is_crafting_table_input_slot(device_key):
		return crafting_table_input[String(device_key)]
	return {}


func crafting_table_total_input_metal() -> int:
	var total := 0
	for input_key in CRAFTING_TABLE_INPUT_SLOT_KEYS:
		total += device_storage_count(String(input_key), "metal")
	return total


func crafting_table_remove_input_metal(amount: int) -> bool:
	if amount <= 0 or crafting_table_total_input_metal() < amount:
		play_sound("inventory_invalid")
		return false
	var remaining: int = amount
	for input_key in CRAFTING_TABLE_INPUT_SLOT_KEYS:
		if remaining <= 0:
			break
		var current_amount: int = device_storage_count(String(input_key), "metal")
		var remove_amount: int = min(remaining, current_amount)
		if remove_amount <= 0:
			continue
		if not device_storage_remove(String(input_key), "metal", remove_amount):
			return false
		remaining -= remove_amount
	return remaining <= 0


func device_storage_count(device_key: String, item_id: String) -> int:
	if not is_valid_item(item_id):
		return 0
	if is_scrap_processor_slot(device_key):
		var slot_storage := get_scrap_processor_slot_storage(device_key)
		return max(0, int(slot_storage.get(String(item_id), 0)))
	if is_crafting_table_input_slot(device_key):
		var slot_storage := get_crafting_table_slot_storage(device_key)
		return max(0, int(slot_storage.get(String(item_id), 0)))
	match device_key:
		DEVICE_CRAFTING_TABLE_INPUT:
			return device_storage_count(DEVICE_CRAFTING_TABLE_INPUT_1, item_id)
	return 0


func device_storage_accepts(device_key: String, item_id: String) -> bool:
	if is_scrap_processor_input_slot(device_key):
		return String(item_id) == "scrap"
	if is_scrap_processor_output_slot(device_key):
		return false
	if is_crafting_table_input_slot(device_key):
		return String(item_id) == "metal"
	match device_key:
		DEVICE_CRAFTING_TABLE_INPUT:
			return String(item_id) == "metal"
	return false


func device_storage_set(device_key: String, item_id: String, amount: int) -> bool:
	if not is_valid_item(item_id):
		return false
	var safe_amount: int = max(0, amount)
	if is_scrap_processor_slot(device_key):
		var slot_storage := get_scrap_processor_slot_storage(device_key)
		slot_storage[String(item_id)] = safe_amount
		if is_scrap_processor_input_slot(device_key):
			scrap_processor_input[String(device_key)] = slot_storage
		else:
			scrap_processor_output[String(device_key)] = slot_storage
	elif is_crafting_table_input_slot(device_key):
		var slot_storage := get_crafting_table_slot_storage(device_key)
		slot_storage[String(item_id)] = safe_amount
		crafting_table_input[String(device_key)] = slot_storage
	else:
		match device_key:
			DEVICE_CRAFTING_TABLE_INPUT:
				return device_storage_set(DEVICE_CRAFTING_TABLE_INPUT_1, item_id, safe_amount)
			_:
				return false
	update_resource_menus()
	play_ship_storage_update_sound()
	return true


func device_storage_add(device_key: String, item_id: String, amount: int) -> bool:
	if amount <= 0 or not is_valid_item(item_id):
		return false
	if is_scrap_processor_output_slot(device_key) and String(item_id) != "metal":
		play_sound("inventory_invalid")
		return false
	if not device_storage_accepts(device_key, item_id) and not is_scrap_processor_output_slot(device_key):
		play_sound("inventory_invalid")
		return false
	var max_stack := get_item_max_stack(item_id)
	var current_amount := device_storage_count(device_key, item_id)
	if current_amount + amount > max_stack:
		play_sound("inventory_invalid")
		return false
	return device_storage_set(device_key, item_id, current_amount + amount)


func device_storage_remove(device_key: String, item_id: String, amount: int) -> bool:
	if amount <= 0 or not is_valid_item(item_id):
		return false
	if device_storage_count(device_key, item_id) < amount:
		play_sound("inventory_invalid")
		return false
	return device_storage_set(device_key, item_id, device_storage_count(device_key, item_id) - amount)


func get_source_storage_crate_index(source: Dictionary) -> int:
	var crate_index: int = int(source.get("crate_index", active_storage_crate_index))
	if not storage_crate_is_valid_index(crate_index):
		return -1
	return crate_index


func inventory_get_source_item(source: Dictionary) -> Dictionary:
	var source_type := String(source.get("type", ""))
	if is_scrap_processor_slot(source_type):
		var device_item_id := String(source.get("item_id", ""))
		var device_amount: int = device_storage_count(source_type, device_item_id)
		if device_amount <= 0:
			return {}
		return {"item_id": device_item_id, "amount": device_amount}
	if is_crafting_table_input_slot(source_type):
		var device_item_id := String(source.get("item_id", ""))
		var device_amount: int = device_storage_count(source_type, device_item_id)
		if device_amount <= 0:
			return {}
		return {"item_id": device_item_id, "amount": device_amount}
	match source_type:
		"character":
			var slot_index := int(source.get("index", -1))
			var inventory: Array = get_active_inventory()
			if slot_index < 0 or slot_index >= inventory.size():
				return {}
			var slot: Dictionary = inventory[slot_index]
			var item_id := String(slot.get("item_id", ""))
			var amount: int = max(0, int(slot.get("amount", 0)))
			if not is_valid_item(item_id) or amount <= 0:
				return {}
			return {"item_id": item_id, "amount": amount}
		"ship_storage":
			var storage_item_id := String(source.get("item_id", ""))
			var storage_amount: int = ship_storage_count(storage_item_id)
			if storage_amount <= 0:
				return {}
			return {"item_id": storage_item_id, "amount": storage_amount}
		"storage_crate":
			var crate_index: int = get_source_storage_crate_index(source)
			var slot_index: int = int(source.get("index", -1))
			var slot: Dictionary = storage_crate_get_slot(crate_index, slot_index)
			var crate_item_id := String(slot.get("item_id", ""))
			var crate_amount: int = max(0, int(slot.get("amount", 0)))
			if not is_valid_item(crate_item_id) or crate_amount <= 0:
				return {}
			return {"item_id": crate_item_id, "amount": crate_amount}
		DEVICE_CRAFTING_TABLE_INPUT:
			var device_item_id := String(source.get("item_id", ""))
			var device_amount: int = device_storage_count(source_type, device_item_id)
			if device_amount <= 0:
				return {}
			return {"item_id": device_item_id, "amount": device_amount}
	return {}


func inventory_remove_from_source(source: Dictionary, item_id: String, amount: int) -> bool:
	var source_type := String(source.get("type", ""))
	if is_scrap_processor_slot(source_type):
		return device_storage_remove(source_type, item_id, amount)
	if is_crafting_table_input_slot(source_type):
		return device_storage_remove(source_type, item_id, amount)
	match source_type:
		"character":
			return inventory_remove_from_slot(int(source.get("index", -1)), amount)
		"ship_storage":
			return ship_storage_remove(item_id, amount)
		"storage_crate":
			return storage_crate_remove_from_slot(get_source_storage_crate_index(source), int(source.get("index", -1)), amount)
		DEVICE_CRAFTING_TABLE_INPUT:
			return device_storage_remove(source_type, item_id, amount)
	return false


func inventory_add_to_target(target: Dictionary, item_id: String, amount: int) -> bool:
	var target_type := String(target.get("type", ""))
	if is_scrap_processor_input_slot(target_type):
		return device_storage_add(target_type, item_id, amount)
	if is_crafting_table_input_slot(target_type):
		return device_storage_add(target_type, item_id, amount)
	match target_type:
		"character_auto":
			return inventory_add_item(item_id, amount)
		"character":
			return inventory_add_to_slot(int(target.get("index", -1)), item_id, amount)
		"ship_storage":
			if String(target.get("item_id", "")) != String(item_id):
				play_sound("inventory_invalid")
				return false
			return ship_storage_add(item_id, amount)
		"storage_crate":
			return storage_crate_add_to_slot(get_source_storage_crate_index(target), int(target.get("index", -1)), item_id, amount)
		DEVICE_CRAFTING_TABLE_INPUT:
			return device_storage_add(target_type, item_id, amount)
	return false


func inventory_transfer_stack(source: Dictionary, target: Dictionary) -> bool:
	if source.is_empty() or target.is_empty():
		play_sound("inventory_invalid")
		return false
	if String(source.get("type", "")) == String(target.get("type", "")) and int(source.get("index", -1)) == int(target.get("index", -1)) and String(source.get("item_id", "")) == String(target.get("item_id", "")) and int(source.get("crate_index", -1)) == int(target.get("crate_index", -1)):
		return false
	var source_item := inventory_get_source_item(source)
	if source_item.is_empty():
		play_sound("inventory_invalid")
		return false
	var item_id := String(source_item.get("item_id", ""))
	var amount: int = max(0, int(source_item.get("amount", 0)))
	if amount <= 0:
		play_sound("inventory_invalid")
		return false
	if not inventory_add_to_target(target, item_id, amount):
		return false
	if not inventory_remove_from_source(source, item_id, amount):
		return false
	inventory_selected_slot = -1
	inventory_drag_payload.clear()
	hide_inventory_drag_preview()
	update_resource_menus()
	return true


func inventory_source_is_recycler_slot(source: Dictionary) -> bool:
	var source_type := String(source.get("type", ""))
	return is_scrap_processor_slot(source_type)


func update_resource_menus() -> void:
	update_inventory_menu_ui()
	update_scrap_processor_menu_ui()
	update_crafting_table_menu_ui()
	update_storage_crate_menu_ui()


func play_ship_storage_update_sound() -> void:
	if inventory_menu_is_open() or scrap_processor_menu_is_open() or crafting_table_menu_is_open() or storage_crate_menu_is_open():
		play_sound("ship_storage_update")


func build_rooms() -> void:
	room_colors = {
		"Weapons": Color8(50, 59, 72),
		"Pilot": Color8(42, 67, 78),
		"Corridor": Color8(45, 51, 58),
		"Medbay": Color8(48, 70, 66),
		"Tech": Color8(58, 58, 78)
	}
	rooms = [
		{"name": "Weapons", "rect": Rect2i(1, 1, 6, 13)},
		{"name": "Pilot", "rect": Rect2i(8, 1, 8, 4)},
		{"name": "Corridor", "rect": Rect2i(8, 6, 8, 3)},
		{"name": "Medbay", "rect": Rect2i(8, 10, 8, 4)},
		{"name": "Tech", "rect": Rect2i(17, 1, 6, 13)}
	]


func build_map() -> void:
	ship_map.clear()
	for y in range(GRID_H):
		var row := []
		for x in range(GRID_W):
			row.append(".")
		ship_map.append(row)

	for x in range(GRID_W):
		set_wall(x, 0)
		set_wall(x, GRID_H - 1)
	for y in range(GRID_H):
		set_wall(0, y)
		set_wall(GRID_W - 1, y)

	for y in range(1, GRID_H - 1):
		set_wall(7, y)
		set_wall(16, y)
	set_floor(7, 7)
	set_floor(16, 7)

	for x in range(8, 16):
		set_wall(x, 5)
		set_wall(x, 9)
	set_floor(11, 5)
	set_floor(12, 5)
	set_floor(11, 9)
	set_floor(12, 9)


func setup_room_states() -> void:
	room_states.clear()
	for room in rooms:
		var room_name: String = room["name"]
		room_states[room_name] = {"pressure": 100.0, "oxygen": 100.0}
	oxygen = get_average_room_oxygen()


func setup_bulkheads() -> void:
	bulkheads = [
		{"id": "weapons_corridor", "label": "Weapons/Corridor", "rooms": ["Weapons", "Corridor"], "cells": [Vector2i(7, 7)], "closed": false},
		{"id": "corridor_tech", "label": "Corridor/Tech", "rooms": ["Corridor", "Tech"], "cells": [Vector2i(16, 7)], "closed": false},
		{"id": "pilot_corridor", "label": "Pilot/Corridor", "rooms": ["Pilot", "Corridor"], "cells": [Vector2i(11, 5), Vector2i(12, 5)], "closed": false},
		{"id": "corridor_medbay", "label": "Corridor/Medbay", "rooms": ["Corridor", "Medbay"], "cells": [Vector2i(11, 9), Vector2i(12, 9)], "closed": false}
	]


func setup_systems() -> void:
	system_order = ["reactor", "scrap_processor", "crafting_table", "pilot", "weapons", "shields", "life_support", "engines", "medbay"]
	power_order = ["life_support", "shields", "engines", "weapons", "medbay"]
	systems = {
		"reactor": {"label": "Reactor", "short": "R", "grid": Vector2i(18, 11), "room": "Tech", "hp": 100.0, "max_hp": 100.0, "specialist": "Engineer", "power_max": 0},
		"scrap_processor": {"label": "Scrap Processor", "short": "M+", "grid": Vector2i(19, 7), "room": "Tech", "hp": 100.0, "max_hp": 100.0, "specialist": "Quartermaster", "power_max": 0},
		"crafting_table": {"label": "Crafting Table", "short": "CT", "grid": Vector2i(18, 8), "room": "Tech", "hp": 100.0, "max_hp": 100.0, "specialist": "Quartermaster", "power_max": 0},
		"pilot": {"label": "Pilot Console", "short": "P", "grid": Vector2i(11, 2), "room": "Pilot", "hp": 100.0, "max_hp": 100.0, "specialist": "Pilot", "power_max": 0},
		"weapons": {"label": "Weapons", "short": "W", "grid": Vector2i(4, 4), "room": "Weapons", "hp": 100.0, "max_hp": 100.0, "specialist": "Engineer", "power_max": 2},
		"shields": {"label": "Shields", "short": "S", "grid": Vector2i(19, 4), "room": "Tech", "hp": 100.0, "max_hp": 100.0, "specialist": "Engineer", "power_max": 2},
		"life_support": {"label": "Life Support", "short": "O2", "grid": Vector2i(19, 9), "room": "Tech", "hp": 100.0, "max_hp": 100.0, "specialist": "Engineer", "power_max": 1},
		"engines": {"label": "Engines", "short": "E", "grid": Vector2i(19, 12), "room": "Tech", "hp": 100.0, "max_hp": 100.0, "specialist": "Pilot", "power_max": 2},
		"medbay": {"label": "Med Device", "short": "M", "grid": Vector2i(11, 12), "room": "Medbay", "hp": 100.0, "max_hp": 100.0, "specialist": "Medical Doctor", "power_max": 1}
	}
	power_alloc = {
		"life_support": 1,
		"shields": 1,
		"engines": 1,
		"weapons": 1,
		"medbay": 0
	}


func setup_crew() -> void:
	crew = [make_crew_member_from_character(selected_character_id, get_system_world_position("reactor"))]


func get_character_definition(character_id: String) -> Dictionary:
	for option in character_options:
		if String(option["id"]) == character_id:
			return option
	return character_options[0]


func get_selected_character_definition() -> Dictionary:
	return get_character_definition(selected_character_id)


func make_crew_member_from_character(character_id: String, pos: Vector2) -> Dictionary:
	var definition := get_character_definition(character_id)
	return {
		"name": String(definition["name"]),
		"role": String(definition["role"]),
		"crew_index": int(definition["crew_index"]),
		"pos": pos,
		"health": 100.0,
		"color": Color(definition["color"]),
		"down": false,
		"moving": false,
		"facing": Vector2.DOWN,
		"inventory": inventory_create_starting()
	}


func select_character(character_id: String) -> void:
	selected_character_id = String(get_character_definition(character_id)["id"])
	apply_selected_character_to_local_crew()
	update_character_selection_ui()
	update_hud()
	queue_redraw()


func apply_selected_character_to_local_crew() -> void:
	if crew.is_empty():
		return
	var definition := get_selected_character_definition()
	var member: Dictionary = crew[active_crew]
	member["name"] = String(definition["name"])
	member["role"] = String(definition["role"])
	member["crew_index"] = int(definition["crew_index"])
	member["color"] = Color(definition["color"])
	crew[active_crew] = member


func build_world_labels() -> void:
	room_world_labels.clear()
	for room in rooms:
		var label := make_world_label(room["name"], Color8(218, 226, 232), 12)
		var rect: Rect2i = room["rect"]
		label.position = world_to_screen(SHIP_OFFSET + Vector2(rect.position.x * TILE_SIZE + 7, rect.position.y * TILE_SIZE + 5))
		label.z_index = 20
		add_child(label)
		room_world_labels.append(label)

	system_world_labels.clear()
	for key in system_order:
		var sys: Dictionary = systems[key]
		var label := make_world_label(String(sys["short"]), Color8(247, 252, 255), 10)
		label.custom_minimum_size = Vector2(32, 16)
		label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		label.position = world_to_screen(cell_center(sys["grid"])) + Vector2(-16, -8)
		label.visible = false
		label.z_index = 25
		add_child(label)
		system_world_labels[key] = label

	crew_world_labels.clear()

	enemy_name_label = make_world_label("Enemy raider - outside view only", Color8(245, 214, 190), 13)
	enemy_name_label.position = ENEMY_RECT.position + Vector2(8, -22)
	add_child(enemy_name_label)


func setup_audio() -> void:
	sound_players = {
		"player_fire": make_sound_player(make_tone_stream(760.0, 0.14, 0.34, "laser")),
		"enemy_fire": make_sound_player(make_tone_stream(190.0, 0.18, 0.32, "warning")),
		"shield_hit": make_sound_player(make_tone_stream(430.0, 0.13, 0.26, "pulse")),
		"hull_hit": make_sound_player(make_tone_stream(95.0, 0.22, 0.42, "noise")),
		"breach_start": make_sound_player(make_tone_stream(130.0, 0.28, 0.36, "warning")),
		"breach_sealed": make_sound_player(make_tone_stream(520.0, 0.18, 0.22, "pulse")),
		"repair_done": make_sound_player(make_tone_stream(620.0, 0.16, 0.24, "pulse"))
	}
	for key in SFX_PATHS.keys():
		var stream := load_audio_track(SFX_PATHS[key], LOOPING_SFX_KEYS.has(key))
		if stream == null:
			push_warning("Missing SFX: " + SFX_PATHS[key])
			continue
		sound_players[key] = make_sound_player(stream)
	apply_sfx_volume()


func make_sound_player(stream: AudioStream) -> AudioStreamPlayer:
	var player := AudioStreamPlayer.new()
	player.stream = stream
	player.volume_db = -80.0
	add_child(player)
	return player


func make_tone_stream(frequency: float, duration: float, volume: float, mode: String) -> AudioStreamWAV:
	var sample_count: int = int(float(SOUND_RATE) * duration)
	var bytes := PackedByteArray()
	bytes.resize(sample_count * 2)

	for i in range(sample_count):
		var t: float = float(i) / float(SOUND_RATE)
		var ratio: float = float(i) / float(max(1, sample_count - 1))
		var envelope: float = max(0.0, 1.0 - ratio)
		var sample: float = 0.0
		if mode == "laser":
			var f: float = lerpf(frequency, frequency * 0.55, ratio)
			sample = sin(TAU * f * t) * envelope
		elif mode == "warning":
			sample = sin(TAU * frequency * t) * (0.55 + 0.45 * sin(TAU * 18.0 * t)) * envelope
		elif mode == "pulse":
			sample = sin(TAU * frequency * t) * exp(-ratio * 5.0)
		else:
			sample = (randf() * 2.0 - 1.0) * envelope

		var pcm: int = int(clampf(sample * volume, -1.0, 1.0) * 32767.0)
		if pcm < 0:
			pcm += 65536
		bytes[i * 2] = pcm & 0xff
		bytes[i * 2 + 1] = (pcm >> 8) & 0xff

	var stream := AudioStreamWAV.new()
	stream.format = AudioStreamWAV.FORMAT_16_BITS
	stream.mix_rate = SOUND_RATE
	stream.stereo = false
	stream.data = bytes
	return stream


func play_sound(sound_key: String) -> void:
	if not audio_enabled:
		return
	if not sound_players.has(sound_key):
		return
	var player: AudioStreamPlayer = sound_players[sound_key]
	apply_sfx_volume()
	player.stop()
	player.play()


func stop_sound(sound_key: String) -> void:
	if not sound_players.has(sound_key):
		return
	var player: AudioStreamPlayer = sound_players[sound_key]
	player.stop()


func setup_music() -> void:
	music_tracks.clear()
	for key in MUSIC_PATHS.keys():
		var track_path: String = MUSIC_PATHS[key]
		var stream := load_wav_track(track_path)
		if stream == null:
			push_warning("Missing music track: " + track_path)
			continue
		music_tracks[key] = stream

	music_player = AudioStreamPlayer.new()
	add_child(music_player)
	music_player.finished.connect(_on_music_finished)
	apply_music_volume()
	update_music_state()


func load_audio_track(track_path: String, loop_stream := true) -> AudioStream:
	var imported = ResourceLoader.load(track_path)
	if imported is AudioStreamWAV:
		var imported_wav: AudioStreamWAV = imported.duplicate(true)
		configure_wav_loop(imported_wav, loop_stream)
		return imported_wav
	if imported is AudioStreamOggVorbis:
		var imported_ogg: AudioStreamOggVorbis = imported.duplicate(true)
		imported_ogg.loop = loop_stream
		return imported_ogg
	if track_path.to_lower().ends_with(".wav"):
		return load_wav_track(track_path, loop_stream)
	return null


func load_wav_track(track_path: String, loop_stream := true) -> AudioStreamWAV:
	var imported = ResourceLoader.load(track_path)
	if imported is AudioStreamWAV:
		var imported_stream: AudioStreamWAV = imported.duplicate(true)
		configure_wav_loop(imported_stream, loop_stream)
		return imported_stream

	var file := FileAccess.open(track_path, FileAccess.READ)
	if file == null:
		return null

	var bytes := file.get_buffer(file.get_length())
	if bytes.size() < 44:
		return null
	if read_ascii(bytes, 0, 4) != "RIFF" or read_ascii(bytes, 8, 4) != "WAVE":
		return null

	var cursor := 12
	var channels := 0
	var sample_rate := 0
	var bits_per_sample := 0
	var data_offset := -1
	var data_size := 0
	while cursor + 8 <= bytes.size():
		var chunk_id := read_ascii(bytes, cursor, 4)
		var chunk_size := read_u32_le(bytes, cursor + 4)
		var chunk_start := cursor + 8
		if chunk_start + chunk_size > bytes.size():
			break
		if chunk_id == "fmt ":
			var audio_format := read_u16_le(bytes, chunk_start)
			channels = read_u16_le(bytes, chunk_start + 2)
			sample_rate = read_u32_le(bytes, chunk_start + 4)
			bits_per_sample = read_u16_le(bytes, chunk_start + 14)
			if audio_format != 1:
				return null
		elif chunk_id == "data":
			data_offset = chunk_start
			data_size = chunk_size
			break
		cursor = chunk_start + chunk_size + (chunk_size % 2)

	if data_offset < 0 or data_size <= 0:
		return null
	if bits_per_sample != 16 or (channels != 1 and channels != 2):
		return null

	var stream := AudioStreamWAV.new()
	stream.format = AudioStreamWAV.FORMAT_16_BITS
	stream.mix_rate = sample_rate
	stream.stereo = channels == 2
	stream.data = bytes.slice(data_offset, data_offset + data_size)
	if loop_stream:
		configure_wav_loop(stream, true, int(data_size / (2 * channels)))
	else:
		configure_wav_loop(stream, false)
	return stream


func configure_wav_loop(stream: AudioStreamWAV, loop_stream: bool, fallback_loop_end := 0) -> void:
	if loop_stream:
		stream.loop_mode = AudioStreamWAV.LOOP_FORWARD
		stream.loop_begin = 0
		if fallback_loop_end > 0:
			stream.loop_end = fallback_loop_end
		elif stream.loop_end <= 0:
			stream.loop_end = max(1, int(stream.get_length() * float(stream.mix_rate)))
	else:
		stream.loop_mode = AudioStreamWAV.LOOP_DISABLED
		stream.loop_begin = 0


func read_ascii(bytes: PackedByteArray, offset: int, length: int) -> String:
	var slice := PackedByteArray()
	for i in range(length):
		if offset + i >= bytes.size():
			break
		slice.append(bytes[offset + i])
	return slice.get_string_from_ascii()


func read_u16_le(bytes: PackedByteArray, offset: int) -> int:
	return int(bytes[offset]) | (int(bytes[offset + 1]) << 8)


func read_u32_le(bytes: PackedByteArray, offset: int) -> int:
	return int(bytes[offset]) | (int(bytes[offset + 1]) << 8) | (int(bytes[offset + 2]) << 16) | (int(bytes[offset + 3]) << 24)


func get_music_key_for_phase() -> String:
	if game_phase == "combat" or game_phase == "lost":
		return "battle"
	if game_phase == "reward" or game_phase == "finished":
		return "win"
	return "peace"


func update_music_state() -> void:
	if music_player == null:
		return
	var music_key := get_music_key_for_phase()
	if music_key != current_music_key:
		play_music(music_key)
	elif not music_player.playing and music_tracks.has(music_key):
		music_player.play()


func ensure_audio_from_user_action() -> void:
	if not audio_enabled:
		return
	apply_sfx_volume()
	if music_player == null:
		return
	apply_music_volume()
	var music_key := get_music_key_for_phase()
	if not audio_user_started:
		audio_user_started = true
		if music_tracks.has(music_key):
			current_music_key = music_key
			music_player.stop()
			music_player.stream = music_tracks[music_key]
			music_player.play()
			update_music_volume_ui()
		else:
			update_music_state()
	elif not music_player.playing:
		update_music_state()


func play_music(music_key: String) -> void:
	if music_player == null:
		return
	if not music_tracks.has(music_key):
		return
	current_music_key = music_key
	music_player.stop()
	music_player.stream = music_tracks[music_key]
	apply_music_volume()
	music_player.play()
	update_music_volume_ui()


func _on_music_finished() -> void:
	if current_music_key != "":
		play_music(current_music_key)


func set_music_volume_percent(value: int) -> void:
	music_volume_percent = clampi(value, 0, 100)
	if music_volume_percent > 0:
		music_last_nonzero_percent = music_volume_percent
	apply_music_volume()
	update_music_volume_ui()


func adjust_music_volume(delta: int) -> void:
	set_music_volume_percent(music_volume_percent + delta)


func toggle_music_mute() -> void:
	if music_volume_percent <= 0:
		set_music_volume_percent(music_last_nonzero_percent)
	else:
		set_music_volume_percent(0)


func _on_music_volume_changed(value: float) -> void:
	set_music_volume_percent(int(round(value)))


func apply_music_volume() -> void:
	if music_player == null:
		return
	if music_volume_percent <= 0:
		music_player.volume_db = -80.0
	else:
		music_player.volume_db = linear_to_db(float(music_volume_percent) / 100.0)


func update_music_volume_ui() -> void:
	if music_volume_label:
		var state := "Music"
		if current_music_key != "":
			state = current_music_key.capitalize()
		music_volume_label.text = "%s %d%%" % [state, music_volume_percent]
	if music_mute_button:
		music_mute_button.text = "Unmute" if music_volume_percent <= 0 else "Mute"
	if music_volume_slider:
		music_volume_slider.set_value_no_signal(float(music_volume_percent))


func set_sfx_volume_percent(value: int) -> void:
	sfx_volume_percent = clampi(value, 0, 100)
	if sfx_volume_percent > 0:
		sfx_last_nonzero_percent = sfx_volume_percent
	apply_sfx_volume()
	update_sfx_volume_ui()


func adjust_sfx_volume(delta: int) -> void:
	set_sfx_volume_percent(sfx_volume_percent + delta)


func toggle_sfx_mute() -> void:
	if sfx_volume_percent <= 0:
		set_sfx_volume_percent(sfx_last_nonzero_percent)
	else:
		set_sfx_volume_percent(0)


func _on_sfx_volume_changed(value: float) -> void:
	set_sfx_volume_percent(int(round(value)))


func apply_sfx_volume() -> void:
	var volume_db := -80.0
	if sfx_volume_percent > 0:
		volume_db = linear_to_db(float(sfx_volume_percent) / 100.0)
	for player in sound_players.values():
		var audio_player: AudioStreamPlayer = player
		audio_player.volume_db = volume_db


func update_sfx_volume_ui() -> void:
	if sfx_volume_label:
		sfx_volume_label.text = "SFX %d%%" % sfx_volume_percent
	if sfx_mute_button:
		sfx_mute_button.text = "Unmute" if sfx_volume_percent <= 0 else "Mute"
	if sfx_volume_slider:
		sfx_volume_slider.set_value_no_signal(float(sfx_volume_percent))


func toggle_multiplayer_connection() -> void:
	ensure_audio_from_user_action()
	if game_mode != GAME_MODE_MULTIPLAYER:
		select_multiplayer_mode()
		return
	if multiplayer_socket != null:
		disconnect_multiplayer("MP offline")
	else:
		connect_multiplayer()


func select_singleplayer_mode() -> void:
	ensure_audio_from_user_action()
	set_game_mode(GAME_MODE_SINGLEPLAYER)


func select_multiplayer_mode() -> void:
	ensure_audio_from_user_action()
	set_game_mode(GAME_MODE_MULTIPLAYER)
	connect_multiplayer()


func set_game_mode(mode: String) -> void:
	close_pilot_power_menu()
	close_scrap_processor_menu()
	close_crafting_table_menu()
	hide_galaxy_story_popup()
	hide_galaxy_event_popup()
	hide_galaxy_map_menu()
	apply_selected_character_to_local_crew()
	game_mode = mode
	if start_overlay:
		start_overlay.visible = game_mode == GAME_MODE_MENU
	if mode == GAME_MODE_MENU:
		if game_paused:
			set_game_paused(false)
		disconnect_multiplayer("MP offline")
		remote_players.clear()
	elif mode == GAME_MODE_SINGLEPLAYER:
		disconnect_multiplayer("SP local")
		remote_players.clear()
	elif mode == GAME_MODE_MULTIPLAYER:
		multiplayer_url = get_default_multiplayer_url()
		multiplayer_status = "MP ready"
		if multiplayer_url_edit:
			multiplayer_url_edit.text = multiplayer_url
	update_multiplayer_ui()
	update_hud()
	queue_redraw()


func return_to_mode_menu() -> void:
	set_game_mode(GAME_MODE_MENU)
	add_log("Returned to mode menu.")


func connect_multiplayer() -> void:
	if game_mode != GAME_MODE_MULTIPLAYER:
		return
	if multiplayer_socket != null:
		disconnect_multiplayer("MP reconnecting")
	multiplayer_url = get_default_multiplayer_url()
	if multiplayer_url_edit:
		var text := multiplayer_url_edit.text.strip_edges()
		if text != "":
			multiplayer_url = text
	multiplayer_socket = WebSocketPeer.new()
	var error := multiplayer_socket.connect_to_url(multiplayer_url)
	if error != OK:
		multiplayer_socket = null
		multiplayer_enabled = false
		multiplayer_connected = false
		multiplayer_status = "MP connect failed"
		play_sound("error_buzz")
		add_log("Multiplayer connect failed: " + multiplayer_url)
		update_multiplayer_ui()
		return
	multiplayer_enabled = true
	multiplayer_connected = false
	multiplayer_client_id = ""
	multiplayer_send_timer = 0.0
	remote_players.clear()
	multiplayer_status = "MP connecting"
	add_log("Multiplayer connecting: " + multiplayer_url)
	update_multiplayer_ui()


func disconnect_multiplayer(status_text: String = "MP offline") -> void:
	if multiplayer_socket != null:
		multiplayer_socket.close()
	multiplayer_socket = null
	multiplayer_enabled = false
	multiplayer_connected = false
	multiplayer_client_id = ""
	multiplayer_send_timer = 0.0
	remote_players.clear()
	multiplayer_status = status_text
	update_multiplayer_ui()


func get_default_multiplayer_url() -> String:
	if OS.has_feature("web"):
		var protocol = JavaScriptBridge.eval("window.location.protocol", true)
		var host = JavaScriptBridge.eval("window.location.host", true)
		if typeof(host) == TYPE_STRING and String(host) != "":
			var scheme := "wss" if String(protocol) == "https:" else "ws"
			return "%s://%s/ws" % [scheme, String(host)]
	return MULTIPLAYER_DEFAULT_URL


func get_member_color(member: Dictionary) -> Color:
	var value = member.get("color", Color.WHITE)
	if typeof(value) == TYPE_COLOR:
		return value
	return Color.WHITE


func get_member_facing(member: Dictionary) -> Vector2:
	var value = member.get("facing", Vector2.DOWN)
	if typeof(value) == TYPE_VECTOR2:
		var facing := Vector2(value)
		if facing.length() > 0.01:
			return facing.normalized()
	return Vector2.DOWN


func get_member_network_state(member: Dictionary) -> String:
	if bool(member.get("down", false)):
		return "down"
	if not current_task.is_empty():
		return "task"
	if bool(member.get("moving", false)):
		return "move"
	return "idle"


func get_character_animation_frame(state: String, moving: bool) -> int:
	if state == "down":
		return 0
	if state == "task":
		return 4 + int(Time.get_ticks_msec() / 140) % 4
	if moving or state == "move":
		return int(Time.get_ticks_msec() / 120) % 8
	return 0


func get_role_sprite_row(role: String) -> int:
	match role:
		"Pilot":
			return 0
		"Medical Doctor":
			return 1
		"Security Officer":
			return 2
		"Quartermaster":
			return 3
		_:
			return -1


func update_multiplayer(delta: float) -> void:
	if game_mode != GAME_MODE_MULTIPLAYER:
		if multiplayer_socket != null:
			disconnect_multiplayer("SP local")
		return
	if multiplayer_socket == null:
		return
	multiplayer_socket.poll()
	var state := multiplayer_socket.get_ready_state()
	if state == WebSocketPeer.STATE_OPEN:
		if not multiplayer_connected:
			multiplayer_connected = true
			multiplayer_status = "MP connected"
			add_log("Multiplayer connected.")
		receive_multiplayer_packets()
		update_remote_player_timeouts()
		if delta > 0.0:
			multiplayer_send_timer -= delta
			if multiplayer_send_timer <= 0.0:
				multiplayer_send_timer = MULTIPLAYER_SEND_INTERVAL
				send_multiplayer_position()
	elif state == WebSocketPeer.STATE_CONNECTING:
		multiplayer_status = "MP connecting"
	elif state == WebSocketPeer.STATE_CLOSING:
		multiplayer_status = "MP closing"
	elif state == WebSocketPeer.STATE_CLOSED:
		var status_text := "MP disconnected" if multiplayer_enabled else "MP offline"
		disconnect_multiplayer(status_text)
	update_multiplayer_ui()


func receive_multiplayer_packets() -> void:
	if multiplayer_socket == null:
		return
	while multiplayer_socket.get_available_packet_count() > 0:
		var packet := multiplayer_socket.get_packet()
		var parsed = JSON.parse_string(packet.get_string_from_utf8())
		if typeof(parsed) != TYPE_DICTIONARY:
			continue
		handle_multiplayer_message(parsed)


func handle_multiplayer_message(message: Dictionary) -> void:
	var message_type := String(message.get("type", ""))
	match message_type:
		"welcome":
			multiplayer_client_id = String(message.get("id", ""))
			remote_players.clear()
			var players = message.get("players", [])
			if typeof(players) == TYPE_ARRAY:
				for player in players:
					if typeof(player) == TYPE_DICTIONARY:
						set_remote_player_state(String(player.get("id", "")), player)
			if message.has("worldState"):
				apply_multiplayer_world_state(message["worldState"])
			multiplayer_status = "MP " + multiplayer_client_id
		"world_state":
			apply_multiplayer_world_state(message.get("worldState", {}))
		"position":
			set_remote_player_state(String(message.get("id", "")), message)
		"player_left":
			remote_players.erase(String(message.get("id", "")))
		"player_joined":
			var joined_id := String(message.get("id", ""))
			if joined_id != "" and joined_id != multiplayer_client_id and not remote_players.has(joined_id):
				var spawn_pos := get_ship_world_rect().get_center()
				remote_players[joined_id] = make_remote_player_defaults(joined_id, spawn_pos)
		"hazard_spawned":
			apply_multiplayer_hazard_spawned(message.get("hazard", {}))
		"hazard_updated":
			apply_multiplayer_hazard_updated(message.get("hazard", {}))
		"hazard_removed":
			apply_multiplayer_hazard_removed(int(message.get("hazard_id", message.get("hazardId", -1))))
		"room_state_updated":
			apply_multiplayer_room_state_updated(message)
		"bulkhead_updated":
			apply_multiplayer_bulkhead_updated(message.get("bulkhead", {}))
		"error":
			multiplayer_status = "MP error"
			play_sound("error_buzz")


func make_remote_player_defaults(player_id: String, pos: Vector2) -> Dictionary:
	var now := get_multiplayer_time()
	return {
		"pos": pos,
		"draw_pos": pos,
		"velocity": Vector2.ZERO,
		"facing": Vector2.DOWN,
		"last_seen": now,
		"samples": [{"time": now, "pos": pos}],
		"name": player_id,
		"role": "Engineer",
		"crew_index": 0,
		"state": "idle",
		"moving": false,
		"down": false,
		"color": get_default_remote_color(player_id)
	}


func get_default_remote_color(player_id: String) -> Color:
	var palette := [
		Color8(96, 202, 255),
		Color8(255, 196, 92),
		Color8(133, 232, 146),
		Color8(246, 125, 175),
		Color8(178, 145, 255),
		Color8(255, 138, 102)
	]
	var sum := 0
	for i in range(player_id.length()):
		sum += player_id.unicode_at(i)
	return palette[sum % palette.size()]


func get_player_color_from_state(state: Dictionary, fallback: Color) -> Color:
	if state.has("color_r") or state.has("color_g") or state.has("color_b"):
		return Color(
			clampf(float(state.get("color_r", fallback.r)), 0.0, 1.0),
			clampf(float(state.get("color_g", fallback.g)), 0.0, 1.0),
			clampf(float(state.get("color_b", fallback.b)), 0.0, 1.0),
			1.0
		)
	return fallback


func get_player_facing_from_state(state: Dictionary, fallback: Vector2) -> Vector2:
	var facing := Vector2(
		float(state.get("facing_x", fallback.x)),
		float(state.get("facing_y", fallback.y))
	)
	if facing.length() > 0.01:
		return facing.normalized()
	return fallback


func set_remote_player_state(player_id: String, state: Dictionary) -> void:
	if player_id == "" or player_id == multiplayer_client_id:
		return
	var now := get_multiplayer_time()
	var new_pos := Vector2(float(state.get("x", 0.0)), float(state.get("y", 0.0)))
	var draw_pos := new_pos
	var velocity := Vector2.ZERO
	var previous_player := make_remote_player_defaults(player_id, new_pos)
	if remote_players.has(player_id):
		previous_player = remote_players[player_id]
		var previous_pos := Vector2(previous_player.get("pos", new_pos))
		draw_pos = Vector2(previous_player.get("draw_pos", previous_pos))
		var elapsed := maxf(now - float(previous_player.get("last_seen", now)), 0.001)
		velocity = (new_pos - previous_pos) / elapsed
		if draw_pos.distance_to(new_pos) > MULTIPLAYER_REMOTE_SNAP_DISTANCE:
			draw_pos = new_pos
	var samples: Array = previous_player.get("samples", [])
	samples.append({"time": now, "pos": new_pos})
	while samples.size() > MULTIPLAYER_REMOTE_SAMPLE_LIMIT:
		samples.pop_front()
	var remote_state := String(state.get("state", previous_player.get("state", "idle")))
	var moving := bool(state.get("moving", previous_player.get("moving", false)))
	if velocity.length() > 10.0:
		moving = true
	remote_players[player_id] = {
		"pos": new_pos,
		"draw_pos": draw_pos,
		"velocity": velocity,
		"facing": get_player_facing_from_state(state, Vector2(previous_player.get("facing", Vector2.DOWN))),
		"last_seen": now,
		"samples": samples,
		"name": String(state.get("name", previous_player.get("name", player_id))).left(32),
		"role": String(state.get("role", previous_player.get("role", "Engineer"))).left(32),
		"crew_index": int(state.get("crew_index", previous_player.get("crew_index", 0))),
		"state": remote_state.left(16),
		"moving": moving,
		"down": bool(state.get("down", previous_player.get("down", false))),
		"frame": int(state.get("frame", get_character_animation_frame(remote_state, moving))),
		"color": get_player_color_from_state(state, Color(previous_player.get("color", get_default_remote_color(player_id))))
	}


func send_multiplayer_position() -> void:
	if game_mode != GAME_MODE_MULTIPLAYER:
		return
	if multiplayer_socket == null or multiplayer_socket.get_ready_state() != WebSocketPeer.STATE_OPEN:
		return
	if crew.is_empty() or active_crew < 0 or active_crew >= crew.size():
		return
	var member: Dictionary = crew[active_crew]
	var pos := Vector2(member["pos"])
	var facing := get_member_facing(member)
	var color := get_member_color(member)
	var state := get_member_network_state(member)
	var moving := bool(member.get("moving", false))
	var payload := {
		"type": "position",
		"v": MULTIPLAYER_PROTOCOL_VERSION,
		"x": pos.x,
		"y": pos.y,
		"name": String(member.get("name", "Crew")),
		"role": String(member.get("role", "Engineer")),
		"crew_index": int(member.get("crew_index", active_crew)),
		"state": state,
		"moving": moving,
		"down": bool(member.get("down", false)),
		"facing_x": facing.x,
		"facing_y": facing.y,
		"frame": get_character_animation_frame(state, moving),
		"color_r": color.r,
		"color_g": color.g,
		"color_b": color.b
	}
	multiplayer_socket.send_text(JSON.stringify(payload))


func multiplayer_world_sync_enabled() -> bool:
	return game_mode == GAME_MODE_MULTIPLAYER


func multiplayer_can_send_world_request() -> bool:
	return multiplayer_world_sync_enabled() and multiplayer_socket != null and multiplayer_socket.get_ready_state() == WebSocketPeer.STATE_OPEN


func send_multiplayer_world_request(payload: Dictionary) -> bool:
	if not multiplayer_can_send_world_request():
		add_log("Multiplayer world sync is not connected.")
		show_toast("MP world sync offline", Color8(255, 210, 96), EVENT_ICON_WARNING)
		return false
	payload["v"] = MULTIPLAYER_PROTOCOL_VERSION
	multiplayer_socket.send_text(JSON.stringify(payload))
	return true


func vector_to_network_cell(cell: Vector2i) -> Dictionary:
	return {"x": cell.x, "y": cell.y}


func room_state_to_network(room_name: String) -> Dictionary:
	return {
		"room": room_name,
		"pressure": get_room_pressure(room_name),
		"oxygen": get_room_oxygen(room_name)
	}


func request_multiplayer_spawn_breach_at(cell: Vector2i, severity: String, source: String = "") -> bool:
	var room_name := get_room_at_cell(cell)
	if room_name == "":
		add_log("Cannot spawn synced breach outside a room.")
		return false
	return send_multiplayer_world_request({
		"type": "request_spawn_breach",
		"grid": vector_to_network_cell(cell),
		"room": room_name,
		"severity": severity,
		"source": source,
		"room_state": room_state_to_network(room_name)
	})


func request_multiplayer_breach_action(action: String, hazard: Dictionary, extra: Dictionary = {}) -> bool:
	if hazard.is_empty():
		return false
	var payload := extra.duplicate(true)
	payload["type"] = "request_breach_action"
	payload["action"] = action
	payload["hazard_id"] = int(hazard["id"])
	payload["actor_role"] = get_active_role()
	payload["room_state"] = room_state_to_network(String(hazard.get("room", "")))
	return send_multiplayer_world_request(payload)


func request_multiplayer_bulkhead_toggle(index: int) -> bool:
	if index < 0 or index >= bulkheads.size():
		return false
	var bulkhead: Dictionary = bulkheads[index]
	return send_multiplayer_world_request({
		"type": "request_breach_action",
		"action": "toggle_bulkhead",
		"bulkhead_id": String(bulkhead.get("id", "")),
		"closed": not bool(bulkhead.get("closed", false))
	})


func network_cell_to_vector(value) -> Vector2i:
	if typeof(value) == TYPE_DICTIONARY:
		return Vector2i(int(value.get("x", 0)), int(value.get("y", 0)))
	if typeof(value) == TYPE_ARRAY and value.size() >= 2:
		return Vector2i(int(value[0]), int(value[1]))
	return Vector2i.ZERO


func network_hazard_to_local(data) -> Dictionary:
	if typeof(data) != TYPE_DICTIONARY:
		return {}
	var hazard_id := int(data.get("id", -1))
	var hazard_type := String(data.get("type", ""))
	if hazard_id <= 0 or hazard_type == "":
		return {}
	var grid := network_cell_to_vector(data.get("grid", {"x": int(data.get("grid_x", 0)), "y": int(data.get("grid_y", 0))}))
	var clamps: Array = data.get("clamps", [false, false, false, false])
	while clamps.size() < 4:
		clamps.append(false)
	return {
		"id": hazard_id,
		"type": hazard_type,
		"grid": grid,
		"room": String(data.get("room", get_room_at_cell(grid))),
		"sealed": bool(data.get("sealed", false)),
		"integrity": float(data.get("integrity", 0.0)),
		"source": String(data.get("source", "")),
		"severity": String(data.get("severity", "hole")),
		"repair_stage": String(data.get("repair_stage", data.get("repairStage", "align"))),
		"patched": bool(data.get("patched", false)),
		"align": float(data.get("align", 0.0)),
		"clamps": [bool(clamps[0]), bool(clamps[1]), bool(clamps[2]), bool(clamps[3])],
		"weld": float(data.get("weld", 0.0)),
		"needs_engineer": bool(data.get("needs_engineer", data.get("needsEngineer", false)))
	}


func network_bulkhead_to_local(data) -> Dictionary:
	if typeof(data) != TYPE_DICTIONARY:
		return {}
	var cells := []
	var network_cells = data.get("cells", [])
	if typeof(network_cells) == TYPE_ARRAY:
		for cell_data in network_cells:
			cells.append(network_cell_to_vector(cell_data))
	var linked_rooms := []
	var rooms_data = data.get("rooms", [])
	if typeof(rooms_data) == TYPE_ARRAY:
		for room_name in rooms_data:
			linked_rooms.append(String(room_name))
	return {
		"id": String(data.get("id", "")),
		"label": String(data.get("label", "")),
		"rooms": linked_rooms,
		"cells": cells,
		"closed": bool(data.get("closed", false))
	}


func apply_multiplayer_world_state(state) -> void:
	if typeof(state) != TYPE_DICTIONARY:
		return
	if state.has("roomStates"):
		var next_room_states := {}
		for room in rooms:
			var room_name := String(room["name"])
			next_room_states[room_name] = {"pressure": 100.0, "oxygen": 100.0}
		var network_room_states = state["roomStates"]
		if typeof(network_room_states) == TYPE_DICTIONARY:
			for room_name in network_room_states.keys():
				var room_state = network_room_states[room_name]
				if typeof(room_state) == TYPE_DICTIONARY:
					next_room_states[String(room_name)] = {
						"pressure": clampf(float(room_state.get("pressure", 100.0)), 0.0, 100.0),
						"oxygen": clampf(float(room_state.get("oxygen", 100.0)), 0.0, 100.0)
					}
		room_states = next_room_states
		oxygen = get_average_room_oxygen()
	if state.has("bulkheads"):
		var next_bulkheads := []
		var network_bulkheads = state["bulkheads"]
		if typeof(network_bulkheads) == TYPE_ARRAY:
			for bulkhead_data in network_bulkheads:
				var bulkhead := network_bulkhead_to_local(bulkhead_data)
				if not bulkhead.is_empty():
					next_bulkheads.append(bulkhead)
		if not next_bulkheads.is_empty():
			bulkheads = next_bulkheads
	if state.has("hazards"):
		hazards.clear()
		var network_hazards = state["hazards"]
		if typeof(network_hazards) == TYPE_ARRAY:
			for hazard_data in network_hazards:
				var hazard := network_hazard_to_local(hazard_data)
				if not hazard.is_empty():
					hazards.append(hazard)
	if state.has("nextHazardId"):
		next_hazard_id = max(next_hazard_id, int(state["nextHazardId"]))
	if active_breach_id != -1 and get_hazard_index(active_breach_id) == -1:
		close_breach_minigame()
	update_hud()
	queue_redraw()


func upsert_multiplayer_hazard(hazard: Dictionary, show_feedback: bool) -> void:
	if hazard.is_empty():
		return
	var index := get_hazard_index(int(hazard["id"]))
	var was_new := index == -1
	if was_new:
		hazards.append(hazard)
	else:
		hazards[index] = hazard
	next_hazard_id = max(next_hazard_id, int(hazard["id"]) + 1)
	if show_feedback and was_new and String(hazard.get("type", "")) == "breach":
		play_sound("breach_start")
		show_hull_breach_alert(String(hazard.get("room", "")))
		show_world_event("BREACH", hazard_world_position(hazard), Color8(255, 82, 72), EVENT_ICON_WARNING, 2.2)
	update_hud()
	queue_redraw()


func count_locked_clamps(hazard: Dictionary) -> int:
	var count := 0
	var clamps: Array = hazard.get("clamps", [])
	for clamp_set in clamps:
		if bool(clamp_set):
			count += 1
	return count


func apply_multiplayer_hazard_spawned(data) -> void:
	upsert_multiplayer_hazard(network_hazard_to_local(data), true)


func apply_multiplayer_hazard_updated(data) -> void:
	var hazard := network_hazard_to_local(data)
	if hazard.is_empty():
		return
	var previous := {}
	var index := get_hazard_index(int(hazard["id"]))
	if index != -1:
		previous = hazards[index].duplicate(true)
	upsert_multiplayer_hazard(hazard, false)
	if not previous.is_empty():
		if not bool(previous.get("patched", false)) and bool(hazard.get("patched", false)):
			play_sound("breach_sealed")
			show_world_event("PATCH SET", hazard_world_position(hazard), Color8(255, 222, 112), EVENT_ICON_CHECK)
			add_log("Emergency patch seated. Leak reduced.")
		elif not bool(previous.get("needs_engineer", false)) and bool(hazard.get("needs_engineer", false)):
			play_sound("breach_sealed")
			show_world_event("ENGINEER REQUIRED", hazard_world_position(hazard), Color8(255, 218, 120), EVENT_ICON_WARNING, 2.2)
			add_log("Breach sealed temporarily at 40%. Engineer must finish it.")
		elif count_locked_clamps(hazard) > count_locked_clamps(previous):
			if all_breach_clamps_set(hazard):
				show_world_event("READY TO WELD", hazard_world_position(hazard), Color8(255, 224, 115), EVENT_ICON_CHECK, 2.1)
				add_log("All clamps locked. Ready to weld.")
			else:
				show_world_event("CLAMP LOCKED", hazard_world_position(hazard), Color8(124, 239, 142), EVENT_ICON_LOCK)
				add_log("Clamp locked.")


func apply_multiplayer_hazard_removed(hazard_id: int) -> void:
	var index := get_hazard_index(hazard_id)
	if index == -1:
		return
	var hazard: Dictionary = hazards[index]
	var breach_pos := hazard_world_position(hazard)
	hazards.remove_at(index)
	if active_breach_id == hazard_id:
		active_breach_id = -1
		breach_popup_anchor_world = breach_pos
		has_breach_popup_anchor = true
		breach_popup_close_timer = 1.0
		breach_popup_complete_message = "Hull breach sealed. Popup closing..."
	play_sound("breach_sealed")
	play_sound("repair_done")
	show_world_event("BREACH SEALED", breach_pos, Color8(120, 244, 158), EVENT_ICON_CHECK, 2.2)
	add_log("Hull breach sealed.")
	update_hud()
	queue_redraw()


func apply_multiplayer_room_state_updated(message: Dictionary) -> void:
	var room_name := String(message.get("room", ""))
	if room_name == "" or not room_states.has(room_name):
		return
	var state = message.get("state", {})
	if typeof(state) != TYPE_DICTIONARY:
		return
	set_room_atmosphere(room_name, float(state.get("pressure", get_room_pressure(room_name))), float(state.get("oxygen", get_room_oxygen(room_name))))
	oxygen = get_average_room_oxygen()
	update_hud()


func apply_multiplayer_bulkhead_updated(data) -> void:
	var bulkhead := network_bulkhead_to_local(data)
	if bulkhead.is_empty():
		return
	var index := find_bulkhead_index(String(bulkhead.get("id", "")))
	if index == -1:
		bulkheads.append(bulkhead)
	else:
		bulkheads[index] = bulkhead
	if bool(bulkhead.get("closed", false)):
		move_crew_out_of_bulkhead_cells(bulkhead)
	update_hud()
	queue_redraw()


func update_remote_player_timeouts() -> void:
	var now := get_multiplayer_time()
	for player_id in remote_players.keys():
		var player: Dictionary = remote_players[player_id]
		if now - float(player.get("last_seen", 0.0)) > MULTIPLAYER_REMOTE_TIMEOUT:
			remote_players.erase(player_id)


func update_remote_player_motion(delta: float) -> void:
	if delta <= 0.0:
		return
	var now := get_multiplayer_time()
	for player_id in remote_players.keys():
		var player: Dictionary = remote_players[player_id]
		var target_pos := Vector2(player.get("pos", Vector2.ZERO))
		var draw_pos := Vector2(player.get("draw_pos", target_pos))
		var desired_pos := get_remote_render_position(player, now)
		if draw_pos.distance_to(desired_pos) > MULTIPLAYER_REMOTE_SNAP_DISTANCE:
			draw_pos = desired_pos
		else:
			var weight := clampf(delta * MULTIPLAYER_REMOTE_SMOOTHING, 0.0, 1.0)
			draw_pos = draw_pos.lerp(desired_pos, weight)
		player["draw_pos"] = draw_pos
		remote_players[player_id] = player


func get_remote_render_position(player: Dictionary, now: float) -> Vector2:
	var samples: Array = player.get("samples", [])
	if samples.size() < 2:
		var target_pos := Vector2(player.get("pos", Vector2.ZERO))
		var velocity := Vector2(player.get("velocity", Vector2.ZERO))
		var age := clampf(now - float(player.get("last_seen", now)), 0.0, MULTIPLAYER_REMOTE_EXTRAPOLATE_SECONDS)
		return target_pos + velocity * age

	var render_time := now - MULTIPLAYER_REMOTE_INTERPOLATION_DELAY
	var previous: Dictionary = samples[0]
	for i in range(1, samples.size()):
		var next_sample: Dictionary = samples[i]
		var previous_time := float(previous.get("time", now))
		var next_time := float(next_sample.get("time", now))
		if render_time <= next_time:
			var from_pos := Vector2(previous.get("pos", Vector2.ZERO))
			var to_pos := Vector2(next_sample.get("pos", from_pos))
			var duration := maxf(next_time - previous_time, 0.001)
			var t := clampf((render_time - previous_time) / duration, 0.0, 1.0)
			return from_pos.lerp(to_pos, t)
		previous = next_sample

	var last_sample: Dictionary = samples[samples.size() - 1]
	var last_pos := Vector2(last_sample.get("pos", player.get("pos", Vector2.ZERO)))
	var velocity := Vector2(player.get("velocity", Vector2.ZERO))
	var age := clampf(render_time - float(last_sample.get("time", now)), 0.0, MULTIPLAYER_REMOTE_EXTRAPOLATE_SECONDS)
	return last_pos + velocity * age


func get_multiplayer_time() -> float:
	return float(Time.get_ticks_msec()) / 1000.0


func update_multiplayer_ui() -> void:
	if multiplayer_row:
		multiplayer_row.visible = game_mode == GAME_MODE_MULTIPLAYER
	if multiplayer_connect_button:
		var next_button_text := "Disconnect" if multiplayer_socket != null else "Connect"
		if multiplayer_connect_button.text != next_button_text:
			multiplayer_connect_button.text = next_button_text
	if multiplayer_status_label:
		var suffix := ""
		if multiplayer_connected:
			suffix = " (" + str(remote_players.size()) + ")"
		var next_status_text := multiplayer_status + suffix
		if multiplayer_status_label.text != next_status_text:
			multiplayer_status_label.text = next_status_text


func make_character_icon(definition: Dictionary) -> Texture2D:
	var sprite_row := int(definition.get("sprite_row", -1))
	if sprite_row < 0 or crew_roles_texture == null:
		return make_atlas_icon(crew_texture, 0, 4)
	return make_atlas_icon(crew_roles_texture, sprite_row * 8, 8)


func update_character_selection_ui() -> void:
	for option in character_options:
		var character_id := String(option["id"])
		if not character_buttons.has(character_id):
			continue
		var button: Button = character_buttons[character_id]
		var selected := character_id == selected_character_id
		button.set_pressed_no_signal(selected)
		var prefix := "> " if selected else ""
		button.text = prefix + String(option["name"]) + " - " + String(option["role"]) + "\n" + String(option["bonus"])


func cleanup_for_test() -> void:
	disconnect_multiplayer("MP offline")
	for player in sound_players.values():
		if is_instance_valid(player):
			player.stop()
			player.stream = null
			if player.get_parent() == self:
				remove_child(player)
			player.free()
	sound_players.clear()
	if music_player and is_instance_valid(music_player):
		music_player.stop()
		music_player.stream = null
		if music_player.get_parent() == self:
			remove_child(music_player)
		music_player.free()
		music_player = null
	music_tracks.clear()
	audio_user_started = false
	atlas_icon_cache.clear()


func make_world_label(text: String, color: Color, size: int) -> Label:
	var label := Label.new()
	label.text = text
	label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	label.add_theme_color_override("font_color", color)
	label.add_theme_color_override("font_outline_color", Color8(8, 10, 13))
	label.add_theme_constant_override("outline_size", 4)
	label.add_theme_font_size_override("font_size", size)
	return label


func build_hud() -> void:
	hud_layer = CanvasLayer.new()
	add_child(hud_layer)

	version_label = Label.new()
	version_label.text = "v" + BUILD_VERSION
	version_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	version_label.add_theme_font_size_override("font_size", 14)
	version_label.add_theme_color_override("font_color", Color8(178, 196, 210))
	version_label.add_theme_color_override("font_outline_color", Color8(4, 6, 10))
	version_label.add_theme_constant_override("outline_size", 4)
	hud_layer.add_child(version_label)
	update_version_label_layout()

	ship_prompt_label = Label.new()
	ship_prompt_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	ship_prompt_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	ship_prompt_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	ship_prompt_label.add_theme_font_size_override("font_size", 18)
	ship_prompt_label.add_theme_color_override("font_color", Color8(235, 240, 246))
	ship_prompt_label.add_theme_color_override("font_outline_color", Color8(8, 10, 13))
	ship_prompt_label.add_theme_constant_override("outline_size", 5)
	hud_layer.add_child(ship_prompt_label)
	update_ship_prompt_layout()

	hull_breach_alert_label = Label.new()
	hull_breach_alert_label.visible = false
	hull_breach_alert_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	hull_breach_alert_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	hull_breach_alert_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hull_breach_alert_label.add_theme_font_size_override("font_size", 28)
	hull_breach_alert_label.add_theme_color_override("font_color", Color8(255, 56, 48))
	hull_breach_alert_label.add_theme_color_override("font_outline_color", Color8(18, 0, 0))
	hull_breach_alert_label.add_theme_constant_override("outline_size", 8)
	hud_layer.add_child(hull_breach_alert_label)
	update_hull_breach_alert_layout()

	hud_panel = PanelContainer.new()
	hud_panel.visible = false
	hud_panel.clip_contents = true
	hud_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud_layer.add_child(hud_panel)
	update_hud_panel_layout()

	var margin := MarginContainer.new()
	margin.clip_contents = true
	margin.add_theme_constant_override("margin_left", 10)
	margin.add_theme_constant_override("margin_top", 10)
	margin.add_theme_constant_override("margin_right", 10)
	margin.add_theme_constant_override("margin_bottom", 10)
	hud_panel.add_child(margin)

	var scroll := ScrollContainer.new()
	scroll.clip_contents = true
	scroll.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	margin.add_child(scroll)

	var root := VBoxContainer.new()
	root.clip_contents = true
	root.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	root.add_theme_constant_override("separation", 3)
	scroll.add_child(root)

	phase_label = Label.new()
	phase_label.add_theme_font_size_override("font_size", 15)
	root.add_child(phase_label)

	multiplayer_row = HBoxContainer.new()
	multiplayer_row.clip_contents = true
	multiplayer_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	multiplayer_row.add_theme_constant_override("separation", 6)
	root.add_child(multiplayer_row)

	var multiplayer_title := Label.new()
	multiplayer_title.text = "MP"
	multiplayer_title.custom_minimum_size = Vector2(28, 22)
	multiplayer_row.add_child(multiplayer_title)

	multiplayer_url_edit = LineEdit.new()
	multiplayer_url_edit.text = multiplayer_url
	multiplayer_url_edit.custom_minimum_size = Vector2(120, 24)
	multiplayer_url_edit.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	multiplayer_row.add_child(multiplayer_url_edit)

	multiplayer_connect_button = Button.new()
	multiplayer_connect_button.text = "Connect"
	multiplayer_connect_button.custom_minimum_size = Vector2(94, 24)
	multiplayer_connect_button.pressed.connect(toggle_multiplayer_connection)
	multiplayer_row.add_child(multiplayer_connect_button)

	multiplayer_status_label = Label.new()
	multiplayer_status_label.text = multiplayer_status
	multiplayer_status_label.clip_text = true
	multiplayer_status_label.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	multiplayer_status_label.custom_minimum_size = Vector2(74, 22)
	multiplayer_status_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	multiplayer_row.add_child(multiplayer_status_label)

	ship_label = Label.new()
	ship_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	ship_label.clip_text = true
	root.add_child(ship_label)

	crew_label = Label.new()
	crew_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	crew_label.clip_text = true
	root.add_child(crew_label)

	task_label = Label.new()
	task_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	task_label.clip_text = true
	root.add_child(task_label)

	reward_label = Label.new()
	reward_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	reward_label.clip_text = true
	root.add_child(reward_label)

	node_a_button = Button.new()
	node_a_button.text = "Jump: salvage field"
	node_a_button.visible = false
	node_a_button.pressed.connect(select_jump_node.bind("salvage field"))
	node_a_button.mouse_entered.connect(func() -> void: play_sound("galaxy_node_hover"))
	root.add_child(node_a_button)

	node_b_button = Button.new()
	node_b_button.text = "Jump: distress signal"
	node_b_button.visible = false
	node_b_button.pressed.connect(select_jump_node.bind("distress signal"))
	node_b_button.mouse_entered.connect(func() -> void: play_sound("galaxy_node_hover"))
	root.add_child(node_b_button)

	build_breach_popup()
	build_pilot_power_menu()
	build_scrap_processor_menu()
	build_crafting_table_menu()
	build_storage_crate_menu()
	build_inventory_menu()
	build_inventory_drag_preview()
	build_galaxy_story_popup()
	build_galaxy_event_popup()
	build_galaxy_map_menu()
	build_pause_overlay()
	build_start_overlay()
	connect_button_sounds(hud_layer)
	update_hud()


func connect_button_sounds(root: Node) -> void:
	for child in root.get_children():
		if child is Button:
			var button := child as Button
			button.pressed.connect(func() -> void: play_sound("ui_click"))
		connect_button_sounds(child)


func configure_popup_drag_handle(popup_id: String, panel: Control, drag_handle: Control) -> void:
	if popup_window_manager == null:
		return
	popup_window_manager.configure_drag_handle(popup_id, panel, drag_handle)


func configure_inventory_slot_icon(icon: TextureRect, slot_rect := Rect2(Vector2.ZERO, Vector2.ZERO), reserve_label_space := true) -> void:
	icon.mouse_filter = Control.MOUSE_FILTER_IGNORE
	icon.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	if slot_rect.size == Vector2.ZERO:
		icon.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	else:
		icon.anchor_left = 0.0
		icon.anchor_top = 0.0
		icon.anchor_right = 0.0
		icon.anchor_bottom = 0.0
		icon.position = slot_rect.position
		icon.size = slot_rect.size
	if reserve_label_space:
		icon.offset_bottom -= INVENTORY_SLOT_ICON_LABEL_RESERVE


func clamp_popup_position(position: Vector2, panel_size: Vector2) -> Vector2:
	if popup_window_manager == null:
		return position
	return popup_window_manager.clamp_position(position, panel_size)


func apply_popup_layout(popup_id: String, panel: Control, panel_size: Vector2, default_position: Vector2) -> void:
	if popup_window_manager == null:
		return
	popup_window_manager.apply_layout(popup_id, panel, panel_size, default_position)


func build_audio_settings_controls(parent: VBoxContainer) -> void:
	var audio_title := Label.new()
	audio_title.text = "Audio"
	audio_title.add_theme_font_size_override("font_size", 18)
	audio_title.add_theme_color_override("font_color", Color8(160, 218, 255))
	parent.add_child(audio_title)

	var music_row := HBoxContainer.new()
	music_row.clip_contents = true
	music_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	music_row.add_theme_constant_override("separation", 6)
	parent.add_child(music_row)

	var music_title := Label.new()
	music_title.text = "Music"
	music_title.custom_minimum_size = Vector2(52, 22)
	music_row.add_child(music_title)

	var music_down_button := Button.new()
	music_down_button.text = "-"
	music_down_button.custom_minimum_size = Vector2(28, 22)
	music_down_button.pressed.connect(func() -> void: adjust_music_volume(-10))
	music_row.add_child(music_down_button)

	music_volume_slider = HSlider.new()
	music_volume_slider.min_value = 0.0
	music_volume_slider.max_value = 100.0
	music_volume_slider.step = 5.0
	music_volume_slider.value = music_volume_percent
	music_volume_slider.custom_minimum_size = Vector2(160, 22)
	music_volume_slider.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	music_volume_slider.value_changed.connect(_on_music_volume_changed)
	music_row.add_child(music_volume_slider)

	var music_up_button := Button.new()
	music_up_button.text = "+"
	music_up_button.custom_minimum_size = Vector2(28, 22)
	music_up_button.pressed.connect(func() -> void: adjust_music_volume(10))
	music_row.add_child(music_up_button)

	music_mute_button = Button.new()
	music_mute_button.custom_minimum_size = Vector2(72, 22)
	music_mute_button.pressed.connect(toggle_music_mute)
	music_row.add_child(music_mute_button)

	music_volume_label = Label.new()
	music_volume_label.clip_text = true
	music_volume_label.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	music_volume_label.custom_minimum_size = Vector2(90, 22)
	music_row.add_child(music_volume_label)
	update_music_volume_ui()

	var sfx_row := HBoxContainer.new()
	sfx_row.clip_contents = true
	sfx_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	sfx_row.add_theme_constant_override("separation", 6)
	parent.add_child(sfx_row)

	var sfx_title := Label.new()
	sfx_title.text = "SFX"
	sfx_title.custom_minimum_size = Vector2(52, 22)
	sfx_row.add_child(sfx_title)

	var sfx_down_button := Button.new()
	sfx_down_button.text = "-"
	sfx_down_button.custom_minimum_size = Vector2(28, 22)
	sfx_down_button.pressed.connect(func() -> void: adjust_sfx_volume(-10))
	sfx_row.add_child(sfx_down_button)

	sfx_volume_slider = HSlider.new()
	sfx_volume_slider.min_value = 0.0
	sfx_volume_slider.max_value = 100.0
	sfx_volume_slider.step = 5.0
	sfx_volume_slider.value = sfx_volume_percent
	sfx_volume_slider.custom_minimum_size = Vector2(160, 22)
	sfx_volume_slider.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	sfx_volume_slider.value_changed.connect(_on_sfx_volume_changed)
	sfx_row.add_child(sfx_volume_slider)

	var sfx_up_button := Button.new()
	sfx_up_button.text = "+"
	sfx_up_button.custom_minimum_size = Vector2(28, 22)
	sfx_up_button.pressed.connect(func() -> void: adjust_sfx_volume(10))
	sfx_row.add_child(sfx_up_button)

	sfx_mute_button = Button.new()
	sfx_mute_button.custom_minimum_size = Vector2(72, 22)
	sfx_mute_button.pressed.connect(toggle_sfx_mute)
	sfx_row.add_child(sfx_mute_button)

	sfx_volume_label = Label.new()
	sfx_volume_label.clip_text = true
	sfx_volume_label.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	sfx_volume_label.custom_minimum_size = Vector2(90, 22)
	sfx_row.add_child(sfx_volume_label)
	update_sfx_volume_ui()


func build_pilot_power_menu() -> void:
	pilot_power_menu = PanelContainer.new()
	pilot_power_menu.visible = false
	pilot_power_menu.mouse_filter = Control.MOUSE_FILTER_STOP
	pilot_power_menu.custom_minimum_size = Vector2(440, 370)
	hud_layer.add_child(pilot_power_menu)

	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", 14)
	margin.add_theme_constant_override("margin_top", 12)
	margin.add_theme_constant_override("margin_right", 14)
	margin.add_theme_constant_override("margin_bottom", 12)
	pilot_power_menu.add_child(margin)

	var root := VBoxContainer.new()
	root.add_theme_constant_override("separation", 8)
	root.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	margin.add_child(root)

	var title_row := HBoxContainer.new()
	title_row.add_theme_constant_override("separation", 8)
	root.add_child(title_row)

	var title := Label.new()
	title.text = "Pilot Console - Power"
	title.mouse_filter = Control.MOUSE_FILTER_IGNORE
	title.add_theme_font_size_override("font_size", 22)
	title.add_theme_color_override("font_color", Color8(238, 246, 255))
	title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	title_row.add_child(title)
	configure_popup_drag_handle(POPUP_PILOT_POWER, pilot_power_menu, title_row)

	var close_button := Button.new()
	close_button.text = "Close"
	close_button.custom_minimum_size = Vector2(84, 28)
	close_button.pressed.connect(func() -> void: close_pilot_power_menu())
	title_row.add_child(close_button)

	pilot_power_summary_label = Label.new()
	pilot_power_summary_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	root.add_child(pilot_power_summary_label)

	pilot_power_hit_chance_label = Label.new()
	pilot_power_hit_chance_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	pilot_power_hit_chance_label.add_theme_color_override("font_color", Color8(118, 206, 255))
	root.add_child(pilot_power_hit_chance_label)

	for sys_key in power_order:
		var captured_key: String = sys_key
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 8)
		row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		root.add_child(row)

		var icon := TextureRect.new()
		icon.texture = make_system_panel_icon(captured_key)
		icon.custom_minimum_size = Vector2(34, 34)
		icon.mouse_filter = Control.MOUSE_FILTER_IGNORE
		icon.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		row.add_child(icon)

		var label := Label.new()
		label.clip_text = true
		label.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		label.custom_minimum_size = Vector2(220, 26)
		row.add_child(label)
		pilot_power_labels[captured_key] = label

		var minus := Button.new()
		minus.text = "-"
		minus.custom_minimum_size = Vector2(34, 26)
		minus.pressed.connect(func() -> void: adjust_power_from_pilot_menu(captured_key, -1))
		row.add_child(minus)
		pilot_power_minus_buttons[captured_key] = minus

		var plus := Button.new()
		plus.text = "+"
		plus.custom_minimum_size = Vector2(34, 26)
		plus.pressed.connect(func() -> void: adjust_power_from_pilot_menu(captured_key, 1))
		row.add_child(plus)
		pilot_power_plus_buttons[captured_key] = plus

	pilot_auto_fire_button = Button.new()
	pilot_auto_fire_button.custom_minimum_size = Vector2(0, 34)
	pilot_auto_fire_button.pressed.connect(func() -> void: toggle_auto_fire("pilot"))
	root.add_child(pilot_auto_fire_button)

	pilot_evasive_button = Button.new()
	pilot_evasive_button.text = "Start evasive manoeuvres"
	pilot_evasive_button.custom_minimum_size = Vector2(0, 34)
	pilot_evasive_button.pressed.connect(start_pilot_evasive_from_menu)
	style_evasive_button(pilot_evasive_button)
	root.add_child(pilot_evasive_button)

	update_pilot_power_menu_layout()
	update_pilot_power_menu_ui()


func build_scrap_processor_menu() -> void:
	scrap_processor_menu = PanelContainer.new()
	scrap_processor_menu.visible = false
	scrap_processor_menu.mouse_filter = Control.MOUSE_FILTER_STOP
	scrap_processor_menu.custom_minimum_size = Vector2(390, 330)
	hud_layer.add_child(scrap_processor_menu)

	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", 14)
	margin.add_theme_constant_override("margin_top", 12)
	margin.add_theme_constant_override("margin_right", 14)
	margin.add_theme_constant_override("margin_bottom", 12)
	scrap_processor_menu.add_child(margin)

	var root := VBoxContainer.new()
	root.add_theme_constant_override("separation", 8)
	root.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	margin.add_child(root)

	var title_row := HBoxContainer.new()
	title_row.add_theme_constant_override("separation", 8)
	root.add_child(title_row)

	var icon := TextureRect.new()
	icon.texture = make_system_panel_icon("scrap_processor")
	icon.custom_minimum_size = Vector2(38, 38)
	icon.mouse_filter = Control.MOUSE_FILTER_IGNORE
	icon.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	title_row.add_child(icon)

	var title := Label.new()
	title.text = "Scrap Processor"
	title.mouse_filter = Control.MOUSE_FILTER_IGNORE
	title.add_theme_font_size_override("font_size", 22)
	title.add_theme_color_override("font_color", Color8(238, 246, 255))
	title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	title_row.add_child(title)
	configure_popup_drag_handle(POPUP_SCRAP_PROCESSOR, scrap_processor_menu, title_row)

	var close_button := Button.new()
	close_button.text = "Close"
	close_button.custom_minimum_size = Vector2(76, 28)
	close_button.pressed.connect(func() -> void: close_scrap_processor_menu())
	title_row.add_child(close_button)

	scrap_processor_resource_label = Label.new()
	scrap_processor_resource_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	root.add_child(scrap_processor_resource_label)

	var recycler_inventory_label := Label.new()
	recycler_inventory_label.text = "Recycler Inventory"
	recycler_inventory_label.add_theme_color_override("font_color", Color8(178, 196, 210))
	root.add_child(recycler_inventory_label)

	var recycler_inventory_row := HBoxContainer.new()
	recycler_inventory_row.add_theme_constant_override("separation", 10)
	root.add_child(recycler_inventory_row)

	scrap_processor_inventory_slots.clear()
	scrap_processor_inventory_labels.clear()
	scrap_processor_inventory_icons.clear()
	scrap_processor_inventory_backgrounds.clear()
	var recycler_slot_configs := get_scrap_processor_slot_configs()
	for config in recycler_slot_configs:
		var device_key := String(config["key"])
		var device_item_id := String(config["item_id"])
		var slot_root := VBoxContainer.new()
		slot_root.add_theme_constant_override("separation", 3)
		recycler_inventory_row.add_child(slot_root)

		var slot_title := Label.new()
		slot_title.text = String(config["label"])
		slot_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		slot_title.clip_text = true
		slot_title.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		slot_title.add_theme_font_size_override("font_size", 12)
		slot_title.add_theme_color_override("font_color", Color8(178, 196, 210))
		slot_root.add_child(slot_title)

		var recycler_slot := Button.new()
		recycler_slot.flat = true
		recycler_slot.clip_contents = true
		recycler_slot.focus_mode = Control.FOCUS_NONE
		recycler_slot.mouse_filter = Control.MOUSE_FILTER_STOP
		recycler_slot.custom_minimum_size = Vector2(58, 58)
		recycler_slot.gui_input.connect(_on_inventory_source_gui_input.bind({"type": device_key, "item_id": device_item_id}))
		slot_root.add_child(recycler_slot)
		scrap_processor_inventory_slots[device_key] = recycler_slot

		var slot_background := TextureRect.new()
		slot_background.texture = make_inventory_ui_texture(INVENTORY_UI_FRAME_EMPTY)
		slot_background.mouse_filter = Control.MOUSE_FILTER_IGNORE
		slot_background.stretch_mode = TextureRect.STRETCH_SCALE
		slot_background.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
		recycler_slot.add_child(slot_background)
		scrap_processor_inventory_backgrounds[device_key] = slot_background

		var slot_icon := TextureRect.new()
		slot_icon.texture = get_item_icon(device_item_id)
		configure_inventory_slot_icon(slot_icon)
		recycler_slot.add_child(slot_icon)
		scrap_processor_inventory_icons[device_key] = slot_icon

		var slot_label := Label.new()
		slot_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
		slot_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		slot_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		slot_label.position = Vector2(4, 36)
		slot_label.size = Vector2(50, 18)
		slot_label.clip_text = true
		slot_label.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		slot_label.add_theme_font_size_override("font_size", 13)
		slot_label.add_theme_color_override("font_color", Color8(244, 248, 255))
		slot_label.add_theme_color_override("font_outline_color", Color8(4, 6, 10))
		slot_label.add_theme_constant_override("outline_size", 3)
		recycler_slot.add_child(slot_label)
		scrap_processor_inventory_labels[device_key] = slot_label

	scrap_processor_status_label = Label.new()
	scrap_processor_status_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	root.add_child(scrap_processor_status_label)

	scrap_processor_progress_bar = ProgressBar.new()
	scrap_processor_progress_bar.min_value = 0.0
	scrap_processor_progress_bar.max_value = 100.0
	scrap_processor_progress_bar.show_percentage = false
	scrap_processor_progress_bar.custom_minimum_size = Vector2(0, 20)
	scrap_processor_progress_bar.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	root.add_child(scrap_processor_progress_bar)

	scrap_processor_bonus_label = Label.new()
	scrap_processor_bonus_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	scrap_processor_bonus_label.add_theme_color_override("font_color", Color8(126, 222, 210))
	root.add_child(scrap_processor_bonus_label)

	scrap_processor_button = Button.new()
	scrap_processor_button.text = "Turn On"
	scrap_processor_button.custom_minimum_size = Vector2(0, 34)
	scrap_processor_button.pressed.connect(toggle_scrap_processor_power)
	root.add_child(scrap_processor_button)

	update_scrap_processor_menu_layout()
	update_scrap_processor_menu_ui()


func build_crafting_table_menu() -> void:
	crafting_table_menu = PanelContainer.new()
	crafting_table_menu.visible = false
	crafting_table_menu.mouse_filter = Control.MOUSE_FILTER_STOP
	crafting_table_menu.custom_minimum_size = Vector2(420, 390)
	hud_layer.add_child(crafting_table_menu)

	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", 14)
	margin.add_theme_constant_override("margin_top", 12)
	margin.add_theme_constant_override("margin_right", 14)
	margin.add_theme_constant_override("margin_bottom", 12)
	crafting_table_menu.add_child(margin)

	var root := VBoxContainer.new()
	root.add_theme_constant_override("separation", 8)
	root.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	margin.add_child(root)

	var title_row := HBoxContainer.new()
	title_row.add_theme_constant_override("separation", 8)
	root.add_child(title_row)

	var icon := TextureRect.new()
	icon.texture = make_system_panel_icon("crafting_table")
	icon.custom_minimum_size = Vector2(38, 38)
	icon.mouse_filter = Control.MOUSE_FILTER_IGNORE
	icon.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	title_row.add_child(icon)

	var title := Label.new()
	title.text = "Crafting Table"
	title.mouse_filter = Control.MOUSE_FILTER_IGNORE
	title.add_theme_font_size_override("font_size", 22)
	title.add_theme_color_override("font_color", Color8(238, 246, 255))
	title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	title_row.add_child(title)
	configure_popup_drag_handle(POPUP_CRAFTING_TABLE, crafting_table_menu, title_row)

	var close_button := Button.new()
	close_button.text = "Close"
	close_button.custom_minimum_size = Vector2(76, 28)
	close_button.pressed.connect(func() -> void: close_crafting_table_menu())
	title_row.add_child(close_button)

	crafting_table_resource_label = Label.new()
	crafting_table_resource_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	root.add_child(crafting_table_resource_label)

	var crafting_inventory_label := Label.new()
	crafting_inventory_label.text = "Research Inputs"
	crafting_inventory_label.add_theme_color_override("font_color", Color8(178, 196, 210))
	root.add_child(crafting_inventory_label)

	var crafting_inventory_row := HBoxContainer.new()
	crafting_inventory_row.add_theme_constant_override("separation", 10)
	root.add_child(crafting_inventory_row)

	crafting_table_inventory_slots.clear()
	crafting_table_inventory_labels.clear()
	crafting_table_inventory_icons.clear()
	crafting_table_inventory_backgrounds.clear()
	for config in get_crafting_table_slot_configs():
		var device_key := String(config["key"])
		var device_item_id := String(config["item_id"])
		var slot_root := VBoxContainer.new()
		slot_root.add_theme_constant_override("separation", 3)
		crafting_inventory_row.add_child(slot_root)

		var slot_title := Label.new()
		slot_title.text = String(config["label"])
		slot_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		slot_title.clip_text = true
		slot_title.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		slot_title.add_theme_font_size_override("font_size", 12)
		slot_title.add_theme_color_override("font_color", Color8(178, 196, 210))
		slot_root.add_child(slot_title)

		var input_slot := Button.new()
		input_slot.flat = true
		input_slot.clip_contents = true
		input_slot.focus_mode = Control.FOCUS_NONE
		input_slot.mouse_filter = Control.MOUSE_FILTER_STOP
		input_slot.custom_minimum_size = Vector2(58, 58)
		input_slot.gui_input.connect(_on_inventory_source_gui_input.bind({"type": device_key, "item_id": device_item_id}))
		slot_root.add_child(input_slot)
		crafting_table_inventory_slots[device_key] = input_slot

		var slot_background := TextureRect.new()
		slot_background.texture = make_inventory_ui_texture(INVENTORY_UI_FRAME_EMPTY)
		slot_background.mouse_filter = Control.MOUSE_FILTER_IGNORE
		slot_background.stretch_mode = TextureRect.STRETCH_SCALE
		slot_background.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
		input_slot.add_child(slot_background)
		crafting_table_inventory_backgrounds[device_key] = slot_background

		var slot_icon := TextureRect.new()
		slot_icon.texture = get_item_icon(device_item_id)
		configure_inventory_slot_icon(slot_icon)
		input_slot.add_child(slot_icon)
		crafting_table_inventory_icons[device_key] = slot_icon

		var slot_label := Label.new()
		slot_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
		slot_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		slot_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		slot_label.position = Vector2(4, 36)
		slot_label.size = Vector2(50, 18)
		slot_label.clip_text = true
		slot_label.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		slot_label.add_theme_font_size_override("font_size", 13)
		slot_label.add_theme_color_override("font_color", Color8(244, 248, 255))
		slot_label.add_theme_color_override("font_outline_color", Color8(4, 6, 10))
		slot_label.add_theme_constant_override("outline_size", 3)
		input_slot.add_child(slot_label)
		crafting_table_inventory_labels[device_key] = slot_label

	var recipe_row := HBoxContainer.new()
	recipe_row.add_theme_constant_override("separation", 8)
	recipe_row.mouse_filter = Control.MOUSE_FILTER_STOP
	recipe_row.tooltip_text = get_fire_insulation_tooltip()
	root.add_child(recipe_row)

	var recipe_icon := TextureRect.new()
	recipe_icon.texture = make_atlas_icon(resource_crafting_icon_texture, 5, 8)
	recipe_icon.custom_minimum_size = Vector2(34, 34)
	recipe_icon.mouse_filter = Control.MOUSE_FILTER_STOP
	recipe_icon.tooltip_text = get_fire_insulation_tooltip()
	recipe_icon.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	recipe_row.add_child(recipe_icon)

	crafting_table_recipe_label = Label.new()
	crafting_table_recipe_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	crafting_table_recipe_label.mouse_filter = Control.MOUSE_FILTER_STOP
	crafting_table_recipe_label.tooltip_text = get_fire_insulation_tooltip()
	crafting_table_recipe_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	recipe_row.add_child(crafting_table_recipe_label)

	crafting_table_status_label = Label.new()
	crafting_table_status_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	root.add_child(crafting_table_status_label)

	crafting_table_effect_label = Label.new()
	crafting_table_effect_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	crafting_table_effect_label.mouse_filter = Control.MOUSE_FILTER_STOP
	crafting_table_effect_label.tooltip_text = get_fire_insulation_tooltip()
	crafting_table_effect_label.add_theme_color_override("font_color", Color8(255, 206, 120))
	root.add_child(crafting_table_effect_label)

	crafting_table_progress_bar = ProgressBar.new()
	crafting_table_progress_bar.min_value = 0.0
	crafting_table_progress_bar.max_value = 100.0
	crafting_table_progress_bar.show_percentage = false
	crafting_table_progress_bar.custom_minimum_size = Vector2(0, 20)
	crafting_table_progress_bar.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	root.add_child(crafting_table_progress_bar)

	crafting_table_button = Button.new()
	crafting_table_button.text = "Research Fire-Retardant Insulation"
	crafting_table_button.tooltip_text = get_fire_insulation_tooltip()
	crafting_table_button.custom_minimum_size = Vector2(0, 34)
	crafting_table_button.pressed.connect(craft_fire_insulation)
	root.add_child(crafting_table_button)

	update_crafting_table_menu_layout()
	update_crafting_table_menu_ui()


func build_storage_crate_menu() -> void:
	storage_crate_menu = PanelContainer.new()
	storage_crate_menu.visible = false
	storage_crate_menu.mouse_filter = Control.MOUSE_FILTER_STOP
	storage_crate_menu.custom_minimum_size = Vector2(430, 360)
	hud_layer.add_child(storage_crate_menu)

	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", 14)
	margin.add_theme_constant_override("margin_top", 12)
	margin.add_theme_constant_override("margin_right", 14)
	margin.add_theme_constant_override("margin_bottom", 12)
	storage_crate_menu.add_child(margin)

	var root := VBoxContainer.new()
	root.add_theme_constant_override("separation", 8)
	root.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	margin.add_child(root)

	var title_row := HBoxContainer.new()
	title_row.add_theme_constant_override("separation", 8)
	root.add_child(title_row)

	var icon := TextureRect.new()
	icon.texture = make_inventory_ui_texture(INVENTORY_UI_FRAME_STORAGE)
	icon.custom_minimum_size = Vector2(38, 38)
	icon.mouse_filter = Control.MOUSE_FILTER_IGNORE
	icon.stretch_mode = TextureRect.STRETCH_SCALE
	title_row.add_child(icon)

	storage_crate_title_label = Label.new()
	storage_crate_title_label.text = "Storage Crate"
	storage_crate_title_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	storage_crate_title_label.add_theme_font_size_override("font_size", 22)
	storage_crate_title_label.add_theme_color_override("font_color", Color8(238, 246, 255))
	storage_crate_title_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	title_row.add_child(storage_crate_title_label)
	configure_popup_drag_handle(POPUP_STORAGE_CRATE, storage_crate_menu, title_row)

	var close_button := Button.new()
	close_button.text = "Close"
	close_button.custom_minimum_size = Vector2(76, 28)
	close_button.pressed.connect(func() -> void: close_storage_crate_menu())
	title_row.add_child(close_button)

	storage_crate_summary_label = Label.new()
	storage_crate_summary_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	root.add_child(storage_crate_summary_label)

	storage_crate_grid = GridContainer.new()
	storage_crate_grid.columns = 6
	storage_crate_grid.add_theme_constant_override("h_separation", 8)
	storage_crate_grid.add_theme_constant_override("v_separation", 8)
	root.add_child(storage_crate_grid)

	storage_crate_slot_buttons.clear()
	storage_crate_slot_backgrounds.clear()
	storage_crate_slot_icons.clear()
	storage_crate_slot_labels.clear()
	for slot_index in range(STORAGE_CRATE_SLOT_COUNT):
		var button := Button.new()
		button.flat = true
		button.clip_contents = true
		button.focus_mode = Control.FOCUS_NONE
		button.mouse_filter = Control.MOUSE_FILTER_STOP
		button.custom_minimum_size = Vector2(50, 50)
		button.gui_input.connect(_on_inventory_source_gui_input.bind({"type": "storage_crate", "index": slot_index}))
		storage_crate_grid.add_child(button)
		storage_crate_slot_buttons.append(button)

		var background := TextureRect.new()
		background.texture = make_inventory_ui_texture(INVENTORY_UI_FRAME_STORAGE)
		background.mouse_filter = Control.MOUSE_FILTER_IGNORE
		background.stretch_mode = TextureRect.STRETCH_SCALE
		background.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
		button.add_child(background)
		storage_crate_slot_backgrounds.append(background)

		var item_icon := TextureRect.new()
		item_icon.mouse_filter = Control.MOUSE_FILTER_IGNORE
		item_icon.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		item_icon.position = Vector2(9, 5)
		item_icon.size = Vector2(32, 32)
		button.add_child(item_icon)
		storage_crate_slot_icons.append(item_icon)

		var amount_label := Label.new()
		amount_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
		amount_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		amount_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		amount_label.position = Vector2(2, 31)
		amount_label.size = Vector2(44, 16)
		amount_label.clip_text = true
		amount_label.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		amount_label.add_theme_font_size_override("font_size", 12)
		amount_label.add_theme_color_override("font_color", Color8(244, 248, 255))
		amount_label.add_theme_color_override("font_outline_color", Color8(4, 6, 10))
		amount_label.add_theme_constant_override("outline_size", 3)
		button.add_child(amount_label)
		storage_crate_slot_labels.append(amount_label)

	update_storage_crate_menu_layout()
	update_storage_crate_menu_ui()


func build_inventory_menu() -> void:
	inventory_menu = PanelContainer.new()
	inventory_menu.visible = false
	inventory_menu.mouse_filter = Control.MOUSE_FILTER_STOP
	inventory_menu.custom_minimum_size = Vector2(540, 520)
	inventory_menu.gui_input.connect(_on_inventory_menu_gui_input)
	hud_layer.add_child(inventory_menu)

	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", 14)
	margin.add_theme_constant_override("margin_top", 12)
	margin.add_theme_constant_override("margin_right", 14)
	margin.add_theme_constant_override("margin_bottom", 12)
	inventory_menu.add_child(margin)

	var root := VBoxContainer.new()
	root.add_theme_constant_override("separation", 10)
	root.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	root.gui_input.connect(_on_inventory_menu_gui_input)
	margin.add_child(root)

	var title_row := HBoxContainer.new()
	title_row.add_theme_constant_override("separation", 8)
	root.add_child(title_row)

	var title := Label.new()
	title.text = "Inventory"
	title.mouse_filter = Control.MOUSE_FILTER_IGNORE
	title.add_theme_font_size_override("font_size", 22)
	title.add_theme_color_override("font_color", Color8(238, 246, 255))
	title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	title_row.add_child(title)
	configure_popup_drag_handle(POPUP_INVENTORY, inventory_menu, title_row)

	var close_button := Button.new()
	close_button.text = "Close"
	close_button.custom_minimum_size = Vector2(76, 28)
	close_button.pressed.connect(func() -> void: close_inventory_menu())
	title_row.add_child(close_button)

	var character_label := Label.new()
	character_label.text = "Character Inventory"
	character_label.add_theme_color_override("font_color", Color8(178, 196, 210))
	root.add_child(character_label)

	inventory_grid = GridContainer.new()
	inventory_grid.columns = 4
	inventory_grid.add_theme_constant_override("h_separation", 8)
	inventory_grid.add_theme_constant_override("v_separation", 8)
	inventory_grid.gui_input.connect(_on_inventory_menu_gui_input)
	root.add_child(inventory_grid)

	inventory_slot_buttons.clear()
	inventory_slot_backgrounds.clear()
	inventory_slot_item_icons.clear()
	inventory_slot_amount_labels.clear()
	for slot_index in range(INVENTORY_SLOT_COUNT):
		var button := Button.new()
		button.flat = true
		button.clip_contents = true
		button.focus_mode = Control.FOCUS_NONE
		button.custom_minimum_size = Vector2(58, 58)
		button.pressed.connect(_on_inventory_slot_pressed.bind(slot_index))
		button.gui_input.connect(_on_inventory_source_gui_input.bind({"type": "character", "index": slot_index}))
		inventory_grid.add_child(button)
		inventory_slot_buttons.append(button)

		var background := TextureRect.new()
		background.texture = make_inventory_ui_texture(INVENTORY_UI_FRAME_EMPTY)
		background.mouse_filter = Control.MOUSE_FILTER_IGNORE
		background.stretch_mode = TextureRect.STRETCH_SCALE
		background.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
		button.add_child(background)
		inventory_slot_backgrounds.append(background)

		var icon := TextureRect.new()
		configure_inventory_slot_icon(icon)
		button.add_child(icon)
		inventory_slot_item_icons.append(icon)

		var amount_label := Label.new()
		amount_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
		amount_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		amount_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		amount_label.position = Vector2(4, 36)
		amount_label.size = Vector2(50, 18)
		amount_label.add_theme_font_size_override("font_size", 13)
		amount_label.add_theme_color_override("font_color", Color8(244, 248, 255))
		amount_label.add_theme_color_override("font_outline_color", Color8(4, 6, 10))
		amount_label.add_theme_constant_override("outline_size", 3)
		button.add_child(amount_label)
		inventory_slot_amount_labels.append(amount_label)

	var storage_label := Label.new()
	storage_label.text = "Ship Storage"
	storage_label.add_theme_color_override("font_color", Color8(178, 196, 210))
	root.add_child(storage_label)

	var storage_row := HBoxContainer.new()
	storage_row.add_theme_constant_override("separation", 10)
	storage_row.gui_input.connect(_on_inventory_menu_gui_input)
	root.add_child(storage_row)

	inventory_storage_slots.clear()
	inventory_storage_labels.clear()
	inventory_storage_icons.clear()
	for item_id in ["scrap", "metal"]:
		var storage_slot := Control.new()
		storage_slot.mouse_filter = Control.MOUSE_FILTER_STOP
		storage_slot.custom_minimum_size = Vector2(150, 54)
		storage_slot.gui_input.connect(_on_inventory_source_gui_input.bind({"type": "ship_storage", "item_id": item_id}))
		storage_row.add_child(storage_slot)
		inventory_storage_slots[item_id] = storage_slot

		var storage_background := TextureRect.new()
		storage_background.texture = make_inventory_ui_texture(INVENTORY_UI_FRAME_STORAGE)
		storage_background.mouse_filter = Control.MOUSE_FILTER_IGNORE
		storage_background.stretch_mode = TextureRect.STRETCH_SCALE
		storage_background.position = Vector2(0, 8)
		storage_background.size = Vector2(40, 40)
		storage_slot.add_child(storage_background)

		var storage_icon := TextureRect.new()
		storage_icon.texture = get_item_icon(item_id)
		configure_inventory_slot_icon(storage_icon, Rect2(Vector2(0, 8), Vector2(40, 40)), false)
		storage_slot.add_child(storage_icon)
		inventory_storage_icons[item_id] = storage_icon

		var storage_text := Label.new()
		storage_text.mouse_filter = Control.MOUSE_FILTER_IGNORE
		storage_text.position = Vector2(48, 13)
		storage_text.size = Vector2(96, 28)
		storage_text.clip_text = true
		storage_text.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		storage_text.add_theme_font_size_override("font_size", 15)
		storage_slot.add_child(storage_text)
		inventory_storage_labels[item_id] = storage_text

	var devices_label := Label.new()
	devices_label.text = "Devices"
	devices_label.add_theme_color_override("font_color", Color8(178, 196, 210))
	root.add_child(devices_label)

	var devices_row := GridContainer.new()
	devices_row.columns = 3
	devices_row.add_theme_constant_override("h_separation", 10)
	devices_row.add_theme_constant_override("v_separation", 8)
	devices_row.gui_input.connect(_on_inventory_menu_gui_input)
	root.add_child(devices_row)

	inventory_device_slots.clear()
	inventory_device_labels.clear()
	inventory_device_icons.clear()
	inventory_device_backgrounds.clear()
	var device_configs := get_inventory_device_configs()
	for config in device_configs:
		var device_key := String(config["key"])
		var device_item_id := String(config["item_id"])
		var device_slot := Control.new()
		device_slot.mouse_filter = Control.MOUSE_FILTER_STOP
		device_slot.custom_minimum_size = Vector2(156, 60)
		device_slot.gui_input.connect(_on_inventory_source_gui_input.bind({"type": device_key, "item_id": device_item_id}))
		devices_row.add_child(device_slot)
		inventory_device_slots[device_key] = device_slot

		var device_background := TextureRect.new()
		device_background.texture = make_inventory_ui_texture(INVENTORY_UI_FRAME_STORAGE)
		device_background.mouse_filter = Control.MOUSE_FILTER_IGNORE
		device_background.stretch_mode = TextureRect.STRETCH_SCALE
		device_background.position = Vector2(0, 10)
		device_background.size = Vector2(40, 40)
		device_slot.add_child(device_background)
		inventory_device_backgrounds[device_key] = device_background

		var device_icon := TextureRect.new()
		device_icon.texture = get_item_icon(device_item_id)
		configure_inventory_slot_icon(device_icon, Rect2(Vector2(0, 10), Vector2(40, 40)), false)
		device_slot.add_child(device_icon)
		inventory_device_icons[device_key] = device_icon

		var device_text := Label.new()
		device_text.mouse_filter = Control.MOUSE_FILTER_IGNORE
		device_text.position = Vector2(48, 7)
		device_text.size = Vector2(102, 46)
		device_text.clip_text = true
		device_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		device_text.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		device_text.add_theme_font_size_override("font_size", 13)
		device_slot.add_child(device_text)
		inventory_device_labels[device_key] = device_text

	update_inventory_menu_layout()
	update_inventory_menu_ui()


func build_inventory_drag_preview() -> void:
	inventory_drag_preview = Control.new()
	inventory_drag_preview.visible = false
	inventory_drag_preview.mouse_filter = Control.MOUSE_FILTER_IGNORE
	inventory_drag_preview.custom_minimum_size = Vector2(58, 58)
	inventory_drag_preview.size = Vector2(58, 58)
	inventory_drag_preview.z_index = 100
	inventory_drag_preview.modulate = Color(1.0, 1.0, 1.0, 0.58)
	hud_layer.add_child(inventory_drag_preview)

	inventory_drag_preview_background = TextureRect.new()
	inventory_drag_preview_background.texture = make_inventory_ui_texture(INVENTORY_UI_FRAME_SELECTED)
	inventory_drag_preview_background.mouse_filter = Control.MOUSE_FILTER_IGNORE
	inventory_drag_preview_background.stretch_mode = TextureRect.STRETCH_SCALE
	inventory_drag_preview_background.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	inventory_drag_preview.add_child(inventory_drag_preview_background)

	inventory_drag_preview_icon = TextureRect.new()
	configure_inventory_slot_icon(inventory_drag_preview_icon)
	inventory_drag_preview.add_child(inventory_drag_preview_icon)

	inventory_drag_preview_amount_label = Label.new()
	inventory_drag_preview_amount_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	inventory_drag_preview_amount_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	inventory_drag_preview_amount_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	inventory_drag_preview_amount_label.position = Vector2(4, 36)
	inventory_drag_preview_amount_label.size = Vector2(50, 18)
	inventory_drag_preview_amount_label.add_theme_font_size_override("font_size", 13)
	inventory_drag_preview_amount_label.add_theme_color_override("font_color", Color8(244, 248, 255))
	inventory_drag_preview_amount_label.add_theme_color_override("font_outline_color", Color8(4, 6, 10))
	inventory_drag_preview_amount_label.add_theme_constant_override("outline_size", 3)
	inventory_drag_preview.add_child(inventory_drag_preview_amount_label)


func make_button_style(bg_color: Color, border_color: Color) -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color = bg_color
	style.border_color = border_color
	style.set_border_width_all(1)
	style.set_corner_radius_all(4)
	return style


func style_evasive_button(button: Button) -> void:
	button.add_theme_stylebox_override("normal", make_button_style(Color8(83, 65, 22, 225), Color8(214, 159, 52)))
	button.add_theme_stylebox_override("hover", make_button_style(Color8(106, 80, 25, 235), Color8(246, 190, 76)))
	button.add_theme_stylebox_override("pressed", make_button_style(Color8(70, 52, 15, 245), Color8(255, 210, 96)))
	button.add_theme_stylebox_override("disabled", make_button_style(Color8(50, 43, 26, 170), Color8(128, 105, 56)))
	button.add_theme_color_override("font_color", Color8(255, 232, 170))
	button.add_theme_color_override("font_hover_color", Color8(255, 242, 196))
	button.add_theme_color_override("font_pressed_color", Color8(255, 218, 120))
	button.add_theme_color_override("font_disabled_color", Color8(172, 154, 108))


func style_breach_button(button: Button, tone: String) -> void:
	var normal := Color8(42, 48, 58, 225)
	var hover := Color8(56, 65, 78, 235)
	var pressed := Color8(32, 38, 48, 245)
	var disabled := Color8(36, 41, 48, 170)
	var border := Color8(110, 130, 150)
	var font := Color8(236, 242, 248)
	var disabled_font := Color8(150, 164, 176)
	match tone:
		"primary":
			normal = Color8(91, 68, 24, 235)
			hover = Color8(120, 86, 28, 245)
			pressed = Color8(74, 52, 18, 250)
			disabled = Color8(48, 43, 31, 180)
			border = Color8(243, 183, 70)
			font = Color8(255, 235, 170)
			disabled_font = Color8(180, 158, 105)
		"danger":
			normal = Color8(89, 34, 32, 235)
			hover = Color8(122, 42, 38, 245)
			pressed = Color8(68, 26, 25, 250)
			disabled = Color8(48, 33, 33, 180)
			border = Color8(255, 98, 82)
			font = Color8(255, 226, 220)
			disabled_font = Color8(174, 122, 116)
		"complete":
			normal = Color8(34, 73, 55, 220)
			hover = Color8(42, 91, 66, 230)
			pressed = Color8(25, 55, 43, 240)
			disabled = Color8(28, 56, 45, 185)
			border = Color8(101, 225, 147)
			font = Color8(208, 255, 222)
			disabled_font = Color8(164, 220, 183)
	button.add_theme_stylebox_override("normal", make_button_style(normal, border))
	button.add_theme_stylebox_override("hover", make_button_style(hover, border))
	button.add_theme_stylebox_override("pressed", make_button_style(pressed, border))
	button.add_theme_stylebox_override("disabled", make_button_style(disabled, border))
	button.add_theme_color_override("font_color", font)
	button.add_theme_color_override("font_hover_color", font)
	button.add_theme_color_override("font_pressed_color", font)
	button.add_theme_color_override("font_disabled_color", disabled_font)


func build_pause_overlay() -> void:
	pause_overlay = Control.new()
	pause_overlay.visible = false
	pause_overlay.mouse_filter = Control.MOUSE_FILTER_STOP
	hud_layer.add_child(pause_overlay)

	pause_backdrop = ColorRect.new()
	pause_backdrop.color = Color(0.02, 0.025, 0.032, 0.76)
	pause_backdrop.mouse_filter = Control.MOUSE_FILTER_STOP
	pause_overlay.add_child(pause_backdrop)

	pause_panel = PanelContainer.new()
	pause_panel.custom_minimum_size = Vector2(680, 430)
	pause_overlay.add_child(pause_panel)

	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", 18)
	margin.add_theme_constant_override("margin_top", 16)
	margin.add_theme_constant_override("margin_right", 18)
	margin.add_theme_constant_override("margin_bottom", 18)
	pause_panel.add_child(margin)

	var root := VBoxContainer.new()
	root.add_theme_constant_override("separation", 10)
	margin.add_child(root)

	var title_row := HBoxContainer.new()
	title_row.add_theme_constant_override("separation", 8)
	root.add_child(title_row)

	pause_title_label = Label.new()
	pause_title_label.text = "PAUSED"
	pause_title_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	pause_title_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	pause_title_label.add_theme_font_size_override("font_size", 24)
	pause_title_label.add_theme_color_override("font_color", Color8(238, 244, 250))
	title_row.add_child(pause_title_label)
	configure_popup_drag_handle(POPUP_PAUSE, pause_panel, title_row)

	pause_resume_button = Button.new()
	pause_resume_button.text = "Resume"
	pause_resume_button.custom_minimum_size = Vector2(120, 30)
	pause_resume_button.pressed.connect(toggle_pause)
	title_row.add_child(pause_resume_button)

	pause_menu_button = Button.new()
	pause_menu_button.text = "Mode Menu"
	pause_menu_button.custom_minimum_size = Vector2(140, 30)
	pause_menu_button.icon = make_atlas_icon(hud_widget_texture, 2, 16)
	pause_menu_button.pressed.connect(return_to_mode_menu)
	title_row.add_child(pause_menu_button)

	var run_actions_title := Label.new()
	run_actions_title.text = "Run"
	run_actions_title.add_theme_font_size_override("font_size", 18)
	run_actions_title.add_theme_color_override("font_color", Color8(255, 205, 128))
	root.add_child(run_actions_title)

	var run_actions_row := HBoxContainer.new()
	run_actions_row.add_theme_constant_override("separation", 8)
	root.add_child(run_actions_row)

	start_run_button = Button.new()
	start_run_button.text = "Start Run"
	start_run_button.custom_minimum_size = Vector2(160, 30)
	start_run_button.icon = make_atlas_icon(event_feedback_texture, EVENT_ICON_CHECK, 16)
	start_run_button.pressed.connect(start_galaxy_run_from_pause)
	run_actions_row.add_child(start_run_button)

	galaxy_map_button = Button.new()
	galaxy_map_button.text = "Galaxy Map"
	galaxy_map_button.custom_minimum_size = Vector2(160, 30)
	galaxy_map_button.icon = make_atlas_icon(galaxy_map_nodes_texture, 0, GALAXY_MAP_COLUMNS)
	galaxy_map_button.pressed.connect(open_galaxy_map_from_pause)
	galaxy_map_button.mouse_entered.connect(func() -> void: play_sound("galaxy_node_hover"))
	run_actions_row.add_child(galaxy_map_button)

	build_audio_settings_controls(root)

	var debug_actions_title := Label.new()
	debug_actions_title.text = "Debug / Test"
	debug_actions_title.add_theme_font_size_override("font_size", 18)
	debug_actions_title.add_theme_color_override("font_color", Color8(255, 205, 128))
	root.add_child(debug_actions_title)

	var debug_actions_row := HBoxContainer.new()
	debug_actions_row.add_theme_constant_override("separation", 8)
	root.add_child(debug_actions_row)

	spawn_enemy_button = Button.new()
	spawn_enemy_button.text = "Small enemy"
	spawn_enemy_button.custom_minimum_size = Vector2(160, 30)
	spawn_enemy_button.icon = make_atlas_icon(event_feedback_texture, EVENT_ICON_ENEMY, 16)
	spawn_enemy_button.pressed.connect(pause_spawn_small_enemy)
	debug_actions_row.add_child(spawn_enemy_button)

	spawn_heavy_enemy_button = Button.new()
	spawn_heavy_enemy_button.text = "Heavy enemy"
	spawn_heavy_enemy_button.custom_minimum_size = Vector2(160, 30)
	spawn_heavy_enemy_button.icon = make_atlas_icon(event_feedback_texture, EVENT_ICON_WARNING, 16)
	spawn_heavy_enemy_button.pressed.connect(pause_spawn_heavy_enemy)
	debug_actions_row.add_child(spawn_heavy_enemy_button)

	breach_test_button = Button.new()
	breach_test_button.text = "Test hull breach"
	breach_test_button.custom_minimum_size = Vector2(180, 30)
	breach_test_button.icon = make_atlas_icon(event_feedback_texture, EVENT_ICON_DAMAGE, 16)
	breach_test_button.pressed.connect(pause_create_test_hull_breach)
	debug_actions_row.add_child(breach_test_button)

	var debug_title := Label.new()
	debug_title.text = "Debug log"
	debug_title.add_theme_font_size_override("font_size", 18)
	debug_title.add_theme_color_override("font_color", Color8(160, 218, 255))
	root.add_child(debug_title)

	log_label = Label.new()
	log_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	log_label.size_flags_vertical = Control.SIZE_EXPAND_FILL
	log_label.add_theme_font_size_override("font_size", 16)
	log_label.add_theme_color_override("font_color", Color8(238, 244, 250))
	log_label.add_theme_color_override("font_outline_color", Color8(6, 8, 12))
	log_label.add_theme_constant_override("outline_size", 4)
	root.add_child(log_label)

	update_pause_overlay_layout()


func build_start_overlay() -> void:
	start_overlay = Control.new()
	start_overlay.mouse_filter = Control.MOUSE_FILTER_STOP
	hud_layer.add_child(start_overlay)

	start_backdrop = ColorRect.new()
	start_backdrop.color = Color(0.02, 0.025, 0.035, 0.84)
	start_backdrop.mouse_filter = Control.MOUSE_FILTER_STOP
	start_overlay.add_child(start_backdrop)

	start_panel = PanelContainer.new()
	start_panel.custom_minimum_size = Vector2(760, 430)
	start_overlay.add_child(start_panel)

	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", 24)
	margin.add_theme_constant_override("margin_top", 22)
	margin.add_theme_constant_override("margin_right", 24)
	margin.add_theme_constant_override("margin_bottom", 22)
	start_panel.add_child(margin)

	var box := VBoxContainer.new()
	box.add_theme_constant_override("separation", 18)
	margin.add_child(box)

	start_title_label = Label.new()
	start_title_label.text = "SpaceShipCrewSimulator"
	start_title_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	start_title_label.add_theme_font_size_override("font_size", 28)
	start_title_label.add_theme_color_override("font_color", Color8(238, 244, 250))
	box.add_child(start_title_label)

	character_hint_label = Label.new()
	character_hint_label.text = "Choose crew"
	character_hint_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	character_hint_label.add_theme_font_size_override("font_size", 16)
	character_hint_label.add_theme_color_override("font_color", Color8(158, 196, 238))
	box.add_child(character_hint_label)

	var character_grid := GridContainer.new()
	character_grid.columns = 2
	character_grid.add_theme_constant_override("h_separation", 10)
	character_grid.add_theme_constant_override("v_separation", 8)
	box.add_child(character_grid)
	character_buttons.clear()
	for option in character_options:
		var character_id := String(option["id"])
		var button := Button.new()
		button.toggle_mode = true
		button.custom_minimum_size = Vector2(330, 52)
		button.icon = make_character_icon(option)
		button.pressed.connect(select_character.bind(character_id))
		character_grid.add_child(button)
		character_buttons[character_id] = button

	var button_row := HBoxContainer.new()
	button_row.alignment = BoxContainer.ALIGNMENT_CENTER
	button_row.add_theme_constant_override("separation", 14)
	box.add_child(button_row)

	start_singleplayer_button = Button.new()
	start_singleplayer_button.text = "Singleplayer"
	start_singleplayer_button.custom_minimum_size = Vector2(190, 54)
	start_singleplayer_button.icon = make_atlas_icon(crew_texture, 0, 4)
	start_singleplayer_button.pressed.connect(select_singleplayer_mode)
	button_row.add_child(start_singleplayer_button)

	start_multiplayer_button = Button.new()
	start_multiplayer_button.text = "Multiplayer"
	start_multiplayer_button.custom_minimum_size = Vector2(190, 54)
	start_multiplayer_button.icon = make_atlas_icon(hud_widget_texture, 2, 16)
	start_multiplayer_button.pressed.connect(select_multiplayer_mode)
	button_row.add_child(start_multiplayer_button)

	update_character_selection_ui()
	update_start_overlay_layout()


func build_breach_popup() -> void:
	breach_panel = PanelContainer.new()
	breach_panel.visible = false
	breach_panel.custom_minimum_size = BREACH_POPUP_SIZE
	breach_panel.size = BREACH_POPUP_SIZE
	hud_layer.add_child(breach_panel)

	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", 10)
	margin.add_theme_constant_override("margin_top", 8)
	margin.add_theme_constant_override("margin_right", 10)
	margin.add_theme_constant_override("margin_bottom", 8)
	breach_panel.add_child(margin)

	var box := VBoxContainer.new()
	box.add_theme_constant_override("separation", 4)
	margin.add_child(box)

	var title_row := HBoxContainer.new()
	title_row.add_theme_constant_override("separation", 6)
	box.add_child(title_row)

	breach_title_label = Label.new()
	breach_title_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	breach_title_label.add_theme_font_size_override("font_size", 14)
	breach_title_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	title_row.add_child(breach_title_label)
	configure_popup_drag_handle(POPUP_BREACH, breach_panel, title_row)

	close_breach_panel_button = Button.new()
	close_breach_panel_button.text = "X"
	close_breach_panel_button.icon = make_atlas_icon(hull_breach_ui_texture, 2, 4)
	close_breach_panel_button.custom_minimum_size = Vector2(32, 26)
	close_breach_panel_button.pressed.connect(close_breach_minigame)
	title_row.add_child(close_breach_panel_button)

	breach_status_label = Label.new()
	breach_status_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	breach_status_label.add_theme_font_size_override("font_size", 12)
	box.add_child(breach_status_label)

	breach_containment_label = Label.new()
	breach_containment_label.add_theme_font_size_override("font_size", 12)
	breach_containment_label.add_theme_color_override("font_color", Color8(255, 208, 112))
	breach_containment_label.add_theme_color_override("font_outline_color", Color8(10, 8, 4))
	box.add_child(breach_containment_label)

	breach_repair_rig = BreachRepairRigScript.new()
	breach_repair_rig.custom_minimum_size = Vector2(490, 86)
	breach_repair_rig.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	breach_repair_rig.set_textures(hull_breach_tile_texture, hull_breach_state_texture, hull_breach_clamp_texture, hull_breach_ui_texture)
	box.add_child(breach_repair_rig)

	var control_row := HBoxContainer.new()
	control_row.add_theme_constant_override("separation", 5)
	box.add_child(control_row)

	isolate_room_button = Button.new()
	isolate_room_button.text = "Isolate Room"
	isolate_room_button.icon = make_atlas_icon(hull_breach_ui_texture, 1, 4)
	isolate_room_button.custom_minimum_size = Vector2(138, 24)
	isolate_room_button.pressed.connect(isolate_active_breach_room)
	control_row.add_child(isolate_room_button)

	align_patch_button = Button.new()
	align_patch_button.text = "Align Patch"
	align_patch_button.icon = make_atlas_icon(hull_breach_ui_texture, 1, 4)
	align_patch_button.custom_minimum_size = Vector2(138, 24)
	align_patch_button.pressed.connect(work_on_breach_align)
	control_row.add_child(align_patch_button)

	var clamp_row := HBoxContainer.new()
	clamp_row.add_theme_constant_override("separation", 5)
	box.add_child(clamp_row)

	clamp_buttons.clear()
	for i in range(4):
		var captured_index := i
		var button := Button.new()
		button.text = "C" + str(i + 1)
		button.icon = make_atlas_icon(hull_breach_clamp_texture, 0, 4)
		button.custom_minimum_size = Vector2(62, 24)
		button.pressed.connect(func() -> void: toggle_active_breach_clamp(captured_index))
		clamp_buttons.append(button)
		clamp_row.add_child(button)

	weld_button = Button.new()
	weld_button.text = "Weld / Test"
	weld_button.icon = make_atlas_icon(hull_breach_ui_texture, 3, 4)
	weld_button.custom_minimum_size = Vector2(138, 24)
	weld_button.pressed.connect(weld_active_breach)
	clamp_row.add_child(weld_button)


func handle_movement(delta: float) -> void:
	if game_phase == "finished":
		return
	if crew.is_empty():
		return
	var actor: Dictionary = crew[active_crew]
	if actor["down"]:
		stop_active_crew_motion()
		return

	var input := Vector2.ZERO
	if Input.is_key_pressed(KEY_W) or Input.is_key_pressed(KEY_UP):
		input.y -= 1.0
	if Input.is_key_pressed(KEY_S) or Input.is_key_pressed(KEY_DOWN):
		input.y += 1.0
	if Input.is_key_pressed(KEY_A) or Input.is_key_pressed(KEY_LEFT):
		input.x -= 1.0
	if Input.is_key_pressed(KEY_D) or Input.is_key_pressed(KEY_RIGHT):
		input.x += 1.0

	var speed := 264.0

	if input != Vector2.ZERO:
		move_path.clear()
		queued_action.clear()
		has_destination = false
		move_actor_by(input.normalized() * speed * delta)
		return

	if move_path.is_empty():
		stop_active_crew_motion()
		return

	var target: Vector2 = move_path[0]
	var to_target: Vector2 = target - Vector2(actor["pos"])
	if to_target.length() <= 4.0:
		move_path.pop_front()
		if move_path.is_empty():
			has_destination = false
			stop_active_crew_motion()
		return
	move_actor_by(to_target.normalized() * min(speed * delta, to_target.length()))


func movement_input_active() -> bool:
	return Input.is_key_pressed(KEY_W) or Input.is_key_pressed(KEY_UP) or Input.is_key_pressed(KEY_S) or Input.is_key_pressed(KEY_DOWN) or Input.is_key_pressed(KEY_A) or Input.is_key_pressed(KEY_LEFT) or Input.is_key_pressed(KEY_D) or Input.is_key_pressed(KEY_RIGHT)


func move_actor_by(delta_pos: Vector2) -> void:
	var actor: Dictionary = crew[active_crew]
	var start_pos: Vector2 = actor["pos"]
	var pos := start_pos

	var next_x := Vector2(pos.x + delta_pos.x, pos.y)
	if can_stand_at(next_x):
		pos.x = next_x.x
	var next_y := Vector2(pos.x, pos.y + delta_pos.y)
	if can_stand_at(next_y):
		pos.y = next_y.y
	var actual_delta := pos - start_pos
	actor["pos"] = pos
	if actual_delta.length() > 0.05:
		actor["moving"] = true
		actor["facing"] = actual_delta.normalized()
	else:
		actor["moving"] = false
	crew[active_crew] = actor


func stop_active_crew_motion() -> void:
	if crew.is_empty() or active_crew < 0 or active_crew >= crew.size():
		return
	var actor: Dictionary = crew[active_crew]
	actor["moving"] = false
	crew[active_crew] = actor


func handle_left_click(pos: Vector2) -> void:
	if game_phase == "finished":
		return
	if map_view_active:
		return
	if inventory_menu_is_open():
		if inventory_menu.get_global_rect().has_point(pos):
			return
		clear_inventory_selection()
	if pilot_power_menu_is_open() and pilot_power_menu.get_global_rect().has_point(pos):
		return
	if ENEMY_RECT.has_point(pos):
		if not enemy_active:
			add_log("No enemy contact. Use Spawn enemy first.")
			return
		queue_action_to_system("enemy", "weapons")
		return
	if get_hud_rect().has_point(pos) or not get_play_view_rect().has_point(pos):
		return

	var world_pos := screen_to_world(pos)
	var bulkhead_index := find_clicked_bulkhead_index(world_pos)
	if bulkhead_index != -1:
		toggle_bulkhead(bulkhead_index)
		return

	var hazard: Dictionary = find_clicked_hazard(world_pos)
	if not hazard.is_empty():
		queue_action_to_hazard(hazard)
		return

	var storage_crate_index := find_clicked_storage_crate_index(world_pos)
	if storage_crate_index != -1:
		queue_action_to_storage_crate(storage_crate_index)
		return

	var sys_key: String = find_clicked_system_key(world_pos)
	if sys_key != "":
		queue_action_to_system("system", sys_key)
		return

	var cell: Vector2i = world_to_cell(world_pos)
	if is_walkable_cell(cell):
		set_move_target_cell(cell)
		queued_action.clear()


func queue_action_to_system(action_type: String, sys_key: String) -> void:
	var sys: Dictionary = systems[sys_key]
	queued_action = {"type": action_type, "target": sys_key}
	set_move_target_cell(sys["grid"])
	if action_type == "enemy":
		add_log("Moving to weapons for target lock.")
	else:
		add_log("Moving to " + String(sys["label"]) + ".")


func queue_action_to_hazard(hazard: Dictionary) -> void:
	queued_action = {"type": "hazard", "target": int(hazard["id"])}
	set_move_target_cell(hazard["grid"])
	add_log("Moving to " + ("fire." if hazard["type"] == "fire" else "hull breach."))


func queue_action_to_storage_crate(crate_index: int) -> void:
	if not storage_crate_is_valid_index(crate_index):
		return
	queued_action = {"type": "storage_crate", "target": crate_index}
	set_move_target_cell(get_storage_crate_grid(crate_index))
	add_log("Moving to " + get_storage_crate_label(crate_index) + ".")


func set_move_target_cell(cell: Vector2i) -> void:
	var actor: Dictionary = crew[active_crew]
	var start: Vector2i = world_to_cell(actor["pos"])
	move_path = build_grid_path(start, cell)
	if move_path.is_empty() and start == cell:
		move_path = [cell_center(cell)]
	selected_destination = cell_center(cell)
	has_destination = not move_path.is_empty()
	current_task.clear()
	if has_destination and queued_action.is_empty():
		add_log("Moving.")


func build_grid_path(start: Vector2i, goal: Vector2i) -> Array[Vector2]:
	var result: Array[Vector2] = []
	if not is_walkable_cell(start) or not is_walkable_cell(goal):
		return result
	if start == goal:
		result.append(cell_center(goal))
		return result

	var frontier: Array[Vector2i] = [start]
	var came_from: Dictionary = {}
	came_from[start] = start
	var index := 0
	var dirs: Array[Vector2i] = [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]

	while index < frontier.size():
		var current: Vector2i = frontier[index]
		index += 1
		if current == goal:
			break
		for dir in dirs:
			var next_cell: Vector2i = current + dir
			if not is_walkable_cell(next_cell):
				continue
			if came_from.has(next_cell):
				continue
			came_from[next_cell] = current
			frontier.append(next_cell)

	if not came_from.has(goal):
		add_log("No path to target.")
		return result

	var path_cells: Array[Vector2i] = []
	var step: Vector2i = goal
	while step != start:
		path_cells.push_front(step)
		step = came_from[step]

	for cell in path_cells:
		result.append(cell_center(cell))
	return result


func update_queued_action() -> void:
	if queued_action.is_empty():
		return
	if current_task.is_empty() == false:
		return
	if move_path.is_empty() == false:
		return
	if crew[active_crew]["down"]:
		queued_action.clear()
		return

	match String(queued_action["type"]):
		"enemy":
			if weapon_charge >= 100.0:
				queued_action.clear()
				fire_player_weapon()
			else:
				if not queued_action.has("waiting_logged"):
					add_log("At weapons. Waiting for weapon charge.")
					queued_action["waiting_logged"] = true
		"system":
			var sys_key: String = String(queued_action["target"])
			queued_action.clear()
			use_system(sys_key)
		"hazard":
			var hazard_id: int = int(queued_action["target"])
			var index: int = get_hazard_index(hazard_id)
			queued_action.clear()
			if index == -1:
				return
			var hazard: Dictionary = hazards[index]
			if hazard["type"] == "fire":
				start_task("extinguish_fire", "Extinguish fire", hazard_id, hazard_world_position(hazard), 2.7)
			elif hazard["type"] == "breach":
				open_breach_minigame(hazard_id)
		"storage_crate":
			var crate_index: int = int(queued_action["target"])
			queued_action.clear()
			open_storage_crate_menu(crate_index)


func find_clicked_system_key(pos: Vector2) -> String:
	for key in system_order:
		if not system_is_actionable(key):
			continue
		var sys: Dictionary = systems[key]
		var rect := Rect2(cell_center(sys["grid"]) - Vector2(18, 18), Vector2(36, 36))
		if rect.has_point(pos):
			return key
	return ""


func find_clicked_storage_crate_index(pos: Vector2) -> int:
	for crate_index in range(STORAGE_CRATE_COUNT):
		var rect := Rect2(get_storage_crate_world_position(crate_index) - Vector2(34, 34), Vector2(68, 68))
		if rect.has_point(pos):
			return crate_index
	return -1


func find_clicked_hazard(pos: Vector2) -> Dictionary:
	for hazard in hazards:
		if hazard_world_position(hazard).distance_to(pos) <= 22.0:
			return hazard
	return {}


func interact_nearby() -> void:
	if game_phase == "finished":
		return
	if crew[active_crew]["down"]:
		add_log("Selected crew member is down.")
		return

	var hazard := find_nearest_hazard()
	if not hazard.is_empty():
		if hazard["type"] == "fire":
			start_task("extinguish_fire", "Extinguish fire", hazard["id"], hazard_world_position(hazard), 2.7)
			return
		if hazard["type"] == "breach":
			open_breach_minigame(hazard["id"])
			return

	var bulkhead_index := find_nearest_bulkhead_index()
	if bulkhead_index != -1:
		toggle_bulkhead(bulkhead_index)
		return

	var storage_crate_index := find_nearest_storage_crate_index()
	if storage_crate_index != -1:
		open_storage_crate_menu(storage_crate_index)
		return

	var sys_key := find_nearest_system_key()
	if sys_key == "":
		add_log("Nothing in range.")
		return

	use_system(sys_key)


func use_system(sys_key: String) -> void:
	var sys: Dictionary = systems[sys_key]
	if sys["hp"] < sys["max_hp"]:
		start_task("repair_system", "Repair " + sys["label"], sys_key, cell_center(sys["grid"]), 4.2)
		return

	match sys_key:
		"weapons":
			toggle_auto_fire("weapons")
		"pilot":
			if standalone_pilot_power_menu_enabled():
				open_pilot_power_menu()
			else:
				start_task("operate_pilot", "Plot evasive course", sys_key, cell_center(sys["grid"]), 1.5)
		"reactor":
			start_task("boost_reactor", "Boost Reactor", sys_key, cell_center(sys["grid"]), 2.4)
		"scrap_processor":
			open_scrap_processor_menu()
		"crafting_table":
			open_crafting_table_menu()
		"shields":
			start_task("tune_shields", "Tune shield harmonics", sys_key, cell_center(sys["grid"]), 2.0)
		"medbay":
			var target_index := find_injured_crew_index()
			if target_index == -1:
				play_sound("error_buzz")
				add_log("No injured crew to treat.")
			else:
				start_task("heal_crew", "Treat injured crew", target_index, cell_center(sys["grid"]), 3.0)
		"life_support":
			for room_name in room_states.keys():
				set_room_atmosphere(String(room_name), get_room_pressure(String(room_name)) + 8.0, get_room_oxygen(String(room_name)) + 10.0)
			oxygen = get_average_room_oxygen()
			add_log("Life support cycled. Ship atmosphere stabilized.")


func start_task(task_type: String, label: String, target, target_pos: Vector2, duration: float) -> void:
	current_task = {
		"type": task_type,
		"label": label,
		"target": target,
		"target_pos": target_pos,
		"duration": duration,
		"progress": 0.0
	}
	play_sound("task_started")
	add_log(label + " started.")


func update_task(delta: float) -> void:
	if current_task.is_empty():
		return

	var actor: Dictionary = crew[active_crew]
	if actor["down"]:
		add_log("Task cancelled: crew member is down.")
		play_sound("task_cancelled")
		current_task.clear()
		return

	var target_pos: Vector2 = current_task["target_pos"]
	if actor["pos"].distance_to(target_pos) > INTERACT_RANGE + 18.0:
		add_log("Task cancelled: moved away.")
		play_sound("task_cancelled")
		current_task.clear()
		return

	current_task["progress"] += delta * get_task_efficiency(current_task["type"], current_task["target"])
	if current_task["progress"] >= current_task["duration"]:
		complete_task()
		current_task.clear()


func complete_task() -> void:
	var task_type: String = current_task["type"]
	var target = current_task["target"]
	match task_type:
		"extinguish_fire":
			var fire_index := get_hazard_index(int(target))
			var fire_pos := Vector2(current_task.get("target_pos", get_ship_world_rect().get_center()))
			if fire_index != -1:
				fire_pos = hazard_world_position(hazards[fire_index])
			remove_hazard_by_id(int(target))
			play_sound("fire_out")
			show_world_event("FIRE OUT", fire_pos, Color8(118, 242, 142), EVENT_ICON_CHECK)
			add_log("Fire extinguished.")
		"repair_breach":
			complete_breach_repair(target)
		"repair_system":
			complete_system_repair(target)
		"operate_pilot":
			if standalone_pilot_power_menu_enabled() and pilot_power_menu_is_open():
				pilot_focus_timer = 0.0
				pilot_evasive_active = true
			else:
				pilot_focus_timer = 8.0
			show_world_event("EVASIVE", get_system_world_position("pilot"), Color8(118, 206, 255), EVENT_ICON_SHIELD)
			add_log("Evasive course active.")
		"boost_reactor":
			var boost_bonus := 2 if get_active_role() == "Engineer" else 1
			reactor_boost_bonus = max(get_active_reactor_boost_bonus(), boost_bonus)
			reactor_boost_timer = REACTOR_BOOST_DURATION
			show_world_event("+%d ENERGY 2:00" % reactor_boost_bonus, get_system_world_position("reactor"), Color8(120, 242, 225), EVENT_ICON_REACTOR, 2.4)
			show_toast("Boost Reactor +%d energy" % reactor_boost_bonus, Color8(145, 244, 230), EVENT_ICON_REACTOR)
			add_log("Boost Reactor active: +" + str(reactor_boost_bonus) + " energy for 120s.")
		"tune_shields":
			var previous_shield_points := shield_points
			shield_tune_timer = 8.0
			shield_points = min(shield_max, shield_points + 12.0)
			if previous_shield_points < shield_max and shield_points >= shield_max:
				play_sound("shield_recharge_complete")
			show_world_event("SHIELDS +", get_system_world_position("shields"), Color8(100, 198, 255), EVENT_ICON_SHIELD)
			add_log("Shield harmonics improved.")
		"heal_crew":
			complete_heal(target)


func get_task_efficiency(task_type: String, target) -> float:
	var role := get_active_role()
	match task_type:
		"extinguish_fire":
			return 1.45 if role == "Security Officer" else 0.9
		"repair_breach":
			return 1.8 if role == "Engineer" else 0.85
		"repair_system":
			var sys: Dictionary = systems[target]
			return 1.65 if role == sys["specialist"] else 0.9
		"heal_crew":
			return 1.8 if role == "Medical Doctor" else 0.75
		"operate_pilot":
			return 1.6 if role == "Pilot" else 0.85
		"boost_reactor", "tune_shields":
			return 1.55 if role == "Engineer" else 0.85
		_:
			return 1.0


func get_combat_reward_scrap(variant: String = "") -> int:
	var reward_variant: String = variant if variant != "" else enemy_variant
	var base_reward: int = 36 if reward_variant == "heavy" else 18
	if crew_has_role("Quartermaster"):
		base_reward += 12 if reward_variant == "heavy" else 6
	return base_reward


func open_breach_minigame(hazard_id: int) -> void:
	var index := get_hazard_index(hazard_id)
	if index == -1:
		play_sound("error_buzz")
		add_log("Breach already gone.")
		active_breach_id = -1
		return
	active_breach_id = hazard_id
	breach_popup_close_timer = 0.0
	breach_popup_complete_message = ""
	var hazard: Dictionary = hazards[index]
	breach_popup_anchor_world = hazard_world_position(hazard)
	has_breach_popup_anchor = true
	add_log("Breach panel open: " + String(hazard["room"]) + " " + String(hazard.get("severity", "hole")) + ".")


func close_breach_minigame() -> void:
	active_breach_id = -1
	breach_popup_close_timer = 0.0
	breach_popup_complete_message = ""
	has_breach_popup_anchor = false


func get_active_breach_index() -> int:
	if active_breach_id == -1:
		return -1
	return get_hazard_index(active_breach_id)


func get_active_breach() -> Dictionary:
	var index := get_active_breach_index()
	if index == -1:
		return {}
	return hazards[index]


func can_work_on_breach(hazard: Dictionary) -> bool:
	if hazard.is_empty():
		return false
	if crew.is_empty() or crew[active_crew]["down"]:
		return false
	return Vector2(crew[active_crew]["pos"]).distance_to(hazard_world_position(hazard)) <= INTERACT_RANGE + 18.0


func get_breach_alignment_step(hazard: Dictionary) -> float:
	var room_name := String(hazard["room"])
	var pressure := get_room_pressure(room_name)
	var severity := String(hazard.get("severity", "hole"))
	var step := 34.0
	if pressure > 65.0:
		step *= 0.65
	step *= get_breach_alignment_multiplier(severity)
	return step * get_task_efficiency("repair_breach", int(hazard["id"]))


func work_on_breach_align() -> void:
	var index := get_active_breach_index()
	if index == -1:
		return
	var hazard: Dictionary = hazards[index]
	if not can_work_on_breach(hazard):
		play_sound("error_buzz")
		add_log("Move closer to align the patch.")
		return
	if bool(hazard.get("patched", false)):
		play_sound("error_buzz")
		add_log("Emergency patch is already aligned.")
		return
	if multiplayer_world_sync_enabled():
		request_multiplayer_breach_action("align_patch", hazard, {"amount": get_breach_alignment_step(hazard)})
		return

	hazard["align"] = min(100.0, float(hazard.get("align", 0.0)) + get_breach_alignment_step(hazard))
	if float(hazard["align"]) >= 100.0:
		hazard["patched"] = true
		hazard["sealed"] = true
		hazard["repair_stage"] = "clamps"
		play_sound("breach_sealed")
		show_world_event("PATCH SET", hazard_world_position(hazard), Color8(255, 222, 112), EVENT_ICON_CHECK)
		add_log("Emergency patch seated. Leak reduced.")
	else:
		add_log("Patch alignment " + str(int(hazard["align"])) + "%.")
	hazards[index] = hazard


func toggle_active_breach_clamp(clamp_index: int) -> void:
	var index := get_active_breach_index()
	if index == -1:
		return
	var hazard: Dictionary = hazards[index]
	if not can_work_on_breach(hazard):
		play_sound("error_buzz")
		add_log("Move closer to set clamps.")
		return
	if not bool(hazard.get("patched", false)):
		play_sound("error_buzz")
		add_log("Align the emergency patch first.")
		return

	var clamps: Array = hazard.get("clamps", [false, false, false, false])
	if clamp_index < 0 or clamp_index >= clamps.size():
		return
	if multiplayer_world_sync_enabled():
		request_multiplayer_breach_action("toggle_clamp", hazard, {"clamp_index": clamp_index})
		return
	clamps[clamp_index] = true
	hazard["clamps"] = clamps
	if all_breach_clamps_set(hazard):
		hazard["repair_stage"] = "weld"
		show_world_event("READY TO WELD", hazard_world_position(hazard), Color8(255, 224, 115), EVENT_ICON_CHECK, 2.1)
		add_log("All clamps locked. Ready to weld.")
	else:
		show_world_event("CLAMP LOCKED", hazard_world_position(hazard), Color8(124, 239, 142), EVENT_ICON_LOCK)
		add_log("Clamp " + str(clamp_index + 1) + " locked.")
	hazards[index] = hazard


func weld_active_breach() -> void:
	var index := get_active_breach_index()
	if index == -1:
		return
	var hazard: Dictionary = hazards[index]
	if not can_work_on_breach(hazard):
		play_sound("error_buzz")
		add_log("Move closer to weld the breach.")
		return
	if not all_breach_clamps_set(hazard):
		play_sound("error_buzz")
		add_log("All clamps must be locked before welding.")
		return

	var step := 36.0 * get_breach_weld_multiplier(String(hazard.get("severity", "hole"))) * get_task_efficiency("repair_breach", int(hazard["id"]))
	if multiplayer_world_sync_enabled():
		request_multiplayer_breach_action("weld", hazard, {"amount": step})
		return
	hazard["weld"] = min(100.0, float(hazard.get("weld", 0.0)) + step)
	if float(hazard["weld"]) >= 100.0:
		complete_breach_repair(int(hazard["id"]))
	else:
		hazards[index] = hazard
		add_log("Weld/test " + str(int(hazard["weld"])) + "%.")


func all_breach_clamps_set(hazard: Dictionary) -> bool:
	var clamps: Array = hazard.get("clamps", [])
	if clamps.size() < 4:
		return false
	for clamp_set in clamps:
		if not bool(clamp_set):
			return false
	return true


func isolate_active_breach_room() -> void:
	var hazard := get_active_breach()
	if hazard.is_empty():
		return
	if multiplayer_world_sync_enabled():
		request_multiplayer_breach_action("isolate_room", hazard)
		return
	close_room_bulkheads(String(hazard["room"]))


func complete_breach_repair(hazard_id: int) -> void:
	var index := get_hazard_index(hazard_id)
	if index == -1:
		add_log("Breach already gone.")
		return

	var hazard: Dictionary = hazards[index]
	var breach_pos := hazard_world_position(hazard)
	if multiplayer_world_sync_enabled():
		request_multiplayer_breach_action("weld", hazard, {"amount": 100.0})
		return
	if get_active_role() == "Engineer":
		breach_popup_anchor_world = hazard_world_position(hazard)
		has_breach_popup_anchor = true
		hazards.remove_at(index)
		if active_breach_id == hazard_id:
			active_breach_id = -1
			breach_popup_close_timer = 1.0
			breach_popup_complete_message = "Hull breach sealed. Popup closing..."
		play_sound("breach_sealed")
		play_sound("repair_done")
		show_world_event("BREACH SEALED", breach_pos, Color8(120, 244, 158), EVENT_ICON_CHECK, 2.2)
		add_log("Engineer fully repaired the hull breach.")
	else:
		hazard["sealed"] = true
		hazard["integrity"] = 40.0
		hazard["patched"] = true
		hazard["repair_stage"] = "engineer_required"
		hazard["weld"] = 100.0
		hazard["needs_engineer"] = true
		hazards[index] = hazard
		play_sound("breach_sealed")
		show_world_event("PATCHED", breach_pos, Color8(255, 218, 120), EVENT_ICON_CHECK)
		add_log("Breach sealed temporarily at 40%. Engineer must finish it.")


func complete_system_repair(sys_key: String) -> void:
	var sys: Dictionary = systems[sys_key]
	var role: String = get_active_role()
	var max_hp: float = float(sys["max_hp"])
	var current_hp: float = float(sys["hp"])
	var full_repair: bool = role == String(sys["specialist"])
	var target_hp: float = max_hp if full_repair else max_hp * 0.6
	if current_hp >= target_hp and not full_repair:
		target_hp = min(max_hp, current_hp + 10.0)
	sys["hp"] = min(max_hp, max(current_hp, target_hp))
	systems[sys_key] = sys

	if full_repair:
		show_world_event("REPAIRED", get_system_world_position(sys_key), Color8(122, 244, 153), EVENT_ICON_CHECK)
		add_log(sys["label"] + " fully repaired by specialist.")
	else:
		show_world_event("PATCHED", get_system_world_position(sys_key), Color8(255, 218, 120), EVENT_ICON_CHECK)
		add_log(sys["label"] + " patched to usable condition.")


func complete_heal(target_index: int) -> void:
	if target_index < 0 or target_index >= crew.size():
		return
	var patient: Dictionary = crew[target_index]
	var amount := 55.0 if get_active_role() == "Medical Doctor" else 25.0
	patient["health"] = min(100.0, patient["health"] + amount)
	patient["down"] = patient["health"] <= 0.0
	crew[target_index] = patient
	play_sound("crew_healed")
	show_world_event("HEALED", Vector2(patient["pos"]), Color8(124, 244, 166), EVENT_ICON_CHECK)
	add_log(patient["name"] + " treated in medbay.")


func update_combat(delta: float) -> void:
	if game_phase != "combat":
		return

	var previous_weapon_charge := weapon_charge
	var previous_shield_points := shield_points
	if system_is_online("weapons") and get_effective_power("weapons") > 0:
		var weapon_power := float(get_effective_power("weapons"))
		weapon_charge = min(100.0, weapon_charge + delta * (7.0 + weapon_power * 7.5) * get_station_bonus("weapons"))
		if previous_weapon_charge < 100.0 and weapon_charge >= 100.0:
			auto_fire_delay_timer = 0.0
			play_sound("weapon_charged")
			play_sound("weapon_ready")

	update_auto_fire(delta)
	if game_phase != "combat" or not enemy_active:
		return

	if system_is_online("shields") and get_effective_power("shields") > 0:
		var shield_power := float(get_effective_power("shields"))
		var tune_bonus := 1.8 if shield_tune_timer > 0.0 else 1.0
		shield_points = min(shield_max, shield_points + delta * (2.2 + shield_power * 3.0) * tune_bonus)
		if previous_shield_points < shield_max and shield_points >= shield_max:
			play_sound("shield_recharge_complete")

	enemy_fire_timer -= delta
	if enemy_fire_timer <= 0.0:
		enemy_fire_timer = 3.8 if enemy_variant == "heavy" else 4.7
		enemy_attack()


func can_auto_fire_weapon() -> bool:
	return auto_fire_enabled and game_phase == "combat" and enemy_active and system_is_online("weapons") and get_effective_power("weapons") > 0 and weapon_charge >= 100.0


func update_auto_fire(delta: float) -> void:
	if not can_auto_fire_weapon():
		auto_fire_delay_timer = 0.0
		return
	auto_fire_delay_timer += delta
	if pilot_power_menu_is_open():
		update_pilot_power_menu_ui()
	if auto_fire_delay_timer >= AUTO_FIRE_DELAY:
		fire_player_weapon(true)


func set_auto_fire_enabled(enabled: bool) -> void:
	auto_fire_enabled = enabled
	auto_fire_delay_timer = 0.0
	update_pilot_power_menu_ui()
	update_hud()
	queue_redraw()


func toggle_auto_fire(source_system: String = "weapons") -> void:
	set_auto_fire_enabled(not auto_fire_enabled)
	var label := "Auto-fire ON" if auto_fire_enabled else "Auto-fire OFF"
	var color := Color8(126, 244, 148) if auto_fire_enabled else Color8(255, 206, 120)
	var event_pos := get_system_world_position(source_system) if systems.has(source_system) else get_system_world_position("weapons")
	show_world_event(label, event_pos, color, EVENT_ICON_POWER, 1.4)
	show_toast(label, color, EVENT_ICON_POWER, 1.6)
	add_log(label + ". Manual fire still has no delay.")


func fire_player_weapon(auto_fire: bool = false) -> void:
	if game_phase != "combat":
		play_sound("error_buzz")
		add_log("No active target.")
		return
	if not system_is_online("weapons"):
		play_sound("error_buzz")
		add_log("Weapons are offline.")
		return
	if get_effective_power("weapons") <= 0:
		play_sound("error_buzz")
		add_log("Weapons have no power.")
		return
	if weapon_charge < 100.0:
		play_sound("error_buzz")
		add_log("Weapons charging: " + str(int(weapon_charge)) + "%.")
		return

	var power := get_effective_power("weapons")
	var damage := 16.0 + float(power) * 5.0
	enemy_hull = max(0.0, enemy_hull - damage)
	weapon_charge = 0.0
	auto_fire_delay_timer = 0.0
	weapon_fire_flash = 0.22
	play_sound("player_fire")
	show_screen_event("-" + str(int(damage)), get_enemy_sprite_rect().get_center() + Vector2(64, -18), Color8(255, 160, 84), EVENT_ICON_IMPACT)
	add_log(("Auto-fire" if auto_fire else "Manual fire") + " hit enemy hull for " + str(int(damage)) + ".")

	if enemy_hull <= 0.0:
		win_combat()


func enemy_attack() -> void:
	play_sound("enemy_fire")
	var evasion := get_evasion()
	if randf() < evasion:
		show_world_event("DODGED", get_system_world_position("pilot"), Color8(120, 206, 255), EVENT_ICON_SHIELD)
		add_log("Incoming shot dodged.")
		return

	var heavy_enemy: bool = enemy_variant == "heavy"
	var incoming: float = 52.0 if heavy_enemy else 18.0
	if shield_points > 0.0 and system_is_online("shields"):
		var blocked: float = min(shield_points, incoming)
		shield_points -= blocked
		incoming -= blocked
		if incoming <= 0.0:
			shield_hit_flash = 0.35
			start_ship_shake(0.22, 4.0)
			play_sound("shield_hit")
			show_toast("Shields hit", Color8(118, 206, 255), EVENT_ICON_SHIELD, 1.4)
			add_log("Shields absorbed incoming fire.")
			return

	hull_hit_flash = 0.35
	start_ship_shake(0.35, 9.0)
	play_sound("hull_hit")
	ship_hull = max(1.0 if heavy_enemy else 0.0, ship_hull - incoming)
	var target_key := get_random_damage_target()
	damage_system(target_key, (18.0 + randf() * 18.0) if heavy_enemy else (12.0 + randf() * 14.0))
	show_toast("Hull impact", Color8(255, 116, 92), EVENT_ICON_WARNING)

	if heavy_enemy and randf() < 0.85:
		if not queue_heavy_enemy_breach_warning(target_key) and roll_fire_spawn(0.45):
			create_hazard_near_system(target_key, "fire")
	elif roll_fire_spawn(0.70 if heavy_enemy else 0.55):
		create_hazard_near_system(target_key, "fire")

	add_log("Enemy shot hit " + systems[target_key]["label"] + ".")
	if ship_hull <= 0.0:
		game_phase = "lost"
		show_toast("Ship destroyed", Color8(255, 82, 74), EVENT_ICON_WARNING, 2.6)
		add_log("Ship destroyed. Prototype run failed.")


func get_fire_spawn_chance(base_chance: float) -> float:
	var chance := clampf(base_chance, 0.0, 1.0)
	if fire_insulation_built:
		chance *= 0.5
	return chance


func roll_fire_spawn(base_chance: float) -> bool:
	return randf() < get_fire_spawn_chance(base_chance)


func update_environment(delta: float) -> void:
	if game_phase == "finished":
		return

	ensure_room_states()
	var fire_rooms: Dictionary = {}
	for hazard in hazards:
		var room_name := String(hazard.get("room", ""))
		if not room_states.has(room_name):
			continue
		if hazard["type"] == "breach":
			apply_breach_leak(hazard, delta)
		elif hazard["type"] == "fire":
			fire_rooms[room_name] = int(fire_rooms.get(room_name, 0)) + 1

	var life_ok := system_is_online("life_support") and get_effective_power("life_support") > 0
	apply_room_fires(fire_rooms, delta)
	apply_life_support_recovery(life_ok, delta)
	equalize_open_bulkheads(delta)
	oxygen = get_average_room_oxygen()

	for i in range(crew.size()):
		var member: Dictionary = crew[i]
		if member["down"]:
			continue
		var previous_health := float(member["health"])
		var was_down := bool(member["down"])
		var member_room := get_room_at_cell(world_to_cell(member["pos"]))
		var local_oxygen := get_room_oxygen(member_room) if member_room != "" else oxygen
		var local_pressure := get_room_pressure(member_room) if member_room != "" else get_average_room_pressure()
		if local_oxygen < 35.0:
			member["health"] = max(0.0, member["health"] - delta * 2.8)
		if local_pressure < 28.0:
			member["health"] = max(0.0, member["health"] - delta * 3.4)
		for hazard in hazards:
			if hazard["type"] == "fire" and member["pos"].distance_to(hazard_world_position(hazard)) < 38.0:
				member["health"] = max(0.0, member["health"] - delta * 8.0)
		if member["health"] <= 0.0:
			if enemy_variant == "heavy":
				member["health"] = 1.0
				member["down"] = false
			else:
				member["down"] = true
				add_log(member["name"] + " is down.")
		if should_play_crew_injured_sound(previous_health, float(member["health"]), was_down, bool(member["down"])):
			play_sound("crew_injured")
		crew[i] = member

	fire_damage_timer -= delta
	if fire_damage_timer <= 0.0:
		fire_damage_timer = 2.0
		for hazard in hazards:
			if hazard["type"] == "fire":
				damage_system_near_fire(hazard, 4.0)

	if all_crew_down() and game_phase != "lost" and enemy_variant != "heavy":
		game_phase = "lost"
		add_log("All crew are down. Prototype run failed.")


func should_play_crew_injured_sound(previous_health: float, current_health: float, was_down: bool, is_down: bool) -> bool:
	if current_health >= previous_health:
		return false
	if not was_down and is_down:
		return true
	for threshold in CREW_INJURY_SOUND_THRESHOLDS:
		var threshold_value := float(threshold)
		if previous_health > threshold_value and current_health <= threshold_value:
			return true
	return false


func update_alert_sounds() -> void:
	if game_phase == "finished":
		return

	if oxygen <= 35.0:
		if not oxygen_low_alarm_active:
			oxygen_low_alarm_active = true
			play_sound("oxygen_low_alarm")
	elif oxygen >= 48.0:
		oxygen_low_alarm_active = false

	if ship_hull <= 25.0:
		if not hull_critical_alarm_active:
			hull_critical_alarm_active = true
			play_sound("hull_critical_alarm")
	elif ship_hull >= 38.0:
		hull_critical_alarm_active = false


func ensure_room_states() -> void:
	for room in rooms:
		var room_name: String = room["name"]
		if not room_states.has(room_name):
			room_states[room_name] = {"pressure": 100.0, "oxygen": 100.0}


func get_room_pressure(room_name: String) -> float:
	if not room_states.has(room_name):
		return 100.0
	return float(room_states[room_name].get("pressure", 100.0))


func get_room_oxygen(room_name: String) -> float:
	if not room_states.has(room_name):
		return 100.0
	return float(room_states[room_name].get("oxygen", 100.0))


func set_room_atmosphere(room_name: String, pressure_value: float, oxygen_value: float) -> void:
	if not room_states.has(room_name):
		return
	var state: Dictionary = room_states[room_name]
	state["pressure"] = clampf(pressure_value, 0.0, 100.0)
	state["oxygen"] = clampf(oxygen_value, 0.0, 100.0)
	room_states[room_name] = state


func get_average_room_oxygen() -> float:
	if room_states.is_empty():
		return oxygen
	var total := 0.0
	for state in room_states.values():
		total += float(state.get("oxygen", 100.0))
	return total / float(room_states.size())


func get_average_room_pressure() -> float:
	if room_states.is_empty():
		return 100.0
	var total := 0.0
	for state in room_states.values():
		total += float(state.get("pressure", 100.0))
	return total / float(room_states.size())


func get_breach_severity_label(severity: String) -> String:
	match severity:
		"crack":
			return "Crack"
		"rupture":
			return "Rupture"
		_:
			return "Hole"


func get_breach_severity_color(severity: String, alpha: float = 1.0) -> Color:
	var color := Color8(255, 202, 82)
	match severity:
		"crack":
			color = Color8(255, 224, 116)
		"rupture":
			color = Color8(255, 78, 68)
		_:
			color = Color8(255, 154, 78)
	color.a = alpha
	return color


func get_breach_alignment_multiplier(severity: String) -> float:
	match severity:
		"crack":
			return 1.32
		"rupture":
			return 0.68
		_:
			return 1.0


func get_breach_weld_multiplier(severity: String) -> float:
	match severity:
		"crack":
			return 1.2
		"rupture":
			return 0.76
		_:
			return 1.0


func get_base_breach_leak_rate(severity: String) -> float:
	match severity:
		"crack":
			return 3.2
		"rupture":
			return 10.8
		_:
			return 5.5


func get_breach_leak_rate(hazard: Dictionary) -> float:
	var severity := String(hazard.get("severity", "hole"))
	var rate := get_base_breach_leak_rate(severity)
	if bool(hazard.get("patched", false)) or bool(hazard.get("sealed", false)):
		rate *= 0.18
	return rate


func apply_breach_leak(hazard: Dictionary, delta: float) -> void:
	var room_name := String(hazard["room"])
	var leak := get_breach_leak_rate(hazard)
	var pressure_loss := leak * delta
	var oxygen_loss := leak * 0.72 * delta
	set_room_atmosphere(room_name, get_room_pressure(room_name) - pressure_loss, get_room_oxygen(room_name) - oxygen_loss)


func apply_room_fires(fire_rooms: Dictionary, delta: float) -> void:
	for room_name in fire_rooms.keys():
		var amount := float(fire_rooms[room_name])
		set_room_atmosphere(String(room_name), get_room_pressure(String(room_name)), get_room_oxygen(String(room_name)) - delta * amount * 0.55)


func apply_life_support_recovery(life_ok: bool, delta: float) -> void:
	for room_name in room_states.keys():
		var pressure_value := get_room_pressure(String(room_name))
		var oxygen_value := get_room_oxygen(String(room_name))
		if life_ok:
			pressure_value = min(100.0, pressure_value + delta * 2.5)
			oxygen_value = min(100.0, oxygen_value + delta * 3.2)
		else:
			oxygen_value = max(0.0, oxygen_value - delta * 0.45)
		set_room_atmosphere(String(room_name), pressure_value, oxygen_value)


func equalize_open_bulkheads(delta: float) -> void:
	var amount := clampf(delta * 0.85, 0.0, 0.45)
	for bulkhead in bulkheads:
		if bool(bulkhead.get("closed", false)):
			continue
		var linked_rooms: Array = bulkhead["rooms"]
		if linked_rooms.size() < 2:
			continue
		var room_a := String(linked_rooms[0])
		var room_b := String(linked_rooms[1])
		var pressure_a := get_room_pressure(room_a)
		var pressure_b := get_room_pressure(room_b)
		var oxygen_a := get_room_oxygen(room_a)
		var oxygen_b := get_room_oxygen(room_b)
		var pressure_delta := (pressure_b - pressure_a) * amount
		var oxygen_delta := (oxygen_b - oxygen_a) * amount
		set_room_atmosphere(room_a, pressure_a + pressure_delta, oxygen_a + oxygen_delta)
		set_room_atmosphere(room_b, pressure_b - pressure_delta, oxygen_b - oxygen_delta)


func update_timers(delta: float) -> void:
	pilot_focus_timer = max(0.0, pilot_focus_timer - delta)
	shield_tune_timer = max(0.0, shield_tune_timer - delta)
	reactor_boost_timer = max(0.0, reactor_boost_timer - delta)
	if reactor_boost_timer <= 0.0:
		reactor_boost_bonus = 0
	shield_hit_flash = max(0.0, shield_hit_flash - delta)
	hull_hit_flash = max(0.0, hull_hit_flash - delta)
	weapon_fire_flash = max(0.0, weapon_fire_flash - delta)
	update_feedback_timers(delta)
	if breach_popup_close_timer > 0.0:
		breach_popup_close_timer = max(0.0, breach_popup_close_timer - delta)
		if breach_popup_close_timer <= 0.0 and active_breach_id == -1:
			breach_popup_complete_message = ""
			has_breach_popup_anchor = false
	if hull_breach_alert_timer > 0.0:
		hull_breach_alert_timer = max(0.0, hull_breach_alert_timer - delta)
	if heavy_breach_warning_timer > 0.0:
		heavy_breach_warning_timer = max(0.0, heavy_breach_warning_timer - delta)
		if heavy_breach_warning_timer <= 0.0:
			resolve_heavy_enemy_breach_warning()
	if shake_timer > 0.0:
		shake_timer = max(0.0, shake_timer - delta)
		var intensity: float = shake_strength * (shake_timer / max(0.001, shake_duration))
		ship_draw_offset = Vector2(randf_range(-intensity, intensity), randf_range(-intensity, intensity))
	else:
		ship_draw_offset = Vector2.ZERO


func start_ship_shake(duration: float, strength: float) -> void:
	if duration >= shake_timer or strength >= shake_strength:
		shake_timer = duration
		shake_duration = duration
		shake_strength = strength


func win_combat() -> void:
	var defeated_variant := enemy_variant
	game_phase = "reward"
	enemy_active = false
	enemy_variant = "standard"
	auto_fire_delay_timer = 0.0
	heavy_breach_warning_timer = 0.0
	heavy_breach_warning_sys_key = ""
	var reward_scrap := get_combat_reward_scrap(defeated_variant)
	var stored_all := storage_crates_add_item("scrap", reward_scrap)
	show_reward_popup("Enemy defeated", [{"item_id": "scrap", "amount": reward_scrap}])
	play_sound("sector_cleared")
	show_toast("Jump ready", Color8(126, 244, 148), EVENT_ICON_CHECK, 2.4)
	if stored_all:
		add_log("Enemy disabled. Reward stored in Tech crates: " + str(reward_scrap) + " scrap.")
	else:
		add_log("Enemy disabled. Tech crates are full; some salvage could not be stored.")
	complete_galaxy_combat(defeated_variant, reward_scrap)


func start_enemy_encounter() -> void:
	start_enemy_encounter_with_variant("standard")


func start_heavy_enemy_encounter() -> void:
	start_enemy_encounter_with_variant("heavy")


func pause_spawn_small_enemy() -> void:
	start_enemy_encounter()
	set_game_paused(false)


func pause_spawn_heavy_enemy() -> void:
	start_heavy_enemy_encounter()
	set_game_paused(false)


func pause_create_test_hull_breach() -> void:
	create_random_hull_breach()
	set_game_paused(false)


func start_enemy_encounter_with_variant(variant: String) -> void:
	if game_phase == "combat":
		add_log("Enemy contact already active.")
		return
	if game_phase == "reward":
		add_log("Enemy already disabled. Choose a jump node.")
		return
	if game_phase == "finished" or game_phase == "lost":
		return

	game_phase = "combat"
	enemy_active = true
	enemy_variant = variant
	heavy_breach_warning_timer = 0.0
	heavy_breach_warning_duration = 0.0
	heavy_breach_warning_sys_key = ""
	if enemy_variant == "heavy":
		enemy_hull_max = 130.0
		play_sound("boss_node_reveal")
		play_sound("boss_warning")
	else:
		enemy_hull_max = 80.0
		play_sound("warning_incoming_enemy")
	enemy_hull = enemy_hull_max
	enemy_fire_timer = 3.6 if enemy_variant == "heavy" else 4.5
	weapon_charge = min(100.0, max(weapon_charge, 35.0))
	auto_fire_delay_timer = 0.0
	show_toast(("Heavy raider incoming" if enemy_variant == "heavy" else "Enemy incoming"), Color8(255, 146, 92), EVENT_ICON_ENEMY, 2.3)
	add_log(("Heavy raider" if enemy_variant == "heavy" else "Enemy raider") + " arrived. Combat started.")


func finish_run(node_name: String) -> void:
	play_sound("galaxy_jump_arrive")
	game_phase = "finished"
	enemy_active = false
	enemy_variant = "standard"
	heavy_breach_warning_timer = 0.0
	heavy_breach_warning_sys_key = ""
	show_reward_popup("Event complete", [])
	add_log("Jumped to " + node_name + ". Prototype ends here.")


func select_jump_node(node_name: String) -> void:
	play_sound("galaxy_node_select")
	if node_name.to_lower().contains("distress"):
		play_sound("distress_signal")
	play_sound("galaxy_jump_start")
	finish_run(node_name)


func start_galaxy_run_from_pause() -> void:
	if game_mode == GAME_MODE_MENU:
		select_singleplayer_mode()
	set_game_paused(false)
	start_galaxy_run()


func open_galaxy_map_from_pause() -> void:
	if game_mode == GAME_MODE_MENU:
		select_singleplayer_mode()
	set_game_paused(false)
	open_galaxy_map_menu()


func start_galaxy_run() -> void:
	if game_phase == "combat" and enemy_active:
		show_toast("Finish the current combat first", Color8(255, 170, 98), EVENT_ICON_WARNING)
		return
	reset_galaxy_run_state()
	galaxy_run_active = true
	game_phase = "standby"
	enemy_active = false
	enemy_variant = "standard"
	close_galaxy_map_menu()
	close_galaxy_event_popup()
	open_galaxy_story_popup("story", "Alliance Warrant", GALAXY_STORY_TEXT, "Continue")
	add_log("Galaxy run started.")


func open_galaxy_story_popup(kind: String, title: String, body: String, button_text: String = "Continue") -> void:
	if galaxy_story_panel == null:
		return
	galaxy_story_kind = kind
	galaxy_story_title_label.text = title
	galaxy_story_body_label.text = body
	galaxy_story_continue_button.text = button_text
	galaxy_story_panel.visible = true
	play_sound("story_popup_open")
	update_galaxy_story_popup_layout()
	queue_redraw()


func close_galaxy_story_popup() -> bool:
	if galaxy_story_panel == null or not galaxy_story_panel.visible:
		return false
	var closed_kind := galaxy_story_kind
	galaxy_story_panel.visible = false
	galaxy_story_kind = ""
	if closed_kind == "story":
		galaxy_story_seen = true
		open_galaxy_story_popup("warning", "Incoming Contact", GALAXY_WARNING_TEXT, "Begin Combat")
	elif closed_kind == "warning":
		start_galaxy_intro_combat()
	return true


func hide_galaxy_story_popup() -> bool:
	if galaxy_story_panel == null or not galaxy_story_panel.visible:
		return false
	galaxy_story_panel.visible = false
	galaxy_story_kind = ""
	return true


func start_galaxy_intro_combat() -> void:
	galaxy_current_encounter = "intro"
	galaxy_selected_node_id = ""
	play_sound("warning_incoming_enemy")
	start_enemy_encounter_with_variant("standard")


func open_galaxy_event_popup(title: String, body: String, actions: Array = []) -> void:
	if galaxy_event_panel == null:
		return
	clear_galaxy_event_buttons()
	galaxy_event_title_label.text = title
	galaxy_event_body_label.text = body
	if actions.is_empty():
		actions = [{"label": "Close", "action": "close"}]
	for action in actions:
		var button := Button.new()
		button.text = String(action.get("label", "Continue"))
		button.custom_minimum_size = Vector2(220, 30)
		button.pressed.connect(handle_galaxy_event_action.bind(String(action.get("action", "close")), action))
		galaxy_event_buttons_box.add_child(button)
	galaxy_event_panel.visible = true
	update_galaxy_event_popup_layout()
	queue_redraw()


func clear_galaxy_event_buttons() -> void:
	if galaxy_event_buttons_box == null:
		return
	for child in galaxy_event_buttons_box.get_children():
		galaxy_event_buttons_box.remove_child(child)
		child.queue_free()


func close_galaxy_event_popup() -> bool:
	if galaxy_event_panel == null or not galaxy_event_panel.visible:
		return false
	galaxy_event_panel.visible = false
	return true


func hide_galaxy_event_popup() -> bool:
	if galaxy_event_panel == null or not galaxy_event_panel.visible:
		return false
	galaxy_event_panel.visible = false
	return true


func open_galaxy_map_menu() -> bool:
	if galaxy_map_panel == null:
		return false
	update_galaxy_map_menu_ui()
	galaxy_map_panel.visible = true
	play_sound("galaxy_map_open")
	update_galaxy_map_menu_layout()
	queue_redraw()
	return true


func close_galaxy_map_menu() -> bool:
	if galaxy_map_panel == null or not galaxy_map_panel.visible:
		return false
	galaxy_map_panel.visible = false
	play_sound("galaxy_map_close")
	queue_redraw()
	return true


func hide_galaxy_map_menu() -> bool:
	if galaxy_map_panel == null or not galaxy_map_panel.visible:
		return false
	galaxy_map_panel.visible = false
	queue_redraw()
	return true


func galaxy_map_menu_is_open() -> bool:
	return galaxy_map_panel != null and galaxy_map_panel.visible


func update_galaxy_map_menu_ui() -> void:
	if galaxy_map_panel == null:
		return
	clear_galaxy_map_node_buttons()
	var completed_names := PackedStringArray()
	for completed_id in galaxy_completed_nodes:
		completed_names.append(String(completed_id))
	var completed_text := "Completed: " + (", ".join(completed_names) if not completed_names.is_empty() else "none")
	var level_text := "Current position: Intro lane"
	if galaxy_current_level == 1:
		level_text = "Current position: Level 1 approach"
	elif galaxy_current_level == 2:
		level_text = "Current position: Level 2 approach"
	elif galaxy_current_level >= 3:
		level_text = "Current position: Sector exit vector"
	if galaxy_sector_cleared:
		level_text = "Current position: Sector cleared"
	galaxy_map_status_label.text = level_text + "\n" + completed_text + "\nBoss objective: Pirate Blockade"

	if not galaxy_run_active and not galaxy_map_unlocked and not galaxy_sector_cleared:
		add_galaxy_map_info_row("No active run. Use Start Run first.")
		return
	if not galaxy_map_unlocked:
		add_galaxy_map_info_row("Galaxy Map locked until the intro fight is won.")
		return
	if galaxy_sector_cleared:
		add_galaxy_map_info_row("Sector cleared. Prototype run complete.")
		return

	var available_nodes := get_galaxy_available_nodes()
	if available_nodes.is_empty():
		add_galaxy_map_info_row("No available nodes.")
		return
	for node in available_nodes:
		add_galaxy_map_node_button(node)


func clear_galaxy_map_node_buttons() -> void:
	if galaxy_map_nodes_box == null:
		return
	for child in galaxy_map_nodes_box.get_children():
		galaxy_map_nodes_box.remove_child(child)
		child.queue_free()


func add_galaxy_map_info_row(text: String) -> void:
	var label := Label.new()
	label.text = text
	label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	label.add_theme_font_size_override("font_size", 17)
	label.add_theme_color_override("font_color", Color8(224, 232, 238))
	galaxy_map_nodes_box.add_child(label)


func add_galaxy_map_node_button(node: Dictionary) -> void:
	var button := Button.new()
	var status := "DONE" if bool(node.get("done", false)) else "AVAILABLE"
	button.text = "%s  |  Risk: %s  |  Reward: %s  |  %s" % [
		String(node.get("label", "Node")),
		String(node.get("risk", "Unknown")),
		String(node.get("reward", "Unknown")),
		status
	]
	button.tooltip_text = String(node.get("description", ""))
	button.clip_text = true
	button.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	button.custom_minimum_size = Vector2(720, 46)
	button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	button.icon = make_atlas_icon(galaxy_map_nodes_texture, int(node.get("icon_frame", 0)), GALAXY_MAP_COLUMNS)
	button.disabled = bool(node.get("done", false))
	button.mouse_entered.connect(func() -> void: play_sound("galaxy_node_hover"))
	button.pressed.connect(select_galaxy_node.bind(String(node.get("id", ""))))
	galaxy_map_nodes_box.add_child(button)


func select_galaxy_node(node_id: String) -> void:
	var node := get_galaxy_node_by_id(node_id)
	if node.is_empty() or bool(node.get("done", false)):
		return
	galaxy_selected_node_id = node_id
	close_galaxy_map_menu()
	play_sound("galaxy_node_select")
	var node_type := String(node.get("type", ""))
	var type_def: Dictionary = galaxy_node_type_defs.get(node_type, {})
	var sound_key := String(type_def.get("sfx", "galaxy_node_select"))
	if sound_key != "":
		play_sound(sound_key)
	if node_type == "small_enemy":
		start_galaxy_node_combat(node_id, "standard")
	elif node_type == "heavy_enemy":
		start_galaxy_node_combat(node_id, "heavy")
	elif node_type == "sector_exit":
		start_galaxy_boss_combat(node_id)
	else:
		open_galaxy_event_for_node(node)


func start_galaxy_node_combat(node_id: String, variant: String) -> void:
	galaxy_selected_node_id = node_id
	galaxy_current_encounter = "node"
	play_sound("galaxy_jump_start")
	start_enemy_encounter_with_variant(variant)


func start_galaxy_boss_combat(node_id: String) -> void:
	galaxy_selected_node_id = node_id
	galaxy_current_encounter = "boss"
	play_sound("boss_node_reveal")
	play_sound("boss_warning")
	start_enemy_encounter_with_variant("heavy")


func open_galaxy_event_for_node(node: Dictionary) -> void:
	var title := String(node.get("label", "Event"))
	var body := String(node.get("description", "")) + "\n\nChoose how the crew handles this node."
	var node_type := String(node.get("type", ""))
	var action_label := "Resolve Event"
	match node_type:
		"distress_signal":
			action_label = "Assist survivors"
		"wreck":
			action_label = "Salvage wreck"
		"shop":
			action_label = "Buy spare supplies"
		"faction_checkpoint":
			action_label = "Show Alliance Warrant"
		"anomaly":
			action_label = "Scan anomaly"
		"upgrade_cache":
			action_label = "Recover cache"
	open_galaxy_event_popup(title, body, [
		{"label": action_label, "action": "resolve_node", "node_id": String(node.get("id", ""))},
		{"label": "Leave for now", "action": "open_map"}
	])


func handle_galaxy_event_action(action_name: String, action: Dictionary) -> void:
	match action_name:
		"resolve_node":
			close_galaxy_event_popup()
			resolve_galaxy_event_node(String(action.get("node_id", galaxy_selected_node_id)))
		"open_map":
			close_galaxy_event_popup()
			open_galaxy_map_menu()
		_:
			close_galaxy_event_popup()


func resolve_galaxy_event_node(node_id: String) -> void:
	var node := get_galaxy_node_by_id(node_id)
	if node.is_empty():
		return
	var node_type := String(node.get("type", ""))
	var rewards := get_galaxy_event_rewards(node_type)
	if not rewards.is_empty():
		award_galaxy_rewards(String(node.get("label", "Event complete")), rewards)
	apply_galaxy_event_side_effect(node_type)
	complete_galaxy_node(node_id)
	open_galaxy_map_menu()


func get_galaxy_event_rewards(node_type: String) -> Array:
	match node_type:
		"distress_signal":
			return [{"item_id": "scrap", "amount": 8}]
		"wreck":
			return [{"item_id": "scrap", "amount": 12}]
		"shop":
			return [{"item_id": "metal", "amount": 1}]
		"faction_checkpoint":
			return [{"item_id": "scrap", "amount": 6}]
		"anomaly":
			return [{"item_id": "metal", "amount": 2}]
		"upgrade_cache":
			return [{"item_id": "metal", "amount": 3}]
	return []


func award_galaxy_rewards(title: String, rewards: Array) -> void:
	for reward in rewards:
		var item_id := String(reward.get("item_id", ""))
		var amount := int(reward.get("amount", 0))
		if item_id != "" and amount > 0:
			storage_crates_add_item(item_id, amount)
	show_reward_popup(title, rewards)
	add_log(title + ": " + format_reward_list(rewards) + " stored in Tech crates.")


func format_reward_list(rewards: Array) -> String:
	var parts := PackedStringArray()
	for reward in rewards:
		var item_id := String(reward.get("item_id", ""))
		var amount := int(reward.get("amount", 0))
		if item_id != "" and amount > 0:
			var label := item_id.capitalize()
			if item_definitions.has(item_id):
				label = String(item_definitions[item_id].get("name", label))
			parts.append("+" + str(amount) + " " + label)
	return ", ".join(parts) if not parts.is_empty() else "no reward"


func apply_galaxy_event_side_effect(node_type: String) -> void:
	if node_type == "wreck":
		if randf() < 0.45:
			create_random_hull_breach()
	elif node_type == "anomaly":
		create_random_fire_hazard("anomaly")


func create_random_fire_hazard(source: String = "") -> int:
	var candidates := []
	for room in rooms:
		for cell in get_walkable_cells_in_room(String(room["name"])):
			if cell_has_hazard(cell) or cell_has_system(cell):
				continue
			candidates.append({"cell": cell, "room": String(room["name"])})
	if candidates.is_empty():
		return -1
	var picked: Dictionary = candidates[randi() % candidates.size()]
	return create_hazard_at(picked["cell"], "fire", String(picked["room"]), "", source)


func complete_galaxy_node(node_id: String) -> void:
	var node := get_galaxy_node_by_id(node_id)
	if node.is_empty():
		return
	set_galaxy_node_done(node_id)
	var level := int(node.get("level", galaxy_current_level))
	if level == 1:
		galaxy_current_level = 2
	elif level == 2:
		galaxy_current_level = 3
	elif level >= 3:
		galaxy_sector_cleared = true
	galaxy_selected_node_id = ""


func complete_galaxy_combat(defeated_variant: String, reward_scrap: int) -> void:
	if galaxy_current_encounter == "":
		return
	var encounter := galaxy_current_encounter
	galaxy_current_encounter = ""
	if encounter == "intro":
		galaxy_map_unlocked = true
		galaxy_current_level = 1
		game_phase = "standby"
		show_toast("Galaxy Map unlocked", Color8(130, 215, 255), EVENT_ICON_CHECK, 2.4)
		add_log("Intro fight won. Galaxy Map unlocked.")
		open_galaxy_map_menu()
	elif encounter == "node":
		complete_galaxy_node(galaxy_selected_node_id)
		game_phase = "standby"
		show_toast("Route advanced", Color8(130, 215, 255), EVENT_ICON_CHECK, 2.2)
		add_log("Galaxy node combat won against " + defeated_variant + ".")
		open_galaxy_map_menu()
	elif encounter == "boss":
		complete_galaxy_node(galaxy_selected_node_id)
		galaxy_sector_cleared = true
		galaxy_run_active = false
		game_phase = "finished"
		play_sound("sector_cleared")
		show_reward_popup("Sector Cleared", [{"item_id": "scrap", "amount": max(10, reward_scrap)}])
		open_galaxy_event_popup("Sector Cleared", "The pirate blockade breaks apart. The first prototype sector is clear.", [{"label": "Close", "action": "close"}])
		add_log("Sector cleared.")


func find_bulkhead_index(bulkhead_id: String) -> int:
	for i in range(bulkheads.size()):
		if String(bulkheads[i]["id"]) == bulkhead_id:
			return i
	return -1


func set_bulkhead_closed(bulkhead_id: String, closed: bool) -> void:
	var index := find_bulkhead_index(bulkhead_id)
	if index == -1:
		return
	var bulkhead: Dictionary = bulkheads[index]
	bulkhead["closed"] = closed
	bulkheads[index] = bulkhead
	if closed:
		move_crew_out_of_bulkhead_cells(bulkhead)


func toggle_bulkhead(index: int) -> void:
	if index < 0 or index >= bulkheads.size():
		return
	if multiplayer_world_sync_enabled():
		request_multiplayer_bulkhead_toggle(index)
		return
	var bulkhead: Dictionary = bulkheads[index]
	var next_closed := not bool(bulkhead.get("closed", false))
	bulkhead["closed"] = next_closed
	bulkheads[index] = bulkhead
	if next_closed:
		move_crew_out_of_bulkhead_cells(bulkhead)
	add_log(String(bulkhead["label"]) + (" sealed." if next_closed else " opened."))


func close_room_bulkheads(room_name: String) -> void:
	var changed := false
	for i in range(bulkheads.size()):
		var bulkhead: Dictionary = bulkheads[i]
		var linked_rooms: Array = bulkhead["rooms"]
		if linked_rooms.has(room_name) and not bool(bulkhead.get("closed", false)):
			bulkhead["closed"] = true
			bulkheads[i] = bulkhead
			move_crew_out_of_bulkhead_cells(bulkhead)
			changed = true
	add_log((room_name + " isolated.") if changed else (room_name + " is already isolated."))


func is_room_isolated(room_name: String) -> bool:
	var found_bulkhead := false
	for bulkhead in bulkheads:
		var linked_rooms: Array = bulkhead["rooms"]
		if linked_rooms.has(room_name):
			found_bulkhead = true
			if not bool(bulkhead.get("closed", false)):
				return false
	return found_bulkhead


func move_crew_out_of_bulkhead_cells(bulkhead: Dictionary) -> void:
	var cells: Array = bulkhead["cells"]
	for i in range(crew.size()):
		var member: Dictionary = crew[i]
		var member_cell := world_to_cell(member["pos"])
		if not cells.has(member_cell):
			continue
		var fallback := find_adjacent_open_cell(member_cell)
		if fallback != member_cell:
			member["pos"] = cell_center(fallback)
			crew[i] = member


func find_adjacent_open_cell(cell: Vector2i) -> Vector2i:
	var dirs: Array[Vector2i] = [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]
	for dir in dirs:
		var candidate: Vector2i = cell + dir
		if is_walkable_cell(candidate):
			return candidate
	return cell


func is_closed_bulkhead_cell(cell: Vector2i) -> bool:
	for bulkhead in bulkheads:
		if bool(bulkhead.get("closed", false)):
			var cells: Array = bulkhead["cells"]
			if cells.has(cell):
				return true
	return false


func get_bulkhead_world_position(index: int) -> Vector2:
	if index < 0 or index >= bulkheads.size():
		return Vector2.ZERO
	var cells: Array = bulkheads[index]["cells"]
	var total := Vector2.ZERO
	for cell in cells:
		var cell_pos: Vector2i = cell
		total += cell_center(cell_pos)
	return total / float(maxi(1, cells.size()))


func find_clicked_bulkhead_index(pos: Vector2) -> int:
	for i in range(bulkheads.size()):
		if get_bulkhead_world_position(i).distance_to(pos) <= 46.0:
			return i
	return -1


func find_nearest_bulkhead_index() -> int:
	if crew.is_empty():
		return -1
	var actor: Dictionary = crew[active_crew]
	var best_index := -1
	var best_dist := INF
	for i in range(bulkheads.size()):
		var dist := Vector2(actor["pos"]).distance_to(get_bulkhead_world_position(i))
		if dist <= INTERACT_RANGE + 24.0 and dist < best_dist:
			best_dist = dist
			best_index = i
	return best_index


func adjust_power(sys_key: String, delta: int) -> void:
	if not power_alloc.has(sys_key):
		return
	var previous_value: int = int(power_alloc[sys_key])
	var next_value: int = clampi(previous_value + delta, 0, get_power_allocation_limit(sys_key))
	if next_value == previous_value:
		return
	if delta > 0 and get_total_allocated_power() >= get_reactor_output():
		play_sound("error_buzz")
		show_toast("Not enough reactor output", Color8(255, 210, 96), EVENT_ICON_POWER)
		add_log("Not enough reactor output.")
		return
	power_alloc[sys_key] = next_value
	play_sound("power_click")


func get_power_allocation_limit(sys_key: String) -> int:
	if not systems.has(sys_key):
		return 0
	if standalone_pilot_power_menu_enabled():
		return max(0, get_reactor_output())
	var sys: Dictionary = systems[sys_key]
	return int(sys["power_max"])


func get_reactor_output() -> int:
	var reactor: Dictionary = systems["reactor"]
	if reactor["hp"] <= 0.0:
		return 1
	var hp_ratio: float = reactor["hp"] / reactor["max_hp"]
	var output := 4 + int(floor(hp_ratio * 2.0))
	if reactor_boost_timer > 0.0:
		output += get_active_reactor_boost_bonus()
	if crew_near_system_with_role("reactor", "Engineer"):
		output += 1
	return output


func get_active_reactor_boost_bonus() -> int:
	if reactor_boost_timer <= 0.0:
		return 0
	return max(1, reactor_boost_bonus)


func get_total_allocated_power() -> int:
	var total := 0
	for key in power_alloc.keys():
		total += int(power_alloc[key])
	return total


func get_effective_power(sys_key: String) -> int:
	var remaining := get_reactor_output()
	for key in power_order:
		var use: int = min(int(power_alloc[key]), remaining)
		if key == sys_key:
			return use
		remaining -= use
	return 0


func get_evasion() -> float:
	if not system_is_online("engines"):
		return 0.0
	var engine_power := get_effective_power("engines")
	if engine_power <= 0:
		return 0.0
	var evasion := 0.05 + float(engine_power) * 0.08
	if crew_near_system_with_role("pilot", "Pilot"):
		evasion += 0.22
	elif crew_near_system("pilot"):
		evasion += 0.10
	if pilot_focus_timer > 0.0:
		evasion += 0.14
	if pilot_evasive_active and pilot_power_menu_is_open():
		evasion *= 2.0
	return min(evasion, 0.90)


func get_dodge_chance_percent() -> int:
	return int(round(get_evasion() * 100.0))


func get_enemy_hit_chance_percent() -> int:
	return int(round((1.0 - get_evasion()) * 100.0))


func get_station_bonus(sys_key: String) -> float:
	var best := 1.0
	var sys: Dictionary = systems[sys_key]
	for member in crew:
		if member["down"]:
			continue
		if member["pos"].distance_to(cell_center(sys["grid"])) <= INTERACT_RANGE:
			best = max(best, 1.15)
			if member["role"] == sys["specialist"]:
				best = max(best, 1.35)
	return best


func system_is_online(sys_key: String) -> bool:
	return systems[sys_key]["hp"] > 0.0


func damage_system(sys_key: String, amount: float) -> void:
	var sys: Dictionary = systems[sys_key]
	sys["hp"] = max(0.0, sys["hp"] - amount)
	systems[sys_key] = sys
	flash_system(sys_key)
	show_world_event("DAMAGED", get_system_world_position(sys_key), Color8(255, 104, 82), EVENT_ICON_DAMAGE)


func damage_random_system_in_room(room_name: String, amount: float) -> void:
	var candidates := []
	for key in system_order:
		if systems[key]["room"] == room_name:
			candidates.append(key)
	if candidates.is_empty():
		return
	damage_system(candidates[randi() % candidates.size()], amount)


func get_systems_next_to_fire(hazard: Dictionary) -> Array:
	var candidates := []
	if not hazard.has("grid"):
		return candidates
	var fire_cell: Vector2i = hazard["grid"]
	var fire_room := String(hazard.get("room", ""))
	for key in system_order:
		if not systems.has(key):
			continue
		var sys: Dictionary = systems[key]
		if fire_room != "" and String(sys.get("room", "")) != fire_room:
			continue
		var sys_cell: Vector2i = sys["grid"]
		var dx := absi(sys_cell.x - fire_cell.x)
		var dy := absi(sys_cell.y - fire_cell.y)
		if dx <= 1 and dy <= 1:
			candidates.append(key)
	return candidates


func damage_system_near_fire(hazard: Dictionary, amount: float) -> void:
	var candidates := get_systems_next_to_fire(hazard)
	if candidates.is_empty():
		return
	damage_system(String(candidates[randi() % candidates.size()]), amount)


func get_random_damage_target() -> String:
	var candidates := []
	for key in system_order:
		if key != "reactor" or randf() < 0.35:
			candidates.append(key)
	return candidates[randi() % candidates.size()]


func create_hazard_near_system(sys_key: String, hazard_type: String, severity: String = "", source: String = "") -> void:
	var sys: Dictionary = systems[sys_key]
	var room_name: String = sys["room"]
	var cells := get_walkable_cells_in_room(room_name)
	if cells.is_empty():
		return
	var cell: Vector2i = cells[randi() % cells.size()]
	if multiplayer_world_sync_enabled() and hazard_type == "breach":
		var breach_severity := severity if severity != "" else "hole"
		request_multiplayer_spawn_breach_at(cell, breach_severity, source)
		return
	create_hazard_at(cell, hazard_type, room_name, severity, source)


func create_heavy_enemy_breach_near_system(sys_key: String) -> bool:
	if has_active_hull_breach():
		return false
	if multiplayer_world_sync_enabled():
		var sys: Dictionary = systems[sys_key]
		var cells := get_walkable_cells_in_room(String(sys["room"]))
		if cells.is_empty():
			return false
		return request_multiplayer_spawn_breach_at(cells[randi() % cells.size()], "rupture", "heavy_enemy")
	create_hazard_near_system(sys_key, "breach", "rupture", "heavy_enemy")
	return true


func queue_heavy_enemy_breach_warning(sys_key: String) -> bool:
	if enemy_variant != "heavy" or not systems.has(sys_key):
		return false
	if has_active_hull_breach() or heavy_breach_warning_timer > 0.0:
		return false
	heavy_breach_warning_sys_key = sys_key
	heavy_breach_warning_duration = HEAVY_BREACH_WARNING_DURATION
	heavy_breach_warning_timer = HEAVY_BREACH_WARNING_DURATION
	var sys: Dictionary = systems[sys_key]
	play_sound("boss_warning")
	show_world_event("BREACH WARNING", get_system_world_position(sys_key), Color8(255, 92, 74), EVENT_ICON_WARNING, 2.0)
	show_toast("Breach warning: " + String(sys["label"]), Color8(255, 104, 82), EVENT_ICON_WARNING, 1.8)
	start_ship_shake(0.18, 4.5)
	add_log("Heavy raider lining up a breaching shot near " + String(sys["label"]) + ".")
	return true


func resolve_heavy_enemy_breach_warning() -> void:
	var sys_key := heavy_breach_warning_sys_key
	heavy_breach_warning_sys_key = ""
	heavy_breach_warning_duration = 0.0
	if sys_key == "" or not systems.has(sys_key):
		return
	if game_phase != "combat" or not enemy_active or enemy_variant != "heavy":
		return
	create_heavy_enemy_breach_near_system(sys_key)


func create_random_hull_breach() -> int:
	if game_phase == "finished" or game_phase == "lost":
		return -1

	var candidates := get_random_hull_breach_candidates()
	if candidates.is_empty():
		add_log("No free hull breach location found.")
		return -1

	var cell: Vector2i = candidates[randi() % candidates.size()]
	var room_name := get_room_at_cell(cell)
	var severity := String(BREACH_SEVERITIES[randi() % BREACH_SEVERITIES.size()])
	if multiplayer_world_sync_enabled():
		if request_multiplayer_spawn_breach_at(cell, severity, "test"):
			hull_hit_flash = 0.28
			start_ship_shake(0.28, 6.0)
		return -1
	var hazard_id := create_hazard_at(cell, "breach", room_name, severity)
	hull_hit_flash = 0.28
	start_ship_shake(0.28, 6.0)
	return hazard_id


func get_random_hull_breach_candidates() -> Array:
	var hull_edge_cells := []
	var fallback_cells := []

	for room in rooms:
		var room_name: String = room["name"]
		for cell in get_walkable_cells_in_room(room_name):
			if cell_has_hazard(cell) or cell_has_system(cell):
				continue
			fallback_cells.append(cell)
			if is_outer_hull_adjacent_cell(cell):
				hull_edge_cells.append(cell)

	return hull_edge_cells if not hull_edge_cells.is_empty() else fallback_cells


func cell_has_hazard(cell: Vector2i) -> bool:
	for hazard in hazards:
		if hazard["grid"] == cell:
			return true
	return false


func cell_has_system(cell: Vector2i) -> bool:
	for key in system_order:
		if systems[key]["grid"] == cell:
			return true
	return false


func is_outer_hull_adjacent_cell(cell: Vector2i) -> bool:
	var dirs: Array[Vector2i] = [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]
	for dir in dirs:
		var neighbor: Vector2i = cell + dir
		if neighbor.x <= 0 or neighbor.x >= GRID_W - 1 or neighbor.y <= 0 or neighbor.y >= GRID_H - 1:
			if not is_walkable_cell(neighbor):
				return true
	return false


func create_hazard_at(cell: Vector2i, hazard_type: String, room_name: String = "", severity: String = "", source: String = "") -> int:
	if room_name == "":
		room_name = get_room_at_cell(cell)
	var hazard := {
		"id": next_hazard_id,
		"type": hazard_type,
		"grid": cell,
		"room": room_name,
		"sealed": false,
		"integrity": 0.0,
		"source": source
	}
	if hazard_type == "breach":
		var breach_severity := severity
		if breach_severity == "":
			breach_severity = "hole"
		hazard["severity"] = breach_severity
		hazard["repair_stage"] = "align"
		hazard["patched"] = false
		hazard["align"] = 0.0
		hazard["clamps"] = [false, false, false, false]
		hazard["weld"] = 0.0
		hazard["needs_engineer"] = false
	next_hazard_id += 1
	hazards.append(hazard)
	if hazard_type == "breach":
		var alert_severity := String(hazard.get("severity", "hole"))
		play_sound("breach_start")
		show_hull_breach_alert(room_name, alert_severity)
		show_world_event(get_breach_severity_label(alert_severity).to_upper(), hazard_world_position(hazard), get_breach_severity_color(alert_severity), EVENT_ICON_WARNING, 2.2)
	else:
		if hazard_type == "fire":
			play_sound("fire_start")
		show_world_event("FIRE", hazard_world_position(hazard), Color8(255, 160, 74), EVENT_ICON_WARNING, 2.0)
	var label := "Fire" if hazard_type == "fire" else String(hazard.get("severity", "hole")).capitalize() + " hull breach"
	add_log(label + " in " + room_name + ".")
	return hazard["id"]


func has_active_hull_breach() -> bool:
	for hazard in hazards:
		if hazard["type"] == "breach":
			return true
	return false


func room_has_active_breach(room_name: String) -> bool:
	for hazard in hazards:
		if hazard["type"] == "breach" and String(hazard.get("room", "")) == room_name:
			return true
	return false


func get_room_containment_status(room_name: String) -> String:
	if not room_has_active_breach(room_name):
		return ""
	return "ISO" if is_room_isolated(room_name) else "OPEN"


func bulkhead_links_active_breach_room(bulkhead: Dictionary) -> bool:
	for room_name in bulkhead.get("rooms", []):
		if room_has_active_breach(String(room_name)):
			return true
	return false


func show_hull_breach_alert(room_name: String, severity: String = "hole") -> void:
	hull_breach_alert_timer = HULL_BREACH_ALERT_DURATION
	if hull_breach_alert_label:
		hull_breach_alert_label.text = get_breach_severity_label(severity).to_upper() + " BREACH - " + room_name.to_upper()
		hull_breach_alert_label.visible = true
		hull_breach_alert_label.add_theme_color_override("font_color", get_breach_severity_color(severity))
		update_hull_breach_alert_layout()


func find_nearest_hazard() -> Dictionary:
	var actor: Dictionary = crew[active_crew]
	var best: Dictionary = {}
	var best_dist: float = INF
	for hazard in hazards:
		var dist: float = actor["pos"].distance_to(hazard_world_position(hazard))
		if dist <= INTERACT_RANGE and dist < best_dist:
			best = hazard
			best_dist = dist
	return best


func find_nearest_system_key() -> String:
	var actor: Dictionary = crew[active_crew]
	var best_key := ""
	var best_dist: float = INF
	for key in system_order:
		if not system_is_actionable(key):
			continue
		var sys: Dictionary = systems[key]
		var dist: float = actor["pos"].distance_to(cell_center(sys["grid"]))
		if dist <= INTERACT_RANGE and dist < best_dist:
			best_key = key
			best_dist = dist
	return best_key


func find_nearest_storage_crate_index() -> int:
	var actor: Dictionary = crew[active_crew]
	var best_index := -1
	var best_dist: float = INF
	for crate_index in range(STORAGE_CRATE_COUNT):
		var dist: float = Vector2(actor["pos"]).distance_to(get_storage_crate_world_position(crate_index))
		if dist <= INTERACT_RANGE and dist < best_dist:
			best_index = crate_index
			best_dist = dist
	return best_index


func system_is_actionable(sys_key: String) -> bool:
	if not systems.has(sys_key):
		return false
	var sys: Dictionary = systems[sys_key]
	if float(sys["hp"]) < float(sys["max_hp"]):
		return true
	return sys_key != "engines"


func find_injured_crew_index() -> int:
	var best_index := -1
	var best_health := 101.0
	for i in range(crew.size()):
		var member: Dictionary = crew[i]
		if member["health"] < best_health and member["health"] < 100.0:
			best_index = i
			best_health = member["health"]
	return best_index


func get_hazard_index(hazard_id: int) -> int:
	for i in range(hazards.size()):
		if hazards[i]["id"] == hazard_id:
			return i
	return -1


func remove_hazard_by_id(hazard_id: int) -> void:
	var index := get_hazard_index(hazard_id)
	if index != -1:
		hazards.remove_at(index)


func hazard_world_position(hazard: Dictionary) -> Vector2:
	return cell_center(hazard["grid"])


func get_walkable_cells_in_room(room_name: String) -> Array:
	var result := []
	for room in rooms:
		if room["name"] != room_name:
			continue
		var rect: Rect2i = room["rect"]
		for y in range(rect.position.y, rect.position.y + rect.size.y):
			for x in range(rect.position.x, rect.position.x + rect.size.x):
				var cell := Vector2i(x, y)
				if is_walkable_cell(cell):
					result.append(cell)
		return result
	return result


func set_wall(x: int, y: int) -> void:
	if x >= 0 and x < GRID_W and y >= 0 and y < GRID_H:
		ship_map[y][x] = "#"


func set_floor(x: int, y: int) -> void:
	if x >= 0 and x < GRID_W and y >= 0 and y < GRID_H:
		ship_map[y][x] = "."


func can_stand_at(pos: Vector2) -> bool:
	var samples := [
		Vector2(-CREW_RADIUS, -CREW_RADIUS),
		Vector2(CREW_RADIUS, -CREW_RADIUS),
		Vector2(-CREW_RADIUS, CREW_RADIUS),
		Vector2(CREW_RADIUS, CREW_RADIUS)
	]
	for sample in samples:
		if not is_world_walkable(pos + sample):
			return false
	return true


func is_world_walkable(pos: Vector2) -> bool:
	return is_walkable_cell(world_to_cell(pos))


func is_walkable_cell(cell: Vector2i) -> bool:
	if cell.x < 0 or cell.x >= GRID_W or cell.y < 0 or cell.y >= GRID_H:
		return false
	return ship_map[cell.y][cell.x] == "." and not is_closed_bulkhead_cell(cell)


func world_to_cell(pos: Vector2) -> Vector2i:
	var local := pos - SHIP_OFFSET
	return Vector2i(int(floor(local.x / float(TILE_SIZE))), int(floor(local.y / float(TILE_SIZE))))


func cell_center(cell: Vector2i) -> Vector2:
	return SHIP_OFFSET + Vector2(cell.x * TILE_SIZE + TILE_SIZE * 0.5, cell.y * TILE_SIZE + TILE_SIZE * 0.5)


func world_to_screen(pos: Vector2) -> Vector2:
	return pos * get_view_scale() + camera_offset + ship_draw_offset


func screen_to_world(pos: Vector2) -> Vector2:
	return (pos - camera_offset - ship_draw_offset) / get_view_scale()


func screen_length(world_length: float) -> float:
	return world_length * get_view_scale()


func screen_vector(world_vector: Vector2) -> Vector2:
	return world_vector * get_view_scale()


func screen_rect_from_world(world_pos: Vector2, world_size: Vector2) -> Rect2:
	return Rect2(world_to_screen(world_pos), screen_vector(world_size))


func screen_stroke(world_width: float) -> float:
	return max(1.0, screen_length(world_width))


func draw_feedback_text(text: String, center: Vector2, font_size: int, color: Color, width: float = 240.0) -> void:
	var font := ThemeDB.fallback_font
	var pos := center + Vector2(-width * 0.5, 0.0)
	draw_string_outline(font, pos, text, HORIZONTAL_ALIGNMENT_CENTER, width, font_size, 5, Color(0.0, 0.0, 0.0, 0.78))
	draw_string(font, pos, text, HORIZONTAL_ALIGNMENT_CENTER, width, font_size, color)


func draw_feedback_icon(frame: int, center: Vector2, size: float, alpha: float = 1.0) -> void:
	if frame < 0:
		return
	var rect := Rect2(center - Vector2(size, size) * 0.5, Vector2(size, size))
	draw_atlas_frame(event_feedback_texture, frame, 16, rect, Color(1.0, 1.0, 1.0, alpha))


func draw_progress_bar(center: Vector2, ratio: float, width: float, color: Color) -> void:
	var clamped := clampf(ratio, 0.0, 1.0)
	var rect := Rect2(center - Vector2(width * 0.5, 5.0), Vector2(width, 10.0))
	draw_rect(rect.grow(2.0), Color(0.02, 0.04, 0.05, 0.85))
	draw_rect(rect, Color8(34, 43, 50))
	draw_rect(Rect2(rect.position, Vector2(rect.size.x * clamped, rect.size.y)), color)
	draw_rect(rect, Color8(170, 190, 200), false, 1.0)


func draw_toast_panel(frame: int, rect: Rect2, alpha: float) -> bool:
	if toast_panel_texture == null:
		return false
	var source := Rect2(Vector2(float(frame) * 160.0, 0.0), Vector2(160.0, 40.0))
	draw_texture_rect_region(toast_panel_texture, rect, source, Color(1.0, 1.0, 1.0, alpha))
	return true


func get_ship_world_rect() -> Rect2:
	return Rect2(SHIP_OFFSET, Vector2(GRID_W * TILE_SIZE, GRID_H * TILE_SIZE))


func get_hud_rect() -> Rect2:
	return Rect2(Vector2.ZERO, Vector2.ZERO)


func get_play_view_rect() -> Rect2:
	var viewport_size := get_viewport_rect().size
	var left := 24.0
	var top := 64.0
	var right: float = viewport_size.x - 24.0
	var bottom: float = viewport_size.y - 86.0
	return Rect2(Vector2(left, top), Vector2(max(320.0, right - left), max(260.0, bottom - top)))


func get_view_scale() -> float:
	return get_map_view_scale() if map_view_active else 1.0


func get_map_view_scale() -> float:
	var view_rect := get_play_view_rect()
	var world_rect := get_ship_world_rect()
	var padding := 36.0
	var fit_width: float = max(0.1, (view_rect.size.x - padding * 2.0) / world_rect.size.x)
	var fit_height: float = max(0.1, (view_rect.size.y - padding * 2.0) / world_rect.size.y)
	return min(fit_width, fit_height)


func get_desired_camera_offset() -> Vector2:
	if crew.is_empty():
		return Vector2.ZERO
	var view_rect := get_play_view_rect()
	var scale := get_view_scale()
	if map_view_active:
		var world_rect := get_ship_world_rect()
		var desired_map := view_rect.get_center() - world_rect.get_center() * scale
		return clamp_camera_offset(desired_map, scale, view_rect, world_rect)

	var actor: Dictionary = crew[active_crew]
	var desired := view_rect.get_center() - Vector2(actor["pos"]) * scale
	return clamp_camera_offset(desired, scale, view_rect, get_ship_world_rect())


func clamp_camera_offset(offset: Vector2, scale: float, view_rect: Rect2, world_rect: Rect2) -> Vector2:
	var clamped := offset
	var scaled_size := world_rect.size * scale
	var scaled_position := world_rect.position * scale
	var scaled_end := world_rect.end * scale
	if scaled_size.x <= view_rect.size.x:
		clamped.x = view_rect.position.x + (view_rect.size.x - scaled_size.x) * 0.5 - scaled_position.x
	else:
		var min_x := view_rect.end.x - scaled_end.x
		var max_x := view_rect.position.x - scaled_position.x
		clamped.x = clampf(offset.x, min_x, max_x)

	if scaled_size.y <= view_rect.size.y:
		clamped.y = view_rect.position.y + (view_rect.size.y - scaled_size.y) * 0.5 - scaled_position.y
	else:
		var min_y := view_rect.end.y - scaled_end.y
		var max_y := view_rect.position.y - scaled_position.y
		clamped.y = clampf(offset.y, min_y, max_y)
	return clamped


func update_camera(delta: float) -> void:
	var desired := get_desired_camera_offset()
	if delta <= 0.0:
		camera_offset = desired
	else:
		camera_offset = camera_offset.lerp(desired, clampf(delta * 8.0, 0.0, 1.0))


func update_ship_prompt_layout() -> void:
	if not ship_prompt_label:
		return
	var view_rect := get_play_view_rect()
	ship_prompt_label.position = Vector2(view_rect.position.x, view_rect.end.y + 10.0)
	ship_prompt_label.custom_minimum_size = Vector2(view_rect.size.x, 48.0)


func update_version_label_layout() -> void:
	if not version_label:
		return
	var viewport_size := get_viewport_rect().size
	version_label.position = Vector2(10.0, max(0.0, viewport_size.y - 30.0))
	version_label.custom_minimum_size = Vector2(160.0, 22.0)
	version_label.size = version_label.custom_minimum_size


func update_hud_panel_layout() -> void:
	if not hud_panel:
		return
	hud_panel.position = Vector2.ZERO
	hud_panel.custom_minimum_size = Vector2.ZERO
	hud_panel.size = Vector2.ZERO


func update_pilot_power_menu_layout() -> void:
	if not pilot_power_menu:
		return
	var view_rect := get_play_view_rect()
	var viewport_size := get_viewport_rect().size
	var panel_size := Vector2(min(460.0, max(320.0, view_rect.size.x - 32.0)), min(410.0, max(320.0, viewport_size.y - 32.0)))
	var default_position := Vector2(
		view_rect.position.x + max(12.0, (view_rect.size.x - panel_size.x) * 0.5),
		max(16.0, min(view_rect.position.y + 70.0, viewport_size.y - panel_size.y - 16.0))
	)
	apply_popup_layout(POPUP_PILOT_POWER, pilot_power_menu, panel_size, default_position)


func update_scrap_processor_menu_layout() -> void:
	if not scrap_processor_menu:
		return
	var view_rect := get_play_view_rect()
	var viewport_size := get_viewport_rect().size
	var panel_size := Vector2(min(410.0, max(320.0, view_rect.size.x - 32.0)), 330.0)
	var anchor := world_to_screen(get_system_world_position("scrap_processor")) + Vector2(34, -120)
	var min_pos := Vector2(view_rect.position.x + 12.0, 16.0)
	var max_pos := Vector2(view_rect.end.x - panel_size.x - 12.0, viewport_size.y - panel_size.y - 16.0)
	if max_pos.x < min_pos.x:
		max_pos.x = min_pos.x
	if max_pos.y < min_pos.y:
		max_pos.y = min_pos.y
	var default_position := Vector2(
		clampf(anchor.x, min_pos.x, max_pos.x),
		clampf(anchor.y, min_pos.y, max_pos.y)
	)
	apply_popup_layout(POPUP_SCRAP_PROCESSOR, scrap_processor_menu, panel_size, default_position)


func update_crafting_table_menu_layout() -> void:
	if not crafting_table_menu:
		return
	var view_rect := get_play_view_rect()
	var viewport_size := get_viewport_rect().size
	var panel_size := Vector2(min(460.0, max(340.0, view_rect.size.x - 32.0)), 410.0)
	var anchor := world_to_screen(get_system_world_position("crafting_table")) + Vector2(34, -130)
	var min_pos := Vector2(view_rect.position.x + 12.0, 16.0)
	var max_pos := Vector2(view_rect.end.x - panel_size.x - 12.0, viewport_size.y - panel_size.y - 16.0)
	if max_pos.x < min_pos.x:
		max_pos.x = min_pos.x
	if max_pos.y < min_pos.y:
		max_pos.y = min_pos.y
	var default_position := Vector2(
		clampf(anchor.x, min_pos.x, max_pos.x),
		clampf(anchor.y, min_pos.y, max_pos.y)
	)
	apply_popup_layout(POPUP_CRAFTING_TABLE, crafting_table_menu, panel_size, default_position)


func update_storage_crate_menu_layout() -> void:
	if not storage_crate_menu:
		return
	var view_rect := get_play_view_rect()
	var viewport_size := get_viewport_rect().size
	var panel_size := Vector2(min(450.0, max(340.0, view_rect.size.x - 32.0)), min(390.0, max(340.0, viewport_size.y - 32.0)))
	var anchor := get_viewport_rect().size * 0.5
	if storage_crate_is_valid_index(active_storage_crate_index):
		anchor = world_to_screen(get_storage_crate_world_position(active_storage_crate_index)) + Vector2(34, -130)
	var min_pos := Vector2(view_rect.position.x + 12.0, 16.0)
	var max_pos := Vector2(view_rect.end.x - panel_size.x - 12.0, viewport_size.y - panel_size.y - 16.0)
	if max_pos.x < min_pos.x:
		max_pos.x = min_pos.x
	if max_pos.y < min_pos.y:
		max_pos.y = min_pos.y
	var default_position := Vector2(
		clampf(anchor.x, min_pos.x, max_pos.x),
		clampf(anchor.y, min_pos.y, max_pos.y)
	)
	apply_popup_layout(POPUP_STORAGE_CRATE, storage_crate_menu, panel_size, default_position)


func update_inventory_menu_layout() -> void:
	if not inventory_menu:
		return
	var view_rect := get_play_view_rect()
	var viewport_size := get_viewport_rect().size
	var panel_size := Vector2(min(560.0, max(330.0, view_rect.size.x - 32.0)), min(540.0, max(400.0, viewport_size.y - 32.0)))
	var default_position := Vector2(
		view_rect.position.x + max(12.0, (view_rect.size.x - panel_size.x) * 0.5),
		max(16.0, min(view_rect.position.y + 48.0, viewport_size.y - panel_size.y - 16.0))
	)
	apply_popup_layout(POPUP_INVENTORY, inventory_menu, panel_size, default_position)


func build_galaxy_story_popup() -> void:
	galaxy_story_panel = PanelContainer.new()
	galaxy_story_panel.visible = false
	galaxy_story_panel.mouse_filter = Control.MOUSE_FILTER_STOP
	galaxy_story_panel.custom_minimum_size = Vector2(720, 430)
	hud_layer.add_child(galaxy_story_panel)

	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", 20)
	margin.add_theme_constant_override("margin_top", 18)
	margin.add_theme_constant_override("margin_right", 20)
	margin.add_theme_constant_override("margin_bottom", 18)
	galaxy_story_panel.add_child(margin)

	var root := VBoxContainer.new()
	root.add_theme_constant_override("separation", 12)
	margin.add_child(root)

	var title_row := HBoxContainer.new()
	title_row.add_theme_constant_override("separation", 8)
	root.add_child(title_row)

	galaxy_story_title_label = Label.new()
	galaxy_story_title_label.text = "Alliance Warrant"
	galaxy_story_title_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	galaxy_story_title_label.add_theme_font_size_override("font_size", 24)
	galaxy_story_title_label.add_theme_color_override("font_color", Color8(238, 244, 250))
	title_row.add_child(galaxy_story_title_label)
	configure_popup_drag_handle(POPUP_GALAXY_STORY, galaxy_story_panel, title_row)

	galaxy_story_continue_button = Button.new()
	galaxy_story_continue_button.text = "Continue"
	galaxy_story_continue_button.custom_minimum_size = Vector2(130, 30)
	galaxy_story_continue_button.pressed.connect(close_galaxy_story_popup)
	title_row.add_child(galaxy_story_continue_button)

	galaxy_story_body_label = Label.new()
	galaxy_story_body_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	galaxy_story_body_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	galaxy_story_body_label.size_flags_vertical = Control.SIZE_EXPAND_FILL
	galaxy_story_body_label.add_theme_font_size_override("font_size", 17)
	galaxy_story_body_label.add_theme_color_override("font_color", Color8(226, 233, 240))
	root.add_child(galaxy_story_body_label)


func build_galaxy_event_popup() -> void:
	galaxy_event_panel = PanelContainer.new()
	galaxy_event_panel.visible = false
	galaxy_event_panel.mouse_filter = Control.MOUSE_FILTER_STOP
	galaxy_event_panel.custom_minimum_size = Vector2(560, 280)
	hud_layer.add_child(galaxy_event_panel)

	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", 18)
	margin.add_theme_constant_override("margin_top", 16)
	margin.add_theme_constant_override("margin_right", 18)
	margin.add_theme_constant_override("margin_bottom", 18)
	galaxy_event_panel.add_child(margin)

	var root := VBoxContainer.new()
	root.add_theme_constant_override("separation", 10)
	margin.add_child(root)

	var title_row := HBoxContainer.new()
	title_row.add_theme_constant_override("separation", 8)
	root.add_child(title_row)

	galaxy_event_title_label = Label.new()
	galaxy_event_title_label.text = "Event"
	galaxy_event_title_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	galaxy_event_title_label.add_theme_font_size_override("font_size", 22)
	galaxy_event_title_label.add_theme_color_override("font_color", Color8(238, 244, 250))
	title_row.add_child(galaxy_event_title_label)
	configure_popup_drag_handle(POPUP_GALAXY_EVENT, galaxy_event_panel, title_row)

	var close_button := Button.new()
	close_button.text = "Close"
	close_button.custom_minimum_size = Vector2(100, 30)
	close_button.pressed.connect(close_galaxy_event_popup)
	title_row.add_child(close_button)

	galaxy_event_body_label = Label.new()
	galaxy_event_body_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	galaxy_event_body_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	galaxy_event_body_label.add_theme_font_size_override("font_size", 16)
	galaxy_event_body_label.add_theme_color_override("font_color", Color8(226, 233, 240))
	root.add_child(galaxy_event_body_label)

	galaxy_event_buttons_box = VBoxContainer.new()
	galaxy_event_buttons_box.add_theme_constant_override("separation", 8)
	root.add_child(galaxy_event_buttons_box)


func build_galaxy_map_menu() -> void:
	galaxy_map_panel = PanelContainer.new()
	galaxy_map_panel.visible = false
	galaxy_map_panel.mouse_filter = Control.MOUSE_FILTER_STOP
	galaxy_map_panel.custom_minimum_size = Vector2(820, 540)
	hud_layer.add_child(galaxy_map_panel)

	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", 20)
	margin.add_theme_constant_override("margin_top", 18)
	margin.add_theme_constant_override("margin_right", 20)
	margin.add_theme_constant_override("margin_bottom", 18)
	galaxy_map_panel.add_child(margin)

	var root := VBoxContainer.new()
	root.add_theme_constant_override("separation", 10)
	margin.add_child(root)

	var title_row := HBoxContainer.new()
	title_row.add_theme_constant_override("separation", 8)
	root.add_child(title_row)

	galaxy_map_title_label = Label.new()
	galaxy_map_title_label.text = "Galaxy Map"
	galaxy_map_title_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	galaxy_map_title_label.add_theme_font_size_override("font_size", 24)
	galaxy_map_title_label.add_theme_color_override("font_color", Color8(238, 244, 250))
	title_row.add_child(galaxy_map_title_label)
	configure_popup_drag_handle(POPUP_GALAXY_MAP, galaxy_map_panel, title_row)

	galaxy_map_close_button = Button.new()
	galaxy_map_close_button.text = "Close"
	galaxy_map_close_button.custom_minimum_size = Vector2(110, 30)
	galaxy_map_close_button.pressed.connect(close_galaxy_map_menu)
	title_row.add_child(galaxy_map_close_button)

	galaxy_map_status_label = Label.new()
	galaxy_map_status_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	galaxy_map_status_label.add_theme_font_size_override("font_size", 16)
	galaxy_map_status_label.add_theme_color_override("font_color", Color8(204, 218, 232))
	root.add_child(galaxy_map_status_label)

	galaxy_map_background_rect = TextureRect.new()
	galaxy_map_background_rect.texture = galaxy_map_background_texture
	galaxy_map_background_rect.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	galaxy_map_background_rect.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	galaxy_map_background_rect.custom_minimum_size = Vector2(760, 96)
	galaxy_map_background_rect.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	root.add_child(galaxy_map_background_rect)

	galaxy_map_nodes_box = VBoxContainer.new()
	galaxy_map_nodes_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	galaxy_map_nodes_box.size_flags_vertical = Control.SIZE_EXPAND_FILL
	galaxy_map_nodes_box.add_theme_constant_override("separation", 8)
	root.add_child(galaxy_map_nodes_box)


func update_galaxy_story_popup_layout() -> void:
	if galaxy_story_panel == null:
		return
	var viewport_size := get_viewport_rect().size
	var panel_size := Vector2(min(760.0, viewport_size.x - 48.0), min(500.0, viewport_size.y - 72.0))
	apply_popup_layout(POPUP_GALAXY_STORY, galaxy_story_panel, panel_size, (viewport_size - panel_size) * 0.5)


func update_galaxy_event_popup_layout() -> void:
	if galaxy_event_panel == null:
		return
	var viewport_size := get_viewport_rect().size
	var panel_size := Vector2(min(620.0, viewport_size.x - 48.0), min(340.0, viewport_size.y - 72.0))
	apply_popup_layout(POPUP_GALAXY_EVENT, galaxy_event_panel, panel_size, (viewport_size - panel_size) * 0.5)


func update_galaxy_map_menu_layout() -> void:
	if galaxy_map_panel == null:
		return
	var viewport_size := get_viewport_rect().size
	var view_rect := get_play_view_rect()
	var panel_size := Vector2(min(860.0, viewport_size.x - 48.0), min(590.0, viewport_size.y - 72.0))
	var default_position := Vector2(
		view_rect.position.x + max(12.0, (view_rect.size.x - panel_size.x) * 0.5),
		max(24.0, min(view_rect.position.y + 22.0, viewport_size.y - panel_size.y - 24.0))
	)
	apply_popup_layout(POPUP_GALAXY_MAP, galaxy_map_panel, panel_size, default_position)


func update_hull_breach_alert_layout() -> void:
	if not hull_breach_alert_label:
		return
	var view_rect := get_play_view_rect()
	hull_breach_alert_label.position = Vector2(view_rect.position.x, view_rect.position.y + 18.0)
	hull_breach_alert_label.custom_minimum_size = Vector2(view_rect.size.x, 46.0)
	hull_breach_alert_label.size = hull_breach_alert_label.custom_minimum_size


func toggle_map_view() -> void:
	map_view_active = not map_view_active
	play_sound("galaxy_map_open" if map_view_active else "galaxy_map_close")
	update_camera(0.0)
	update_world_labels()
	queue_redraw()


func get_room_at_cell(cell: Vector2i) -> String:
	for room in rooms:
		var rect: Rect2i = room["rect"]
		if rect.has_point(cell):
			return room["name"]
	return ""


func set_active_crew(index: int) -> void:
	if index < 0 or index >= crew.size():
		return
	close_pilot_power_menu()
	close_scrap_processor_menu()
	close_crafting_table_menu()
	active_crew = index
	current_task.clear()
	inventory_selected_slot = -1
	update_inventory_menu_ui()
	play_sound("crew_selected")
	add_log("Selected " + crew[index]["name"] + " (" + crew[index]["role"] + ").")


func get_active_role() -> String:
	return crew[active_crew]["role"]


func crew_has_role(role: String) -> bool:
	for member in crew:
		if String(member.get("role", "")) == role:
			return true
	return false


func crew_near_system(sys_key: String) -> bool:
	var sys: Dictionary = systems[sys_key]
	for member in crew:
		if member["down"]:
			continue
		if member["pos"].distance_to(cell_center(sys["grid"])) <= INTERACT_RANGE:
			return true
	return false


func crew_near_system_with_role(sys_key: String, role: String) -> bool:
	var sys: Dictionary = systems[sys_key]
	for member in crew:
		if member["down"]:
			continue
		if member["role"] == role and member["pos"].distance_to(cell_center(sys["grid"])) <= INTERACT_RANGE:
			return true
	return false


func all_crew_down() -> bool:
	for member in crew:
		if not member["down"]:
			return false
	return true


func add_log(message: String) -> void:
	event_log.append(message)
	while event_log.size() > 7:
		event_log.pop_front()


func standalone_pilot_power_menu_enabled() -> bool:
	return true


func pilot_power_menu_is_open() -> bool:
	return pilot_power_menu != null and pilot_power_menu.visible


func active_crew_near_system(sys_key: String) -> bool:
	if crew.is_empty() or active_crew < 0 or active_crew >= crew.size():
		return false
	if not systems.has(sys_key):
		return false
	var member: Dictionary = crew[active_crew]
	if member["down"]:
		return false
	var sys: Dictionary = systems[sys_key]
	return member["pos"].distance_to(cell_center(sys["grid"])) <= INTERACT_RANGE


func can_use_pilot_power_menu() -> bool:
	if not standalone_pilot_power_menu_enabled():
		return false
	if game_mode == GAME_MODE_MENU or game_paused or game_phase == "finished" or game_phase == "lost":
		return false
	if not systems.has("pilot"):
		return false
	var pilot_sys: Dictionary = systems["pilot"]
	if float(pilot_sys["hp"]) < float(pilot_sys["max_hp"]):
		return false
	return active_crew_near_system("pilot")


func open_pilot_power_menu() -> bool:
	if not can_use_pilot_power_menu():
		return false
	if pilot_power_menu:
		pilot_power_menu.visible = true
		update_pilot_power_menu_layout()
		update_pilot_power_menu_ui()
		queue_redraw()
		return true
	return false


func close_pilot_power_menu() -> bool:
	if not pilot_power_menu_is_open():
		return false
	pilot_power_menu.visible = false
	pilot_evasive_active = false
	if is_pilot_evasive_task_running():
		current_task.clear()
	update_pilot_power_menu_ui()
	queue_redraw()
	return true


func scrap_processor_menu_is_open() -> bool:
	return scrap_processor_menu != null and scrap_processor_menu.visible


func is_quartermaster_scrap_bonus_active() -> bool:
	return not crew.is_empty() and active_crew >= 0 and active_crew < crew.size() and get_active_role() == "Quartermaster"


func get_scrap_processing_speed_multiplier() -> float:
	return 1.5 if is_quartermaster_scrap_bonus_active() else 1.0


func can_use_scrap_processor_menu() -> bool:
	if game_mode == GAME_MODE_MENU or game_paused or game_phase == "finished" or game_phase == "lost":
		return false
	if not systems.has("scrap_processor"):
		return false
	var processor_sys: Dictionary = systems["scrap_processor"]
	if float(processor_sys["hp"]) < float(processor_sys["max_hp"]):
		return false
	return active_crew_near_system("scrap_processor")


func open_scrap_processor_menu() -> bool:
	if not can_use_scrap_processor_menu():
		return false
	if scrap_processor_menu:
		scrap_processor_menu.visible = true
		update_scrap_processor_menu_layout()
		update_scrap_processor_menu_ui()
		queue_redraw()
		return true
	return false


func close_scrap_processor_menu() -> bool:
	if not scrap_processor_menu_is_open():
		return false
	scrap_processor_menu.visible = false
	update_scrap_processor_menu_ui()
	queue_redraw()
	return true


func update_scrap_processor_menu_state() -> void:
	if not scrap_processor_menu_is_open():
		return
	if not can_use_scrap_processor_menu():
		close_scrap_processor_menu()
		return
	update_scrap_processor_menu_layout()
	update_scrap_processor_menu_ui()


func update_scrap_processor_menu_ui() -> void:
	if scrap_processor_menu == null:
		return
	var progress_ratio := clampf(scrap_processing_progress / maxf(0.1, scrap_processing_duration), 0.0, 1.0)
	if scrap_processor_resource_label:
		scrap_processor_resource_label.text = "Input Scrap %d | Output Metal %d" % [scrap_processor_total_input_scrap(), scrap_processor_total_output_metal()]
	for device_key in scrap_processor_inventory_labels.keys():
		var device_item_id := inventory_device_item_id(String(device_key))
		var device_amount: int = device_storage_count(String(device_key), device_item_id)
		var occupied: bool = device_amount > 0
		var slot_label: Label = scrap_processor_inventory_labels[device_key]
		slot_label.text = str(device_amount) if occupied else ""
		if scrap_processor_inventory_slots.has(device_key):
			var slot_control: Control = scrap_processor_inventory_slots[device_key]
			slot_control.tooltip_text = inventory_device_label(String(device_key)) + "\n" + get_item_tooltip(device_item_id, device_amount) if occupied else inventory_device_label(String(device_key))
		if scrap_processor_inventory_backgrounds.has(device_key):
			var slot_background: TextureRect = scrap_processor_inventory_backgrounds[device_key]
			slot_background.texture = make_inventory_ui_texture(INVENTORY_UI_FRAME_EMPTY)
		if scrap_processor_inventory_icons.has(device_key):
			var slot_icon: TextureRect = scrap_processor_inventory_icons[device_key]
			slot_icon.texture = get_item_icon(device_item_id) if occupied else null
	if scrap_processor_status_label:
		if scrap_processing_active:
			scrap_processor_status_label.text = "Machine on - processing scrap %d%%" % int(round(progress_ratio * 100.0))
		elif scrap_processor_enabled and scrap_processor_total_input_scrap() <= 0:
			scrap_processor_status_label.text = "Machine on - waiting for scrap"
		elif scrap_processor_enabled and not scrap_processor_output_has_space():
			scrap_processor_status_label.text = "Machine on - output full"
		elif scrap_processor_enabled:
			scrap_processor_status_label.text = "Machine on - ready"
		else:
			scrap_processor_status_label.text = "Machine off"
	if scrap_processor_progress_bar:
		scrap_processor_progress_bar.value = progress_ratio * 100.0
	if scrap_processor_bonus_label:
		scrap_processor_bonus_label.text = "Quartermaster bonus active" if is_quartermaster_scrap_bonus_active() else ""
	if scrap_processor_button:
		scrap_processor_button.disabled = not scrap_processor_menu_is_open() or not can_use_scrap_processor_menu()
		scrap_processor_button.text = "Turn Off" if scrap_processor_enabled else "Turn On"


func toggle_scrap_processor_power() -> void:
	if not can_use_scrap_processor_menu():
		play_sound("error_buzz")
		return
	if scrap_processor_enabled:
		stop_scrap_processing("Scrap Processor turned off.", true)
		return
	start_scrap_processing()


func start_scrap_processing() -> void:
	if not can_use_scrap_processor_menu():
		play_sound("error_buzz")
		return
	scrap_processor_enabled = true
	add_log("Scrap Processor turned on.")
	if not begin_scrap_processing_cycle(true):
		update_scrap_processor_menu_ui()


func begin_scrap_processing_cycle(show_feedback: bool = false) -> bool:
	if not scrap_processor_enabled or scrap_processing_active:
		return false
	if scrap_processor_total_input_scrap() <= 0:
		scrap_processing_progress = 0.0
		if show_feedback:
			add_log("Scrap Processor waiting for input scrap.")
		return false
	if not scrap_processor_output_has_space():
		scrap_processing_progress = 0.0
		if show_feedback:
			add_log("Scrap Processor waiting for free output space.")
		return false
	scrap_processing_progress = 0.0
	scrap_processing_active = true
	play_sound("scrap_processor_start")
	play_sound("scrap_processor_loop")
	show_world_event("PROCESSING", get_system_world_position("scrap_processor"), Color8(245, 198, 88), EVENT_ICON_POWER)
	update_scrap_processor_menu_ui()
	return true


func stop_scrap_processing(message: String = "", power_off: bool = false) -> void:
	if power_off:
		scrap_processor_enabled = false
	if not scrap_processing_active and scrap_processing_progress <= 0.0 and not power_off:
		return
	stop_sound("scrap_processor_loop")
	scrap_processing_active = false
	scrap_processing_progress = 0.0
	if message != "":
		add_log(message)
	update_scrap_processor_menu_ui()


func update_scrap_processing(delta: float) -> void:
	if not scrap_processor_enabled:
		return
	if not scrap_processing_active:
		begin_scrap_processing_cycle()
		return
	if scrap_processor_total_input_scrap() <= 0:
		stop_scrap_processing("Scrap Processor waiting for input scrap.")
		return
	if not scrap_processor_output_has_space():
		stop_scrap_processing("Scrap Processor waiting for free output space.")
		return
	scrap_processing_progress += delta * get_scrap_processing_speed_multiplier()
	if scrap_processing_progress < scrap_processing_duration:
		update_scrap_processor_menu_ui()
		return
	if not scrap_processor_remove_one_input_scrap():
		stop_scrap_processing("Scrap Processor waiting for input scrap.")
		return
	if not scrap_processor_add_output_metal():
		stop_scrap_processing("Scrap Processor waiting for free output space.")
		return
	scrap_processing_progress = 0.0
	scrap_processing_active = false
	stop_sound("scrap_processor_loop")
	play_sound("scrap_processor_done")
	show_world_event("+1 METAL", get_system_world_position("scrap_processor"), Color8(188, 220, 230), EVENT_ICON_CHECK)
	add_log("Scrap processed into metal.")
	begin_scrap_processing_cycle()
	update_scrap_processor_menu_ui()


func crafting_table_menu_is_open() -> bool:
	return crafting_table_menu != null and crafting_table_menu.visible


func can_use_crafting_table_menu() -> bool:
	if game_mode == GAME_MODE_MENU or game_paused or game_phase == "finished" or game_phase == "lost":
		return false
	if not systems.has("crafting_table"):
		return false
	var table_sys: Dictionary = systems["crafting_table"]
	if float(table_sys["hp"]) < float(table_sys["max_hp"]):
		return false
	return active_crew_near_system("crafting_table")


func open_crafting_table_menu() -> bool:
	if not can_use_crafting_table_menu():
		return false
	if crafting_table_menu:
		crafting_table_menu.visible = true
		update_crafting_table_menu_layout()
		update_crafting_table_menu_ui()
		play_sound("crafting_open")
		queue_redraw()
		return true
	return false


func close_crafting_table_menu() -> bool:
	if not crafting_table_menu_is_open():
		return false
	crafting_table_menu.visible = false
	update_crafting_table_menu_ui()
	queue_redraw()
	return true


func storage_crate_menu_is_open() -> bool:
	return storage_crate_menu != null and storage_crate_menu.visible


func can_use_storage_crate_menu(crate_index: int) -> bool:
	if game_mode == GAME_MODE_MENU or game_paused or game_phase == "finished" or game_phase == "lost":
		return false
	return active_crew_near_storage_crate(crate_index)


func open_storage_crate_menu(crate_index: int) -> bool:
	if not can_use_storage_crate_menu(crate_index):
		return false
	active_storage_crate_index = crate_index
	if storage_crate_menu:
		storage_crate_menu.visible = true
		update_storage_crate_menu_layout()
		update_storage_crate_menu_ui()
		play_sound("inventory_open")
		queue_redraw()
		return true
	return false


func close_storage_crate_menu() -> bool:
	if not storage_crate_menu_is_open():
		return false
	storage_crate_menu.visible = false
	active_storage_crate_index = -1
	update_storage_crate_menu_ui()
	play_sound("inventory_close")
	queue_redraw()
	return true


func update_storage_crate_menu_state() -> void:
	if not storage_crate_menu_is_open():
		return
	if not can_use_storage_crate_menu(active_storage_crate_index):
		close_storage_crate_menu()
		return
	update_storage_crate_menu_layout()
	update_storage_crate_menu_ui()


func update_storage_crate_menu_ui() -> void:
	if storage_crate_menu == null:
		return
	var crate_inventory: Array = storage_crate_get_inventory(active_storage_crate_index) if storage_crate_is_valid_index(active_storage_crate_index) else storage_crate_create_empty()
	if storage_crate_title_label:
		storage_crate_title_label.text = get_storage_crate_label(active_storage_crate_index)
	if storage_crate_summary_label:
		storage_crate_summary_label.text = "24 slots | Scrap %d | Metal %d" % [storage_crate_count_item(active_storage_crate_index, "scrap"), storage_crate_count_item(active_storage_crate_index, "metal")]
	for i in range(storage_crate_slot_buttons.size()):
		var slot: Dictionary = crate_inventory[i] if i < crate_inventory.size() else {"item_id": "", "amount": 0}
		var item_id := String(slot.get("item_id", ""))
		var amount: int = max(0, int(slot.get("amount", 0)))
		var occupied: bool = is_valid_item(item_id) and amount > 0
		if storage_crate_slot_buttons[i]:
			storage_crate_slot_buttons[i].tooltip_text = get_item_tooltip(item_id, amount) if occupied else "Storage slot"
		if storage_crate_slot_backgrounds[i]:
			storage_crate_slot_backgrounds[i].texture = make_inventory_ui_texture(INVENTORY_UI_FRAME_STORAGE)
		if storage_crate_slot_icons[i]:
			storage_crate_slot_icons[i].texture = get_item_icon(item_id) if occupied else null
		if storage_crate_slot_labels[i]:
			storage_crate_slot_labels[i].text = str(amount) if occupied and amount > 1 else ""


func update_crafting_table_menu_state() -> void:
	if not crafting_table_menu_is_open():
		return
	if not can_use_crafting_table_menu():
		close_crafting_table_menu()
		return
	update_crafting_table_menu_layout()
	update_crafting_table_menu_ui()


func update_crafting_table_menu_ui() -> void:
	if crafting_table_menu == null:
		return
	var progress_ratio := clampf(crafting_research_progress / maxf(0.1, crafting_research_duration), 0.0, 1.0)
	var fire_insulation_tooltip := get_fire_insulation_tooltip()
	if crafting_table_resource_label:
		crafting_table_resource_label.text = "Loaded Metal %d / %d" % [crafting_table_total_input_metal(), FIRE_INSULATION_METAL_COST]
	for device_key in crafting_table_inventory_labels.keys():
		var device_item_id := inventory_device_item_id(String(device_key))
		var device_amount: int = device_storage_count(String(device_key), device_item_id)
		var occupied: bool = device_amount > 0
		var slot_label: Label = crafting_table_inventory_labels[device_key]
		slot_label.text = str(device_amount) if occupied else ""
		if crafting_table_inventory_slots.has(device_key):
			var slot_control: Control = crafting_table_inventory_slots[device_key]
			slot_control.tooltip_text = inventory_device_label(String(device_key)) + "\n" + get_item_tooltip(device_item_id, device_amount) if occupied else inventory_device_label(String(device_key))
		if crafting_table_inventory_backgrounds.has(device_key):
			var slot_background: TextureRect = crafting_table_inventory_backgrounds[device_key]
			slot_background.texture = make_inventory_ui_texture(INVENTORY_UI_FRAME_EMPTY)
		if crafting_table_inventory_icons.has(device_key):
			var slot_icon: TextureRect = crafting_table_inventory_icons[device_key]
			slot_icon.texture = get_item_icon(device_item_id) if occupied else null
	if crafting_table_recipe_label:
		crafting_table_recipe_label.text = "Fire-Retardant Insulation - Research cost %d Metal" % FIRE_INSULATION_METAL_COST
		crafting_table_recipe_label.tooltip_text = fire_insulation_tooltip
	if crafting_table_status_label:
		if fire_insulation_built:
			crafting_table_status_label.text = "Status: researched"
		elif crafting_research_active:
			crafting_table_status_label.text = "Researching %d%%" % int(round(progress_ratio * 100.0))
		else:
			crafting_table_status_label.text = "Status: not researched"
	if crafting_table_effect_label:
		crafting_table_effect_label.text = "Effect: Fire chance from hits/system damage -50%"
		crafting_table_effect_label.tooltip_text = fire_insulation_tooltip
	if crafting_table_progress_bar:
		crafting_table_progress_bar.value = progress_ratio * 100.0
	if crafting_table_button:
		crafting_table_button.tooltip_text = fire_insulation_tooltip
		crafting_table_button.disabled = not crafting_table_menu_is_open() or fire_insulation_built or crafting_research_active or crafting_table_total_input_metal() < FIRE_INSULATION_METAL_COST or not can_use_crafting_table_menu()
		if fire_insulation_built:
			crafting_table_button.text = "Researched"
		elif crafting_research_active:
			crafting_table_button.text = "Researching..."
		else:
			crafting_table_button.text = "Research Fire-Retardant Insulation"


func craft_fire_insulation() -> void:
	if not can_use_crafting_table_menu():
		play_sound("error_buzz")
		return
	if fire_insulation_built:
		play_sound("error_buzz")
		add_log("Fire-Retardant Insulation already researched.")
		update_crafting_table_menu_ui()
		return
	if crafting_research_active:
		play_sound("error_buzz")
		add_log("Fire-Retardant Insulation research already running.")
		update_crafting_table_menu_ui()
		return
	if crafting_table_total_input_metal() < FIRE_INSULATION_METAL_COST:
		play_sound("error_buzz")
		add_log("Load metal into the Crafting Table first.")
		update_crafting_table_menu_ui()
		return
	if not crafting_table_remove_input_metal(FIRE_INSULATION_METAL_COST):
		play_sound("error_buzz")
		add_log("Load metal into the Crafting Table first.")
		update_crafting_table_menu_ui()
		return
	crafting_research_progress = 0.0
	crafting_research_active = true
	play_sound("crafting_open")
	show_world_event("RESEARCHING", get_system_world_position("crafting_table"), Color8(255, 206, 120), EVENT_ICON_POWER)
	add_log("Fire-Retardant Insulation research started.")
	update_crafting_table_menu_ui()


func update_crafting_research(delta: float) -> void:
	if not crafting_research_active:
		return
	if fire_insulation_built:
		crafting_research_active = false
		crafting_research_progress = 0.0
		update_crafting_table_menu_ui()
		return
	crafting_research_progress += delta
	if crafting_research_progress < crafting_research_duration:
		update_crafting_table_menu_ui()
		return
	finish_fire_insulation_research()


func finish_fire_insulation_research() -> void:
	if fire_insulation_built:
		return
	crafting_research_active = false
	crafting_research_progress = 0.0
	fire_insulation_built = true
	play_sound("crafting_success")
	play_sound("upgrade_installed")
	show_world_event("FIRE CHANCE -50%", get_system_world_position("crafting_table"), Color8(255, 206, 120), EVENT_ICON_CHECK, 2.4)
	show_toast("Fire-Retardant Insulation researched", Color8(255, 206, 120), EVENT_ICON_CHECK, 2.0)
	add_log("Fire-Retardant Insulation researched. Fire chance reduced by 50%.")
	update_crafting_table_menu_ui()


func make_inventory_ui_texture(frame: int) -> Texture2D:
	return make_atlas_icon(inventory_ui_texture, frame, INVENTORY_UI_COLUMNS)


func inventory_menu_is_open() -> bool:
	return inventory_menu != null and inventory_menu.visible


func toggle_inventory_menu() -> void:
	if inventory_menu_is_open():
		close_inventory_menu()
	else:
		open_inventory_menu()


func open_inventory_menu() -> bool:
	if game_mode == GAME_MODE_MENU:
		return false
	if inventory_menu:
		ensure_crew_inventory(active_crew)
		inventory_menu.visible = true
		update_inventory_menu_layout()
		update_inventory_menu_ui()
		play_sound("inventory_open")
		queue_redraw()
		return true
	return false


func close_inventory_menu() -> bool:
	if not inventory_menu_is_open():
		return false
	inventory_menu.visible = false
	inventory_selected_slot = -1
	inventory_drag_payload.clear()
	hide_inventory_drag_preview()
	update_inventory_menu_ui()
	play_sound("inventory_close")
	queue_redraw()
	return true


func hide_inventory_drag_preview() -> void:
	if inventory_drag_preview:
		inventory_drag_preview.visible = false


func update_inventory_drag_preview() -> void:
	if inventory_drag_preview == null:
		return
	if inventory_drag_payload.is_empty():
		hide_inventory_drag_preview()
		return
	var source_item := inventory_get_source_item(inventory_drag_payload)
	if source_item.is_empty():
		inventory_drag_payload.clear()
		hide_inventory_drag_preview()
		return
	var item_id := String(source_item.get("item_id", ""))
	var amount: int = max(0, int(source_item.get("amount", 0)))
	inventory_drag_preview.visible = true
	inventory_drag_preview.size = Vector2(58, 58)
	inventory_drag_preview.position = get_viewport().get_mouse_position() - Vector2(29, 29)
	inventory_drag_preview.move_to_front()
	if inventory_drag_preview_background:
		inventory_drag_preview_background.texture = make_inventory_ui_texture(INVENTORY_UI_FRAME_SELECTED)
	if inventory_drag_preview_icon:
		inventory_drag_preview_icon.texture = get_item_icon(item_id)
	if inventory_drag_preview_amount_label:
		inventory_drag_preview_amount_label.text = str(amount) if amount > 1 else ""


func clear_inventory_selection() -> void:
	if inventory_selected_slot == -1:
		return
	inventory_selected_slot = -1
	update_inventory_menu_ui()


func _on_inventory_slot_pressed(slot_index: int) -> void:
	var inventory := get_active_inventory()
	if slot_index < 0 or slot_index >= inventory.size():
		play_sound("inventory_invalid")
		clear_inventory_selection()
		return
	var slot: Dictionary = inventory[slot_index]
	if String(slot.get("item_id", "")) == "" or int(slot.get("amount", 0)) <= 0:
		play_sound("inventory_invalid")
		clear_inventory_selection()
		return
	inventory_selected_slot = slot_index
	play_sound("inventory_slot_select")
	update_inventory_menu_ui()


func _on_inventory_source_gui_input(event: InputEvent, source: Dictionary) -> void:
	if not (event is InputEventMouseButton):
		return
	var mouse_event := event as InputEventMouseButton
	if mouse_event.button_index != MOUSE_BUTTON_LEFT:
		return
	var resolved_source := source.duplicate(true)
	if String(resolved_source.get("type", "")) == "storage_crate" and not resolved_source.has("crate_index"):
		resolved_source["crate_index"] = active_storage_crate_index
	if mouse_event.pressed and mouse_event.double_click:
		handle_inventory_source_double_click(resolved_source)
		return
	if not inventory_menu_is_open():
		return
	if mouse_event.pressed:
		start_inventory_drag(resolved_source)
	else:
		complete_inventory_drag(get_viewport().get_mouse_position())


func start_inventory_drag(source: Dictionary) -> void:
	var source_item := inventory_get_source_item(source)
	if source_item.is_empty():
		inventory_drag_payload.clear()
		hide_inventory_drag_preview()
		return
	inventory_drag_payload = source.duplicate(true)
	if String(source.get("type", "")) == "character":
		inventory_selected_slot = int(source.get("index", -1))
	play_sound("inventory_slot_select")
	update_inventory_drag_preview()
	update_inventory_menu_ui()


func complete_inventory_drag(global_pos: Vector2) -> void:
	if inventory_drag_payload.is_empty():
		return
	var target := get_inventory_drop_target(global_pos)
	if target.is_empty():
		if inventory_source_is_recycler_slot(inventory_drag_payload):
			target = {"type": "character_auto"}
		else:
			inventory_drag_payload.clear()
			hide_inventory_drag_preview()
			return
	inventory_transfer_stack(inventory_drag_payload, target)
	inventory_drag_payload.clear()
	hide_inventory_drag_preview()
	update_inventory_menu_ui()


func get_inventory_drop_target(global_pos: Vector2) -> Dictionary:
	for i in range(inventory_slot_buttons.size()):
		if inventory_slot_buttons[i].get_global_rect().has_point(global_pos):
			return {"type": "character", "index": i}
	for item_id in inventory_storage_slots.keys():
		var storage_slot: Control = inventory_storage_slots[item_id]
		if storage_slot.get_global_rect().has_point(global_pos):
			return {"type": "ship_storage", "item_id": String(item_id)}
	for device_key in inventory_device_slots.keys():
		var device_slot: Control = inventory_device_slots[device_key]
		if device_slot.get_global_rect().has_point(global_pos):
			return {"type": String(device_key), "item_id": inventory_device_item_id(String(device_key))}
	for recycler_device_key in scrap_processor_inventory_slots.keys():
		var recycler_slot: Control = scrap_processor_inventory_slots[recycler_device_key]
		if recycler_slot.get_global_rect().has_point(global_pos):
			return {"type": String(recycler_device_key), "item_id": inventory_device_item_id(String(recycler_device_key))}
	for crafting_device_key in crafting_table_inventory_slots.keys():
		var crafting_slot: Control = crafting_table_inventory_slots[crafting_device_key]
		if crafting_slot.get_global_rect().has_point(global_pos):
			return {"type": String(crafting_device_key), "item_id": inventory_device_item_id(String(crafting_device_key))}
	if storage_crate_menu_is_open():
		for i in range(storage_crate_slot_buttons.size()):
			if storage_crate_slot_buttons[i].get_global_rect().has_point(global_pos):
				return {"type": "storage_crate", "crate_index": active_storage_crate_index, "index": i}
	return {}


func handle_inventory_source_double_click(source: Dictionary) -> void:
	var source_item := inventory_get_source_item(source)
	if source_item.is_empty():
		return
	var source_type := String(source.get("type", ""))
	var item_id := String(source_item.get("item_id", ""))
	var amount: int = max(0, int(source_item.get("amount", 0)))
	if amount <= 0:
		return
	if source_type == "character":
		var open_device_popups := get_open_device_inventory_popup_ids()
		if open_device_popups.is_empty():
			return
		if open_device_popups.size() > 1:
			flash_inventory_target_popups(open_device_popups)
			play_sound("inventory_invalid")
			return
		var target := get_device_inventory_double_click_target(String(open_device_popups[0]), item_id, amount)
		if target.is_empty():
			play_sound("inventory_invalid")
			return
		inventory_transfer_stack(source, target)
		return
	inventory_transfer_stack(source, {"type": "character_auto"})


func get_open_device_inventory_popup_ids() -> Array:
	var result: Array = []
	if scrap_processor_menu_is_open():
		result.append(POPUP_SCRAP_PROCESSOR)
	if crafting_table_menu_is_open():
		result.append(POPUP_CRAFTING_TABLE)
	if storage_crate_menu_is_open():
		result.append(POPUP_STORAGE_CRATE)
	return result


func get_device_inventory_double_click_target(popup_id: String, item_id: String, amount: int) -> Dictionary:
	match popup_id:
		POPUP_SCRAP_PROCESSOR:
			return get_first_device_slot_target_with_space(SCRAP_PROCESSOR_INPUT_SLOT_KEYS, item_id, amount)
		POPUP_CRAFTING_TABLE:
			return get_first_device_slot_target_with_space(CRAFTING_TABLE_INPUT_SLOT_KEYS, item_id, amount)
		POPUP_STORAGE_CRATE:
			return get_first_storage_crate_slot_target_with_space(active_storage_crate_index, item_id, amount)
	return {}


func get_first_storage_crate_slot_target_with_space(crate_index: int, item_id: String, amount: int) -> Dictionary:
	if amount <= 0 or not is_valid_item(item_id) or not storage_crate_is_valid_index(crate_index):
		return {}
	var max_stack := get_item_max_stack(item_id)
	var inventory: Array = storage_crate_get_inventory(crate_index)
	for i in range(inventory.size()):
		var slot: Dictionary = inventory[i]
		var slot_item := String(slot.get("item_id", ""))
		var slot_amount: int = max(0, int(slot.get("amount", 0)))
		if slot_item == String(item_id) and slot_amount + amount <= max_stack:
			return {"type": "storage_crate", "crate_index": crate_index, "index": i}
	for i in range(inventory.size()):
		var slot: Dictionary = inventory[i]
		if String(slot.get("item_id", "")) == "" or int(slot.get("amount", 0)) <= 0:
			return {"type": "storage_crate", "crate_index": crate_index, "index": i}
	return {}


func get_first_device_slot_target_with_space(slot_keys: Array, item_id: String, amount: int) -> Dictionary:
	if amount <= 0 or not is_valid_item(item_id):
		return {}
	var max_stack := get_item_max_stack(item_id)
	for slot_key in slot_keys:
		var device_key := String(slot_key)
		if not device_storage_accepts(device_key, item_id):
			continue
		if device_storage_count(device_key, item_id) + amount <= max_stack:
			return {"type": device_key, "item_id": item_id}
	return {}


func get_inventory_popup_panel(popup_id: String) -> PanelContainer:
	match popup_id:
		POPUP_SCRAP_PROCESSOR:
			return scrap_processor_menu
		POPUP_CRAFTING_TABLE:
			return crafting_table_menu
		POPUP_STORAGE_CRATE:
			return storage_crate_menu
	return null


func make_inventory_target_flash_style(alpha: float) -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color = Color(0.04, 0.12, 0.08, 0.20 * alpha)
	style.border_color = Color(0.25, 1.0, 0.48, 0.95 * alpha)
	style.set_border_width_all(3)
	style.set_corner_radius_all(4)
	return style


func flash_inventory_target_popups(popup_ids: Array) -> void:
	for popup_id in popup_ids:
		inventory_target_popup_flash_timers[String(popup_id)] = INVENTORY_TARGET_FLASH_DURATION
	update_inventory_target_popup_flash_styles()


func update_inventory_target_popup_flashes(delta: float) -> void:
	if inventory_target_popup_flash_timers.is_empty():
		return
	var changed: bool = false
	for popup_id in inventory_target_popup_flash_timers.keys():
		var remaining: float = max(0.0, float(inventory_target_popup_flash_timers[popup_id]) - delta)
		if remaining <= 0.0:
			inventory_target_popup_flash_timers.erase(popup_id)
		else:
			inventory_target_popup_flash_timers[popup_id] = remaining
		changed = true
	if changed:
		update_inventory_target_popup_flash_styles()


func update_inventory_target_popup_flash_styles() -> void:
	for popup_id in [POPUP_SCRAP_PROCESSOR, POPUP_CRAFTING_TABLE, POPUP_STORAGE_CRATE]:
		var panel := get_inventory_popup_panel(String(popup_id))
		if panel == null:
			continue
		var remaining := float(inventory_target_popup_flash_timers.get(String(popup_id), 0.0))
		if remaining <= 0.0:
			panel.remove_theme_stylebox_override("panel")
			continue
		var alpha := clampf(remaining / INVENTORY_TARGET_FLASH_DURATION, 0.0, 1.0)
		panel.add_theme_stylebox_override("panel", make_inventory_target_flash_style(alpha))


func get_scrap_processor_slot_configs() -> Array:
	return [
		{"key": DEVICE_SCRAP_PROCESSOR_INPUT_1, "label": "Input 1", "item_id": "scrap"},
		{"key": DEVICE_SCRAP_PROCESSOR_INPUT_2, "label": "Input 2", "item_id": "scrap"},
		{"key": DEVICE_SCRAP_PROCESSOR_OUTPUT_1, "label": "Output 1", "item_id": "metal"},
		{"key": DEVICE_SCRAP_PROCESSOR_OUTPUT_2, "label": "Output 2", "item_id": "metal"}
	]


func get_crafting_table_slot_configs() -> Array:
	return [
		{"key": DEVICE_CRAFTING_TABLE_INPUT_1, "label": "Metal 1", "item_id": "metal"},
		{"key": DEVICE_CRAFTING_TABLE_INPUT_2, "label": "Metal 2", "item_id": "metal"}
	]


func get_inventory_device_configs() -> Array:
	var configs := get_scrap_processor_slot_configs()
	for config in get_crafting_table_slot_configs():
		configs.append(config)
	return configs


func inventory_device_item_id(device_key: String) -> String:
	if is_scrap_processor_input_slot(device_key):
		return "scrap"
	if is_scrap_processor_output_slot(device_key):
		return "metal"
	if is_crafting_table_input_slot(device_key):
		return "metal"
	return ""


func inventory_device_label(device_key: String) -> String:
	match device_key:
		DEVICE_SCRAP_PROCESSOR_INPUT_1:
			return "Recycler Input 1"
		DEVICE_SCRAP_PROCESSOR_INPUT_2:
			return "Recycler Input 2"
		DEVICE_SCRAP_PROCESSOR_OUTPUT_1:
			return "Recycler Output 1"
		DEVICE_SCRAP_PROCESSOR_OUTPUT_2:
			return "Recycler Output 2"
		DEVICE_CRAFTING_TABLE_INPUT_1:
			return "Workbench Metal 1"
		DEVICE_CRAFTING_TABLE_INPUT_2:
			return "Workbench Metal 2"
	return "Device"


func _on_inventory_menu_gui_input(event: InputEvent) -> void:
	if not (event is InputEventMouseButton):
		return
	var mouse_event := event as InputEventMouseButton
	if not mouse_event.pressed or mouse_event.button_index != MOUSE_BUTTON_LEFT:
		return
	if not inventory_drag_payload.is_empty():
		return
	var global_pos := get_viewport().get_mouse_position()
	for button in inventory_slot_buttons:
		if button.get_global_rect().has_point(global_pos):
			return
	clear_inventory_selection()
	inventory_menu.accept_event()


func update_inventory_menu_ui() -> void:
	if inventory_menu == null:
		return
	var inventory: Array = get_active_inventory() if not crew.is_empty() else inventory_create_empty()
	for i in range(inventory_slot_buttons.size()):
		var slot: Dictionary = inventory[i] if i < inventory.size() else {"item_id": "", "amount": 0}
		var item_id := String(slot.get("item_id", ""))
		var amount: int = max(0, int(slot.get("amount", 0)))
		var occupied: bool = is_valid_item(item_id) and amount > 0
		var selected: bool = occupied and i == inventory_selected_slot
		if inventory_slot_buttons[i]:
			inventory_slot_buttons[i].tooltip_text = get_item_tooltip(item_id, amount) if occupied else ""
		if inventory_slot_backgrounds[i]:
			inventory_slot_backgrounds[i].texture = make_inventory_ui_texture(INVENTORY_UI_FRAME_SELECTED if selected else INVENTORY_UI_FRAME_EMPTY)
		if inventory_slot_item_icons[i]:
			inventory_slot_item_icons[i].texture = get_item_icon(item_id) if occupied else null
		if inventory_slot_amount_labels[i]:
			inventory_slot_amount_labels[i].text = str(amount) if occupied and amount > 1 else ""
	for item_id in inventory_storage_labels.keys():
		var label: Label = inventory_storage_labels[item_id]
		var definition: Dictionary = get_item_definition(String(item_id))
		var item_name := String(definition.get("name", item_id))
		var storage_amount: int = ship_storage_count(String(item_id))
		label.text = item_name + " " + str(storage_amount)
		if inventory_storage_slots.has(item_id):
			var storage_slot: Control = inventory_storage_slots[item_id]
			storage_slot.tooltip_text = get_item_tooltip(String(item_id), storage_amount)
		if inventory_storage_icons.has(item_id):
			var icon: TextureRect = inventory_storage_icons[item_id]
			icon.texture = get_item_icon(String(item_id))
	for device_key in inventory_device_labels.keys():
		var device_item_id := inventory_device_item_id(String(device_key))
		var device_amount: int = device_storage_count(String(device_key), device_item_id)
		var device_label: Label = inventory_device_labels[device_key]
		device_label.text = inventory_device_label(String(device_key)) + "\n" + str(device_amount)
		if inventory_device_slots.has(device_key):
			var device_slot: Control = inventory_device_slots[device_key]
			device_slot.tooltip_text = inventory_device_label(String(device_key)) + "\n" + get_item_tooltip(device_item_id, device_amount)
		if inventory_device_icons.has(device_key):
			var device_icon: TextureRect = inventory_device_icons[device_key]
			device_icon.texture = get_item_icon(device_item_id)


func update_pilot_power_menu_state() -> void:
	if not pilot_power_menu_is_open():
		return
	if not can_use_pilot_power_menu():
		close_pilot_power_menu()
		return
	update_pilot_power_menu_layout()
	update_pilot_power_menu_ui()


func update_pilot_power_menu_ui() -> void:
	if pilot_power_menu == null:
		return
	var reactor_output := get_reactor_output()
	var allocated := get_total_allocated_power()
	var free_power := reactor_output - allocated
	if pilot_power_summary_label:
		pilot_power_summary_label.text = "Reactor output %d | Allocated %d | Free %d" % [reactor_output, allocated, free_power]
	if pilot_power_hit_chance_label:
		pilot_power_hit_chance_label.text = "Enemy hit chance %d%% | Dodge %d%%" % [get_enemy_hit_chance_percent(), get_dodge_chance_percent()]

	if pilot_auto_fire_button:
		var auto_fire_text := "Auto-fire: ON (2s delay)" if auto_fire_enabled else "Auto-fire: OFF"
		if auto_fire_enabled and can_auto_fire_weapon() and auto_fire_delay_timer > 0.0:
			auto_fire_text = "Auto-fire: ON (fires in %.1fs)" % maxf(0.0, AUTO_FIRE_DELAY - auto_fire_delay_timer)
		pilot_auto_fire_button.text = auto_fire_text
		pilot_auto_fire_button.disabled = not pilot_power_menu_is_open()

	for key in power_order:
		if not power_alloc.has(key) or not systems.has(key):
			continue
		var sys: Dictionary = systems[key]
		var hp_percent := int(round((float(sys["hp"]) / maxf(1.0, float(sys["max_hp"]))) * 100.0))
		var allocated_power := int(power_alloc[key])
		if pilot_power_labels.has(key):
			var label: Label = pilot_power_labels[key]
			label.text = "%s  P %d  HP %d%%" % [sys["label"], allocated_power, hp_percent]
		if pilot_power_minus_buttons.has(key):
			var minus: Button = pilot_power_minus_buttons[key]
			minus.disabled = not pilot_power_menu_is_open() or allocated_power <= 0
		if pilot_power_plus_buttons.has(key):
			var plus: Button = pilot_power_plus_buttons[key]
			plus.disabled = not pilot_power_menu_is_open() or allocated_power >= get_power_allocation_limit(key) or allocated >= reactor_output

	if pilot_evasive_button:
		var task_running := is_pilot_evasive_task_running()
		if pilot_evasive_active:
			pilot_evasive_button.text = "Evasive manoeuvres active"
		elif task_running:
			pilot_evasive_button.text = "Starting evasive manoeuvres..."
		elif not system_is_online("engines") or get_effective_power("engines") <= 0:
			pilot_evasive_button.text = "Engines need power"
		else:
			pilot_evasive_button.text = "Start evasive manoeuvres"
		pilot_evasive_button.disabled = not pilot_power_menu_is_open() or pilot_evasive_active or task_running or not current_task.is_empty() or not system_is_online("engines") or get_effective_power("engines") <= 0


func adjust_power_from_pilot_menu(sys_key: String, delta: int) -> void:
	if not pilot_power_menu_is_open():
		return
	adjust_power(sys_key, delta)
	update_pilot_power_menu_ui()


func start_pilot_evasive_from_menu() -> void:
	if not can_use_pilot_power_menu():
		return
	if not system_is_online("engines") or get_effective_power("engines") <= 0:
		show_toast("Engines need power", Color8(255, 210, 96), EVENT_ICON_POWER)
		return
	if not current_task.is_empty():
		return
	pilot_evasive_active = false
	start_task("operate_pilot", "Start evasive manoeuvres", "pilot", get_system_world_position("pilot"), 1.5)
	update_pilot_power_menu_ui()


func is_pilot_evasive_task_running() -> bool:
	return not current_task.is_empty() and String(current_task.get("type", "")) == "operate_pilot" and String(current_task.get("target", "")) == "pilot"


func toggle_pause() -> void:
	set_game_paused(not game_paused)


func set_game_paused(paused: bool) -> void:
	if paused:
		close_pilot_power_menu()
		close_scrap_processor_menu()
		close_crafting_table_menu()
	game_paused = paused
	update_pause_overlay_ui()
	queue_redraw()


func update_pause_overlay_layout() -> void:
	if pause_overlay == null:
		return
	var viewport_size := get_viewport_rect().size
	pause_overlay.position = Vector2.ZERO
	pause_overlay.size = viewport_size
	if pause_backdrop:
		pause_backdrop.position = Vector2.ZERO
		pause_backdrop.size = viewport_size
	if pause_panel:
		var panel_size := Vector2(minf(760.0, viewport_size.x - 64.0), minf(520.0, viewport_size.y - 64.0))
		panel_size.x = maxf(420.0, panel_size.x)
		panel_size.y = maxf(300.0, panel_size.y)
		apply_popup_layout(POPUP_PAUSE, pause_panel, panel_size, (viewport_size - panel_size) * 0.5)


func update_start_overlay_layout() -> void:
	if start_overlay == null:
		return
	var viewport_size := get_viewport_rect().size
	start_overlay.position = Vector2.ZERO
	start_overlay.size = viewport_size
	if start_backdrop:
		start_backdrop.position = Vector2.ZERO
		start_backdrop.size = viewport_size
	if start_panel:
		var panel_size := Vector2(
			clampf(viewport_size.x - 36.0, 360.0, 820.0),
			clampf(viewport_size.y - 36.0, 360.0, 520.0)
		)
		start_panel.custom_minimum_size = panel_size
		start_panel.size = panel_size
		start_panel.position = (viewport_size - panel_size) * 0.5


func build_debug_log_text() -> String:
	var log_text := ""
	for line in event_log:
		log_text += "- " + line + "\n"
	if log_text == "":
		log_text = "- No debug events yet.\n"
	return log_text


func update_pause_overlay_ui() -> void:
	update_pause_overlay_layout()
	if pause_overlay:
		pause_overlay.visible = game_paused
	if log_label:
		log_label.visible = game_paused
		log_label.text = build_debug_log_text()


func show_world_event(text: String, world_pos: Vector2, color: Color = Color.WHITE, icon_frame: int = -1, duration: float = FLOATING_EVENT_DURATION) -> void:
	floating_events.append({
		"text": text,
		"pos": world_pos,
		"world": true,
		"color": color,
		"icon": icon_frame,
		"timer": duration,
		"duration": duration
	})


func show_screen_event(text: String, screen_pos: Vector2, color: Color = Color.WHITE, icon_frame: int = -1, duration: float = FLOATING_EVENT_DURATION) -> void:
	floating_events.append({
		"text": text,
		"pos": screen_pos,
		"world": false,
		"color": color,
		"icon": icon_frame,
		"timer": duration,
		"duration": duration
	})


func show_toast(text: String, color: Color = Color.WHITE, icon_frame: int = -1, duration: float = TOAST_DURATION) -> void:
	toast_events.append({
		"text": text,
		"color": color,
		"icon": icon_frame,
		"timer": duration,
		"duration": duration
	})
	while toast_events.size() > 3:
		toast_events.pop_front()


func format_reward_line(reward: Dictionary) -> String:
	var amount: int = max(0, int(reward.get("amount", 0)))
	var item_id := String(reward.get("item_id", ""))
	if not is_valid_item(item_id):
		return String(reward.get("text", "No reward"))
	var definition := get_item_definition(item_id)
	var item_name := String(definition.get("name", item_id.capitalize()))
	return "+" + str(amount) + " " + item_name


func show_reward_popup(title: String, rewards: Array, duration: float = REWARD_POPUP_DURATION) -> void:
	play_sound("story_popup_open" if rewards.is_empty() else "reward_popup")
	var lines: Array[String] = []
	for reward in rewards:
		if reward is Dictionary:
			lines.append(format_reward_line(reward))
	if lines.is_empty():
		lines.append("No reward")
	reward_popup_events.append({
		"title": title,
		"lines": lines,
		"timer": duration,
		"duration": duration
	})
	while reward_popup_events.size() > 2:
		reward_popup_events.pop_front()


func flash_system(sys_key: String, duration: float = SYSTEM_FLASH_DURATION) -> void:
	system_flash_timers[sys_key] = max(float(system_flash_timers.get(sys_key, 0.0)), duration)


func update_feedback_timers(delta: float) -> void:
	for i in range(floating_events.size() - 1, -1, -1):
		floating_events[i]["timer"] = float(floating_events[i]["timer"]) - delta
		if float(floating_events[i]["timer"]) <= 0.0:
			floating_events.remove_at(i)

	for i in range(toast_events.size() - 1, -1, -1):
		toast_events[i]["timer"] = float(toast_events[i]["timer"]) - delta
		if float(toast_events[i]["timer"]) <= 0.0:
			toast_events.remove_at(i)

	for i in range(reward_popup_events.size() - 1, -1, -1):
		reward_popup_events[i]["timer"] = float(reward_popup_events[i]["timer"]) - delta
		if float(reward_popup_events[i]["timer"]) <= 0.0:
			reward_popup_events.remove_at(i)

	for key in system_flash_timers.keys():
		system_flash_timers[key] = max(0.0, float(system_flash_timers[key]) - delta)
		if float(system_flash_timers[key]) <= 0.0:
			system_flash_timers.erase(key)


func format_seconds(seconds: float) -> String:
	var total_seconds := maxi(0, int(ceil(seconds)))
	var minutes := int(total_seconds / 60)
	var remainder := total_seconds % 60
	return "%d:%02d" % [minutes, remainder]


func format_status_bar(value: float, max_value: float, slots: int = 5) -> String:
	var ratio := 0.0
	if max_value > 0.0:
		ratio = clampf(value / max_value, 0.0, 1.0)
	var filled := int(round(ratio * float(slots)))
	var text := "["
	for i in range(slots):
		text += "#" if i < filled else "-"
	return text + "]"


func format_power_slots(effective: int, allocated: int, max_value: int) -> String:
	var text := "["
	for i in range(max_value):
		if i < effective:
			text += "#"
		elif i < allocated:
			text += "+"
		else:
			text += "-"
	return text + "]"


func get_room_status_color(room_name: String) -> Color:
	var lowest: float = min(get_room_pressure(room_name), get_room_oxygen(room_name))
	if lowest < 35.0:
		return Color8(255, 92, 78)
	if lowest < 65.0:
		return Color8(255, 198, 76)
	return Color8(218, 226, 232)


func update_world_labels() -> void:
	for i in range(room_world_labels.size()):
		var room: Dictionary = rooms[i]
		var rect: Rect2i = room["rect"]
		var room_name := String(room["name"])
		var status_color := get_room_status_color(room_name)
		var status_text := " P" + str(int(get_room_pressure(room_name))) + " O" + str(int(get_room_oxygen(room_name)))
		var containment_status := get_room_containment_status(room_name)
		if containment_status != "":
			status_text += " " + containment_status
		var label: Label = room_world_labels[i]
		if map_view_active:
			var room_rect := screen_rect_from_world(
				SHIP_OFFSET + Vector2(rect.position.x * TILE_SIZE, rect.position.y * TILE_SIZE),
				Vector2(rect.size.x * TILE_SIZE, rect.size.y * TILE_SIZE)
			)
			label.text = room_name.to_upper() + "\n" + status_text.strip_edges()
			label.position = room_rect.position
			label.size = room_rect.size
			label.custom_minimum_size = room_rect.size
			label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
			label.add_theme_color_override("font_color", status_color)
			label.add_theme_constant_override("outline_size", 7)
			label.add_theme_font_size_override("font_size", 34)
		else:
			label.text = room_name + status_text
			label.position = world_to_screen(SHIP_OFFSET + Vector2(rect.position.x * TILE_SIZE + 7, rect.position.y * TILE_SIZE + 5))
			label.size = Vector2(220, 24)
			label.custom_minimum_size = Vector2.ZERO
			label.horizontal_alignment = HORIZONTAL_ALIGNMENT_LEFT
			label.vertical_alignment = VERTICAL_ALIGNMENT_TOP
			label.add_theme_color_override("font_color", status_color)
			label.add_theme_constant_override("outline_size", 4)
			label.add_theme_font_size_override("font_size", 12)

	for key in system_world_labels.keys():
		var sys: Dictionary = systems[key]
		system_world_labels[key].position = world_to_screen(cell_center(sys["grid"])) + Vector2(-16, -8)

	for i in range(crew_world_labels.size()):
		var member: Dictionary = crew[i]
		var prefix := "> " if i == active_crew else ""
		crew_world_labels[i].text = prefix + member["name"]
		crew_world_labels[i].position = world_to_screen(member["pos"]) + Vector2(-22, 14)
		if member["down"]:
			crew_world_labels[i].add_theme_color_override("font_color", Color8(255, 95, 95))
		else:
			crew_world_labels[i].add_theme_color_override("font_color", Color8(240, 245, 250))

	if enemy_name_label:
		if enemy_active:
			var enemy_label: String = "Heavy raider" if enemy_variant == "heavy" else "Enemy raider"
			enemy_name_label.text = enemy_label + " - " + str(int(enemy_hull)) + "/" + str(int(enemy_hull_max)) + " hull"
		elif game_phase == "reward":
			enemy_name_label.text = "Enemy raider disabled"
		else:
			enemy_name_label.text = "No enemy contact"


func refresh_hud(delta: float) -> void:
	if not OS.has_feature("web"):
		update_hud()
		return
	hud_refresh_timer -= delta
	if hud_refresh_timer <= 0.0:
		hud_refresh_timer = WEB_HUD_REFRESH_INTERVAL
		update_hud()


func update_hud() -> void:
	if not ship_label:
		return

	update_ship_prompt_layout()
	update_version_label_layout()
	update_hull_breach_alert_layout()
	update_hud_panel_layout()
	update_pilot_power_menu_layout()
	update_scrap_processor_menu_layout()
	update_crafting_table_menu_layout()
	update_inventory_menu_layout()
	update_galaxy_story_popup_layout()
	update_galaxy_event_popup_layout()
	update_galaxy_map_menu_layout()
	update_start_overlay_layout()
	if hull_breach_alert_label:
		hull_breach_alert_label.visible = hull_breach_alert_timer > 0.0

	var mode_label := "Select mode"
	if game_mode == GAME_MODE_SINGLEPLAYER:
		mode_label = "Singleplayer"
	elif game_mode == GAME_MODE_MULTIPLAYER:
		mode_label = "Multiplayer"
	phase_label.text = mode_label + " | Phase: " + game_phase.capitalize()
	var reactor_boost_text := " | Boost +" + str(get_active_reactor_boost_bonus()) + " " + format_seconds(reactor_boost_timer) if reactor_boost_timer > 0.0 else ""
	ship_label.text = "Hull %s %d%% | Shield %s %d/%d\nO2 %s %d%% | P %s %d%% | Scrap %d\nReactor %s %d/%d%s" % [
		format_status_bar(ship_hull, 100.0),
		int(ship_hull),
		format_status_bar(shield_points, shield_max),
		int(shield_points),
		int(shield_max),
		format_status_bar(oxygen, 100.0),
		int(oxygen),
		format_status_bar(get_average_room_pressure(), 100.0),
		int(get_average_room_pressure()),
		ship_storage_count("scrap"),
		format_power_slots(get_total_allocated_power(), get_total_allocated_power(), max(1, get_reactor_output())),
		get_reactor_output(),
		get_total_allocated_power(),
		reactor_boost_text
	]

	var crew_text := "Crew\n"
	for i in range(crew.size()):
		var member: Dictionary = crew[i]
		var marker := "> " if i == active_crew else "  "
		var state := "DOWN" if member["down"] else format_status_bar(float(member["health"]), 100.0) + " " + str(int(member["health"])) + "%"
		crew_text += marker + str(i + 1) + " " + member["name"] + " (" + String(member.get("role", "Crew")) + ") " + state + "\n"
	crew_label.text = crew_text

	var controls := "Controls: WASD/left-click move/use | E interact | Tab inventory | M map | Esc pause | Click bulkhead toggle"
	if enemy_active:
		controls += " | Click enemy to auto-fire"
	task_label.text = controls
	if current_task.is_empty():
		ship_prompt_label.text = get_nearby_prompt()
	else:
		var pct := int((float(current_task["progress"]) / float(current_task["duration"])) * 100.0)
		ship_prompt_label.text = current_task["label"] + " " + str(clampi(pct, 0, 100)) + "%"
	ship_prompt_label.visible = game_mode != GAME_MODE_MENU

	if game_phase == "reward" and not galaxy_run_active:
		reward_label.text = "Enemy disabled. Choose one jump node. The prototype ends after the jump."
		node_a_button.visible = true
		node_b_button.visible = true
	elif game_phase == "finished":
		reward_label.text = "Prototype complete."
		node_a_button.visible = false
		node_b_button.visible = false
	else:
		reward_label.text = ""
		node_a_button.visible = false
		node_b_button.visible = false

	var can_spawn_enemy := game_phase == "standby"
	var can_test_hull_breach := game_phase != "lost" and game_phase != "finished"
	breach_test_button.visible = can_test_hull_breach
	breach_test_button.disabled = not can_test_hull_breach
	spawn_enemy_button.visible = can_spawn_enemy
	spawn_enemy_button.disabled = not can_spawn_enemy
	spawn_heavy_enemy_button.visible = can_spawn_enemy
	spawn_heavy_enemy_button.disabled = not can_spawn_enemy
	if start_run_button:
		start_run_button.disabled = game_phase == "combat" and enemy_active
	if galaxy_map_button:
		galaxy_map_button.disabled = false

	update_breach_panel()
	update_pause_overlay_ui()
	update_multiplayer_ui()
	update_pilot_power_menu_ui()


func update_breach_panel() -> void:
	if breach_panel == null:
		return
	var index := get_active_breach_index()
	if index == -1:
		if breach_popup_close_timer > 0.0:
			breach_panel.visible = true
			position_breach_popup()
			breach_title_label.text = "Hull breach repaired"
			breach_title_label.add_theme_color_override("font_color", Color8(142, 238, 166))
			breach_status_label.text = breach_popup_complete_message
			breach_containment_label.text = "Containment secured"
			breach_containment_label.add_theme_color_override("font_color", Color8(142, 238, 166))
			breach_repair_rig.set_complete()
			isolate_room_button.disabled = true
			isolate_room_button.text = "Room Isolated"
			style_breach_button(isolate_room_button, "complete")
			align_patch_button.disabled = true
			style_breach_button(align_patch_button, "complete")
			for button in clamp_buttons:
				button.disabled = true
				style_breach_button(button, "complete")
			weld_button.disabled = true
			style_breach_button(weld_button, "complete")
		else:
			breach_panel.visible = false
		return

	var hazard: Dictionary = hazards[index]
	breach_panel.visible = true
	breach_popup_anchor_world = hazard_world_position(hazard)
	has_breach_popup_anchor = true
	position_breach_popup()
	var room_name := String(hazard["room"])
	var severity_key := String(hazard.get("severity", "hole"))
	var severity := get_breach_severity_label(severity_key)
	var pressure := get_room_pressure(room_name)
	var room_o2 := get_room_oxygen(room_name)
	var leak := get_breach_leak_rate(hazard)
	var stage := String(hazard.get("repair_stage", "align")).capitalize()
	var needs_engineer := bool(hazard.get("needs_engineer", false))
	if needs_engineer:
		stage = "Engineer required"
	breach_title_label.text = severity + " breach - " + room_name
	breach_title_label.add_theme_color_override("font_color", get_breach_severity_color(severity_key))
	breach_status_label.text = "Severity %s | Stage %s | P %d%% | O2 %d%% | Leak %.1f/s | Align %d%% | Weld %d%%" % [
		severity,
		stage,
		int(pressure),
		int(room_o2),
		leak,
		int(hazard.get("align", 0.0)),
		int(hazard.get("weld", 0.0))
	]

	var can_work := can_work_on_breach(hazard)
	var room_isolated := is_room_isolated(room_name)
	if room_isolated:
		breach_containment_label.text = "Containment sealed - repair can continue"
		breach_containment_label.add_theme_color_override("font_color", Color8(142, 238, 166))
	elif pressure < 70.0:
		breach_containment_label.text = "Containment open - atmosphere venting"
		breach_containment_label.add_theme_color_override("font_color", Color8(255, 112, 92))
	else:
		breach_containment_label.text = "Containment open - close bulkheads"
		breach_containment_label.add_theme_color_override("font_color", Color8(255, 208, 112))
	breach_repair_rig.set_hazard_state(hazard, pressure, room_isolated, can_work)
	isolate_room_button.disabled = room_isolated
	isolate_room_button.text = "Room Isolated" if room_isolated else "Isolate Room"
	isolate_room_button.icon = make_atlas_icon(hull_breach_ui_texture, 0 if room_isolated else 1, 4)
	style_breach_button(isolate_room_button, "complete" if room_isolated else "danger")
	align_patch_button.disabled = bool(hazard.get("patched", false)) or not can_work
	align_patch_button.icon = make_atlas_icon(hull_breach_ui_texture, 0 if bool(hazard.get("patched", false)) else 1, 4)
	style_breach_button(align_patch_button, "complete" if bool(hazard.get("patched", false)) else ("primary" if room_isolated and can_work else "normal"))

	var clamps: Array = hazard.get("clamps", [false, false, false, false])
	for i in range(clamp_buttons.size()):
		var button: Button = clamp_buttons[i]
		var locked := i < clamps.size() and bool(clamps[i])
		button.disabled = not bool(hazard.get("patched", false)) or locked or not can_work
		var clamp_frame := 0
		if bool(hazard.get("patched", false)):
			clamp_frame = 1
		if locked:
			clamp_frame = 2
		button.icon = make_atlas_icon(hull_breach_clamp_texture, clamp_frame, 4)
		button.text = ("OK" if locked else "C" + str(i + 1))
		style_breach_button(button, "complete" if locked else ("primary" if bool(hazard.get("patched", false)) and can_work else "normal"))

	weld_button.disabled = not all_breach_clamps_set(hazard) or not can_work or (needs_engineer and get_active_role() != "Engineer")
	weld_button.text = "Final Weld" if needs_engineer and get_active_role() == "Engineer" else ("Engineer Required" if needs_engineer else "Weld / Test")
	weld_button.icon = make_atlas_icon(hull_breach_ui_texture, 0 if float(hazard.get("weld", 0.0)) >= 100.0 else 3, 4)
	style_breach_button(weld_button, "primary" if not weld_button.disabled else "normal")


func position_breach_popup() -> void:
	if breach_panel == null:
		return
	var view_rect := get_play_view_rect()
	var anchor := view_rect.get_center()
	if has_breach_popup_anchor:
		anchor = world_to_screen(breach_popup_anchor_world)
	var preferred := anchor + Vector2(54, -BREACH_POPUP_SIZE.y * 0.5)
	var min_pos := view_rect.position + Vector2(8, 8)
	var max_pos := view_rect.end - BREACH_POPUP_SIZE - Vector2(8, 8)
	if max_pos.x < min_pos.x:
		max_pos.x = min_pos.x
	if max_pos.y < min_pos.y:
		max_pos.y = min_pos.y
	var default_position := Vector2(
		clampf(preferred.x, min_pos.x, max_pos.x),
		clampf(preferred.y, min_pos.y, max_pos.y)
	)
	apply_popup_layout(POPUP_BREACH, breach_panel, BREACH_POPUP_SIZE, default_position)


func get_nearby_prompt() -> String:
	var hazard: Dictionary = find_nearest_hazard()
	if not hazard.is_empty():
		if hazard["type"] == "fire":
			return "Nearby: fire - press E to extinguish"
		if hazard["type"] == "breach":
			if bool(hazard.get("patched", false)):
				return "Nearby: patched breach - press E for clamps/weld"
			return "Nearby: " + String(hazard.get("severity", "hole")) + " breach - press E to patch"

	var bulkhead_index := find_nearest_bulkhead_index()
	if bulkhead_index != -1:
		var bulkhead: Dictionary = bulkheads[bulkhead_index]
		return "Nearby: " + String(bulkhead["label"]) + (" sealed" if bool(bulkhead.get("closed", false)) else " open") + " bulkhead - press E"

	var storage_crate_index := find_nearest_storage_crate_index()
	if storage_crate_index != -1:
		return "Nearby: " + get_storage_crate_label(storage_crate_index) + " - press E"

	var sys_key: String = find_nearest_system_key()
	if sys_key == "":
		return ""
	var sys: Dictionary = systems[sys_key]
	if float(sys["hp"]) < float(sys["max_hp"]):
		return "Nearby: damaged " + String(sys["label"]) + " - press E to repair"
	if sys_key == "weapons":
		return "Nearby: Weapons auto-fire " + ("ON" if auto_fire_enabled else "OFF") + " - press E to toggle"
	return "Nearby: " + String(sys["label"]) + " - press E to use"


func _draw() -> void:
	draw_rect(Rect2(Vector2.ZERO, get_viewport_rect().size), Color8(9, 12, 16))
	draw_combat_layout_frames()
	draw_ship()
	draw_decorations()
	draw_bulkheads()
	draw_systems()
	draw_storage_crates()
	draw_status_bars()
	draw_hazards()
	draw_containment_feedback()
	draw_destination_marker()
	draw_crew()
	draw_remote_players()
	draw_enemy()
	draw_action_feedback()
	draw_floating_events()
	draw_reward_popups()
	draw_toasts()


func draw_ship() -> void:
	for y in range(GRID_H):
		for x in range(GRID_W):
			var cell := Vector2i(x, y)
			var rect := screen_rect_from_world(SHIP_OFFSET + Vector2(x * TILE_SIZE, y * TILE_SIZE), Vector2(TILE_SIZE, TILE_SIZE))
			if ship_map[y][x] == "#":
				var wall_frame := 1 if (x + y) % 3 != 0 else 4
				if not draw_tile_frame(wall_frame, rect):
					draw_rect(rect, Color8(88, 96, 105))
					draw_rect(rect.grow(-screen_length(4.0)), Color8(51, 57, 66))
					draw_rect(rect.grow(-screen_length(12.0)), Color8(38, 44, 52))
			else:
				var room_name := get_room_at_cell(cell)
				var color: Color = room_colors.get(room_name, Color8(38, 44, 52))
				draw_rect(rect, color)
				if not draw_tile_frame(0, rect, Color(1.0, 1.0, 1.0, 0.72)):
					if (x + y) % 2 == 0:
						draw_rect(rect.grow(-screen_length(3.0)), color.lightened(0.05))
					draw_circle(rect.position + screen_vector(Vector2(4, 4)), screen_length(1.4), Color8(18, 22, 27))
					draw_rect(rect, Color8(23, 27, 33), false, screen_stroke(1.0))
				if room_name != "":
					var lowest_atmo: float = min(get_room_pressure(room_name), get_room_oxygen(room_name))
					if lowest_atmo < 92.0:
						var stress: float = clampf((92.0 - lowest_atmo) / 92.0, 0.0, 1.0)
						draw_rect(rect, Color(0.95, 0.12, 0.10, stress * 0.32))

	draw_rect(screen_rect_from_world(SHIP_OFFSET, Vector2(GRID_W * TILE_SIZE, GRID_H * TILE_SIZE)), Color8(155, 165, 178), false, screen_stroke(3.0))


func draw_combat_layout_frames() -> void:
	var ship_rect := screen_rect_from_world(SHIP_OFFSET, Vector2(GRID_W * TILE_SIZE, GRID_H * TILE_SIZE))
	draw_rect(ship_rect.grow(screen_length(10.0)), Color8(18, 23, 29), false, screen_stroke(2.0))
	draw_rect(ENEMY_RECT.grow(10), Color8(18, 23, 29), false, 2.0)
	if shield_hit_flash > 0.0:
		draw_rect(ship_rect.grow(screen_length(14.0 + shield_hit_flash * 18.0)), Color(0.35, 0.82, 1.0, shield_hit_flash * 0.7), false, screen_stroke(4.0))
		var fx_frame := int(Time.get_ticks_msec() / 90) % 6
		var fx_size := Vector2(64, 64) + Vector2.ONE * shield_hit_flash * 70.0
		var fx_points := [
			Vector2(ship_rect.position.x, ship_rect.get_center().y),
			Vector2(ship_rect.end.x, ship_rect.get_center().y),
			Vector2(ship_rect.get_center().x, ship_rect.position.y),
			Vector2(ship_rect.get_center().x, ship_rect.end.y)
		]
		for point in fx_points:
			draw_atlas_frame(weapon_shield_fx_texture, fx_frame, 16, Rect2(point - fx_size * 0.5, fx_size), Color(1.0, 1.0, 1.0, clampf(shield_hit_flash * 2.4, 0.0, 1.0)))
	if hull_hit_flash > 0.0:
		draw_rect(ship_rect.grow(screen_length(14.0 + hull_hit_flash * 10.0)), Color(1.0, 0.25, 0.18, hull_hit_flash * 0.75), false, screen_stroke(4.0))
		draw_feedback_icon(EVENT_ICON_WARNING, ship_rect.get_center(), 34.0 + hull_hit_flash * 30.0, clampf(hull_hit_flash * 2.5, 0.0, 1.0))


func draw_decorations() -> void:
	var reactor_cell: Vector2i = systems["reactor"]["grid"]
	if not draw_room_prop_64(1, reactor_cell):
		draw_reactor_core(reactor_cell)
	if not draw_room_prop_64(2, Vector2i(11, 12)):
		draw_med_bed(Vector2i(11, 12))
	if not draw_room_prop_64(0, Vector2i(11, 2)):
		draw_console(Vector2i(11, 2), Color8(80, 190, 220))
	if not draw_room_prop_64(3, Vector2i(4, 4)):
		draw_console(Vector2i(4, 4), Color8(230, 125, 80))
	draw_console(Vector2i(19, 4), Color8(85, 175, 240))
	if not draw_room_prop_64(4, Vector2i(19, 9)):
		draw_console(Vector2i(19, 9), Color8(110, 220, 170))
	if not draw_room_prop_64(5, Vector2i(19, 12)):
		draw_console(Vector2i(19, 12), Color8(160, 170, 230))
	draw_console(Vector2i(18, 10), Color8(120, 242, 225))

	draw_chair(Vector2i(10, 3), "up")
	draw_chair(Vector2i(12, 3), "up")
	draw_chair(Vector2i(3, 5), "right")
	draw_chair(Vector2i(5, 5), "left")
	draw_chair(Vector2i(18, 5), "right")
	draw_chair(Vector2i(20, 5), "left")

	draw_crate_stack(Vector2i(2, 11), Color8(116, 86, 54))
	draw_crate_stack(Vector2i(5, 11), Color8(92, 104, 118))
	draw_crate_stack(Vector2i(21, 3), Color8(96, 86, 122))

	draw_vent(Vector2i(2, 2))
	draw_vent(Vector2i(5, 12))
	draw_vent(Vector2i(14, 2))
	draw_vent(Vector2i(18, 2))
	draw_vent(Vector2i(21, 12))

	draw_pipe_run(Vector2i(9, 8), Vector2i(14, 8), Color8(158, 116, 54))
	draw_pipe_run(Vector2i(18, 8), Vector2i(21, 8), Color8(67, 145, 125))
	draw_pipe_run(Vector2i(18, 10), Vector2i(20, 10), Color8(70, 170, 190))
	draw_pipe_run(Vector2i(18, 12), Vector2i(20, 12), Color8(74, 136, 210))
	draw_warning_stripes(Vector2i(9, 6), Vector2i(14, 6))
	draw_warning_stripes(Vector2i(18, 11), Vector2i(20, 11))


func draw_bulkheads() -> void:
	for bulkhead in bulkheads:
		var closed := bool(bulkhead.get("closed", false))
		var breach_linked := bulkhead_links_active_breach_room(bulkhead)
		var cells: Array = bulkhead["cells"]
		for cell in cells:
			var rect := cell_rect(cell, 8.0)
			var door_frame := 2 if closed else 1
			if not closed:
				for room_name in bulkhead.get("rooms", []):
					if get_room_pressure(String(room_name)) < 92.0:
						door_frame = 3
						break
			if not draw_atlas_frame(door_texture, door_frame, 8, rect):
				var frame := 6 if closed else 7
				if not draw_atlas_frame(hull_breach_tile_texture, frame, 8, rect):
					draw_rect(rect, Color8(88, 40, 42) if closed else Color8(42, 88, 58))
					draw_rect(rect, Color8(230, 220, 160), false, screen_stroke(2.0))
			var stripe_color := Color8(255, 84, 74) if closed else Color8(80, 230, 126)
			if breach_linked:
				var pulse := 0.45 + sin(float(Time.get_ticks_msec()) / 120.0) * 0.35
				var containment_color := Color8(101, 225, 147) if closed else Color8(255, 92, 74)
				draw_rect(rect.grow(screen_length(4.0 + pulse * 2.0)), Color(containment_color.r, containment_color.g, containment_color.b, 0.26 + pulse * 0.28), false, screen_stroke(3.0))
				if closed:
					draw_feedback_icon(EVENT_ICON_LOCK, rect.get_center(), max(16.0, screen_length(17.0)), 0.92)
				else:
					var flow_y := rect.position.y + rect.size.y * 0.5
					draw_line(Vector2(rect.position.x + screen_length(4.0), flow_y), Vector2(rect.end.x - screen_length(4.0), flow_y), Color8(255, 166, 116), screen_stroke(2.0))
			draw_line(rect.position + screen_vector(Vector2(4, 4)), rect.end - screen_vector(Vector2(4, 4)), stripe_color, screen_stroke(2.0))
			draw_line(Vector2(rect.position.x + screen_length(4.0), rect.end.y - screen_length(4.0)), Vector2(rect.end.x - screen_length(4.0), rect.position.y + screen_length(4.0)), stripe_color, screen_stroke(2.0))


func cell_rect(cell: Vector2i, inset: float = 0.0) -> Rect2:
	return screen_rect_from_world(SHIP_OFFSET + Vector2(cell.x * TILE_SIZE, cell.y * TILE_SIZE), Vector2(TILE_SIZE, TILE_SIZE)).grow(-screen_length(inset))


func draw_cell_center(cell: Vector2i) -> Vector2:
	return world_to_screen(cell_center(cell))


func draw_room_prop_64(frame: int, cell: Vector2i, modulate: Color = Color.WHITE) -> bool:
	var center := draw_cell_center(cell)
	var size := screen_vector(Vector2(78, 78))
	return draw_atlas_frame_sized(room_prop_texture_64, frame, 6, Rect2(center - size * 0.5, size), 64.0, modulate)


func draw_console(cell: Vector2i, accent: Color) -> void:
	var frame := 15
	if accent.r > accent.b and accent.r > accent.g:
		frame = 5
	elif accent.b > accent.r:
		frame = 6
	if draw_tile_cell(frame, cell, 16.0):
		return
	var r := cell_rect(cell, 6.0)
	draw_rect(r, Color8(48, 55, 62))
	draw_rect(r, Color8(192, 204, 210), false, screen_stroke(2.0))
	draw_rect(Rect2(r.position + screen_vector(Vector2(4, 4)), Vector2(r.size.x - screen_length(8.0), screen_length(8.0))), accent)
	draw_rect(Rect2(r.position + screen_vector(Vector2(5, 15)), screen_vector(Vector2(5, 4))), Color8(230, 214, 93))
	draw_rect(Rect2(r.position + screen_vector(Vector2(13, 15)), screen_vector(Vector2(5, 4))), Color8(90, 220, 120))


func draw_reactor_core(cell: Vector2i) -> void:
	if draw_tile_cell(13, cell, 14.0):
		return
	var c := draw_cell_center(cell)
	draw_rect(cell_rect(cell, 4.0), Color8(63, 50, 39))
	draw_circle(c, screen_length(11.0), Color8(239, 149, 55))
	draw_circle(c, screen_length(6.0), Color8(255, 226, 110))
	draw_line(c + screen_vector(Vector2(-12, 0)), c + screen_vector(Vector2(12, 0)), Color8(170, 108, 50), screen_stroke(3.0))
	draw_line(c + screen_vector(Vector2(0, -12)), c + screen_vector(Vector2(0, 12)), Color8(170, 108, 50), screen_stroke(3.0))


func draw_med_bed(cell: Vector2i) -> void:
	if draw_tile_cell(12, cell, 14.0):
		return
	var r := cell_rect(cell, 5.0)
	draw_rect(r, Color8(202, 216, 210))
	draw_rect(Rect2(r.position + screen_vector(Vector2(3, 3)), Vector2(r.size.x - screen_length(6.0), screen_length(7.0))), Color8(94, 176, 146))
	draw_rect(Rect2(r.position + screen_vector(Vector2(5, 14)), Vector2(r.size.x - screen_length(10.0), screen_length(5.0))), Color8(58, 75, 78))
	draw_rect(r, Color8(235, 245, 242), false, screen_stroke(2.0))


func draw_chair(cell: Vector2i, facing: String) -> void:
	var r := cell_rect(cell, 8.0)
	draw_rect(r, Color8(79, 64, 55))
	draw_rect(r.grow(-screen_length(4.0)), Color8(116, 80, 64))
	if facing == "up":
		draw_rect(Rect2(r.position + screen_vector(Vector2(1, -4)), Vector2(r.size.x - screen_length(2.0), screen_length(4.0))), Color8(48, 42, 40))
	elif facing == "left":
		draw_rect(Rect2(r.position + screen_vector(Vector2(-4, 1)), Vector2(screen_length(4.0), r.size.y - screen_length(2.0))), Color8(48, 42, 40))
	else:
		draw_rect(Rect2(r.position + Vector2(r.size.x, screen_length(1.0)), Vector2(screen_length(4.0), r.size.y - screen_length(2.0))), Color8(48, 42, 40))


func draw_crate_stack(cell: Vector2i, color: Color) -> void:
	if draw_tile_cell(3, cell, 16.0, color.lightened(0.25)):
		return
	var r := cell_rect(cell, 6.0)
	draw_rect(r, color)
	draw_rect(r, color.darkened(0.5), false, screen_stroke(2.0))
	draw_line(r.position + Vector2(screen_length(2.0), r.size.y * 0.5), r.position + Vector2(r.size.x - screen_length(2.0), r.size.y * 0.5), color.darkened(0.35), screen_stroke(2.0))
	draw_line(r.position + Vector2(r.size.x * 0.5, screen_length(2.0)), r.position + Vector2(r.size.x * 0.5, r.size.y - screen_length(2.0)), color.darkened(0.35), screen_stroke(2.0))


func draw_vent(cell: Vector2i) -> void:
	if draw_tile_cell(2, cell, 14.0):
		return
	var r := cell_rect(cell, 7.0)
	draw_rect(r, Color8(45, 52, 58))
	draw_rect(r, Color8(120, 132, 140), false, screen_stroke(2.0))
	for i in range(3):
		var y := r.position.y + screen_length(6.0 + float(i) * 5.0)
		draw_line(Vector2(r.position.x + screen_length(4.0), y), Vector2(r.position.x + r.size.x - screen_length(4.0), y), Color8(20, 24, 28), screen_stroke(2.0))


func draw_pipe_run(start: Vector2i, end: Vector2i, color: Color) -> void:
	for x in range(start.x, end.x + 1):
		if not draw_tile_cell(11, Vector2i(x, start.y), 18.0, color.lightened(0.15)):
			break
	if tile_texture != null:
		return
	var a := draw_cell_center(start)
	var b := draw_cell_center(end)
	draw_line(a, b, color.darkened(0.45), screen_stroke(8.0))
	draw_line(a, b, color, screen_stroke(4.0))
	for x in range(start.x, end.x + 1):
		draw_circle(draw_cell_center(Vector2i(x, start.y)), screen_length(3.0), color.lightened(0.2))


func draw_warning_stripes(start: Vector2i, end: Vector2i) -> void:
	for x in range(start.x, end.x + 1):
		if draw_tile_cell(10, Vector2i(x, start.y), 10.0):
			continue
		var r := cell_rect(Vector2i(x, start.y), 8.0)
		draw_rect(Rect2(r.position + Vector2(0, r.size.y - screen_length(5.0)), Vector2(r.size.x, screen_length(5.0))), Color8(175, 135, 42))
		draw_line(r.position + Vector2(screen_length(2.0), r.size.y - screen_length(1.0)), r.position + Vector2(screen_length(10.0), r.size.y - screen_length(5.0)), Color8(28, 28, 24), screen_stroke(2.0))


func draw_storage_crates() -> void:
	for crate_index in range(STORAGE_CRATE_COUNT):
		var grid := get_storage_crate_grid(crate_index)
		var rect := cell_rect(grid, 12.0)
		var total_items: int = storage_crate_count_item(crate_index, "scrap") + storage_crate_count_item(crate_index, "metal")
		var has_items := total_items > 0
		var body_color := Color8(70, 58, 44)
		var panel_color := Color8(45, 55, 63)
		var trim_color := Color8(188, 142, 67)
		var light_color := Color8(95, 212, 255)
		if not has_items:
			body_color = Color8(50, 53, 54)
			panel_color = Color8(37, 44, 49)
			trim_color = Color8(108, 102, 91)
			light_color = Color8(92, 100, 106)

		var body := rect.grow(-screen_length(5.0))
		draw_rect(Rect2(body.position + screen_vector(Vector2(3, 4)), body.size), Color8(0, 0, 0, 70))
		draw_rect(body, Color8(15, 20, 25))
		draw_rect(body.grow(-screen_length(2.0)), body_color)
		draw_rect(body.grow(-screen_length(2.0)), trim_color, false, screen_stroke(2.0))

		var lid_panel := Rect2(body.position + screen_vector(Vector2(8, 6)), Vector2(body.size.x - screen_length(16.0), screen_length(17.0)))
		draw_rect(lid_panel, panel_color)
		draw_rect(lid_panel, Color8(13, 18, 23), false, screen_stroke(2.0))
		draw_line(Vector2(lid_panel.position.x + screen_length(4.0), lid_panel.position.y + lid_panel.size.y * 0.5), Vector2(lid_panel.end.x - screen_length(4.0), lid_panel.position.y + lid_panel.size.y * 0.5), Color8(122, 137, 146), screen_stroke(2.0))

		var cap_size := screen_vector(Vector2(12, 12))
		var cap_positions := [
			body.position,
			body.position + Vector2(body.size.x - cap_size.x, 0),
			body.position + Vector2(0, body.size.y - cap_size.y),
			body.position + body.size - cap_size
		]
		for cap_pos in cap_positions:
			var cap_rect := Rect2(cap_pos, cap_size)
			draw_rect(cap_rect, Color8(127, 139, 148))
			draw_rect(cap_rect.grow(-screen_length(3.0)), Color8(32, 41, 49))

		var seam_x := body.position.x + body.size.x * 0.5
		draw_line(Vector2(seam_x, body.position.y + screen_length(5.0)), Vector2(seam_x, body.end.y - screen_length(5.0)), Color8(24, 20, 17), screen_stroke(2.0))
		var handle_rect := Rect2(Vector2(seam_x - screen_length(13.0), body.position.y + screen_length(13.0)), screen_vector(Vector2(26, 7)))
		draw_rect(handle_rect, Color8(24, 30, 36))
		draw_rect(handle_rect.grow(-screen_length(2.0)), Color8(128, 143, 152), false, screen_stroke(2.0))
		var latch_rect := Rect2(Vector2(seam_x - screen_length(6.0), body.position.y + body.size.y * 0.52), screen_vector(Vector2(12, 10)))
		draw_rect(latch_rect, Color8(145, 98, 39))
		draw_rect(latch_rect.grow(-screen_length(3.0)), Color8(245, 154, 66))

		var stripe_rect := Rect2(body.position + Vector2(screen_length(9.0), body.size.y - screen_length(17.0)), Vector2(body.size.x - screen_length(18.0), screen_length(8.0)))
		draw_rect(stripe_rect, Color8(23, 28, 31))
		for stripe_index in range(4):
			var stripe_x := stripe_rect.position.x + screen_length(3.0 + float(stripe_index) * 9.0)
			draw_line(Vector2(stripe_x, stripe_rect.end.y), Vector2(stripe_x + screen_length(7.0), stripe_rect.position.y), Color8(218, 157, 65), screen_stroke(2.0))

		var light_center := body.position + Vector2(body.size.x - screen_length(9.0), screen_length(9.0))
		draw_circle(light_center, max(2.0, screen_length(3.2)), Color8(10, 18, 22))
		draw_circle(light_center, max(1.0, screen_length(1.8)), light_color)
		if total_items > 0:
			draw_feedback_icon(EVENT_ICON_CHECK, rect.position + Vector2(rect.size.x - screen_length(12.0), screen_length(12.0)), max(14.0, screen_length(16.0)), 0.9)
			var count_text := str(min(total_items, 99))
			var badge_rect := Rect2(body.position + Vector2(screen_length(7.0), body.size.y - screen_length(17.0)), screen_vector(Vector2(22, 12)))
			draw_rect(badge_rect, Color8(16, 20, 24, 220))
			draw_rect(badge_rect, Color8(209, 157, 74), false, screen_stroke(1.0))
			draw_string(ThemeDB.fallback_font, badge_rect.position + screen_vector(Vector2(4, 9)), count_text, HORIZONTAL_ALIGNMENT_LEFT, -1, max(9.0, screen_length(11.0)), Color8(244, 230, 190))


func draw_systems() -> void:
	for key in system_order:
		var sys: Dictionary = systems[key]
		var center := draw_cell_center(sys["grid"])
		var rect := cell_rect(sys["grid"], 18.0)
		var color := Color8(88, 166, 196)
		if sys["hp"] <= 0.0:
			color = Color8(185, 48, 48)
		elif sys["hp"] < sys["max_hp"]:
			color = Color8(207, 146, 57)
		elif power_alloc.has(key) and get_effective_power(key) <= 0:
			color = Color8(78, 86, 98)
		var modulate := Color.WHITE
		if sys["hp"] <= 0.0:
			modulate = Color(1.0, 0.36, 0.36)
		elif power_alloc.has(key) and get_effective_power(key) <= 0:
			modulate = Color(0.55, 0.58, 0.62)
		var system_sprite_drawn := false
		if key == "scrap_processor":
			var processor_frame := 1 if scrap_processor_enabled else 0
			system_sprite_drawn = draw_atlas_frame_sized(workshop_machine_texture, processor_frame, 6, rect, 64.0, modulate)
		elif key == "crafting_table":
			system_sprite_drawn = draw_atlas_frame_sized(workshop_machine_texture, 3, 6, rect, 64.0, modulate)
		if not system_sprite_drawn and not draw_atlas_frame(system_texture, system_frame(key), 7, rect, modulate):
			draw_rect(rect, color)
			draw_rect(rect, Color8(235, 241, 246), false, screen_stroke(2.0))
		if float(sys["hp"]) < float(sys["max_hp"]):
			var damage_rect := rect.grow(-screen_length(7.0))
			if not draw_atlas_frame(system_damage_texture, 0, 7, damage_rect, Color(1.0, 1.0, 1.0, 0.92)):
				draw_atlas_frame(hazard_texture, 3, 4, damage_rect, Color(1.0, 1.0, 1.0, 0.88))
			draw_feedback_icon(EVENT_ICON_DAMAGE, rect.position + Vector2(rect.size.x - screen_length(9.0), screen_length(9.0)), max(15.0, screen_length(18.0)), 0.95)
		if system_flash_timers.has(key):
			var flash_alpha := clampf(float(system_flash_timers[key]) / SYSTEM_FLASH_DURATION, 0.0, 1.0)
			draw_rect(rect.grow(screen_length(5.0)), Color(1.0, 0.08, 0.04, 0.44 * flash_alpha), false, screen_stroke(6.0))
			draw_rect(rect, Color(1.0, 0.12, 0.08, 0.20 * flash_alpha))
		if key == "weapons":
			draw_small_bar(center + screen_vector(Vector2(-16, 18)), weapon_charge / 100.0, Color8(246, 156, 64))
		elif key == "shields":
			draw_small_bar(center + screen_vector(Vector2(-16, 18)), shield_points / shield_max, Color8(88, 188, 255))
		elif key == "scrap_processor" and scrap_processing_active:
			draw_small_bar(center + screen_vector(Vector2(-16, 18)), scrap_processing_progress / maxf(0.1, scrap_processing_duration), Color8(216, 190, 118))

	draw_player_weapon_muzzle()


func get_player_weapon_muzzle() -> Vector2:
	return world_to_screen(SHIP_OFFSET + Vector2(GRID_W * TILE_SIZE + 18, 5 * TILE_SIZE + TILE_SIZE * 0.5))


func draw_player_weapon_muzzle() -> void:
	var muzzle := get_player_weapon_muzzle()
	var base := Rect2(muzzle + screen_vector(Vector2(-24, -10)), screen_vector(Vector2(24, 20)))
	draw_rect(base, Color8(45, 51, 58))
	draw_rect(base, Color8(156, 166, 174), false, screen_stroke(2.0))
	draw_rect(Rect2(muzzle + screen_vector(Vector2(-6, -5)), screen_vector(Vector2(18, 10))), Color8(92, 108, 122))
	draw_rect(Rect2(muzzle + screen_vector(Vector2(8, -3)), screen_vector(Vector2(10, 6))), Color8(246, 156, 64))


func draw_status_bars() -> void:
	var base := Vector2(SHIP_OFFSET.x, 24)
	var meter_width := 330.0
	var meter_gap := 28.0
	draw_atlas_frame(hud_widget_texture, 0, 16, Rect2(base + Vector2(-2, -9), Vector2(24, 24)))
	draw_atlas_frame(hud_widget_texture, 1, 16, Rect2(base + Vector2(meter_width + meter_gap - 2, -9), Vector2(24, 24)))
	draw_atlas_frame(hud_widget_texture, 2, 16, Rect2(base + Vector2((meter_width + meter_gap) * 2.0 - 2, -9), Vector2(24, 24)))
	draw_labeled_meter(Rect2(base, Vector2(meter_width, 14)), ship_hull / 100.0, Color8(220, 82, 70), "Hull")
	draw_labeled_meter(Rect2(base + Vector2(meter_width + meter_gap, 0), Vector2(meter_width, 14)), shield_points / shield_max, Color8(82, 177, 255), "Shield")
	draw_labeled_meter(Rect2(base + Vector2((meter_width + meter_gap) * 2.0, 0), Vector2(meter_width, 14)), weapon_charge / 100.0, Color8(246, 156, 64), "Weapon")


func draw_labeled_meter(rect: Rect2, ratio: float, color: Color, _label: String) -> void:
	draw_rect(rect.grow(3), Color8(20, 24, 29))
	draw_rect(rect, Color8(47, 52, 60))
	draw_rect(Rect2(rect.position, Vector2(rect.size.x * clampf(ratio, 0.0, 1.0), rect.size.y)), color)
	draw_rect(rect, Color8(166, 176, 187), false, 1.5)


func draw_small_bar(pos: Vector2, ratio: float, color: Color) -> void:
	var r := Rect2(pos, screen_vector(Vector2(32, 4)))
	draw_rect(r, Color8(31, 35, 40))
	draw_rect(Rect2(r.position, Vector2(r.size.x * clampf(ratio, 0.0, 1.0), r.size.y)), color)
	draw_rect(r, Color8(180, 190, 198), false, screen_stroke(1.0))


func draw_destination_marker() -> void:
	if not has_destination:
		return
	var draw_pos := world_to_screen(selected_destination)
	var target_rect := Rect2(draw_pos - screen_vector(Vector2(22, 22)), screen_vector(Vector2(44, 44)))
	if draw_atlas_frame(hazard_texture, 2, 4, target_rect):
		return
	draw_arc(draw_pos, screen_length(12.0), 0.0, TAU, 24, Color8(255, 235, 125), screen_stroke(2.0))
	draw_line(draw_pos + screen_vector(Vector2(-7, 0)), draw_pos + screen_vector(Vector2(7, 0)), Color8(255, 235, 125), screen_stroke(1.5))
	draw_line(draw_pos + screen_vector(Vector2(0, -7)), draw_pos + screen_vector(Vector2(0, 7)), Color8(255, 235, 125), screen_stroke(1.5))


func get_breach_draw_frame(hazard: Dictionary) -> int:
	if float(hazard.get("weld", 0.0)) > 0.0:
		return 4
	if all_breach_clamps_set(hazard):
		return 3
	if bool(hazard.get("patched", false)):
		return 2
	if active_breach_id == int(hazard["id"]):
		return 1
	return 0


func get_breach_tile_frame(hazard: Dictionary) -> int:
	if bool(hazard.get("patched", false)):
		return 4
	var severity := String(hazard.get("severity", "hole"))
	if severity == "crack":
		return 1
	if severity == "rupture":
		return 3
	return 2


func draw_breach_clamps(hazard: Dictionary, center: Vector2) -> void:
	var clamps: Array = hazard.get("clamps", [false, false, false, false])
	var offsets := [Vector2(-31, -31), Vector2(31, -31), Vector2(-31, 31), Vector2(31, 31)]
	for i in range(4):
		var locked := i < clamps.size() and bool(clamps[i])
		var frame := 0
		if bool(hazard.get("patched", false)):
			frame = 1
		if locked:
			frame = 2
		var size := screen_vector(Vector2(28, 28))
		var pos := center + screen_vector(offsets[i]) - size * 0.5
		draw_atlas_frame(hull_breach_clamp_texture, frame, 4, Rect2(pos, size))
		if locked:
			draw_feedback_icon(EVENT_ICON_LOCK, pos + size * 0.5 + screen_vector(Vector2(14, -14)), max(14.0, screen_length(18.0)), 0.95)


func get_room_screen_rect(room_name: String) -> Rect2:
	for room in rooms:
		if String(room["name"]) != room_name:
			continue
		var rect: Rect2i = room["rect"]
		return screen_rect_from_world(
			SHIP_OFFSET + Vector2(rect.position.x * TILE_SIZE, rect.position.y * TILE_SIZE),
			Vector2(rect.size.x * TILE_SIZE, rect.size.y * TILE_SIZE)
		)
	return Rect2()


func draw_room_alert_border(room_name: String, color: Color, pulse: float = 0.0) -> void:
	var room_rect := get_room_screen_rect(room_name)
	if room_rect.size == Vector2.ZERO:
		return
	var alpha := clampf(0.44 + pulse * 0.34, 0.18, 0.88)
	var alert_frame := 1 if color.r > color.b else 0
	draw_atlas_frame_sized(room_alert_texture, alert_frame, 4, room_rect, 64.0, Color(1.0, 1.0, 1.0, alpha * 0.45))
	draw_rect(room_rect.grow(screen_length(4.0)), Color(color.r, color.g, color.b, alpha), false, screen_stroke(5.0))
	draw_rect(room_rect.grow(screen_length(10.0)), Color(color.r, color.g, color.b, alpha * 0.28), false, screen_stroke(3.0))


func draw_containment_feedback() -> void:
	for hazard in hazards:
		if hazard["type"] != "breach":
			continue
		var room_name := String(hazard.get("room", ""))
		if room_name == "" or not is_room_isolated(room_name):
			continue
		var pulse := 0.45 + sin(float(Time.get_ticks_msec()) / 180.0) * 0.35
		draw_room_alert_border(room_name, Color8(101, 225, 147), pulse)
		var room_rect := get_room_screen_rect(room_name)
		if room_rect.size != Vector2.ZERO:
			draw_feedback_text("ISOLATED", room_rect.position + Vector2(room_rect.size.x * 0.5, max(24.0, screen_length(34.0))), 14, Color8(142, 238, 166), minf(170.0, room_rect.size.x))


func draw_hazards() -> void:
	for hazard in hazards:
		var center := world_to_screen(hazard_world_position(hazard))
		if hazard["type"] == "fire":
			var pulse := 0.5 + sin(float(Time.get_ticks_msec()) / 110.0) * 0.5
			draw_room_alert_border(String(hazard.get("room", "")), Color8(255, 94, 40), pulse)
			var fire_rect := Rect2(center - screen_vector(Vector2(24, 24)), screen_vector(Vector2(48, 48)))
			var fire_frame := int(Time.get_ticks_msec() / 110) % 12
			if not draw_atlas_frame(fire_texture, fire_frame, 12, fire_rect):
				draw_atlas_frame(hazard_texture, 0, 4, fire_rect)
			var smoke_frame := 8 + int(Time.get_ticks_msec() / 180) % 4
			var smoke_size := screen_vector(Vector2(58, 58))
			draw_atlas_frame(fire_texture, smoke_frame, 12, Rect2(center + screen_vector(Vector2(4, -16)) - smoke_size * 0.5, smoke_size), Color(1.0, 1.0, 1.0, 0.5))
			draw_circle(center, screen_length(13.0), Color8(255, 92, 32))
			draw_circle(center + screen_vector(Vector2(3, -3)), screen_length(7.0), Color8(255, 204, 72))
		elif hazard["type"] == "breach":
			var severity_key := String(hazard.get("severity", "hole"))
			var severity_color := get_breach_severity_color(severity_key)
			var blink := 0.5 + sin(float(Time.get_ticks_msec()) / 90.0) * 0.5
			draw_room_alert_border(String(hazard.get("room", "")), severity_color, blink)
			var color := Color8(106, 208, 255) if not hazard["sealed"] else Color8(231, 209, 82)
			var tile_size := screen_vector(Vector2(62, 62))
			var tile_rect := Rect2(center - tile_size * 0.5, tile_size)
			draw_atlas_frame(hull_breach_tile_texture, get_breach_tile_frame(hazard), 8, tile_rect)
			var breach_size := screen_vector(Vector2(76, 76))
			var breach_rect := Rect2(center - breach_size * 0.5, breach_size)
			var breach_frame := get_breach_draw_frame(hazard)
			if draw_atlas_frame_sized(hull_breach_state_texture, breach_frame, 6, breach_rect, HULL_BREACH_SOURCE_SIZE):
				draw_breach_clamps(hazard, center)
				if not bool(hazard["sealed"]):
					var fx_size := screen_vector(Vector2(44, 44))
					var fx_frame := int(Time.get_ticks_msec() / 160) % 2
					draw_atlas_frame(hull_breach_fx_texture, fx_frame, 8, Rect2(center - fx_size * 0.5, fx_size), Color(1.0, 1.0, 1.0, 0.82))
				if active_breach_id == int(hazard["id"]):
					var spark_size := screen_vector(Vector2(36, 36))
					var spark_frame := 4 + int(Time.get_ticks_msec() / 120) % 2
					draw_atlas_frame(hull_breach_fx_texture, spark_frame, 8, Rect2(center + screen_vector(Vector2(12, 8)) - spark_size * 0.5, spark_size))
				draw_feedback_text(get_breach_severity_label(severity_key).to_upper(), center + screen_vector(Vector2(0, 54)), 13, severity_color, 118.0)
				continue
			draw_rect(Rect2(center - screen_vector(Vector2(13, 13)), screen_vector(Vector2(26, 26))), color, false, screen_stroke(4.0))
			draw_line(center + screen_vector(Vector2(-10, 0)), center + screen_vector(Vector2(10, 0)), color, screen_stroke(2.0))
			draw_line(center + screen_vector(Vector2(0, -10)), center + screen_vector(Vector2(0, 10)), color, screen_stroke(2.0))


func draw_crew() -> void:
	for i in range(crew.size()):
		var member: Dictionary = crew[i]
		var pos: Vector2 = world_to_screen(Vector2(member["pos"]))
		var moving := i == active_crew and bool(member.get("moving", false))
		draw_ss14_style_character(pos, bool(member["down"]), moving, -1, Color.WHITE, String(member.get("role", "Engineer")))
		if i == active_crew:
			draw_arc(pos, screen_length(17.0), 0.0, TAU, 36, Color8(255, 255, 255), screen_stroke(2.5))
		if member["down"]:
			draw_line(pos + screen_vector(Vector2(-8, -8)), pos + screen_vector(Vector2(8, 8)), Color8(255, 80, 80), screen_stroke(2.0))
			draw_line(pos + screen_vector(Vector2(-8, 8)), pos + screen_vector(Vector2(8, -8)), Color8(255, 80, 80), screen_stroke(2.0))


func draw_remote_players() -> void:
	if game_mode != GAME_MODE_MULTIPLAYER:
		return
	for player_id in remote_players.keys():
		var player: Dictionary = remote_players[player_id]
		var pos := world_to_screen(Vector2(player.get("draw_pos", player["pos"])))
		var state := String(player.get("state", "idle"))
		var down := bool(player.get("down", false)) or state == "down"
		var moving := bool(player.get("moving", false)) or state == "move"
		var color := get_remote_player_draw_color(player)
		var frame := int(player.get("frame", get_character_animation_frame(state, moving)))
		draw_ss14_style_character(pos, down, moving, frame, Color(1.0, 1.0, 1.0, 0.95), String(player.get("role", "Engineer")))
		draw_arc(pos, screen_length(20.0), 0.0, TAU, 36, color, screen_stroke(2.5))
		var facing := Vector2(player.get("facing", Vector2.DOWN))
		if facing.length() > 0.01 and not down:
			var start := pos + screen_vector(facing.normalized() * 14.0)
			var end := pos + screen_vector(facing.normalized() * 23.0)
			draw_line(start, end, color, screen_stroke(2.5))
		if down:
			draw_line(pos + screen_vector(Vector2(-8, -8)), pos + screen_vector(Vector2(8, 8)), Color8(255, 80, 80), screen_stroke(2.0))
			draw_line(pos + screen_vector(Vector2(-8, 8)), pos + screen_vector(Vector2(8, -8)), Color8(255, 80, 80), screen_stroke(2.0))
		var label := String(player_id)
		var player_name := String(player.get("name", ""))
		if player_name != "" and player_name != player_id:
			label += " " + player_name
		draw_feedback_text(label, pos + screen_vector(Vector2(0, -38)), 13, color, 96.0)


func get_remote_player_draw_color(player: Dictionary) -> Color:
	var value = player.get("color", Color8(96, 202, 255))
	if typeof(value) == TYPE_COLOR:
		return Color(value)
	return Color8(96, 202, 255)


func draw_ss14_style_character(pos: Vector2, down: bool, moving: bool = false, frame_override: int = -1, modulate: Color = Color.WHITE, role: String = "Engineer") -> void:
	var state := "down" if down else ("move" if moving else "idle")
	var frame := frame_override if frame_override >= 0 else get_character_animation_frame(state, moving)
	frame = wrapi(frame, 0, 8)
	var role_sprite_row := get_role_sprite_row(role)
	var size := screen_vector(Vector2(56, 56))
	var rect := Rect2(pos - size * 0.5, size)
	var final_modulate := Color(0.62, 0.62, 0.66, modulate.a) if down else modulate
	if role_sprite_row >= 0 and crew_roles_texture != null:
		draw_atlas_frame(crew_roles_texture, role_sprite_row * 8 + frame, 8, rect, final_modulate)
		return
	if crew_texture != null:
		draw_atlas_frame(crew_texture, frame, 4, rect, final_modulate)
		return

	var suit := Color8(226, 151, 62)
	var dark := Color8(41, 46, 52)
	var skin := Color8(231, 180, 138)
	var hair := Color8(54, 38, 29)
	if down:
		suit = Color8(88, 88, 92)
		skin = Color8(120, 115, 112)
		hair = Color8(58, 58, 62)

	draw_circle(pos + screen_vector(Vector2(0, 8)), screen_length(11.0), Color(0, 0, 0, 0.28))
	draw_rect(Rect2(pos + screen_vector(Vector2(-7, 2)), screen_vector(Vector2(5, 10))), dark)
	draw_rect(Rect2(pos + screen_vector(Vector2(2, 2)), screen_vector(Vector2(5, 10))), dark)
	draw_rect(Rect2(pos + screen_vector(Vector2(-8, 10)), screen_vector(Vector2(7, 4))), Color8(26, 28, 31))
	draw_rect(Rect2(pos + screen_vector(Vector2(1, 10)), screen_vector(Vector2(7, 4))), Color8(26, 28, 31))

	draw_rect(Rect2(pos + screen_vector(Vector2(-8, -9)), screen_vector(Vector2(16, 16))), suit)
	draw_rect(Rect2(pos + screen_vector(Vector2(-6, -7)), screen_vector(Vector2(12, 5))), Color8(244, 190, 88))
	draw_rect(Rect2(pos + screen_vector(Vector2(-2, -8)), screen_vector(Vector2(4, 15))), Color8(52, 60, 68))
	draw_rect(Rect2(pos + screen_vector(Vector2(-12, -7)), screen_vector(Vector2(4, 13))), Color8(198, 114, 52))
	draw_rect(Rect2(pos + screen_vector(Vector2(8, -7)), screen_vector(Vector2(4, 13))), Color8(198, 114, 52))
	draw_rect(Rect2(pos + screen_vector(Vector2(-13, 3)), screen_vector(Vector2(5, 4))), skin)
	draw_rect(Rect2(pos + screen_vector(Vector2(8, 3)), screen_vector(Vector2(5, 4))), skin)

	draw_circle(pos + screen_vector(Vector2(0, -15)), screen_length(8.0), skin)
	draw_rect(Rect2(pos + screen_vector(Vector2(-7, -21)), screen_vector(Vector2(14, 7))), hair)
	draw_rect(Rect2(pos + screen_vector(Vector2(-5, -17)), screen_vector(Vector2(3, 3))), Color8(18, 22, 25))
	draw_rect(Rect2(pos + screen_vector(Vector2(3, -17)), screen_vector(Vector2(3, 3))), Color8(18, 22, 25))
	draw_rect(Rect2(pos + screen_vector(Vector2(-2, -12)), screen_vector(Vector2(4, 2))), Color8(132, 72, 60))
	draw_rect(Rect2(pos + screen_vector(Vector2(7, -4)), screen_vector(Vector2(4, 10))), Color8(78, 86, 94))


func get_system_world_position(sys_key: String) -> Vector2:
	if not systems.has(sys_key):
		return get_ship_world_rect().get_center()
	return cell_center(systems[sys_key]["grid"])


func draw_action_feedback() -> void:
	if heavy_breach_warning_timer > 0.0 and systems.has(heavy_breach_warning_sys_key):
		var warning_center := world_to_screen(get_system_world_position(heavy_breach_warning_sys_key))
		var ratio := 1.0 - clampf(heavy_breach_warning_timer / maxf(0.001, heavy_breach_warning_duration), 0.0, 1.0)
		var pulse := 0.45 + sin(float(Time.get_ticks_msec()) / 90.0) * 0.35
		draw_circle(warning_center, screen_length(40.0 + pulse * 12.0), Color(1.0, 0.22, 0.16, 0.12 + pulse * 0.18))
		draw_arc(warning_center, max(28.0, screen_length(34.0)), -PI * 0.5, -PI * 0.5 + TAU * ratio, 48, Color8(255, 92, 74), max(2.0, screen_stroke(3.0)))
		draw_feedback_icon(EVENT_ICON_WARNING, warning_center + screen_vector(Vector2(-34, -42)), max(22.0, screen_length(24.0)), 0.95)
		draw_feedback_text("BREACH WARNING", warning_center + screen_vector(Vector2(20, -58)), 16, Color8(255, 132, 104), 190.0)

	if reactor_boost_timer > 0.0 and systems.has("reactor"):
		var reactor_center := draw_cell_center(systems["reactor"]["grid"])
		var pulse := 0.5 + sin(float(Time.get_ticks_msec()) / 160.0) * 0.5
		draw_circle(reactor_center, screen_length(36.0 + pulse * 12.0), Color(0.2, 0.92, 0.72, 0.16 + pulse * 0.16))
		draw_circle(reactor_center, screen_length(24.0 + pulse * 8.0), Color(0.23, 0.58, 1.0, 0.13 + pulse * 0.16))
		draw_feedback_icon(EVENT_ICON_REACTOR, reactor_center + screen_vector(Vector2(-34, -46)), max(22.0, screen_length(24.0)), 0.95)
		draw_feedback_text("+" + str(get_active_reactor_boost_bonus()) + " ENERGY " + format_seconds(reactor_boost_timer), reactor_center + screen_vector(Vector2(18, -60)), 18, Color8(120, 242, 225), 190.0)

	if not current_task.is_empty() and active_crew < crew.size():
		var member: Dictionary = crew[active_crew]
		var ratio := clampf(float(current_task["progress"]) / max(0.001, float(current_task["duration"])), 0.0, 1.0)
		var actor_pos := world_to_screen(Vector2(member["pos"]))
		var target_pos := world_to_screen(Vector2(current_task["target_pos"]))
		var pct := str(int(ratio * 100.0)) + "%"
		draw_feedback_text(String(current_task["label"]) + " " + pct, actor_pos + screen_vector(Vector2(0, -66)), 17, Color8(242, 248, 255), 230.0)
		var progress_size := Vector2(max(54.0, screen_length(54.0)), max(54.0, screen_length(54.0)))
		var progress_frame := clampi(int(round(ratio * 7.0)), 0, 7)
		draw_atlas_frame_sized(action_progress_texture, progress_frame, 8, Rect2(target_pos - progress_size * 0.5, progress_size), 64.0, Color(1.0, 1.0, 1.0, 0.94))
		draw_progress_bar(target_pos + screen_vector(Vector2(0, -52)), ratio, max(88.0, screen_length(82.0)), Color8(98, 215, 255))
		draw_arc(target_pos, max(24.0, screen_length(24.0)), -PI * 0.5, -PI * 0.5 + TAU * ratio, 48, Color8(98, 215, 255), max(2.0, screen_stroke(3.0)))

	if active_breach_id != -1:
		var hazard := get_active_breach()
		if not hazard.is_empty():
			var center := world_to_screen(hazard_world_position(hazard))
			var stage := String(hazard.get("repair_stage", "align"))
			var label := ""
			var ratio := 0.0
			if stage == "align":
				ratio = clampf(float(hazard.get("align", 0.0)) / 100.0, 0.0, 1.0)
				label = "PATCH " + str(int(ratio * 100.0)) + "%"
			elif stage == "clamps":
				var locked := 0
				var clamps: Array = hazard.get("clamps", [])
				for clamp_set in clamps:
					if bool(clamp_set):
						locked += 1
				ratio = float(locked) / 4.0
				label = "CLAMPS " + str(locked) + "/4"
			else:
				ratio = clampf(float(hazard.get("weld", 0.0)) / 100.0, 0.0, 1.0)
				label = "WELDING " + str(int(ratio * 100.0)) + "%"
			if bool(hazard.get("needs_engineer", false)):
				ratio = 1.0
				label = "ENGINEER REQUIRED"
			if all_breach_clamps_set(hazard) and float(hazard.get("weld", 0.0)) <= 0.0:
				label = "READY TO WELD"
			var breach_progress_size := Vector2(max(58.0, screen_length(58.0)), max(58.0, screen_length(58.0)))
			var breach_progress_frame := clampi(int(round(ratio * 7.0)), 0, 7)
			draw_atlas_frame_sized(action_progress_texture, breach_progress_frame, 8, Rect2(center - breach_progress_size * 0.5, breach_progress_size), 64.0, Color(1.0, 1.0, 1.0, 0.9))
			draw_feedback_text(label, center + screen_vector(Vector2(0, -74)), 17, Color8(255, 231, 142), 210.0)
			draw_progress_bar(center + screen_vector(Vector2(0, -52)), ratio, max(92.0, screen_length(92.0)), Color8(255, 204, 82))


func draw_floating_events() -> void:
	for event in floating_events:
		var timer: float = float(event["timer"])
		var duration: float = maxf(0.001, float(event["duration"]))
		var age: float = duration - timer
		var alpha: float = clampf(minf(timer / 0.42, 1.0), 0.0, 1.0)
		var pos := Vector2(event["pos"])
		if bool(event.get("world", false)):
			pos = world_to_screen(pos)
		pos += Vector2(0.0, -24.0 - age * 34.0)
		var color: Color = event["color"]
		color.a *= alpha
		var icon_frame := int(event.get("icon", -1))
		if icon_frame >= 0:
			draw_feedback_icon(icon_frame, pos + Vector2(-54.0, -3.0), 25.0, alpha)
		draw_feedback_text(String(event["text"]), pos, 18, color, 230.0)


func draw_reward_popups() -> void:
	if reward_popup_events.is_empty():
		return
	var view_rect := get_play_view_rect()
	var popup_width: float = minf(520.0, view_rect.size.x - 48.0)
	for i in range(reward_popup_events.size()):
		var event: Dictionary = reward_popup_events[i]
		var timer: float = float(event["timer"])
		var alpha: float = clampf(minf(timer / 0.38, 1.0), 0.0, 1.0)
		var rect := Rect2(
			Vector2(view_rect.get_center().x - popup_width * 0.5, view_rect.position.y + 14.0 + float(i) * 72.0),
			Vector2(popup_width, 62.0)
		)
		draw_rect(rect, Color(0.07, 0.075, 0.055, 0.90 * alpha))
		draw_rect(rect, Color(0.95, 0.74, 0.28, 0.95 * alpha), false, screen_stroke(2.0))
		draw_feedback_icon(EVENT_ICON_CHECK, rect.position + Vector2(32.0, 31.0), 30.0, alpha)
		var title_color := Color8(255, 232, 160)
		title_color.a *= alpha
		draw_feedback_text(String(event.get("title", "Rewards")), rect.position + Vector2(68.0, 24.0), 17, title_color, popup_width - 92.0)
		var lines: Array = event.get("lines", [])
		var reward_text := "No reward" if lines.is_empty() else " | ".join(PackedStringArray(lines))
		var reward_color := Color8(238, 246, 255)
		reward_color.a *= alpha
		draw_feedback_text(reward_text, rect.position + Vector2(68.0, 48.0), 16, reward_color, popup_width - 92.0)


func get_toast_frame(icon_frame: int) -> int:
	if icon_frame == EVENT_ICON_WARNING or icon_frame == EVENT_ICON_DAMAGE or icon_frame == EVENT_ICON_ENEMY:
		return 1
	if icon_frame == EVENT_ICON_CHECK:
		return 2
	if icon_frame == EVENT_ICON_SHIELD or icon_frame == EVENT_ICON_REACTOR:
		return 3
	return 0


func draw_toasts() -> void:
	if toast_events.is_empty():
		return
	var view_rect := get_play_view_rect()
	var toast_width: float = minf(420.0, view_rect.size.x - 48.0)
	var y_offset := 16.0 if reward_popup_events.is_empty() else 92.0
	for i in range(toast_events.size()):
		var event: Dictionary = toast_events[i]
		var timer: float = float(event["timer"])
		var alpha: float = clampf(minf(timer / 0.38, 1.0), 0.0, 1.0)
		var icon_frame := int(event.get("icon", -1))
		var rect := Rect2(
			Vector2(view_rect.get_center().x - toast_width * 0.5, view_rect.position.y + y_offset + float(i) * 46.0),
			Vector2(toast_width, 40.0)
		)
		if not draw_toast_panel(get_toast_frame(icon_frame), rect, alpha):
			draw_rect(rect, Color(0.06, 0.07, 0.09, 0.82 * alpha))
			draw_rect(rect, Color(0.55, 0.65, 0.72, alpha), false, 1.0)
		if icon_frame >= 0:
			draw_feedback_icon(icon_frame, rect.position + Vector2(26, 20), 24.0, alpha)
		var color: Color = event["color"]
		color.a *= alpha
		draw_feedback_text(String(event["text"]), rect.get_center() + Vector2(10, -7), 18, color, toast_width - 78.0)


func get_enemy_sprite_rect() -> Rect2:
	var bounds: Rect2 = Rect2(ENEMY_RECT.position + Vector2(30, 44), Vector2(ENEMY_RECT.size.x - 60, ENEMY_RECT.size.y - 92))
	var source_size := Vector2(256.0, 160.0)
	var scale: float = min(bounds.size.x / source_size.x, bounds.size.y / source_size.y)
	var size: Vector2 = source_size * scale
	return Rect2(bounds.position + (bounds.size - size) * 0.5, size)


func draw_enemy() -> void:
	var r := ENEMY_RECT
	draw_rect(r, Color8(24, 27, 34))
	draw_rect(r, Color8(114, 124, 138), false, 2.0)
	for i in range(18):
		var sx: float = r.position.x + 26.0 + float((i * 73) % int(r.size.x - 52.0))
		var sy: float = r.position.y + 26.0 + float((i * 41) % int(r.size.y - 90.0))
		draw_circle(Vector2(sx, sy), 1.2, Color8(58, 70, 88))

	if not enemy_active and game_phase != "reward":
		var scan_y := r.position.y + 72.0 + float(Time.get_ticks_msec() % 1800) / 1800.0 * (r.size.y - 140.0)
		draw_line(Vector2(r.position.x + 38.0, scan_y), Vector2(r.end.x - 38.0, scan_y), Color8(70, 138, 170), 2.0)
		draw_rect(Rect2(r.position + Vector2(76, 82), Vector2(r.size.x - 152, r.size.y - 154)), Color8(35, 42, 52), false, 1.0)
		draw_circle(r.get_center(), 28.0, Color8(46, 72, 88))
		draw_arc(r.get_center(), 46.0, 0.0, TAU, 48, Color8(65, 113, 135), 2.0)
		draw_line(r.get_center() + Vector2(-54, 0), r.get_center() + Vector2(54, 0), Color8(65, 113, 135), 1.0)
		draw_line(r.get_center() + Vector2(0, -54), r.get_center() + Vector2(0, 54), Color8(65, 113, 135), 1.0)
		return

	var sprite_rect := get_enemy_sprite_rect()
	if enemy_texture != null:
		var modulate := Color.WHITE
		if game_phase == "reward":
			modulate = Color(0.55, 0.55, 0.58)
		if weapon_fire_flash > 0.0:
			modulate = Color(1.0, 0.72, 0.68)
		draw_texture_rect(enemy_texture, sprite_rect, false, modulate)
	else:
		var body := Rect2(r.position + Vector2(r.size.x * 0.17, r.size.y * 0.35), Vector2(r.size.x * 0.54, r.size.y * 0.22))
		draw_rect(body, Color8(142, 78, 68) if weapon_fire_flash > 0.0 else Color8(95, 64, 62))
		draw_rect(body.grow(-10), Color8(111, 73, 68))
		draw_polygon(
			PackedVector2Array([
				body.position + Vector2(body.size.x, -body.size.y * 0.12),
				body.position + Vector2(body.size.x + r.size.x * 0.18, body.size.y * 0.5),
				body.position + Vector2(body.size.x, body.size.y * 1.12)
			]),
			PackedColorArray([Color8(126, 78, 70), Color8(126, 78, 70), Color8(126, 78, 70)])
		)
	if weapon_fire_flash > 0.0:
		var hit_point := sprite_rect.position + Vector2(sprite_rect.size.x * 0.72, sprite_rect.size.y * 0.52)
		draw_line(get_player_weapon_muzzle(), hit_point, Color(1.0, 0.66, 0.28, weapon_fire_flash * 3.0), 4.0)
		draw_circle(hit_point, 18.0 + weapon_fire_flash * 24.0, Color(1.0, 0.45, 0.25, weapon_fire_flash))

	var bar_bg := Rect2(r.position + Vector2(28, r.size.y - 34), Vector2(r.size.x - 56, 14))
	draw_rect(bar_bg, Color8(42, 45, 52))
	var ratio := enemy_hull / enemy_hull_max
	draw_rect(Rect2(bar_bg.position, Vector2(bar_bg.size.x * ratio, bar_bg.size.y)), Color8(218, 84, 74))
	draw_rect(bar_bg, Color8(150, 160, 170), false, 1.0)


func run_smoke_checks() -> Dictionary:
	var old_audio_enabled := audio_enabled
	audio_enabled = false
	var failures := []
	var texture_checks := {
		"tiles_ship_32.png": tile_texture,
		"systems_ship_32.png": system_texture,
		"hazards_32.png": hazard_texture,
		"hull_breach_states_64.png": hull_breach_state_texture,
		"hull_breach_fx_32.png": hull_breach_fx_texture,
		"hull_breach_tiles_32.png": hull_breach_tile_texture,
		"hull_breach_clamps_32.png": hull_breach_clamp_texture,
		"hull_breach_ui_32.png": hull_breach_ui_texture,
		"doors_airlocks_32.png": door_texture,
		"crew_engineer_32.png": crew_texture,
		"crew_roles_32.png": crew_roles_texture,
		"enemy_raider_256x160.png": enemy_texture,
		"event_feedback_icons_32.png": event_feedback_texture,
		"toast_panels_160x40.png": toast_panel_texture,
		"hud_widgets_32.png": hud_widget_texture,
		"action_progress_ui.png": action_progress_texture,
		"debug_log_ui.png": debug_log_texture,
		"weapon_shield_fx_32.png": weapon_shield_fx_texture,
		"fire_set_32.png": fire_texture,
		"system_damage_32.png": system_damage_texture,
		"room_alert_overlays_64.png": room_alert_texture,
		"room_props_64.png": room_prop_texture_64,
		"room_props_96.png": room_prop_texture_96,
		"workshop_machines_64.png": workshop_machine_texture,
		"resource_crafting_icons_32.png": resource_crafting_icon_texture,
		"inventory_items_32.png": inventory_items_texture,
		"inventory_ui_32.png": inventory_ui_texture,
		"galaxy_map_nodes_32.png": galaxy_map_nodes_texture,
		"galaxy_map_factions_32.png": galaxy_map_factions_texture,
		"galaxy_map_ui_32.png": galaxy_map_ui_texture,
		"galaxy_map_background.png": galaxy_map_background_texture
	}
	for texture_name in texture_checks.keys():
		if texture_checks[texture_name] == null:
			failures.append("Missing graphic texture: " + String(texture_name))
	var viewport_rect := Rect2(Vector2.ZERO, get_viewport_rect().size)
	var hud_rect := get_hud_rect()
	if hud_rect.position.x < viewport_rect.position.x or hud_rect.position.y < viewport_rect.position.y or hud_rect.end.x > viewport_rect.end.x or hud_rect.end.y > viewport_rect.end.y:
		failures.append("HUD panel rect can overflow the viewport.")
	if hud_panel == null:
		failures.append("HUD panel was not created.")
	elif hud_panel.visible or hud_panel.mouse_filter != Control.MOUSE_FILTER_IGNORE:
		failures.append("Legacy right HUD panel should be hidden and non-blocking.")
	if version_label == null:
		failures.append("Version label was not created.")
	elif version_label.text != "v" + BUILD_VERSION:
		failures.append("Version label does not show the build version.")
	elif version_label.position.x > 16.0 or version_label.position.y < get_viewport_rect().size.y - 40.0:
		failures.append("Version label is not anchored near the bottom-left corner.")
	for music_key in ["peace", "battle", "win"]:
		if not music_tracks.has(music_key):
			failures.append("Missing music track: " + music_key)
		else:
			var track: AudioStreamWAV = music_tracks[music_key]
			if track.loop_end <= 0:
				failures.append("Music track has no loop end: " + music_key)
	for sound_key in SFX_PATHS.keys():
		if not sound_players.has(sound_key):
			failures.append("Missing SFX player: " + String(sound_key))
	var basic_audio_sfx := {
		"inventory_open": "res://assets/audio/sfx/inventory_open.wav",
		"inventory_close": "res://assets/audio/sfx/inventory_close.wav",
		"inventory_slot_select": "res://assets/audio/sfx/inventory_slot_select.wav",
		"inventory_invalid": "res://assets/audio/sfx/inventory_invalid.wav",
		"item_pickup": "res://assets/audio/sfx/item_pickup.wav",
		"item_transfer": "res://assets/audio/sfx/item_transfer.wav",
		"ship_storage_update": "res://assets/audio/sfx/ship_storage_update.wav",
		"scrap_processor_start": "res://assets/audio/sfx/scrap_processor_start.wav",
		"scrap_processor_loop": "res://assets/audio/sfx/scrap_processor_loop.ogg",
		"scrap_processor_done": "res://assets/audio/sfx/scrap_processor_done.wav",
		"crafting_open": "res://assets/audio/sfx/crafting_open.wav",
		"crafting_success": "res://assets/audio/sfx/crafting_success.wav",
		"upgrade_installed": "res://assets/audio/sfx/upgrade_installed.wav"
	}
	for sound_key in basic_audio_sfx.keys():
		var audio_path := String(basic_audio_sfx[sound_key])
		if not SFX_PATHS.has(sound_key):
			failures.append("Basic audio SFX is not registered: " + String(sound_key))
		if not FileAccess.file_exists(audio_path):
			failures.append("Missing basic audio file: " + audio_path)
		elif load_audio_track(audio_path, LOOPING_SFX_KEYS.has(sound_key)) == null:
			failures.append("Basic audio file is not importable: " + audio_path)
	var galaxy_audio_sfx := {
		"galaxy_map_open": "res://assets/audio/sfx/galaxy_map_open.wav",
		"galaxy_map_close": "res://assets/audio/sfx/galaxy_map_close.wav",
		"galaxy_node_hover": "res://assets/audio/sfx/galaxy_node_hover.wav",
		"galaxy_node_select": "res://assets/audio/sfx/galaxy_node_select.wav",
		"galaxy_jump_start": "res://assets/audio/sfx/galaxy_jump_start.wav",
		"galaxy_jump_arrive": "res://assets/audio/sfx/galaxy_jump_arrive.wav",
		"story_popup_open": "res://assets/audio/sfx/story_popup_open.wav",
		"warning_incoming_enemy": "res://assets/audio/sfx/warning_incoming_enemy.wav",
		"reward_popup": "res://assets/audio/sfx/reward_popup.wav",
		"sector_cleared": "res://assets/audio/sfx/sector_cleared.wav",
		"boss_node_reveal": "res://assets/audio/sfx/boss_node_reveal.wav",
		"boss_warning": "res://assets/audio/sfx/boss_warning.wav",
		"faction_checkpoint": "res://assets/audio/sfx/faction_checkpoint.wav",
		"anomaly_pulse": "res://assets/audio/sfx/anomaly_pulse.wav",
		"shop_open": "res://assets/audio/sfx/shop_open.wav",
		"distress_signal": "res://assets/audio/sfx/distress_signal.wav"
	}
	for sound_key in galaxy_audio_sfx.keys():
		var audio_path := String(galaxy_audio_sfx[sound_key])
		if not SFX_PATHS.has(sound_key):
			failures.append("Galaxy audio SFX is not registered: " + String(sound_key))
		if not FileAccess.file_exists(audio_path):
			failures.append("Missing galaxy audio file: " + audio_path)
		elif load_audio_track(audio_path, false) == null:
			failures.append("Galaxy audio file is not importable: " + audio_path)
	if sound_players.has("scrap_processor_loop"):
		var loop_player: AudioStreamPlayer = sound_players["scrap_processor_loop"]
		if loop_player.stream is AudioStreamOggVorbis:
			var ogg_loop: AudioStreamOggVorbis = loop_player.stream
			if not ogg_loop.loop:
				failures.append("Scrap Processor loop OGG is not configured to loop.")
		else:
			failures.append("Scrap Processor loop should be an OGG Vorbis stream.")
	if music_player == null or music_player.stream == null:
		failures.append("Music player did not start.")
	elif current_music_key != "peace":
		failures.append("Standby should start peace music, not " + current_music_key + ".")
	if music_volume_percent != 0:
		failures.append("Music should default to 0%.")
	if sfx_volume_percent != 0:
		failures.append("SFX should default to 0%.")
	if sfx_volume_slider == null or sfx_volume_label == null or sfx_mute_button == null:
		failures.append("SFX volume controls are missing.")
	elif not String(sfx_volume_label.text).contains("0%"):
		failures.append("SFX volume label does not show the 0% default.")
	if pause_button != null:
		failures.append("Main HUD should not create a Pause button; ESC opens the pause menu.")
	if pause_panel != null:
		if music_volume_slider == null or not pause_panel.is_ancestor_of(music_volume_slider):
			failures.append("Music controls should live in the ESC pause menu.")
		if sfx_volume_slider == null or not pause_panel.is_ancestor_of(sfx_volume_slider):
			failures.append("SFX controls should live in the ESC pause menu.")
	if not sound_players.is_empty():
		var expected_sfx_db := -80.0
		var first_sfx: AudioStreamPlayer = sound_players.values()[0]
		if absf(first_sfx.volume_db - expected_sfx_db) > 0.01:
			failures.append("SFX player volume is not set to the 0% default.")
	if game_mode != GAME_MODE_MENU:
		failures.append("Game should boot into the mode selection screen.")
	if start_overlay == null or not start_overlay.visible:
		failures.append("Start mode screen should be visible at boot.")
	if start_singleplayer_button == null or start_multiplayer_button == null:
		failures.append("Start mode buttons are missing.")
	if character_buttons.size() != character_options.size():
		failures.append("Character selection buttons are missing.")
	if selected_character_id != CHARACTER_ENGINEER or String(crew[active_crew].get("role", "")) != "Engineer":
		failures.append("Default character should be the Engineer.")
	select_character(CHARACTER_MEDICAL_DOCTOR)
	if String(crew[active_crew].get("role", "")) != "Medical Doctor" or get_task_efficiency("heal_crew", 0) <= 1.0:
		failures.append("Medical Doctor selection did not apply the healing bonus.")
	select_character(CHARACTER_SECURITY_OFFICER)
	if String(crew[active_crew].get("role", "")) != "Security Officer" or get_task_efficiency("extinguish_fire", 0) <= 1.0:
		failures.append("Security Officer selection did not apply the fire response bonus.")
	select_character(CHARACTER_PILOT)
	if String(crew[active_crew].get("role", "")) != "Pilot" or get_task_efficiency("operate_pilot", 0) <= 1.0:
		failures.append("Pilot selection did not apply the pilot bonus.")
	select_character(CHARACTER_QUARTERMASTER)
	if String(crew[active_crew].get("role", "")) != "Quartermaster" or get_combat_reward_scrap() <= 18:
		failures.append("Quartermaster selection did not apply the salvage bonus.")
	select_character(CHARACTER_ENGINEER)
	if get_task_efficiency("repair_breach", 0) <= 1.0 or get_combat_reward_scrap() != 18:
		failures.append("Engineer selection did not restore the repair-focused baseline.")
	if multiplayer_row != null and multiplayer_row.visible:
		failures.append("Multiplayer UI should be hidden on the mode selection screen.")
	if multiplayer_socket != null or multiplayer_enabled or multiplayer_connected:
		failures.append("Multiplayer should start disconnected.")
	if multiplayer_url != MULTIPLAYER_DEFAULT_URL:
		failures.append("Multiplayer URL does not use the local default.")
	if multiplayer_url_edit == null or multiplayer_connect_button == null or multiplayer_status_label == null:
		failures.append("Multiplayer controls are missing.")
	else:
		if multiplayer_url_edit.text != MULTIPLAYER_DEFAULT_URL:
			failures.append("Multiplayer URL field does not show the local WebSocket default.")
		if multiplayer_connect_button.text != "Connect":
			failures.append("Multiplayer button should start as Connect.")
	select_singleplayer_mode()
	if game_mode != GAME_MODE_SINGLEPLAYER:
		failures.append("Singleplayer button did not enter singleplayer mode.")
	if String(crew[active_crew].get("role", "")) != "Engineer":
		failures.append("Singleplayer did not keep the selected character.")
	if start_overlay != null and start_overlay.visible:
		failures.append("Start mode screen should hide after choosing singleplayer.")
	if multiplayer_socket != null or multiplayer_enabled or multiplayer_connected:
		failures.append("Singleplayer should not open a WebSocket.")
	if multiplayer_row != null and multiplayer_row.visible:
		failures.append("Singleplayer should not show the multiplayer UI.")
	if not remote_players.is_empty():
		failures.append("Singleplayer should not keep remote players.")
	var reward_saved_phase := game_phase
	var reward_saved_enemy_active := enemy_active
	var reward_saved_enemy_variant := enemy_variant
	var reward_saved_storage_crates: Array = storage_crates.duplicate(true)
	var reward_saved_popups: Array = reward_popup_events.duplicate(true)
	setup_storage_crates()
	reward_popup_events.clear()
	enemy_variant = "standard"
	win_combat()
	var standard_reward_stored: int = storage_crates_count_item("scrap")
	if reward_popup_events.is_empty() or not String(reward_popup_events.back().get("title", "")).contains("Enemy defeated"):
		failures.append("Combat win should show a reward popup.")
	setup_storage_crates()
	enemy_variant = "heavy"
	win_combat()
	var heavy_reward_stored: int = storage_crates_count_item("scrap")
	if standard_reward_stored != get_combat_reward_scrap("standard"):
		failures.append("Standard combat reward should be stored in Tech Storage crates.")
	if heavy_reward_stored <= standard_reward_stored:
		failures.append("Heavy enemies should store more Scrap in Tech Storage than standard enemies.")
	game_phase = reward_saved_phase
	enemy_active = reward_saved_enemy_active
	enemy_variant = reward_saved_enemy_variant
	storage_crates = reward_saved_storage_crates
	reward_popup_events = reward_saved_popups
	if inventory_create_empty().size() != INVENTORY_SLOT_COUNT:
		failures.append("Inventory model should create exactly 12 slots.")
	if not item_definitions.has("scrap") or not item_definitions.has("metal"):
		failures.append("Scrap and Metal item definitions are missing.")
	if inventory_count_item("scrap") != 3:
		failures.append("The selected character should start with 3 Scrap in inventory.")
	var inventory_saved_actor: Dictionary = crew[active_crew].duplicate(true)
	var inventory_saved_storage: Dictionary = ship_storage.duplicate(true)
	var inventory_saved_storage_crates: Array = storage_crates.duplicate(true)
	var inventory_saved_processor_input: Dictionary = scrap_processor_input.duplicate(true)
	var inventory_saved_processor_output: Dictionary = scrap_processor_output.duplicate(true)
	var inventory_saved_crafting_input: Dictionary = crafting_table_input.duplicate(true)
	var inventory_saved_popup_positions: Dictionary = popup_window_manager.saved_positions.duplicate(true)
	var inventory_saved_popup_flash_timers: Dictionary = inventory_target_popup_flash_timers.duplicate(true)
	var inventory_test_actor: Dictionary = crew[active_crew].duplicate(true)
	inventory_test_actor["inventory"] = inventory_create_empty()
	crew[active_crew] = inventory_test_actor
	ship_storage = {"scrap": 0, "metal": 0}
	scrap_processor_input = create_scrap_processor_input_storage()
	scrap_processor_output = create_scrap_processor_output_storage()
	crafting_table_input = create_crafting_table_input_storage()
	if not inventory_add_item("scrap", 5) or inventory_count_item("scrap") != 5:
		failures.append("Inventory add/count did not add Scrap.")
	if inventory_find_slot("scrap") == -1:
		failures.append("Inventory find slot did not find Scrap.")
	if not inventory_add_item("scrap", 4) or inventory_count_item("scrap") != 9:
		failures.append("Inventory did not stack Scrap.")
	if not inventory_remove_item("scrap", 3) or inventory_count_item("scrap") != 6:
		failures.append("Inventory remove did not subtract Scrap.")
	if inventory_add_item("unknown_item", 1) or inventory_remove_item("unknown_item", 1) or inventory_count_item("unknown_item") != 0:
		failures.append("Inventory helpers should ignore invalid item IDs safely.")
	if not inventory_has_space("metal", 12):
		failures.append("Inventory should report space for Metal in empty slots.")
	if not ship_storage_add("scrap", 3) or ship_storage_count("scrap") != 3:
		failures.append("Ship Storage add/count did not add Scrap.")
	if not ship_storage_remove("scrap", 2) or ship_storage_count("scrap") != 1:
		failures.append("Ship Storage remove did not subtract Scrap.")
	if ship_storage_remove("scrap", 2):
		failures.append("Ship Storage allowed removing more Scrap than available.")
	if storage_crates.size() != STORAGE_CRATE_COUNT:
		failures.append("Tech Storage should create exactly 3 storage crates.")
	for crate_index in range(STORAGE_CRATE_COUNT):
		if storage_crate_get_inventory(crate_index).size() != STORAGE_CRATE_SLOT_COUNT:
			failures.append("Each Tech Storage crate should expose 24 slots.")
			break
	setup_storage_crates()
	if not storage_crate_add_item(0, "scrap", 5) or storage_crate_count_item(0, "scrap") != 5 or storage_crates_count_item("scrap") != 5:
		failures.append("Tech Storage crate add/count did not add Scrap.")
	if not storage_crate_remove_from_slot(0, 0, 2) or storage_crate_count_item(0, "scrap") != 3:
		failures.append("Tech Storage crate remove did not subtract Scrap.")
	inventory_test_actor = crew[active_crew].duplicate(true)
	inventory_test_actor["inventory"] = inventory_create_starting()
	crew[active_crew] = inventory_test_actor
	var scrap_drag_source := {"type": "character", "index": 0}
	start_inventory_drag(scrap_drag_source)
	if inventory_drag_preview == null or not inventory_drag_preview.visible:
		failures.append("Inventory drag preview did not appear while holding Scrap.")
	elif inventory_drag_preview.modulate.a >= 0.8:
		failures.append("Inventory drag preview should be semi-transparent.")
	if inventory_drag_preview_amount_label == null or inventory_drag_preview_amount_label.text != "3":
		failures.append("Inventory drag preview does not show the dragged Scrap stack amount.")
	if not inventory_transfer_stack(scrap_drag_source, {"type": DEVICE_SCRAP_PROCESSOR_INPUT, "item_id": "scrap"}):
		failures.append("Inventory drag transfer did not move Scrap into the Recycler.")
	if inventory_drag_preview != null and inventory_drag_preview.visible:
		failures.append("Inventory drag preview did not hide after dropping Scrap.")
	if inventory_count_item("scrap") != 0 or device_storage_count(DEVICE_SCRAP_PROCESSOR_INPUT_1, "scrap") != 3:
		failures.append("Recycler did not receive the starting Scrap stack from inventory.")
	device_storage_set(DEVICE_SCRAP_PROCESSOR_OUTPUT_1, "metal", FIRE_INSULATION_METAL_COST)
	if not inventory_transfer_stack({"type": DEVICE_SCRAP_PROCESSOR_OUTPUT_1, "item_id": "metal"}, {"type": DEVICE_CRAFTING_TABLE_INPUT, "item_id": "metal"}):
		failures.append("Inventory drag transfer did not move processed Metal into the Upgrade device.")
	if device_storage_count(DEVICE_SCRAP_PROCESSOR_OUTPUT_1, "metal") != 0 or device_storage_count(DEVICE_CRAFTING_TABLE_INPUT, "metal") != FIRE_INSULATION_METAL_COST:
		failures.append("Upgrade device did not receive processed Metal from the Recycler.")
	inventory_test_actor = crew[active_crew].duplicate(true)
	inventory_test_actor["inventory"] = inventory_create_empty()
	crew[active_crew] = inventory_test_actor
	scrap_processor_input = create_scrap_processor_input_storage()
	scrap_processor_output = create_scrap_processor_output_storage(2, 0)
	crafting_table_input = create_crafting_table_input_storage()
	close_inventory_menu()
	if scrap_processor_menu:
		scrap_processor_menu.visible = true
	if crafting_table_menu:
		crafting_table_menu.visible = false
	handle_inventory_source_double_click({"type": DEVICE_SCRAP_PROCESSOR_OUTPUT_1, "item_id": "metal"})
	if inventory_count_item("metal") != 2 or device_storage_count(DEVICE_SCRAP_PROCESSOR_OUTPUT_1, "metal") != 0:
		failures.append("Double-clicking a device item should pull it into character inventory even when inventory is closed.")
	inventory_test_actor = crew[active_crew].duplicate(true)
	inventory_test_actor["inventory"] = inventory_create_starting()
	crew[active_crew] = inventory_test_actor
	scrap_processor_input = create_scrap_processor_input_storage()
	scrap_processor_output = create_scrap_processor_output_storage()
	crafting_table_input = create_crafting_table_input_storage()
	open_inventory_menu()
	if scrap_processor_menu:
		scrap_processor_menu.visible = true
	if crafting_table_menu:
		crafting_table_menu.visible = false
	handle_inventory_source_double_click({"type": "character", "index": 0})
	if inventory_count_item("scrap") != 0 or device_storage_count(DEVICE_SCRAP_PROCESSOR_INPUT_1, "scrap") != 3:
		failures.append("Double-clicking character inventory should transfer into the single open device inventory.")
	inventory_test_actor = crew[active_crew].duplicate(true)
	inventory_test_actor["inventory"] = inventory_create_empty()
	crew[active_crew] = inventory_test_actor
	inventory_add_item("metal", 1)
	scrap_processor_input = create_scrap_processor_input_storage()
	crafting_table_input = create_crafting_table_input_storage()
	if scrap_processor_menu:
		scrap_processor_menu.visible = false
	if crafting_table_menu:
		crafting_table_menu.visible = false
	handle_inventory_source_double_click({"type": "character", "index": 0})
	if inventory_count_item("metal") != 1 or crafting_table_total_input_metal() != 0:
		failures.append("Double-clicking character inventory with no other open inventory should not transfer anything.")
	inventory_test_actor = crew[active_crew].duplicate(true)
	inventory_test_actor["inventory"] = inventory_create_empty()
	crew[active_crew] = inventory_test_actor
	inventory_add_item("metal", 3)
	inventory_target_popup_flash_timers.clear()
	if scrap_processor_menu:
		scrap_processor_menu.visible = true
	if crafting_table_menu:
		crafting_table_menu.visible = true
	handle_inventory_source_double_click({"type": "character", "index": 0})
	if inventory_count_item("metal") != 3 or crafting_table_total_input_metal() != 0:
		failures.append("Double-clicking character inventory with multiple open target inventories should not transfer anything.")
	if not inventory_target_popup_flash_timers.has(POPUP_SCRAP_PROCESSOR) or not inventory_target_popup_flash_timers.has(POPUP_CRAFTING_TABLE):
		failures.append("Multiple open target inventories should flash their popup borders on blocked double-click transfer.")
	if scrap_processor_menu:
		scrap_processor_menu.visible = false
	if crafting_table_menu:
		crafting_table_menu.visible = false
	if storage_crate_menu:
		storage_crate_menu.visible = false
	close_inventory_menu()
	inventory_test_actor = crew[active_crew].duplicate(true)
	inventory_test_actor["inventory"] = inventory_create_empty()
	inventory_test_actor["pos"] = get_storage_crate_world_position(0)
	crew[active_crew] = inventory_test_actor
	setup_storage_crates()
	storage_crate_add_item(0, "scrap", 4)
	if not open_storage_crate_menu(0) or not storage_crate_menu_is_open():
		failures.append("Tech Storage crate interaction did not open the popup.")
	if storage_crate_slot_buttons.size() != STORAGE_CRATE_SLOT_COUNT:
		failures.append("Tech Storage popup should show 24 inventory slots.")
	handle_inventory_source_double_click({"type": "storage_crate", "crate_index": 0, "index": 0})
	if inventory_count_item("scrap") != 4 or storage_crate_count_item(0, "scrap") != 0:
		failures.append("Double-clicking a Tech Storage item should pull it into character inventory.")
	inventory_test_actor = crew[active_crew].duplicate(true)
	inventory_test_actor["inventory"] = inventory_create_starting()
	crew[active_crew] = inventory_test_actor
	setup_storage_crates()
	if not inventory_transfer_stack({"type": "character", "index": 0}, {"type": "storage_crate", "crate_index": 1, "index": 0}):
		failures.append("Inventory transfer did not move Scrap into a Tech Storage crate.")
	if inventory_count_item("scrap") != 0 or storage_crate_count_item(1, "scrap") != 3:
		failures.append("Tech Storage crate did not receive Scrap from character inventory.")
	close_storage_crate_menu()
	inventory_test_actor = crew[active_crew].duplicate(true)
	inventory_test_actor["inventory"] = inventory_create_empty()
	crew[active_crew] = inventory_test_actor
	update_inventory_menu_ui()
	if inventory_menu == null or inventory_grid == null:
		failures.append("Inventory menu UI was not created.")
	else:
		toggle_inventory_menu()
		if not inventory_menu_is_open():
			failures.append("Tab inventory toggle did not open the menu.")
		if inventory_slot_buttons.size() != INVENTORY_SLOT_COUNT:
			failures.append("Inventory menu should show 12 character slots.")
		if not inventory_storage_labels.has("scrap") or not inventory_storage_labels.has("metal"):
			failures.append("Inventory menu does not show Ship Storage resources.")
		if not inventory_device_slots.has(DEVICE_SCRAP_PROCESSOR_INPUT_1) or not inventory_device_slots.has(DEVICE_SCRAP_PROCESSOR_INPUT_2) or not inventory_device_slots.has(DEVICE_SCRAP_PROCESSOR_OUTPUT_1) or not inventory_device_slots.has(DEVICE_SCRAP_PROCESSOR_OUTPUT_2) or not inventory_device_slots.has(DEVICE_CRAFTING_TABLE_INPUT_1) or not inventory_device_slots.has(DEVICE_CRAFTING_TABLE_INPUT_2):
			failures.append("Inventory menu does not show Recycler and Upgrade device slots.")
		var remembered_inventory_position := Vector2(123.0, 84.0)
		popup_window_manager.saved_positions[POPUP_INVENTORY] = remembered_inventory_position
		update_inventory_menu_layout()
		var expected_inventory_position := clamp_popup_position(remembered_inventory_position, inventory_menu.size)
		if inventory_menu.position != expected_inventory_position:
			failures.append("Inventory popup did not use the remembered movable window position.")
		close_inventory_menu()
		open_inventory_menu()
		if inventory_menu.position != expected_inventory_position:
			failures.append("Inventory popup did not remember its position after reopening.")
		_on_inventory_slot_pressed(0)
		if inventory_selected_slot != -1:
			failures.append("Empty inventory slot should not remain selected.")
		inventory_add_item("metal", 1)
		update_inventory_menu_ui()
		if not String(inventory_slot_buttons[0].tooltip_text).contains("Processed crafting material"):
			failures.append("Occupied inventory slot does not expose the item tooltip text.")
		_on_inventory_slot_pressed(0)
		if inventory_selected_slot != 0:
			failures.append("Clicking an occupied inventory slot did not select it.")
		clear_inventory_selection()
		if inventory_selected_slot != -1:
			failures.append("Clicking empty inventory space did not clear selection.")
		toggle_inventory_menu()
		if inventory_menu_is_open():
			failures.append("Tab inventory toggle did not close the menu.")
	crew[active_crew] = inventory_saved_actor
	ship_storage = inventory_saved_storage
	storage_crates = inventory_saved_storage_crates
	scrap_processor_input = inventory_saved_processor_input
	scrap_processor_output = inventory_saved_processor_output
	crafting_table_input = inventory_saved_crafting_input
	popup_window_manager.saved_positions = inventory_saved_popup_positions
	inventory_target_popup_flash_timers = inventory_saved_popup_flash_timers
	update_inventory_target_popup_flash_styles()
	inventory_selected_slot = -1
	if not systems.has("scrap_processor"):
		failures.append("Scrap Processor system is missing.")
	elif String(systems["scrap_processor"].get("room", "")) != "Tech":
		failures.append("Scrap Processor should be placed in the Tech room.")
	if scrap_processor_menu == null or scrap_processor_button == null or scrap_processor_progress_bar == null:
		failures.append("Scrap Processor popup UI was not created.")
	else:
		var scrap_saved_actor: Dictionary = crew[active_crew].duplicate(true)
		var scrap_saved_storage: Dictionary = ship_storage.duplicate(true)
		var scrap_saved_processor_input: Dictionary = scrap_processor_input.duplicate(true)
		var scrap_saved_processor_output: Dictionary = scrap_processor_output.duplicate(true)
		var scrap_saved_processor_enabled := scrap_processor_enabled
		var scrap_saved_processing_active := scrap_processing_active
		var scrap_saved_processing_progress := scrap_processing_progress
		var scrap_saved_task: Dictionary = current_task.duplicate(true)
		var scrap_test_actor: Dictionary = crew[active_crew].duplicate(true)
		scrap_test_actor["pos"] = get_system_world_position("scrap_processor")
		crew[active_crew] = scrap_test_actor
		use_system("scrap_processor")
		if not scrap_processor_menu_is_open():
			failures.append("Scrap Processor interaction did not open the popup.")
		if scrap_processor_inventory_slots.size() != 4 or not scrap_processor_inventory_slots.has(DEVICE_SCRAP_PROCESSOR_INPUT_1) or not scrap_processor_inventory_slots.has(DEVICE_SCRAP_PROCESSOR_INPUT_2) or not scrap_processor_inventory_slots.has(DEVICE_SCRAP_PROCESSOR_OUTPUT_1) or not scrap_processor_inventory_slots.has(DEVICE_SCRAP_PROCESSOR_OUTPUT_2):
			failures.append("Scrap Processor popup should expose exactly 2 input and 2 output inventory slots.")
		elif not (scrap_processor_inventory_slots[DEVICE_SCRAP_PROCESSOR_INPUT_1] is Button) or not (scrap_processor_inventory_slots[DEVICE_SCRAP_PROCESSOR_INPUT_2] is Button) or not (scrap_processor_inventory_slots[DEVICE_SCRAP_PROCESSOR_OUTPUT_1] is Button) or not (scrap_processor_inventory_slots[DEVICE_SCRAP_PROCESSOR_OUTPUT_2] is Button):
			failures.append("Scrap Processor inventory slots should use the same button slot feature as character inventory.")
		ship_storage = {"scrap": 0, "metal": 0}
		scrap_processor_input = create_scrap_processor_input_storage()
		scrap_processor_output = create_scrap_processor_output_storage()
		scrap_processor_enabled = true
		scrap_processing_active = false
		scrap_processing_progress = 0.0
		update_scrap_processor_menu_ui()
		if scrap_processor_button.disabled:
			failures.append("Scrap Processor power button should remain usable with empty input.")
		if String(scrap_processor_button.text) != "Turn Off":
			failures.append("Scrap Processor should be on by default.")
		if scrap_processor_status_label == null or not String(scrap_processor_status_label.text).contains("waiting for scrap"):
			failures.append("Scrap Processor default-on idle state should wait for input scrap.")
		toggle_scrap_processor_power()
		if scrap_processor_enabled or scrap_processing_active:
			failures.append("Scrap Processor power button should turn the machine off.")
		toggle_scrap_processor_power()
		if not scrap_processor_enabled or scrap_processing_active:
			failures.append("Scrap Processor should turn on even without loaded scrap.")
		scrap_processor_input = create_scrap_processor_input_storage(2, 1)
		scrap_processor_output = create_scrap_processor_output_storage()
		scrap_processing_active = false
		scrap_processing_progress = 0.0
		update_scrap_processor_menu_ui()
		if not scrap_processor_inventory_labels.has(DEVICE_SCRAP_PROCESSOR_INPUT_1) or String((scrap_processor_inventory_labels[DEVICE_SCRAP_PROCESSOR_INPUT_1] as Label).text) != "2":
			failures.append("Scrap Processor first input slot does not show the input stack amount.")
		if not scrap_processor_inventory_labels.has(DEVICE_SCRAP_PROCESSOR_INPUT_2) or String((scrap_processor_inventory_labels[DEVICE_SCRAP_PROCESSOR_INPUT_2] as Label).text) != "1":
			failures.append("Scrap Processor second input slot does not show the input stack amount.")
		update_scrap_processing(0.01)
		if not scrap_processing_active or scrap_processor_total_input_scrap() != 3 or scrap_processor_total_output_metal() != 0:
			failures.append("Scrap Processor should auto-start processing while turned on without consuming scrap immediately.")
		toggle_scrap_processor_power()
		if scrap_processor_enabled or scrap_processing_active:
			failures.append("Scrap Processor button should turn the machine off while running.")
		toggle_scrap_processor_power()
		close_scrap_processor_menu()
		update_scrap_processing(scrap_processing_duration + 0.1)
		if not scrap_processing_active or scrap_processing_progress != 0.0 or scrap_processor_total_input_scrap() != 2 or scrap_processor_total_output_metal() != 1:
			failures.append("Scrap Processor did not continue after processing the first scrap.")
		update_scrap_processing(scrap_processing_duration + 0.1)
		if not scrap_processing_active or scrap_processing_progress != 0.0 or scrap_processor_total_input_scrap() != 1 or scrap_processor_total_output_metal() != 2:
			failures.append("Scrap Processor did not continue from the second input slot.")
		update_scrap_processing(scrap_processing_duration + 0.1)
		if not scrap_processor_enabled or scrap_processing_active or scrap_processing_progress != 0.0 or scrap_processor_total_input_scrap() != 0 or scrap_processor_total_output_metal() != 3:
			failures.append("Scrap Processor did not auto-process until input scrap was empty while staying on.")
		var metal_before_pull: int = inventory_count_item("metal")
		inventory_drag_payload = {"type": DEVICE_SCRAP_PROCESSOR_OUTPUT_1, "item_id": "metal"}
		complete_inventory_drag(Vector2(-9999.0, -9999.0))
		if inventory_count_item("metal") != metal_before_pull + 3 or device_storage_count(DEVICE_SCRAP_PROCESSOR_OUTPUT_1, "metal") != 0:
			failures.append("Scrap Processor output slot could not be pulled into character inventory.")
		var max_metal_stack := get_item_max_stack("metal")
		scrap_processor_input = create_scrap_processor_input_storage(1, 0)
		scrap_processor_output = create_scrap_processor_output_storage(max_metal_stack, 0)
		scrap_processor_enabled = true
		scrap_processing_active = false
		scrap_processing_progress = 0.0
		update_scrap_processing(0.01)
		update_scrap_processing(scrap_processing_duration + 0.1)
		if device_storage_count(DEVICE_SCRAP_PROCESSOR_OUTPUT_1, "metal") != max_metal_stack or device_storage_count(DEVICE_SCRAP_PROCESSOR_OUTPUT_2, "metal") != 1:
			failures.append("Scrap Processor did not use the second output slot when the first output was full.")
		metal_before_pull = inventory_count_item("metal")
		inventory_drag_payload = {"type": DEVICE_SCRAP_PROCESSOR_OUTPUT_2, "item_id": "metal"}
		complete_inventory_drag(Vector2(-9999.0, -9999.0))
		if inventory_count_item("metal") != metal_before_pull + 1 or device_storage_count(DEVICE_SCRAP_PROCESSOR_OUTPUT_2, "metal") != 0:
			failures.append("Scrap Processor second output slot could not be pulled into character inventory.")
		var qm_actor: Dictionary = make_crew_member_from_character(CHARACTER_QUARTERMASTER, get_system_world_position("scrap_processor"))
		crew[active_crew] = qm_actor
		ship_storage = {"scrap": 0, "metal": 0}
		scrap_processor_input = create_scrap_processor_input_storage(1, 0)
		scrap_processor_output = create_scrap_processor_output_storage()
		scrap_processor_enabled = true
		scrap_processing_active = false
		scrap_processing_progress = 0.0
		open_scrap_processor_menu()
		if not is_quartermaster_scrap_bonus_active() or get_scrap_processing_speed_multiplier() <= 1.0:
			failures.append("Quartermaster scrap processing bonus is not active.")
		if scrap_processor_bonus_label == null or not String(scrap_processor_bonus_label.text).contains("Quartermaster"):
			failures.append("Scrap Processor popup does not show the Quartermaster bonus.")
		start_scrap_processing()
		update_scrap_processing((scrap_processing_duration / get_scrap_processing_speed_multiplier()) + 0.05)
		if scrap_processing_active or scrap_processor_total_output_metal() != 1:
			failures.append("Quartermaster bonus did not shorten scrap processing.")
		close_scrap_processor_menu()
		crew[active_crew] = scrap_saved_actor
		ship_storage = scrap_saved_storage
		scrap_processor_input = scrap_saved_processor_input
		scrap_processor_output = scrap_saved_processor_output
		scrap_processor_enabled = scrap_saved_processor_enabled
		scrap_processing_active = scrap_saved_processing_active
		scrap_processing_progress = scrap_saved_processing_progress
		current_task = scrap_saved_task
	if not systems.has("crafting_table"):
		failures.append("Crafting Table system is missing.")
	elif String(systems["crafting_table"].get("room", "")) != "Tech":
		failures.append("Crafting Table should be placed in the Tech room.")
	if crafting_table_menu == null or crafting_table_button == null or crafting_table_recipe_label == null:
		failures.append("Crafting Table popup UI was not created.")
	else:
		var craft_saved_actor: Dictionary = crew[active_crew].duplicate(true)
		var craft_saved_storage: Dictionary = ship_storage.duplicate(true)
		var craft_saved_crafting_input: Dictionary = crafting_table_input.duplicate(true)
		var craft_saved_fire_insulation := fire_insulation_built
		var craft_saved_research_active := crafting_research_active
		var craft_saved_research_progress := crafting_research_progress
		var craft_saved_task: Dictionary = current_task.duplicate(true)
		var craft_test_actor: Dictionary = crew[active_crew].duplicate(true)
		craft_test_actor["pos"] = get_system_world_position("crafting_table")
		crew[active_crew] = craft_test_actor
		use_system("crafting_table")
		if not crafting_table_menu_is_open():
			failures.append("Crafting Table interaction did not open the popup.")
		if not String(crafting_table_recipe_label.text).contains("Fire-Retardant Insulation"):
			failures.append("Crafting Table popup does not show the fire insulation recipe.")
		if not String(crafting_table_recipe_label.tooltip_text).contains("reduces fire chance"):
			failures.append("Crafting Table recipe label does not expose the upgrade tooltip text.")
		if not String(crafting_table_button.tooltip_text).contains("Research time"):
			failures.append("Crafting Table research button does not expose the upgrade tooltip text.")
		ship_storage = {"scrap": 0, "metal": 0}
		crafting_table_input = create_crafting_table_input_storage(2, 1)
		fire_insulation_built = false
		crafting_research_active = false
		crafting_research_progress = 0.0
		update_crafting_table_menu_ui()
		if crafting_table_inventory_slots.size() != 2 or not crafting_table_inventory_slots.has(DEVICE_CRAFTING_TABLE_INPUT_1) or not crafting_table_inventory_slots.has(DEVICE_CRAFTING_TABLE_INPUT_2):
			failures.append("Crafting Table popup should expose exactly 2 input inventory slots.")
		if not crafting_table_inventory_labels.has(DEVICE_CRAFTING_TABLE_INPUT_1) or String((crafting_table_inventory_labels[DEVICE_CRAFTING_TABLE_INPUT_1] as Label).text) != "2":
			failures.append("Crafting Table first input slot does not show the loaded metal amount.")
		if not crafting_table_inventory_labels.has(DEVICE_CRAFTING_TABLE_INPUT_2) or String((crafting_table_inventory_labels[DEVICE_CRAFTING_TABLE_INPUT_2] as Label).text) != "1":
			failures.append("Crafting Table second input slot does not show the loaded metal amount.")
		if crafting_table_button.disabled:
			failures.append("Crafting Table button should be enabled with enough metal.")
		var base_fire_chance := get_fire_spawn_chance(0.55)
		craft_fire_insulation()
		if not crafting_research_active or fire_insulation_built or crafting_table_total_input_metal() != 0:
			failures.append("Crafting Table research should start, spend metal and wait for completion.")
		if crafting_table_progress_bar == null or crafting_table_progress_bar.value != 0.0:
			failures.append("Crafting Table research progress bar did not start at 0%.")
		update_crafting_research(crafting_research_duration * 0.5)
		if not crafting_research_active or fire_insulation_built:
			failures.append("Crafting Table research completed too early.")
		update_crafting_research(crafting_research_duration * 0.5 + 0.05)
		if crafting_research_active or not fire_insulation_built:
			failures.append("Crafting Table research did not complete after 3 seconds.")
		if absf(get_fire_spawn_chance(0.55) - base_fire_chance * 0.5) > 0.001:
			failures.append("Fire insulation did not reduce fire chance by 50%.")
		var metal_after_craft := crafting_table_total_input_metal()
		craft_fire_insulation()
		if crafting_table_total_input_metal() != metal_after_craft:
			failures.append("Fire insulation can be researched more than once.")
		close_crafting_table_menu()
		crew[active_crew] = craft_saved_actor
		ship_storage = craft_saved_storage
		crafting_table_input = craft_saved_crafting_input
		fire_insulation_built = craft_saved_fire_insulation
		crafting_research_active = craft_saved_research_active
		crafting_research_progress = craft_saved_research_progress
		current_task = craft_saved_task
	if standalone_pilot_power_menu_enabled():
		if not hud_power_buttons.is_empty():
			failures.append("Standalone should not expose power +/- buttons in the right HUD.")
		if not power_labels.is_empty() or not power_icons.is_empty():
			failures.append("Power allocation should only be visible in the Pilot Console menu, not the side HUD.")
		if pilot_power_menu == null:
			failures.append("Pilot power menu was not created.")
		elif pilot_power_menu.visible:
			failures.append("Pilot power menu should start hidden.")
		var saved_actor: Dictionary = crew[active_crew].duplicate(true)
		var saved_power_alloc: Dictionary = power_alloc.duplicate(true)
		var saved_task: Dictionary = current_task.duplicate(true)
		var saved_pilot_evasive := pilot_evasive_active
		var saved_pilot_focus := pilot_focus_timer
		var saved_auto_fire_enabled := auto_fire_enabled
		var saved_auto_fire_delay_timer := auto_fire_delay_timer
		var pilot_test_actor: Dictionary = crew[active_crew]
		pilot_test_actor["pos"] = get_system_world_position("pilot")
		crew[active_crew] = pilot_test_actor
		use_system("pilot")
		if not pilot_power_menu_is_open():
			failures.append("Pilot Console did not open the standalone power menu.")
		elif pilot_power_labels.size() != power_order.size():
			failures.append("Pilot power menu is missing power rows.")
		if pilot_auto_fire_button == null:
			failures.append("Pilot power menu is missing the auto-fire toggle.")
		elif not auto_fire_enabled or not String(pilot_auto_fire_button.text).contains("ON"):
			failures.append("Auto-fire should be enabled by default in the Pilot Console.")
		toggle_auto_fire("pilot")
		if auto_fire_enabled:
			failures.append("Pilot Console auto-fire toggle did not turn auto-fire off.")
		toggle_auto_fire("pilot")
		if not auto_fire_enabled:
			failures.append("Pilot Console auto-fire toggle did not turn auto-fire back on.")
		close_pilot_power_menu()
		open_pilot_power_menu()
		for key in power_alloc.keys():
			power_alloc[key] = 0
		var pilot_test_output := get_reactor_output()
		for i in range(pilot_test_output):
			adjust_power_from_pilot_menu("shields", 1)
		if int(power_alloc["shields"]) != pilot_test_output or get_effective_power("shields") != pilot_test_output:
			failures.append("Pilot power menu did not allow assigning all reactor output to shields.")
		if int(power_alloc["shields"]) <= 2 and pilot_test_output > 2:
			failures.append("Standalone power allocation is still capped by the old per-system limit.")
		for key in power_alloc.keys():
			power_alloc[key] = 0
		if get_evasion() != 0.0 or get_enemy_hit_chance_percent() != 100:
			failures.append("Engines without power should force 100% enemy hit chance.")
		power_alloc["engines"] = 1
		var saved_engine_sys: Dictionary = systems["engines"].duplicate(true)
		var broken_engine_sys: Dictionary = systems["engines"]
		broken_engine_sys["hp"] = 0.0
		systems["engines"] = broken_engine_sys
		if get_evasion() != 0.0 or get_enemy_hit_chance_percent() != 100:
			failures.append("Broken Engines should force 100% enemy hit chance even with power allocated.")
		systems["engines"] = saved_engine_sys
		pilot_evasive_active = false
		pilot_focus_timer = 0.0
		var base_evasion := get_evasion()
		start_pilot_evasive_from_menu()
		if not is_pilot_evasive_task_running() or pilot_evasive_active:
			failures.append("Pilot evasive button did not start a loading task.")
		current_task["progress"] = current_task["duration"]
		complete_task()
		current_task.clear()
		var evasive_evasion := get_evasion()
		if not pilot_evasive_active or absf(evasive_evasion - minf(base_evasion * 2.0, 0.90)) > 0.01:
			failures.append("Evasive manoeuvres did not double the current dodge chance.")
		close_pilot_power_menu()
		if pilot_evasive_active or get_evasion() >= evasive_evasion - 0.01:
			failures.append("Evasive manoeuvres did not end when the pilot power menu closed.")
		crew[active_crew] = saved_actor
		power_alloc = saved_power_alloc
		current_task = saved_task
		pilot_evasive_active = saved_pilot_evasive
		pilot_focus_timer = saved_pilot_focus
		auto_fire_enabled = saved_auto_fire_enabled
		auto_fire_delay_timer = saved_auto_fire_delay_timer
	var saved_fire_hazards: Array = hazards.duplicate(true)
	var saved_fire_systems: Dictionary = systems.duplicate(true)
	var saved_fire_room_states: Dictionary = room_states.duplicate(true)
	var saved_fire_next_hazard_id := next_hazard_id
	var saved_fire_damage_timer := fire_damage_timer
	var tech_system_keys := ["reactor", "shields", "life_support", "engines"]
	hazards.clear()
	for key in tech_system_keys:
		var sys_reset_near: Dictionary = systems[key].duplicate(true)
		sys_reset_near["hp"] = 100.0
		systems[key] = sys_reset_near
	create_hazard_at(Vector2i(19, 5), "fire", "Tech")
	fire_damage_timer = 0.0
	update_environment(0.1)
	if float(systems["shields"]["hp"]) >= 100.0:
		failures.append("Fire next to a system should damage that adjacent system.")
	hazards.clear()
	for key in tech_system_keys:
		var sys_reset_far: Dictionary = systems[key].duplicate(true)
		sys_reset_far["hp"] = 100.0
		systems[key] = sys_reset_far
	create_hazard_at(Vector2i(17, 7), "fire", "Tech")
	fire_damage_timer = 0.0
	update_environment(0.1)
	for key in tech_system_keys:
		if float(systems[key]["hp"]) < 100.0:
			failures.append("Fire away from systems should not damage room systems.")
			break
	hazards = saved_fire_hazards
	systems = saved_fire_systems
	room_states = saved_fire_room_states
	next_hazard_id = saved_fire_next_hazard_id
	fire_damage_timer = saved_fire_damage_timer
	set_game_mode(GAME_MODE_MULTIPLAYER)
	if multiplayer_row == null or not multiplayer_row.visible:
		failures.append("Multiplayer mode should show the multiplayer UI.")
	if multiplayer_url != get_default_multiplayer_url():
		failures.append("Multiplayer mode did not apply the default WebSocket URL.")
	handle_multiplayer_message({
		"type": "welcome",
		"id": "local_test",
		"players": [{
			"id": "peer_test",
			"x": 320.0,
			"y": 420.0,
			"name": "Remote Mara",
			"role": "Engineer",
			"crew_index": 0,
			"state": "move",
			"moving": true,
			"down": false,
			"facing_x": 1.0,
			"facing_y": 0.0,
			"frame": 2,
			"color_r": 0.4,
			"color_g": 0.8,
			"color_b": 1.0
		}]
	})
	if multiplayer_client_id != "local_test" or not remote_players.has("peer_test"):
		failures.append("Multiplayer welcome did not create a remote player.")
	handle_multiplayer_message({
		"type": "position",
		"id": "peer_test",
		"x": 360.0,
		"y": 460.0,
		"name": "Remote Mara",
		"role": "Engineer",
		"crew_index": 0,
		"state": "move",
		"moving": true,
		"down": false,
		"facing_x": 0.0,
		"facing_y": 1.0,
		"frame": 3,
		"color_r": 0.4,
		"color_g": 0.8,
		"color_b": 1.0
	})
	var remote_peer: Dictionary = remote_players.get("peer_test", {})
	if remote_peer.is_empty() or Vector2(remote_peer["pos"]).distance_to(Vector2(360.0, 460.0)) > 0.01:
		failures.append("Multiplayer position update did not move the remote player.")
	if String(remote_peer.get("name", "")) != "Remote Mara" or String(remote_peer.get("state", "")) != "move":
		failures.append("Multiplayer position update did not preserve remote player metadata.")
	if Vector2(remote_peer.get("facing", Vector2.ZERO)).distance_to(Vector2.DOWN) > 0.01:
		failures.append("Multiplayer position update did not preserve remote facing.")
	handle_multiplayer_message({"type": "player_left", "id": "peer_test"})
	if remote_players.has("peer_test"):
		failures.append("Multiplayer player_left did not remove the remote player.")
	handle_multiplayer_message({
		"type": "world_state",
		"worldState": {
			"hazards": [{
				"id": 101,
				"type": "breach",
				"grid": {"x": 10, "y": 10},
				"room": "Medbay",
				"sealed": false,
				"integrity": 0,
				"source": "smoke",
				"severity": "rupture",
				"repair_stage": "align",
				"patched": false,
				"align": 0,
				"clamps": [false, false, false, false],
				"weld": 0
			}],
			"roomStates": {
				"Weapons": {"pressure": 100, "oxygen": 100},
				"Pilot": {"pressure": 100, "oxygen": 100},
				"Corridor": {"pressure": 100, "oxygen": 100},
				"Medbay": {"pressure": 64, "oxygen": 72},
				"Tech": {"pressure": 100, "oxygen": 100}
			},
			"bulkheads": [
				{"id": "weapons_corridor", "label": "Weapons/Corridor", "rooms": ["Weapons", "Corridor"], "cells": [{"x": 7, "y": 7}], "closed": false},
				{"id": "corridor_tech", "label": "Corridor/Tech", "rooms": ["Corridor", "Tech"], "cells": [{"x": 16, "y": 7}], "closed": false},
				{"id": "pilot_corridor", "label": "Pilot/Corridor", "rooms": ["Pilot", "Corridor"], "cells": [{"x": 11, "y": 5}, {"x": 12, "y": 5}], "closed": false},
				{"id": "corridor_medbay", "label": "Corridor/Medbay", "rooms": ["Corridor", "Medbay"], "cells": [{"x": 11, "y": 9}, {"x": 12, "y": 9}], "closed": false}
			],
			"nextHazardId": 102
		}
	})
	if get_hazard_index(101) == -1:
		failures.append("Multiplayer world_state did not apply active hazards.")
	if absf(get_room_pressure("Medbay") - 64.0) > 0.01 or absf(get_room_oxygen("Medbay") - 72.0) > 0.01:
		failures.append("Multiplayer world_state did not apply room atmosphere.")
	handle_multiplayer_message({
		"type": "hazard_updated",
		"hazard": {
			"id": 101,
			"type": "breach",
			"grid": {"x": 10, "y": 10},
			"room": "Medbay",
			"sealed": true,
			"integrity": 0,
			"source": "smoke",
			"severity": "rupture",
			"repair_stage": "weld",
			"patched": true,
			"align": 100,
			"clamps": [true, true, true, true],
			"weld": 64
		}
	})
	var synced_breach_index := get_hazard_index(101)
	if synced_breach_index == -1:
		failures.append("Multiplayer hazard_updated removed the breach unexpectedly.")
	else:
		var synced_breach: Dictionary = hazards[synced_breach_index]
		if not bool(synced_breach.get("patched", false)) or not all_breach_clamps_set(synced_breach) or int(synced_breach.get("weld", 0)) != 64:
			failures.append("Multiplayer hazard_updated did not apply repair progress.")
	handle_multiplayer_message({
		"type": "hazard_updated",
		"hazard": {
			"id": 101,
			"type": "breach",
			"grid": {"x": 10, "y": 10},
			"room": "Medbay",
			"sealed": true,
			"integrity": 40,
			"source": "smoke",
			"severity": "rupture",
			"repair_stage": "engineer_required",
			"patched": true,
			"align": 100,
			"clamps": [true, true, true, true],
			"weld": 100,
			"needs_engineer": true
		}
	})
	synced_breach_index = get_hazard_index(101)
	if synced_breach_index == -1 or not bool(hazards[synced_breach_index].get("needs_engineer", false)):
		failures.append("Multiplayer non-engineer weld should keep the breach and mark Engineer required.")
	handle_multiplayer_message({"type": "bulkhead_updated", "bulkhead": {"id": "corridor_medbay", "label": "Corridor/Medbay", "rooms": ["Corridor", "Medbay"], "cells": [{"x": 11, "y": 9}, {"x": 12, "y": 9}], "closed": true}})
	var synced_bulkhead_index := find_bulkhead_index("corridor_medbay")
	if synced_bulkhead_index == -1 or not bool(bulkheads[synced_bulkhead_index].get("closed", false)):
		failures.append("Multiplayer bulkhead_updated did not close the synced bulkhead.")
	handle_multiplayer_message({"type": "room_state_updated", "room": "Medbay", "state": {"pressure": 42, "oxygen": 51}})
	if absf(get_room_pressure("Medbay") - 42.0) > 0.01 or absf(get_room_oxygen("Medbay") - 51.0) > 0.01:
		failures.append("Multiplayer room_state_updated did not update atmosphere.")
	open_breach_minigame(101)
	handle_multiplayer_message({"type": "hazard_removed", "hazard_id": 101})
	if get_hazard_index(101) != -1 or active_breach_id == 101:
		failures.append("Multiplayer hazard_removed did not remove the active breach.")
	hazards.clear()
	active_breach_id = -1
	setup_room_states()
	setup_bulkheads()
	set_game_mode(GAME_MODE_SINGLEPLAYER)
	if not remote_players.is_empty():
		failures.append("Returning to singleplayer did not clear remote players.")
	if game_paused or pause_overlay.visible or log_label.visible:
		failures.append("Pause debug log should start hidden.")
	toggle_pause()
	if not game_paused or not pause_overlay.visible or not log_label.visible:
		failures.append("Pause overlay did not show the debug log.")
	if pause_menu_button == null:
		failures.append("Pause menu is missing the mode menu button.")
	if spawn_enemy_button == null or spawn_heavy_enemy_button == null or breach_test_button == null:
		failures.append("Pause menu is missing debug/test action buttons.")
	else:
		if not pause_panel.is_ancestor_of(spawn_enemy_button) or not pause_panel.is_ancestor_of(spawn_heavy_enemy_button) or not pause_panel.is_ancestor_of(breach_test_button):
			failures.append("Debug/test action buttons are not inside the pause menu.")
		if spawn_enemy_button.text != "Small enemy" or spawn_heavy_enemy_button.text != "Heavy enemy" or breach_test_button.text != "Test hull breach":
			failures.append("Debug/test action buttons have unexpected labels.")
		if not spawn_enemy_button.is_visible_in_tree() or not spawn_heavy_enemy_button.is_visible_in_tree() or not breach_test_button.is_visible_in_tree():
			failures.append("Debug/test action buttons should be visible in the standby pause menu.")
	if start_run_button == null or galaxy_map_button == null:
		failures.append("Pause menu is missing Start Run or Galaxy Map buttons.")
	else:
		if not pause_panel.is_ancestor_of(start_run_button) or not pause_panel.is_ancestor_of(galaxy_map_button):
			failures.append("Galaxy run buttons are not inside the pause menu.")
		if start_run_button.text != "Start Run" or galaxy_map_button.text != "Galaxy Map":
			failures.append("Galaxy run buttons have unexpected labels.")

	var galaxy_saved_phase := game_phase
	var galaxy_saved_paused := game_paused
	var galaxy_saved_enemy_active := enemy_active
	var galaxy_saved_enemy_variant := enemy_variant
	var galaxy_saved_enemy_hull := enemy_hull
	var galaxy_saved_enemy_hull_max := enemy_hull_max
	var galaxy_saved_storage_crates: Array = storage_crates.duplicate(true)
	var galaxy_saved_hazards: Array = hazards.duplicate(true)
	var galaxy_saved_next_hazard_id := next_hazard_id
	var galaxy_saved_popups: Array = reward_popup_events.duplicate(true)
	var galaxy_saved_current_level := galaxy_current_level
	var galaxy_saved_selected_node_id := galaxy_selected_node_id
	var galaxy_saved_current_encounter := galaxy_current_encounter
	var galaxy_saved_run_active := galaxy_run_active
	var galaxy_saved_story_seen := galaxy_story_seen
	var galaxy_saved_map_unlocked := galaxy_map_unlocked
	var galaxy_saved_sector_cleared := galaxy_sector_cleared
	var galaxy_saved_completed_nodes: Array = galaxy_completed_nodes.duplicate(true)
	var galaxy_saved_nodes_by_level: Dictionary = galaxy_nodes_by_level.duplicate(true)
	start_galaxy_run_from_pause()
	if game_paused or galaxy_story_panel == null or not galaxy_story_panel.visible or galaxy_story_kind != "story":
		failures.append("Start Run should close pause and open the story popup.")
	close_galaxy_story_popup()
	if galaxy_story_panel == null or not galaxy_story_panel.visible or galaxy_story_kind != "warning":
		failures.append("Closing the story should open the incoming enemy warning.")
	close_galaxy_story_popup()
	if game_phase != "combat" or not enemy_active or galaxy_current_encounter != "intro":
		failures.append("Closing the warning should start the intro enemy fight.")
	win_combat()
	if reward_popup_events.is_empty() or not String(reward_popup_events.back().get("title", "")).contains("Enemy defeated"):
		failures.append("Intro fight win should show a reward popup.")
	if not galaxy_map_unlocked or galaxy_current_level != 1 or galaxy_map_panel == null or not galaxy_map_panel.visible:
		failures.append("Intro fight win should unlock and open the Galaxy Map at Level 1.")
	if galaxy_map_nodes_box == null or galaxy_map_nodes_box.get_child_count() != GALAXY_LEVEL_1_NODE_COUNT:
		failures.append("Galaxy Map Level 1 should show exactly 3 options.")
	select_galaxy_node("l1_small_enemy")
	if game_phase != "combat" or not enemy_active or galaxy_current_encounter != "node":
		failures.append("Selecting a Small Enemy node should start node combat.")
	win_combat()
	if galaxy_current_level != 2 or galaxy_map_nodes_box.get_child_count() != GALAXY_LEVEL_2_NODE_COUNT:
		failures.append("After Level 1 combat, Galaxy Map should show exactly 5 Level 2 options.")
	select_galaxy_node("l2_heavy_enemy")
	if game_phase != "combat" or not enemy_active or enemy_variant != "heavy":
		failures.append("Selecting a Heavy Enemy node should start a heavy encounter.")
	win_combat()
	if galaxy_current_level != 3 or galaxy_map_nodes_box.get_child_count() != 1:
		failures.append("After Level 2, the boss node should be reachable.")
	select_galaxy_node("sector_exit")
	if game_phase != "combat" or not enemy_active or galaxy_current_encounter != "boss":
		failures.append("Selecting the Sector Exit should start the boss encounter.")
	win_combat()
	if not galaxy_sector_cleared or game_phase != "finished":
		failures.append("Winning the boss encounter should clear the sector.")
	if galaxy_event_panel == null or not galaxy_event_panel.visible or galaxy_event_title_label.text != "Sector Cleared":
		failures.append("Sector Cleared popup should be visible after the boss.")
	hide_galaxy_story_popup()
	hide_galaxy_event_popup()
	hide_galaxy_map_menu()
	game_phase = galaxy_saved_phase
	game_paused = galaxy_saved_paused
	enemy_active = galaxy_saved_enemy_active
	enemy_variant = galaxy_saved_enemy_variant
	enemy_hull = galaxy_saved_enemy_hull
	enemy_hull_max = galaxy_saved_enemy_hull_max
	storage_crates = galaxy_saved_storage_crates
	hazards = galaxy_saved_hazards
	next_hazard_id = galaxy_saved_next_hazard_id
	reward_popup_events = galaxy_saved_popups
	galaxy_current_level = galaxy_saved_current_level
	galaxy_selected_node_id = galaxy_saved_selected_node_id
	galaxy_current_encounter = galaxy_saved_current_encounter
	galaxy_run_active = galaxy_saved_run_active
	galaxy_story_seen = galaxy_saved_story_seen
	galaxy_map_unlocked = galaxy_saved_map_unlocked
	galaxy_sector_cleared = galaxy_saved_sector_cleared
	galaxy_completed_nodes = galaxy_saved_completed_nodes
	galaxy_nodes_by_level = galaxy_saved_nodes_by_level
	set_game_paused(true)
	var paused_timer_before: float = enemy_fire_timer
	_process(1.0)
	if absf(enemy_fire_timer - paused_timer_before) > 0.001:
		failures.append("Game timers advanced while paused.")
	toggle_pause()
	if game_paused or pause_overlay.visible or log_label.visible:
		failures.append("Pause overlay did not hide after resume.")
	set_game_paused(true)
	pause_spawn_small_enemy()
	if game_paused or game_phase != "combat" or not enemy_active or enemy_variant != "standard":
		failures.append("Small enemy pause action did not spawn a standard enemy and close pause.")
	game_phase = "standby"
	enemy_active = false
	enemy_variant = "standard"
	set_game_paused(true)
	pause_spawn_heavy_enemy()
	if game_paused or game_phase != "combat" or not enemy_active or enemy_variant != "heavy":
		failures.append("Heavy enemy pause action did not spawn a heavy enemy and close pause.")
	game_phase = "standby"
	enemy_active = false
	enemy_variant = "standard"
	var breach_count_before_pause_action := 0
	for hazard in hazards:
		if hazard["type"] == "breach":
			breach_count_before_pause_action += 1
	set_game_paused(true)
	pause_create_test_hull_breach()
	var breach_count_after_pause_action := 0
	for hazard in hazards:
		if hazard["type"] == "breach":
			breach_count_after_pause_action += 1
	if game_paused or breach_count_after_pause_action <= breach_count_before_pause_action:
		failures.append("Hull breach pause action did not create a breach and close pause.")
	for i in range(hazards.size() - 1, -1, -1):
		if hazards[i]["type"] == "breach":
			hazards.remove_at(i)
	hull_breach_alert_timer = 0.0
	hull_hit_flash = 0.0
	shake_timer = 0.0
	ship_draw_offset = Vector2.ZERO
	game_phase = "combat"
	update_hud()
	if spawn_enemy_button.visible or spawn_heavy_enemy_button.visible or not breach_test_button.visible:
		failures.append("Pause debug/test visibility rules are wrong during combat.")
	game_phase = "finished"
	update_hud()
	if spawn_enemy_button.visible or spawn_heavy_enemy_button.visible or breach_test_button.visible:
		failures.append("Pause debug/test visibility rules are wrong after finished.")
	game_phase = "standby"
	enemy_active = false
	enemy_variant = "standard"
	update_hud()
	floating_events.clear()
	toast_events.clear()
	reward_popup_events.clear()
	system_flash_timers.clear()
	toggle_pause()
	return_to_mode_menu()
	if game_mode != GAME_MODE_MENU:
		failures.append("Pause mode menu button did not return to the mode menu.")
	if game_paused or pause_overlay.visible or log_label.visible:
		failures.append("Returning to the mode menu did not close the pause overlay.")
	if start_overlay == null or not start_overlay.visible:
		failures.append("Returning to the mode menu did not show the start screen.")
	if multiplayer_row != null and multiplayer_row.visible:
		failures.append("Mode menu should hide multiplayer controls after returning from pause.")
	select_singleplayer_mode()
	show_world_event("TEST", cell_center(Vector2i(4, 4)), Color.WHITE, EVENT_ICON_CHECK, 0.2)
	show_toast("TEST TOAST", Color.WHITE, EVENT_ICON_WARNING, 0.2)
	show_reward_popup("TEST REWARD", [{"item_id": "scrap", "amount": 2}], 0.2)
	flash_system("weapons", 0.2)
	if floating_events.is_empty() or toast_events.is_empty() or reward_popup_events.is_empty() or not system_flash_timers.has("weapons"):
		failures.append("Feedback queues did not capture events.")
	update_feedback_timers(0.3)
	if not floating_events.is_empty() or not toast_events.is_empty() or not reward_popup_events.is_empty() or system_flash_timers.has("weapons"):
		failures.append("Feedback queues did not expire.")
	if TILE_SIZE != 100:
		failures.append("Tile size is not 100.")
	if game_phase != "standby":
		failures.append("Prototype should start in standby, not immediate combat.")
	if enemy_active:
		failures.append("Enemy should not be active on startup.")
	toggle_map_view()
	var map_scale := get_view_scale()
	var view_rect := get_play_view_rect()
	var ship_screen_rect := screen_rect_from_world(SHIP_OFFSET, Vector2(GRID_W * TILE_SIZE, GRID_H * TILE_SIZE))
	if not map_view_active:
		failures.append("Map view did not activate.")
	if map_scale >= 1.0:
		failures.append("Map view is not zoomed out.")
	if ship_screen_rect.position.x < view_rect.position.x - 0.1 or ship_screen_rect.position.y < view_rect.position.y - 0.1:
		failures.append("Map view places ship outside the visible top-left bounds.")
	if ship_screen_rect.end.x > view_rect.end.x + 0.1 or ship_screen_rect.end.y > view_rect.end.y + 0.1:
		failures.append("Map view does not fit the whole ship.")
	for i in range(room_world_labels.size()):
		var room_label: Label = room_world_labels[i]
		var room_name := String(rooms[i]["name"]).to_upper()
		if not String(room_label.text).begins_with(room_name):
			failures.append("Map room label does not start with uppercase room name: " + room_name)
		if room_label.horizontal_alignment != HORIZONTAL_ALIGNMENT_CENTER:
			failures.append("Map room label is not centered: " + room_name)
		if not String(room_label.text).contains("P") or not String(room_label.text).contains("O"):
			failures.append("Map room label does not show atmosphere: " + room_name)
	queued_action.clear()
	move_path.clear()
	has_destination = false
	handle_left_click(world_to_screen(cell_center(Vector2i(4, 4))))
	if not queued_action.is_empty() or not move_path.is_empty() or has_destination:
		failures.append("Map view accepted a click interaction.")
	toggle_map_view()
	if rooms.size() != 5:
		failures.append("Expected 5 rooms.")
	if crew.size() != 1:
		failures.append("Expected 1 crew member.")
	for key in ["reactor", "weapons", "shields", "life_support", "engines", "medbay", "pilot"]:
		if not systems.has(key):
			failures.append("Missing system: " + key)
		elif not is_walkable_cell(systems[key]["grid"]):
			failures.append("System is not on walkable floor: " + key)

	if room_states.size() != rooms.size():
		failures.append("Room atmosphere state count does not match rooms.")
	if bulkheads.size() != 4:
		failures.append("Expected 4 bulkheads.")
	if room_states.has("Reactor"):
		failures.append("Old Reactor room should be a Corridor now.")
	if get_room_at_cell(Vector2i(11, 7)) != "Corridor":
		failures.append("Old Reactor room cells should be assigned to Corridor.")
	var reactor_test_cell: Vector2i = systems["reactor"]["grid"]
	if get_room_at_cell(reactor_test_cell) != "Tech" or String(systems["reactor"]["room"]) != "Tech":
		failures.append("Reactor system should be in the Tech room.")

	for room_name in room_states.keys():
		set_room_atmosphere(String(room_name), 10.0, 10.0)
	set_room_atmosphere("Pilot", 100.0, 100.0)
	set_bulkhead_closed("pilot_corridor", true)
	equalize_open_bulkheads(1.0)
	if absf(get_room_pressure("Pilot") - 100.0) > 0.01 or absf(get_room_pressure("Corridor") - 10.0) > 0.01:
		failures.append("Closed bulkhead allowed pressure equalization.")
	var blocked_path: Array[Vector2] = build_grid_path(Vector2i(11, 2), reactor_test_cell)
	if not blocked_path.is_empty():
		failures.append("Closed bulkhead did not block pathfinding.")
	set_bulkhead_closed("pilot_corridor", false)
	equalize_open_bulkheads(1.0)
	if get_room_pressure("Pilot") >= 100.0 or get_room_pressure("Corridor") <= 10.0:
		failures.append("Open bulkhead did not equalize pressure.")
	for room_name in room_states.keys():
		set_room_atmosphere(String(room_name), 100.0, 100.0)

	var random_breach_id := create_random_hull_breach()
	var random_breach_index := get_hazard_index(random_breach_id)
	if random_breach_index == -1:
		failures.append("Random hull breach button did not create a breach.")
	else:
		var random_breach: Dictionary = hazards[random_breach_index]
		if random_breach["type"] != "breach":
			failures.append("Random hull breach button created the wrong hazard type.")
		if not BREACH_SEVERITIES.has(String(random_breach.get("severity", ""))):
			failures.append("Random hull breach has no valid severity.")
		var crack_probe := {"severity": "crack", "patched": false, "sealed": false}
		var hole_probe := {"severity": "hole", "patched": false, "sealed": false}
		var rupture_probe := {"severity": "rupture", "patched": false, "sealed": false}
		if not (get_breach_leak_rate(crack_probe) < get_breach_leak_rate(hole_probe) and get_breach_leak_rate(hole_probe) < get_breach_leak_rate(rupture_probe)):
			failures.append("Hull breach severity leak rates are not ordered.")
		if get_breach_alignment_multiplier("crack") <= get_breach_alignment_multiplier("rupture") or get_breach_weld_multiplier("crack") <= get_breach_weld_multiplier("rupture"):
			failures.append("Hull breach severity does not affect repair difficulty.")
		var random_room := String(random_breach["room"])
		update_hud()
		if hull_breach_alert_timer <= 0.0 or not hull_breach_alert_label.visible:
			failures.append("Hull breach alert did not appear.")
		if not String(hull_breach_alert_label.text).contains(random_room.to_upper()):
			failures.append("Hull breach alert does not name the affected room.")
		var alert_color := hull_breach_alert_label.get_theme_color("font_color")
		var expected_alert_color := get_breach_severity_color(String(random_breach.get("severity", "hole")))
		if absf(alert_color.r - expected_alert_color.r) > 0.04 or absf(alert_color.g - expected_alert_color.g) > 0.04:
			failures.append("Hull breach alert does not use severity color.")
		update_timers(HULL_BREACH_ALERT_DURATION + 0.1)
		update_hud()
		if hull_breach_alert_label.visible:
			failures.append("Hull breach alert did not auto-hide.")
		set_room_atmosphere(random_room, 100.0, 100.0)
		update_environment(1.0)
		if get_room_pressure(random_room) >= 100.0:
			failures.append("Hull breach did not reduce local room pressure.")
		remove_hazard_by_id(random_breach_id)

	var minigame_breach_id: int = create_hazard_at(Vector2i(10, 10), "breach", "Medbay", "rupture")
	var minigame_index := get_hazard_index(minigame_breach_id)
	if minigame_index == -1:
		failures.append("Could not create minigame breach.")
	else:
		active_crew = 0
		var test_member: Dictionary = crew[active_crew]
		test_member["pos"] = hazard_world_position(hazards[minigame_index])
		crew[active_crew] = test_member
		if get_room_containment_status("Medbay") != "OPEN":
			failures.append("Breach room did not start with open containment status.")
		close_room_bulkheads("Medbay")
		if get_room_containment_status("Medbay") != "ISO":
			failures.append("Breach room did not report isolated containment after closing bulkheads.")
		var medbay_bulkhead_marked := false
		for bulkhead in bulkheads:
			var linked_rooms: Array = bulkhead.get("rooms", [])
			if linked_rooms.has("Medbay") and bulkhead_links_active_breach_room(bulkhead):
				medbay_bulkhead_marked = true
		if not medbay_bulkhead_marked:
			failures.append("Breach-linked bulkheads were not marked for containment feedback.")
		open_breach_minigame(minigame_breach_id)
		update_hud()
		if breach_panel.get_parent() != hud_layer:
			failures.append("Breach minigame popup is not attached to the playfield canvas layer.")
		if not breach_panel.visible:
			failures.append("Breach minigame popup did not become visible.")
		if get_hud_rect().has_point(breach_panel.position):
			failures.append("Breach minigame popup is still positioned inside the right HUD.")
		if close_breach_panel_button.text != "X":
			failures.append("Breach minigame popup does not expose an X close button.")
		if not isolate_room_button.disabled or isolate_room_button.text != "Room Isolated":
			failures.append("Breach popup does not show already-isolated rooms as complete.")
		if not String(breach_containment_label.text).contains("sealed"):
			failures.append("Breach popup does not call out sealed containment.")
		if breach_repair_rig == null or breach_repair_rig.size.x <= 0.0:
			failures.append("Breach popup does not include the repair rig preview.")
		elif String(breach_repair_rig.stage) != "align" or not breach_repair_rig.isolated:
			failures.append("Breach repair rig did not receive active breach state.")
		var leak_before := get_breach_leak_rate(hazards[minigame_index])
		for i in range(6):
			work_on_breach_align()
		minigame_index = get_hazard_index(minigame_breach_id)
		if minigame_index == -1 or not bool(hazards[minigame_index].get("patched", false)):
			failures.append("Emergency patch did not apply through minigame.")
		else:
			update_hud()
			if not breach_repair_rig.patched:
				failures.append("Breach repair rig did not update after emergency patch.")
			var leak_after := get_breach_leak_rate(hazards[minigame_index])
			if leak_after >= leak_before:
				failures.append("Emergency patch did not reduce leak rate.")
			for clamp_index in range(4):
				toggle_active_breach_clamp(clamp_index)
			for i in range(4):
				weld_active_breach()
			if get_hazard_index(minigame_breach_id) != -1:
				failures.append("Final weld did not remove breach.")
			update_hud()
			if breach_popup_close_timer <= 0.0 or not breach_panel.visible:
				failures.append("Breach popup did not remain briefly visible after final repair.")
			update_timers(1.1)
			update_hud()
			if breach_panel.visible:
				failures.append("Breach popup did not auto-close after final repair.")

	var enemy_before := enemy_hull
	weapon_charge = 100.0
	fire_player_weapon()
	if enemy_hull != enemy_before:
		failures.append("Weapon fired before an enemy was spawned.")

	start_enemy_encounter()
	if game_phase != "combat" or not enemy_active:
		failures.append("Spawn enemy did not start combat.")
	enemy_before = enemy_hull
	weapon_charge = 100.0
	fire_player_weapon()
	if enemy_hull >= enemy_before:
		failures.append("Weapon smoke check did not damage enemy.")
	var saved_combat_auto_fire_enabled := auto_fire_enabled
	var saved_combat_auto_fire_delay_timer := auto_fire_delay_timer
	auto_fire_enabled = false
	use_system("weapons")
	if not auto_fire_enabled:
		failures.append("Weapons station did not toggle auto-fire on.")
	use_system("weapons")
	if auto_fire_enabled:
		failures.append("Weapons station did not toggle auto-fire off.")
	auto_fire_enabled = true
	auto_fire_delay_timer = 0.0
	enemy_before = enemy_hull
	weapon_charge = 100.0
	update_combat(AUTO_FIRE_DELAY - 0.1)
	if enemy_hull != enemy_before:
		failures.append("Auto-fire should not fire before its 2 second delay.")
	update_combat(0.2)
	if enemy_hull >= enemy_before:
		failures.append("Auto-fire did not fire after its 2 second delay.")
	auto_fire_enabled = saved_combat_auto_fire_enabled
	auto_fire_delay_timer = saved_combat_auto_fire_delay_timer

	var breach_id: int = create_hazard_at(Vector2i(10, 10), "breach", "Medbay")
	active_crew = 0
	complete_breach_repair(breach_id)
	if get_hazard_index(breach_id) != -1:
		failures.append("Engineer did not fully repair breach.")

	var old_reactor_boost_timer := reactor_boost_timer
	var old_reactor_boost_bonus := reactor_boost_bonus
	var saved_boost_actor: Dictionary = crew[active_crew].duplicate(true)
	reactor_boost_timer = 0.0
	reactor_boost_bonus = 0
	var boost_test_actor: Dictionary = crew[active_crew]
	boost_test_actor["role"] = "Engineer"
	boost_test_actor["pos"] = cell_center(Vector2i(4, 4))
	crew[active_crew] = boost_test_actor
	var reactor_output_before := get_reactor_output()
	current_task = {"type": "boost_reactor", "target": "reactor"}
	complete_task()
	current_task.clear()
	if absf(reactor_boost_timer - REACTOR_BOOST_DURATION) > 0.01:
		failures.append("Boost Reactor did not set a 120s timer.")
	if get_active_reactor_boost_bonus() != 2 or get_reactor_output() != reactor_output_before + 2:
		failures.append("Engineer Boost Reactor did not add exactly 2 reactor output.")
	reactor_boost_timer = 0.0
	reactor_boost_bonus = 0
	boost_test_actor = crew[active_crew]
	boost_test_actor["role"] = "Pilot"
	boost_test_actor["pos"] = cell_center(Vector2i(4, 4))
	crew[active_crew] = boost_test_actor
	reactor_output_before = get_reactor_output()
	current_task = {"type": "boost_reactor", "target": "reactor"}
	complete_task()
	current_task.clear()
	if get_active_reactor_boost_bonus() != 1 or get_reactor_output() != reactor_output_before + 1:
		failures.append("Non-engineer Boost Reactor did not add exactly 1 reactor output.")
	boost_test_actor = crew[active_crew]
	boost_test_actor["role"] = "Engineer"
	boost_test_actor["pos"] = cell_center(Vector2i(4, 4))
	crew[active_crew] = boost_test_actor
	current_task = {"type": "boost_reactor", "target": "reactor"}
	complete_task()
	current_task.clear()
	if get_active_reactor_boost_bonus() != 2:
		failures.append("Engineer Boost Reactor did not upgrade an active +1 boost to +2.")
	crew[active_crew] = saved_boost_actor
	reactor_boost_timer = old_reactor_boost_timer
	reactor_boost_bonus = old_reactor_boost_bonus

	var path_to_weapons: Array[Vector2] = build_grid_path(reactor_test_cell, Vector2i(4, 4))
	if path_to_weapons.is_empty():
		failures.append("Click movement path to weapons is empty.")

	handle_left_click(ENEMY_RECT.get_center())
	if queued_action.is_empty() or String(queued_action.get("type", "")) != "enemy":
		failures.append("Enemy click did not queue weapon action.")

	var breach_count_before_enemy := 0
	for hazard in hazards:
		if hazard["type"] == "breach":
			breach_count_before_enemy += 1
	ship_hull = 999.0
	shield_points = 0.0
	for i in range(8):
		enemy_attack()
	var breach_count_after_enemy := 0
	for hazard in hazards:
		if hazard["type"] == "breach":
			breach_count_after_enemy += 1
	if breach_count_after_enemy != breach_count_before_enemy:
		failures.append("Enemy attacks created hull breaches.")

	game_phase = "standby"
	enemy_active = false
	enemy_variant = "standard"
	for i in range(hazards.size() - 1, -1, -1):
		if hazards[i]["type"] == "breach":
			hazards.remove_at(i)
	var shield_sys: Dictionary = systems["shields"]
	shield_sys["hp"] = shield_sys["max_hp"]
	systems["shields"] = shield_sys
	shield_points = 32.0
	ship_hull = 8.0
	start_heavy_enemy_encounter()
	if game_phase != "combat" or not enemy_active or enemy_variant != "heavy":
		failures.append("Heavy enemy did not start combat.")
	var heavy_shield_before: float = shield_points
	for i in range(12):
		enemy_attack()
		if shield_points < heavy_shield_before:
			break
	if shield_points >= heavy_shield_before:
		failures.append("Heavy enemy did not damage shields.")
	if ship_hull < 1.0 or game_phase == "lost":
		failures.append("Heavy enemy can still destroy the player ship.")
	var heavy_breach_count := 0
	for hazard in hazards:
		if hazard["type"] == "breach":
			heavy_breach_count += 1
	if heavy_breach_count > 1:
		failures.append("Heavy enemy attacks created more than one active hull breach.")
	for i in range(hazards.size() - 1, -1, -1):
		if hazards[i]["type"] == "breach":
			hazards.remove_at(i)
	heavy_breach_warning_timer = 0.0
	heavy_breach_warning_sys_key = ""
	var queued_heavy_warning := queue_heavy_enemy_breach_warning("shields")
	if not queued_heavy_warning or heavy_breach_warning_timer <= 0.0:
		failures.append("Heavy enemy did not telegraph breach creation.")
	if has_active_hull_breach():
		failures.append("Heavy enemy breach warning created a breach immediately.")
	update_timers(HEAVY_BREACH_WARNING_DURATION + 0.05)
	heavy_breach_count = 0
	for hazard in hazards:
		if hazard["type"] == "breach":
			heavy_breach_count += 1
	if heavy_breach_count != 1:
		failures.append("Heavy enemy breach warning did not resolve into one breach.")
	if queue_heavy_enemy_breach_warning("weapons"):
		failures.append("Heavy enemy queued a second breach while one was active.")
	for i in range(hazards.size() - 1, -1, -1):
		if hazards[i]["type"] == "breach":
			hazards.remove_at(i)
	heavy_breach_warning_timer = 0.0
	heavy_breach_warning_sys_key = ""
	var heavy_breach_first: bool = create_heavy_enemy_breach_near_system("shields")
	var heavy_breach_second: bool = create_heavy_enemy_breach_near_system("weapons")
	heavy_breach_count = 0
	for hazard in hazards:
		if hazard["type"] == "breach":
			heavy_breach_count += 1
	if not heavy_breach_first or heavy_breach_second or heavy_breach_count != 1:
		failures.append("Heavy enemy did not enforce exactly one active hull breach.")

	audio_enabled = old_audio_enabled
	return {"ok": failures.is_empty(), "failures": failures}
