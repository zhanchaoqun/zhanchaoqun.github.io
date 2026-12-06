extends Control
class_name WorkshopScreen

func _ready() -> void:
	set_anchors_preset(PRESET_FULL_RECT)
	refresh()

func refresh() -> void:
	UiKit.clear(self)
	var root := UiKit.panel()
	add_child(root)
	var col := VBoxContainer.new()
	col.add_theme_constant_override("separation", 8)
	root.add_child(col)
	var head := HBoxContainer.new()
	col.add_child(head)
	head.add_child(UiKit.label("炼金台", 26, UiKit.AMBER))
	var back := UiKit.button("返回大厅")
	back.pressed.connect(func(): Game.set_screen("hub"))
	head.add_child(back)

	for rid in Game.unlocked_recipes:
		var recipe: Dictionary = Content.RECIPES.get(rid, {})
		if recipe.is_empty():
			continue
		if recipe.get("pair", "") != "":
			var pair: String = recipe.pair
			if Game.exclusive_choices.has(pair) and Game.exclusive_choices[pair] != recipe.choice:
				continue
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 10)
		col.add_child(row)
		var info := VBoxContainer.new()
		info.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		row.add_child(info)
		info.add_child(UiKit.label(str(recipe.name), 18))
		info.add_child(UiKit.label(str(recipe.desc), 13, UiKit.MUTED))
		var needs := []
		for mid in recipe.inputs.keys():
			needs.append("%s %d/%d" % [Content.material_name(mid), int(Game.materials.get(mid, 0)), int(recipe.inputs[mid])])
		info.add_child(UiKit.label(" · ".join(needs), 12, UiKit.MUTED))
		var craft := UiKit.button("炼成", true)
		var capture: String = str(rid)
		craft.pressed.connect(func(): Game.craft(capture))
		row.add_child(craft)
