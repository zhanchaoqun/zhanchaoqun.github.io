extends Control
class_name TitleScreen

func _ready() -> void:
	set_anchors_preset(PRESET_FULL_RECT)
	refresh()

func refresh() -> void:
	UiKit.clear(self)
	var root := UiKit.panel()
	add_child(root)
	var col := VBoxContainer.new()
	col.add_theme_constant_override("separation", 12)
	root.add_child(col)
	col.add_child(UiKit.label("macOS · Godot 本地单机", 14, UiKit.MUTED))
	col.add_child(UiKit.label("雾境炼金铺", 42, UiKit.AMBER))
	col.add_child(UiKit.label("调查、炼药、短途雾廊。配方书是唯一成长轴（存档 v4）。在 Mac 上用 Godot 打开本工程即可运行或导出 .app。", 16, UiKit.MUTED))
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 10)
	col.add_child(row)
	var start := UiKit.button("点燃炉火", true)
	start.pressed.connect(func(): Game.new_game())
	row.add_child(start)
	if Game.has_save():
		var cont := UiKit.button("继续经营")
		cont.pressed.connect(func(): Game.continue_game())
		row.add_child(cont)
