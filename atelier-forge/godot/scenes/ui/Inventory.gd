extends Control
class_name InventoryScreen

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
	var head := HBoxContainer.new()
	col.add_child(head)
	head.add_child(UiKit.label("库存与腰包", 26, UiKit.AMBER))
	var back := UiKit.button("返回大厅")
	back.pressed.connect(func(): Game.set_screen("hub"))
	head.add_child(back)

	col.add_child(UiKit.label("腰包（战斗携带）", 16, UiKit.MUTED))
	var waist := GridContainer.new()
	waist.columns = 3
	waist.add_theme_constant_override("h_separation", 8)
	waist.add_theme_constant_override("v_separation", 8)
	col.add_child(waist)
	for i in Game.waist.size():
		var slot := VBoxContainer.new()
		var rid = Game.waist[i]
		if rid == null:
			slot.add_child(UiKit.label("空格 %d" % (i + 1), 14, UiKit.MUTED))
		else:
			slot.add_child(UiKit.label(Content.recipe_name(str(rid)), 14))
			var unpack := UiKit.button("取回")
			var capture := i
			unpack.pressed.connect(func(): Game.unpack_waist(capture))
			slot.add_child(unpack)
		waist.add_child(slot)

	col.add_child(UiKit.label("成品", 16, UiKit.MUTED))
	for rid in Game.products.keys():
		var row := HBoxContainer.new()
		col.add_child(row)
		row.add_child(UiKit.label("%s x%d" % [Content.recipe_name(rid), int(Game.products[rid])], 15))
		var recipe: Dictionary = Content.RECIPES.get(rid, {})
		if recipe.get("combat", false):
			var pack := UiKit.button("装腰包", true)
			var capture_r: String = str(rid)
			pack.pressed.connect(func(): Game.pack_waist(capture_r))
			row.add_child(pack)

	col.add_child(UiKit.label("素材", 16, UiKit.MUTED))
	for mid in Game.materials.keys():
		col.add_child(UiKit.label("%s x%d" % [Content.material_name(mid), int(Game.materials[mid])], 14, UiKit.MUTED))
