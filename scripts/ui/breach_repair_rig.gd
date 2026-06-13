class_name BreachRepairRig
extends Control

var tile_texture: Texture2D
var state_texture: Texture2D
var clamp_texture: Texture2D
var ui_texture: Texture2D
var severity := "hole"
var stage := "align"
var pressure := 100.0
var align := 0.0
var weld := 0.0
var patched := false
var sealed := false
var isolated := false
var can_work := false
var complete := false
var clamps: Array = [false, false, false, false]


func set_textures(tile: Texture2D, state: Texture2D, clamp: Texture2D, ui: Texture2D) -> void:
	tile_texture = tile
	state_texture = state
	clamp_texture = clamp
	ui_texture = ui


func set_complete() -> void:
	complete = true
	severity = "hole"
	stage = "weld"
	pressure = 100.0
	align = 100.0
	weld = 100.0
	patched = true
	sealed = true
	isolated = true
	can_work = false
	clamps = [true, true, true, true]
	queue_redraw()


func set_hazard_state(hazard: Dictionary, room_pressure: float, room_isolated: bool, crew_can_work: bool) -> void:
	complete = false
	severity = String(hazard.get("severity", "hole"))
	stage = String(hazard.get("repair_stage", "align"))
	pressure = room_pressure
	align = float(hazard.get("align", 0.0))
	weld = float(hazard.get("weld", 0.0))
	patched = bool(hazard.get("patched", false))
	sealed = bool(hazard.get("sealed", false))
	isolated = room_isolated
	can_work = crew_can_work
	clamps = hazard.get("clamps", [false, false, false, false])
	queue_redraw()


func _draw() -> void:
	var outer := Rect2(Vector2.ZERO, size)
	draw_rect(outer, Color8(12, 16, 22, 232))
	draw_rect(outer, Color8(78, 94, 108), false, 1.0)
	var pad := 8.0
	var bay := Rect2(Vector2(pad, pad), Vector2(size.x * 0.42, size.y - pad * 2.0))
	var readout := Rect2(Vector2(bay.end.x + pad, pad), Vector2(size.x - bay.size.x - pad * 3.0, bay.size.y))
	draw_rect(bay, Color8(20, 25, 31, 245))
	draw_rect(readout, Color8(18, 23, 29, 230))
	draw_rect(bay, get_severity_color(0.8), false, 2.0)
	draw_repair_target(bay)
	draw_repair_readout(readout)


func draw_repair_target(area: Rect2) -> void:
	var center := area.get_center()
	var radius := minf(area.size.x, area.size.y) * 0.32
	var ring_color := Color8(101, 225, 147) if isolated else Color8(255, 95, 78)
	draw_circle(center, radius + 8.0, Color(ring_color.r, ring_color.g, ring_color.b, 0.11))
	draw_arc(center, radius + 8.0, 0.0, TAU, 48, ring_color, 2.0)
	var tile_frame := get_tile_frame()
	draw_atlas(tile_texture, tile_frame, 8, Rect2(center - Vector2(31, 31), Vector2(62, 62)))
	draw_atlas_sized(state_texture, get_state_frame(), 6, Rect2(center - Vector2(38, 38), Vector2(76, 76)), 64.0)
	if not sealed:
		var pulse := 0.45 + sin(float(Time.get_ticks_msec()) / 130.0) * 0.35
		draw_circle(center, 16.0 + pulse * 10.0, Color(0.46, 0.86, 1.0, 0.16))
	var offsets := [Vector2(-42, -30), Vector2(42, -30), Vector2(-42, 30), Vector2(42, 30)]
	for i in range(4):
		var locked := i < clamps.size() and bool(clamps[i])
		var frame := 0
		if patched:
			frame = 1
		if locked:
			frame = 2
		draw_atlas(clamp_texture, frame, 4, Rect2(center + offsets[i] - Vector2(13, 13), Vector2(26, 26)))
	if complete:
		draw_atlas(ui_texture, 0, 4, Rect2(center - Vector2(15, 15), Vector2(30, 30)))


func draw_repair_readout(area: Rect2) -> void:
	var y := area.position.y + 12.0
	draw_status_bar(Rect2(area.position + Vector2(12, y), Vector2(area.size.x - 24.0, 8.0)), 1.0 if isolated else 0.0, Color8(101, 225, 147) if isolated else Color8(255, 95, 78))
	y += 22.0
	draw_status_bar(Rect2(area.position + Vector2(12, y), Vector2(area.size.x - 24.0, 8.0)), clampf(pressure / 100.0, 0.0, 1.0), get_pressure_color())
	y += 22.0
	draw_status_bar(Rect2(area.position + Vector2(12, y), Vector2(area.size.x - 24.0, 8.0)), clampf(align / 100.0, 0.0, 1.0), Color8(255, 202, 82))
	y += 22.0
	var locked := 0
	for clamp_set in clamps:
		if bool(clamp_set):
			locked += 1
	draw_status_bar(Rect2(area.position + Vector2(12, y), Vector2(area.size.x - 24.0, 8.0)), float(locked) / 4.0, Color8(119, 226, 147))
	y += 22.0
	draw_status_bar(Rect2(area.position + Vector2(12, y), Vector2(area.size.x - 24.0, 8.0)), clampf(weld / 100.0, 0.0, 1.0), Color8(118, 206, 255))
	var active_y := area.position.y + 12.0 + get_stage_index() * 22.0
	draw_rect(Rect2(area.position + Vector2(7, active_y - 5.0), Vector2(4, 18)), get_severity_color(1.0))


func draw_status_bar(rect: Rect2, ratio: float, color: Color) -> void:
	draw_rect(rect.grow(3.0), Color8(8, 11, 15))
	draw_rect(rect, Color8(45, 52, 61))
	draw_rect(Rect2(rect.position, Vector2(rect.size.x * clampf(ratio, 0.0, 1.0), rect.size.y)), color)
	draw_rect(rect, Color8(126, 142, 158), false, 1.0)


func get_stage_index() -> int:
	if complete:
		return 4
	if stage == "align":
		return 2
	if stage == "clamps":
		return 3
	if stage == "weld":
		return 4
	return 2


func get_tile_frame() -> int:
	if patched:
		return 4
	if severity == "crack":
		return 1
	if severity == "rupture":
		return 3
	return 2


func get_state_frame() -> int:
	if weld > 0.0 or complete:
		return 4
	if all_clamps_set():
		return 3
	if patched:
		return 2
	if can_work:
		return 1
	return 0


func all_clamps_set() -> bool:
	if clamps.size() < 4:
		return false
	for clamp_set in clamps:
		if not bool(clamp_set):
			return false
	return true


func get_severity_color(alpha: float = 1.0) -> Color:
	var color := Color8(255, 198, 72)
	if severity == "crack":
		color = Color8(255, 220, 104)
	elif severity == "rupture":
		color = Color8(255, 78, 68)
	color.a = alpha
	return color


func get_pressure_color() -> Color:
	if pressure < 45.0:
		return Color8(255, 86, 74)
	if pressure < 78.0:
		return Color8(255, 198, 72)
	return Color8(118, 206, 255)


func draw_atlas(texture: Texture2D, frame: int, columns: int, rect: Rect2, modulate: Color = Color.WHITE) -> void:
	draw_atlas_sized(texture, frame, columns, rect, 32.0, modulate)


func draw_atlas_sized(texture: Texture2D, frame: int, columns: int, rect: Rect2, source_size: float, modulate: Color = Color.WHITE) -> void:
	if texture == null:
		return
	var source := Rect2(Vector2((frame % columns) * source_size, int(frame / columns) * source_size), Vector2(source_size, source_size))
	draw_texture_rect_region(texture, rect, source, modulate)
