extends Control
class_name DialogueScreen

var _index: int = 0

func _ready() -> void:
	set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	refresh()

func refresh() -> void:
	_index = 0
	_draw()

func _draw() -> void:
	UiKit.clear(self)
	var d: Dictionary = Game.dialogue
	var lines: Array = d.get("lines", [])
	if lines.is_empty():
		Game.finish_dialogue()
		return
	_index = mini(_index, lines.size() - 1)
	var line: Dictionary = lines[_index]
	var root := UiKit.panel()
	add_child(root)
	var col := UiKit.scroll_body(root)
	col.add_child(UiKit.label(str(d.get("title", "对白")), 22, UiKit.AMBER))
	col.add_child(UiKit.label(str(line.get("speaker", "")), 14, UiKit.PINE))
	col.add_child(UiKit.label(str(line.get("text", "")), 18, UiKit.INK, true))
	col.add_child(UiKit.label("%d / %d" % [_index + 1, lines.size()], 12, UiKit.MUTED))
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 8)
	col.add_child(row)
	if _index < lines.size() - 1:
		var skip := UiKit.button("跳过")
		skip.custom_minimum_size = Vector2(100, 40)
		skip.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
		skip.pressed.connect(func(): Game.finish_dialogue())
		row.add_child(skip)
	var next := UiKit.button("结束" if _index >= lines.size() - 1 else "下一句", true)
	next.custom_minimum_size = Vector2(100, 40)
	next.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	next.pressed.connect(_advance)
	row.add_child(next)

func _advance() -> void:
	var lines: Array = Game.dialogue.get("lines", [])
	if _index >= lines.size() - 1:
		Game.finish_dialogue()
	else:
		_index += 1
		_draw()
