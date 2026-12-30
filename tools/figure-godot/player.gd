extends Node2D

# One clip contains crops shared across all frames and per-frame draw calls.
# Keep the basis intact, including negative determinants (flipped limbs).
const GOLD := Color("f1c47e")
const MILK := Color("f4eedf")
const SEA := Color("90ece3")
const ASH := Color("aabbd2")
const RULE := Color("314360")
const TRACK := Rect2(42, 650, 876, 24)
const STAGE := Vector2(480, 335)

var sprites := {}
var frames := []
var labels := []
var starts := [0]
var fps := 0.0
var frame := 0
var fraction := 0.0
var rate := 1.0
var playing := true
var dragging := false
var trails := false
var plate := false
var bounds := Rect2i()


func _ready() -> void:
	# Match the bilinear reference composite. The painted layers have already
	# been prefiltered at crop time by the browser.
	texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	var problem := read_clip()
	if problem:
		push_error(problem)
		get_tree().quit(1)
		return
	var path := ""
	for arg in OS.get_cmdline_user_args():
		if arg == "--check":
			get_tree().quit(check())
			return
		if arg.begins_with("--frame="):
			seek(arg.trim_prefix("--frame=").to_int())
		if arg.begins_with("--png="):
			path = arg.trim_prefix("--png=")
		if arg == "--plate":
			plate = true
	if path:
		if DisplayServer.get_name() == "headless":
			push_error("Please use a display for --png, or --check for a headless test.")
			get_tree().quit(1)
			return
		playing = false
		await RenderingServer.frame_post_draw
		var image := get_viewport().get_texture().get_image()
		if plate:
			image = image.get_region(bounds)
		var error := image.save_png(path)
		if error != OK:
			push_error("Could not write %s (%s)" % [path, error_string(error)])
		get_tree().quit(error)


func read_clip() -> String:
	var file := FileAccess.open("res://clip.json", FileAccess.READ)
	if not file:
		return "Missing clip.json. Run node tools/figure.cjs --godot after building the web game."
	var data = JSON.parse_string(file.get_as_text())
	if not data is Dictionary or not data.get("frames") is Array or data.frames.is_empty():
		return "Expected a nonempty frames array in clip.json."
	fps = float(data.get("fps", 0))
	if fps <= 0 or not is_finite(fps):
		return "Invalid frame rate."
	var size := Vector2(data.get("width", 0), data.get("height", 0))
	if size.x <= 0 or size.y <= 0:
		return "Missing clip dimensions."
	labels = data.get("labels", [])
	if not labels.is_empty() and labels.size() != data.frames.size():
		return "Expected one label per frame."
	var origin := STAGE - size / 2
	bounds = Rect2i(origin, size)
	for i in data.frames.size():
		var poses := []
		if i and not labels.is_empty() and labels[i] != labels[i - 1]:
			starts.append(i)
		if not data.frames[i] is Array or data.frames[i].is_empty():
			return "Missing draw list at frame %d." % i
		for d in data.frames[i]:
			if not d is Array or d.size() != 8:
				return "Invalid draw call at frame %d." % i
			for k in range(1, 8):
				if (not d[k] is float and not d[k] is int) or not is_finite(d[k]):
					return "Invalid matrix or opacity at frame %d." % i
			if d[7] < 0 or d[7] > 1:
				return "Invalid opacity at frame %d." % i
			var id := str(d[0]).trim_suffix(".png")
			if not id.is_valid_filename():
				return "Invalid sprite name at frame %d." % i
			if not sprites.has(id):
				var image := Image.load_from_file("res://textures/" + id + ".png")
				if not image or image.is_empty():
					return "Could not decode %s.png." % id
				image.fix_alpha_edges()
				sprites[id] = ImageTexture.create_from_image(image)
			var matrix := Transform2D(Vector2(d[1], d[2]), Vector2(d[3], d[4]), origin + Vector2(d[5], d[6]))
			poses.append([sprites[id], matrix, d[7]])
		frames.append(poses)
	return ""


func seek(index: int) -> void:
	playing = false
	fraction = 0
	frame = clampi(index, 0, frames.size() - 1)
	queue_redraw()


func _process(delta: float) -> void:
	if playing and not frames.is_empty():
		fraction += delta * fps * rate
		if fraction >= 1:
			frame = (frame + int(fraction)) % frames.size()
			fraction -= int(fraction)
			queue_redraw()


func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT:
		dragging = event.pressed and TRACK.has_point(event.position)
	if dragging and event is InputEventMouse:
		seek(roundi((frames.size() - 1) * (event.position.x - TRACK.position.x) / TRACK.size.x))
	if event is InputEventKey and event.pressed:
		match event.keycode:
			KEY_SPACE:
				if not event.echo:
					playing = not playing
			KEY_LEFT: seek(frame - 1)
			KEY_RIGHT: seek(frame + 1)
			KEY_HOME: seek(0)
			KEY_END: seek(frames.size() - 1)
			KEY_TAB: seek(starts[(starts.bsearch(frame, false)) % starts.size()])
			KEY_1: rate = 0.25
			KEY_2: rate = 0.5
			KEY_3: rate = 1.0
			KEY_O:
				if not event.echo:
					trails = not trails
			KEY_ESCAPE: get_tree().quit()
		queue_redraw()


func check() -> int:
	var calls := 0
	for i in frames.size():
		seek(i)
		var overlaps := false
		for p in frames[frame]:
			calls += 1
			var box: Rect2 = p[1] * Rect2(Vector2.ZERO, p[0].get_size())
			if p[2] > 0 and box.intersects(Rect2(bounds)):
				overlaps = true
		if not overlaps:
			push_error("Empty stage on frame %d." % i)
			return 1
	_process(1.0 / fps)
	if playing or frame != frames.size() - 1:
		push_error("Paused scrub failed.")
		return 1
	playing = true
	_process(1.01 / fps)
	if frame != 0:
		push_error("Loop failed.")
		return 1
	var pixels := 0
	for texture in sprites.values():
		pixels += texture.get_width() * texture.get_height()
	print("PASS  %d frames, %d crops, %d transforms, %d sections at %s fps." % [
		frames.size(), sprites.size(), calls, starts.size(), String.num(fps, 2)])
	print("%.2f s, %.2f transforms per frame, %.2f MiB of shared crops (RGBA8 equivalent)." % [
		frames.size() / fps, float(calls) / frames.size(), pixels * 4.0 / 1048576])
	return 0


func actor(i: int, tint: Color) -> void:
	for p in frames[i]:
		draw_set_transform_matrix(p[1])
		draw_texture(p[0], Vector2.ZERO, tint * Color(1, 1, 1, p[2]))
	draw_set_transform_matrix(Transform2D.IDENTITY)


func caption(x: int, y: int, text: String, size: int, color: Color, right := false) -> void:
	var face := ThemeDB.fallback_font
	if right:
		x -= roundi(face.get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, size).x)
	draw_string(face, Vector2(x, y), text, HORIZONTAL_ALIGNMENT_LEFT, -1, size, color)


func _draw() -> void:
	if frames.is_empty():
		return
	if plate:
		draw_rect(bounds, Color("081429"))
		actor(frame, Color.WHITE)
		return
	# A registration dial, with a quiet centre for judging the silhouette.
	for r in range(440, 0, -8):
		draw_circle(STAGE, r, Color("060c19").lerp(Color("192f4a"), 1.0 - r / 440.0))
	for r in [210, 246, 260]:
		draw_arc(STAGE, r, 0, TAU, 192, Color("20334b"), 1, true)
	for i in 120:
		var axis := Vector2.RIGHT.rotated(TAU * i / 120.0)
		var major := i % 10 == 0
		draw_line(STAGE + axis * (232 if major else 242), STAGE + axis * 246,
			Color("987f61") if major else RULE, 1, true)
	if trails:
		if frame >= 3 and (labels.is_empty() or labels[frame] == labels[frame - 3]):
			actor(frame - 3, Color(1, 0.7, 0.4, 0.23))
		if frame + 3 < frames.size() and (labels.is_empty() or labels[frame] == labels[frame + 3]):
			actor(frame + 3, Color(0.5, 1, 1, 0.23))
	actor(frame, Color.WHITE)
	for y in [63, 607]:
		draw_line(Vector2(42, y), Vector2(918, y), RULE)
	caption(42, 41, "THE HIGH-WATER MARK", 16, GOLD)
	caption(918, 41, "FIGURE STUDY     /     GODOT  4.6", 14, ASH, true)
	caption(42, 639, str(labels[frame]) if labels else "Figure", 20, MILK)
	caption(918, 638, "%s     %s×      /      %s FPS      /      %03d   of   %03d" % [
		"PLAY" if playing else "HOLD", String.num(rate, 2), String.num(fps, 2), frame + 1, frames.size()], 14, SEA, true)
	var cursor := TRACK.size.x / maxi(1, frames.size() - 1)
	var pos := TRACK.position + Vector2(0, 12)
	draw_line(pos, pos + Vector2(876, 0), RULE, 3)
	draw_line(pos, pos + Vector2(cursor * frame, 0), GOLD, 3)
	for i in starts:
		draw_rect(Rect2(pos + Vector2(cursor * i, -5), Vector2(2, 10)), ASH)
	draw_circle(pos + Vector2(cursor * frame, 0), 6, GOLD)
	caption(42, 696, "Space   Play / pause       ← →   Step       Tab   Next       1 2 3   Speed       O   Onion skin", 14, ASH)
	caption(918, 696, "Esc   Exit", 14, ASH, true)
