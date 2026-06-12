extends SceneTree


func _initialize() -> void:
	call_deferred("_run")


func _run() -> void:
	var packed := load("res://scenes/main.tscn")
	if packed == null:
		printerr("SMOKE FAIL: main scene could not be loaded.")
		quit(1)
		return

	var scene: Node = packed.instantiate()
	root.add_child(scene)
	await process_frame

	if not scene.has_method("run_smoke_checks"):
		printerr("SMOKE FAIL: main scene has no smoke check method.")
		quit(1)
		return

	var result: Dictionary = scene.run_smoke_checks()
	if not result.get("ok", false):
		printerr("SMOKE FAIL:")
		for failure in result.get("failures", []):
			printerr("- " + str(failure))
		if scene.has_method("cleanup_for_test"):
			scene.cleanup_for_test()
		scene.queue_free()
		await process_frame
		await process_frame
		quit(1)
		return

	print("SMOKE OK: prototype scene loaded and core gameplay checks passed.")
	if scene.has_method("cleanup_for_test"):
		scene.cleanup_for_test()
	scene.queue_free()
	await process_frame
	await process_frame
	quit(0)
