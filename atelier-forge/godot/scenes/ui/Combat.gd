extends Control
class_name CombatScreen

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
	if not Game.combat.get("active", false):
		col.add_child(UiKit.label("没有战斗。", 14, UiKit.MUTED))
		return
	var eid: String = Game.combat.enemy_id
	var edef: Dictionary = Content.ENEMIES[eid]
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 20)
	col.add_child(row)
	var player_art := TextureRect.new()
	player_art.custom_minimum_size = Vector2(160, 160)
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
	enemy_art.custom_minimum_size = Vector2(160, 160)
	enemy_art.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	enemy_art.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	var epath := "res://assets/chars/enemy_spore_mite.jpg"
	if ResourceLoader.exists(epath):
		enemy_art.texture = load(epath)
	row.add_child(enemy_art)

	for line in Game.combat.get("log", []):
		col.add_child(UiKit.label(str(line), 12, UiKit.MUTED))

	var actions := HBoxContainer.new()
	actions.add_theme_constant_override("separation", 8)
	col.add_child(actions)
	var atk := UiKit.button("攻击", true)
	atk.pressed.connect(func(): Game.combat_action("attack"))
	actions.add_child(atk)
	var guard := UiKit.button("防御")
	guard.pressed.connect(func(): Game.combat_action("guard"))
	actions.add_child(guard)
	var item := UiKit.button("用药")
	item.pressed.connect(func(): Game.combat_action("item"))
	actions.add_child(item)
	var flee := UiKit.button("逃跑")
	flee.pressed.connect(func(): Game.flee_combat())
	actions.add_child(flee)
