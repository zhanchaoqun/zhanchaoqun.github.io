extends Control
class_name WorkshopScreen

func _ready() -> void:
	set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	refresh()

func refresh() -> void:
	UiKit.clear(self)
	var root := UiKit.panel()
	add_child(root)
	var col := UiKit.scroll_body(root)

	var head := HBoxContainer.new()
	head.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	head.add_theme_constant_override("separation", 12)
	col.add_child(head)
	var title := UiKit.label("炼金台", 26, UiKit.AMBER)
	title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	head.add_child(title)
	var back := UiKit.button("返回大厅")
	back.size_flags_horizontal = Control.SIZE_SHRINK_END
	back.custom_minimum_size = Vector2(120, 40)
	back.pressed.connect(func(): Game.set_screen("hub"))
	head.add_child(back)

	for rid in Game.unlocked_recipes:
		var recipe: Dictionary = Content.RECIPES.get(rid, {})
		if recipe.is_empty():
			continue
		if recipe.get("pair", "") != "":
			var pair: String = str(recipe.pair)
			if Game.exclusive_choices.has(pair) and str(Game.exclusive_choices[pair]) != str(recipe.choice):
				continue

		var card := PanelContainer.new()
		card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		var card_sb := StyleBoxFlat.new()
		card_sb.bg_color = Color(1, 1, 1, 0.55)
		card_sb.set_border_width_all(1)
		card_sb.border_color = Color(0.35, 0.55, 0.45, 0.25)
		card_sb.set_corner_radius_all(4)
		card_sb.content_margin_left = 12
		card_sb.content_margin_right = 12
		card_sb.content_margin_top = 10
		card_sb.content_margin_bottom = 10
		card.add_theme_stylebox_override("panel", card_sb)
		col.add_child(card)

		var row := HBoxContainer.new()
		row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		row.add_theme_constant_override("separation", 12)
		card.add_child(row)

		var info := VBoxContainer.new()
		info.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		info.add_theme_constant_override("separation", 4)
		row.add_child(info)
		info.add_child(UiKit.label(str(recipe.name), 18))
		info.add_child(UiKit.label(str(recipe.desc), 13, UiKit.MUTED, true))
		var needs: PackedStringArray = []
		for mid in recipe.inputs.keys():
			needs.append("%s %d/%d" % [Content.material_name(str(mid)), int(Game.materials.get(mid, 0)), int(recipe.inputs[mid])])
		info.add_child(UiKit.label(" · ".join(needs), 12, UiKit.MUTED, true))

		var craft := UiKit.button("炼成", true)
		craft.custom_minimum_size = Vector2(100, 40)
		craft.size_flags_horizontal = Control.SIZE_SHRINK_END
		craft.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		var capture: String = str(rid)
		craft.pressed.connect(func(): Game.craft(capture))
		row.add_child(craft)
