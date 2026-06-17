extends SceneTree

const OUT_DIR := "D:/\\.Projecte/Repos/GameJam/reference/godot"

var scene: Node


func _initialize() -> void:
	call_deferred("_run")


func _run() -> void:
	var packed := load("res://scenes/main.tscn")
	if packed == null:
		printerr("Could not load main scene")
		quit(1)
		return

	scene = packed.instantiate()
	root.add_child(scene)
	await _settle()
	_capture("01_start_crew_select.png")

	if scene.has_method("select_singleplayer_mode"):
		scene.select_singleplayer_mode()
	await _settle()
	_capture("02_normal_ship.png")

	if scene.has_method("open_inventory_menu"):
		scene.open_inventory_menu()
	await _settle()
	_capture("05_inventory_popup.png")
	if scene.has_method("close_inventory_menu"):
		scene.close_inventory_menu()

	if scene.has_method("start_enemy_encounter"):
		scene.start_enemy_encounter()
	await _settle()
	_capture("03_combat.png")

	if scene.has_method("pause_create_test_hull_breach"):
		scene.pause_create_test_hull_breach()
	elif scene.has_method("create_random_hull_breach"):
		scene.create_random_hull_breach()
	await _settle()
	_capture("04_hull_breach.png")

	if scene.has_method("cleanup_for_test"):
		scene.cleanup_for_test()
	scene.queue_free()
	await process_frame
	quit(0)


func _settle() -> void:
	for i in range(12):
		await process_frame


func _capture(file_name: String) -> void:
	var image := root.get_texture().get_image()
	var error := image.save_png(OUT_DIR + "/" + file_name)
	if error != OK:
		printerr("Failed to save " + file_name + ": " + str(error))
