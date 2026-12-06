extends Control
class_name CombatScreen

func _ready() -> void:
	set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	refresh()

func refresh() -> void:
	UiKit.clear(self)
	var root := UiKit.panel()
	add_child(root)
	var col := UiKit.scroll_body(root)
	if not Game.combat.get("active", false):
		col.add_child(UiKit.label("没有战斗。", 14, UiKit.MUTED))
		return
	var eid: String = str(Game.combat.enemy_id)
	var edef: Dictionary = Content.ENEMIES[eid]
	var row := HBoxContainer.new()
	row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row.add_theme_constant_override("separation", 20)
	col.add_child(row)
	var player_art := TextureRect.new()
	player_art.custom_minimum_size = Vector2(140, 140)
	player_art.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	player_art.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	if ResourceLoader.exists("res://assets/chars/player_sprite.jpg"):
		player_art.texture = load("res://assets/chars/player_sprite.jpg")
	row.add_child(player_art)
	var mid := VBoxContainer.new()
	mid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row.add_child(mid)
	mid.add_child(UiKit.label("你  HP %d/%d" % [Game.player.hp, Game.player.max_hp], 16))
	mid.add_child(UiKit.label("%s  HP %d" % [edef.name, int(Game.combat.enemy_hp)], 16, UiKit.AMBER))
	var enemy_art := TextureRect.new()
	enemy_art.custom_minimum_size = Vector2(140, 140)
	enemy_art.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	enemy_art.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	var epath := "res://assets/chars/enemy_spore_mite.jpg"
	if ResourceLoader.exists(epath):
		enemy_art.texture = load(epath)
	row.add_child(enemy_art)

	for line in Game.combat.get("log", []):
		col.add_child(UiKit.label(str(line), 12, UiKit.MUTED, true))

	var actions := HBoxContainer.new()
	actions.add_theme_constant_override("separation", 8)
	col.add_child(actions)
	for pair in [["攻击", "attack", true], ["防御", "guard", false], ["用药", "item", false]]:
		var b := UiKit.button(str(pair[0]), bool(pair[2]))
		b.custom_minimum_size = Vector2(90, 40)
		b.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
		var act: String = str(pair[1])
		b.pressed.connect(func(): Game.combat_action(act))
		actions.add_child(b)
	var flee := UiKit.button("逃跑")
	flee.custom_minimum_size = Vector2(90, 40)
	flee.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	flee.pressed.connect(func(): Game.flee_combat())
	actions.add_child(flee)
