extends Control
class_name ResultScreen

func _ready() -> void:
	set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	refresh()

func refresh() -> void:
	UiKit.clear(self)
	var root := UiKit.panel()
	add_child(root)
	var col := UiKit.scroll_body(root)
	var rr: Dictionary = Game.run_result
	var survived: bool = rr.get("survived", false)
	col.add_child(UiKit.label("安全撤回" if survived else "战败归来", 14, UiKit.MUTED))
	col.add_child(UiKit.label("短途结束" if survived else "在黑暗中倒下", 28, UiKit.AMBER))
	col.add_child(UiKit.label(str(rr.get("message", "")), 15, UiKit.INK, true))
	col.add_child(UiKit.label("清理房间：%d" % int(rr.get("rooms", 0)), 14, UiKit.MUTED))
	for mid in rr.get("materials", {}).keys():
		col.add_child(UiKit.label("%s x%d" % [Content.material_name(str(mid)), int(rr.materials[mid])], 14))
	var collect := UiKit.button("收入工坊", true)
	collect.custom_minimum_size = Vector2(140, 40)
	collect.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	collect.pressed.connect(func(): Game.collect_run())
	col.add_child(collect)
