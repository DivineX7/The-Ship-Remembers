class_name PopupWindowManager
extends RefCounted

var owner: Node
var saved_positions: Dictionary = {}
var drag_active := false
var drag_id := ""
var drag_panel: Control
var drag_offset := Vector2.ZERO


func _init(owner_node: Node = null) -> void:
	owner = owner_node


func configure_drag_handle(popup_id: String, panel: Control, drag_handle: Control) -> void:
	if panel == null or drag_handle == null:
		return
	drag_handle.mouse_filter = Control.MOUSE_FILTER_STOP
	drag_handle.mouse_default_cursor_shape = Control.CURSOR_MOVE
	drag_handle.gui_input.connect(_on_drag_handle_gui_input.bind(popup_id, panel))


func handle_input(event: InputEvent) -> bool:
	if not drag_active:
		return false
	if event is InputEventMouseMotion:
		update_drag_position()
		accept_input()
		return true
	if event is InputEventMouseButton:
		var mouse_event := event as InputEventMouseButton
		if mouse_event.button_index == MOUSE_BUTTON_LEFT and not mouse_event.pressed:
			finish_drag()
			accept_input()
			return true
	return false


func apply_layout(popup_id: String, panel: Control, panel_size: Vector2, default_position: Vector2) -> void:
	if panel == null:
		return
	panel.custom_minimum_size = panel_size
	panel.size = panel_size
	var target_position := default_position
	if saved_positions.has(popup_id):
		target_position = saved_positions[popup_id]
	var clamped_position := clamp_position(target_position, panel_size)
	panel.position = clamped_position
	if saved_positions.has(popup_id):
		saved_positions[popup_id] = clamped_position


func clamp_position(position: Vector2, panel_size: Vector2) -> Vector2:
	var viewport_size := get_viewport_size()
	var min_pos := Vector2(8.0, 8.0)
	var max_pos := viewport_size - panel_size - Vector2(8.0, 8.0)
	if max_pos.x < min_pos.x:
		max_pos.x = min_pos.x
	if max_pos.y < min_pos.y:
		max_pos.y = min_pos.y
	return Vector2(clampf(position.x, min_pos.x, max_pos.x), clampf(position.y, min_pos.y, max_pos.y))


func _on_drag_handle_gui_input(event: InputEvent, popup_id: String, panel: Control) -> void:
	if not (event is InputEventMouseButton):
		return
	var mouse_event := event as InputEventMouseButton
	if mouse_event.button_index != MOUSE_BUTTON_LEFT:
		return
	if mouse_event.pressed:
		start_drag(popup_id, panel)
	else:
		finish_drag()
	accept_input()


func start_drag(popup_id: String, panel: Control) -> void:
	if panel == null:
		return
	drag_active = true
	drag_id = popup_id
	drag_panel = panel
	drag_offset = get_mouse_position() - panel.position
	panel.move_to_front()


func update_drag_position() -> void:
	if not drag_active or drag_panel == null:
		finish_drag()
		return
	var panel_size := drag_panel.size
	if panel_size.x <= 0.0 or panel_size.y <= 0.0:
		panel_size = drag_panel.custom_minimum_size
	var target_position := get_mouse_position() - drag_offset
	var clamped_position := clamp_position(target_position, panel_size)
	drag_panel.position = clamped_position
	if drag_id != "":
		saved_positions[drag_id] = clamped_position


func finish_drag() -> void:
	if drag_active and drag_panel != null and drag_id != "":
		saved_positions[drag_id] = clamp_position(drag_panel.position, drag_panel.size)
	drag_active = false
	drag_id = ""
	drag_panel = null
	drag_offset = Vector2.ZERO


func get_mouse_position() -> Vector2:
	if owner == null or owner.get_viewport() == null:
		return Vector2.ZERO
	return owner.get_viewport().get_mouse_position()


func get_viewport_size() -> Vector2:
	if owner == null or owner.get_viewport() == null:
		return Vector2(1280.0, 720.0)
	return owner.get_viewport().get_visible_rect().size


func accept_input() -> void:
	if owner != null and owner.get_viewport() != null:
		owner.get_viewport().set_input_as_handled()
