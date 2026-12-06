extends Control
class_name TitleScreen

func _ready() -> void:
	set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	refresh()

func refresh() -> void:
	UiKit.clear(self)
	var root := UiKit.panel()
	add_child(root)
	var col := UiKit.scroll_body(root)
	col.add_child(UiKit.label("macOS · Godot 本地单机", 14, UiKit.MUTED))
	col.add_child(UiKit.label("雾境炼金铺", 44, UiKit.AMBER))
	col.add_child(UiKit.label("调查、炼药、短途雾廊。配方书是唯一成长轴（存档 v4）。在 Mac 上用 Godot 打开本工程即可运行或导出 .app。", 16, UiKit.MUTED, true))
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 12)
	col.add_child(row)
	var start := UiKit.button("点燃炉火", true)
	start.custom_minimum_size = Vector2(160, 44)
	start.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	start.pressed.connect(func(): Game.new_game())
	row.add_child(start)
	if Game.has_save():
		var cont := UiKit.button("继续经营")
		cont.custom_minimum_size = Vector2(160, 44)
		cont.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
		cont.pressed.connect(func(): Game.continue_game())
		row.add_child(cont)
