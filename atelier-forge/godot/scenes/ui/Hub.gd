extends Control
class_name HubScreen

func _ready() -> void:
	set_anchors_preset(PRESET_FULL_RECT)
	refresh()

func refresh() -> void:
	UiKit.clear(self)
	var ch: Dictionary = Content.chapter(Game.chapter)
	var root := UiKit.panel()
	add_child(root)
	var col := VBoxContainer.new()
	col.add_theme_constant_override("separation", 10)
	root.add_child(col)

	var top := HBoxContainer.new()
	top.add_theme_constant_override("separation", 16)
	col.add_child(top)
	var art := TextureRect.new()
	art.custom_minimum_size = Vector2(220, 160)
	art.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	art.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	if ResourceLoader.exists("res://assets/chars/player_sprite.jpg"):
		art.texture = load("res://assets/chars/player_sprite.jpg")
	top.add_child(art)
	var copy := VBoxContainer.new()
	copy.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top.add_child(copy)
	var act_name: String = Content.ACT_NAMES.get(int(ch.get("act", 1)), "")
	copy.add_child(UiKit.label("第 %d 幕 · %s · 第 %d 章" % [int(ch.get("act", 1)), act_name, Game.chapter], 14, UiKit.MUTED))
	copy.add_child(UiKit.label(str(ch.get("title", "")), 28, UiKit.AMBER))
	copy.add_child(UiKit.label(str(ch.get("summary", "")), 15, UiKit.MUTED))
	var missing: Array = Game.chapter_missing()
	var goal: String = "条件已齐，可去主线领取进度。" if missing.is_empty() else "；".join(PackedStringArray(missing))
	copy.add_child(UiKit.label("当前目标：%s" % goal, 15, UiKit.PINE))
	copy.add_child(UiKit.label("HP %d/%d · ATK %d · DEF %d" % [Game.player.hp, Game.player.max_hp, Game.player.atk, Game.player.def], 14, UiKit.MUTED))

	var grid := GridContainer.new()
	grid.columns = 3
	grid.add_theme_constant_override("h_separation", 8)
	grid.add_theme_constant_override("v_separation", 8)
	col.add_child(grid)

	_nav(grid, "炼金台", "workshop")
	_nav(grid, "库存与腰包", "inventory")
	_nav(grid, "主线手记", "story")
	if Game.chapter >= 2 and not ("inv_reveal_choice" in Game.investigations_done):
		var inv := UiKit.button("调查：雾丝抉择", true)
		inv.pressed.connect(func(): Game.start_investigate())
		grid.add_child(inv)
	var dungeon := UiKit.button("进入雾廊", true)
	dungeon.pressed.connect(func(): Game.enter_dungeon())
	grid.add_child(dungeon)
	var rest := UiKit.button("炉边休息")
	rest.pressed.connect(func(): Game.rest())
	grid.add_child(rest)

func _nav(parent: Node, text: String, screen: String) -> void:
	var b := UiKit.button(text)
	b.pressed.connect(func(): Game.set_screen(screen))
	parent.add_child(b)
