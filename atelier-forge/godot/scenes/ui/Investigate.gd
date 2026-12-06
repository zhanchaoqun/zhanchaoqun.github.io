extends Control
class_name InvestigateScreen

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
	col.add_child(UiKit.label("互斥调查 · 雾丝抉择", 26, UiKit.AMBER))
	col.add_child(UiKit.label("只能选一边。另一条配方会从你的书里消失。", 14, UiKit.MUTED))
	for c in Content.INVESTIGATE_REVEAL.choices:
		var b := UiKit.button(str(c.label), true)
		var capture: String = c.id
		b.pressed.connect(func(): Game.choose_investigate(capture))
		col.add_child(b)
