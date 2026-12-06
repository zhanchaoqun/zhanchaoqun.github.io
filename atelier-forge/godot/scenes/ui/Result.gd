extends Control
class_name ResultScreen

func _ready() -> void:
	set_anchors_preset(PRESET_FULL_RECT)
	refresh()

func refresh() -> void:
	UiKit.clear(self)
	var root := UiKit.panel()
	add_child(root)
	var col := VBoxContainer.new()
	col.add_theme_constant_override("separation", 10)
	root.add_child(col)
	var rr: Dictionary = Game.run_result
	var survived: bool = rr.get("survived", false)
	col.add_child(UiKit.label("安全撤回" if survived else "战败归来", 14, UiKit.MUTED))
	col.add_child(UiKit.label("短途结束" if survived else "在黑暗中倒下", 28, UiKit.AMBER))
	col.add_child(UiKit.label(str(rr.get("message", "")), 15))
	col.add_child(UiKit.label("清理房间：%d" % int(rr.get("rooms", 0)), 14, UiKit.MUTED))
	for mid in rr.get("materials", {}).keys():
		col.add_child(UiKit.label("%s x%d" % [Content.material_name(mid), int(rr.materials[mid])], 14))
	var collect := UiKit.button("收入工坊", true)
	collect.pressed.connect(func(): Game.collect_run())
	col.add_child(collect)
