extends SceneTree

# Compare neutral plates only. Exclude the empty field so the reported
# error cannot be diluted by increasing the amount of space around a pose.
func _init() -> void:
	var paths := OS.get_cmdline_user_args()
	if paths.size() != 2:
		push_error("Pass the Canvas reference and the native --plate PNG after --.")
		quit(1)
		return
	var a := Image.load_from_file(paths[0])
	var b := Image.load_from_file(paths[1])
	if not a or not b or a.is_empty() or a.get_size() != b.get_size():
		push_error("Both plates must load and have the same dimensions.")
		quit(1)
		return
	var background := Color("081429")
	if a.get_pixel(0, 0) != background or b.get_pixel(0, 0) != background:
		push_error("Expected neutral plates on #081429.")
		quit(1)
		return
	var pixels := 0
	var total := 0.0
	for y in a.get_height():
		for x in a.get_width():
			var p := a.get_pixel(x, y)
			var q := b.get_pixel(x, y)
			if p == background and q == background:
				continue
			var d := p - q
			total += absf(d.r) + absf(d.g) + absf(d.b)
			pixels += 1
	if not pixels:
		push_error("Neither plate contained a visible part.")
		quit(1)
		return
	print("%d foreground pixels. Mean absolute RGB error %.3f / 255." % [pixels, total * 255 / (3 * pixels)])
	quit()
