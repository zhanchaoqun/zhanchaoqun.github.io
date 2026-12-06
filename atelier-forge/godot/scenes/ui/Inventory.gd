extends Control
class_name InventoryScreen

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
	col.add_child(head)
	var title := UiKit.label("库存与腰包", 26, UiKit.AMBER)
	title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	head.add_child(title)
	var back := UiKit.button("返回大厅")
	back.custom_minimum_size = Vector2(120, 40)
	back.size_flags_horizontal = Control.SIZE_SHRINK_END
	back.pressed.connect(func(): Game.set_screen("hub"))
	head.add_child(back)

	col.add_child(UiKit.label("腰包（战斗携带）", 16, UiKit.MUTED))
	var waist := GridContainer.new()
	waist.columns = 3
	waist.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	waist.add_theme_constant_override("h_separation", 10)
	waist.add_theme_constant_override("v_separation", 10)
	col.add_child(waist)
	for i in Game.waist.size():
		var slot := PanelContainer.new()
		slot.custom_minimum_size = Vector2(160, 72)
		slot.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		var sb := StyleBoxFlat.new()
		sb.bg_color = Color(1, 1, 1, 0.55)
		sb.set_border_width_all(1)
		sb.border_color = Color(0.35, 0.55, 0.45, 0.25)
		sb.set_corner_radius_all(4)
		sb.content_margin_left = 10
		sb.content_margin_right = 10
		sb.content_margin_top = 8
		sb.content_margin_bottom = 8
		slot.add_theme_stylebox_override("panel", sb)
		waist.add_child(slot)
		var box := VBoxContainer.new()
		slot.add_child(box)
		var rid = Game.waist[i]
		if rid == null:
			box.add_child(UiKit.label("空格 %d" % (i + 1), 14, UiKit.MUTED))
		else:
			box.add_child(UiKit.label(Content.recipe_name(str(rid)), 14))
			var unpack := UiKit.button("取回")
			unpack.custom_minimum_size = Vector2(80, 32)
			unpack.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
			var capture := i
			unpack.pressed.connect(func(): Game.unpack_waist(capture))
			box.add_child(unpack)

	col.add_child(UiKit.label("成品", 16, UiKit.MUTED))
	for rid in Game.products.keys():
		var row := HBoxContainer.new()
		row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		col.add_child(row)
		var name_l := UiKit.label("%s x%d" % [Content.recipe_name(str(rid)), int(Game.products[rid])], 15)
		name_l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		row.add_child(name_l)
		var recipe: Dictionary = Content.RECIPES.get(rid, {})
		if recipe.get("combat", false):
			var pack := UiKit.button("装腰包", true)
			pack.custom_minimum_size = Vector2(100, 36)
			pack.size_flags_horizontal = Control.SIZE_SHRINK_END
			var capture_r: String = str(rid)
			pack.pressed.connect(func(): Game.pack_waist(capture_r))
			row.add_child(pack)

	col.add_child(UiKit.label("素材", 16, UiKit.MUTED))
	for mid in Game.materials.keys():
		col.add_child(UiKit.label("%s x%d" % [Content.material_name(str(mid)), int(Game.materials[mid])], 14, UiKit.MUTED))
