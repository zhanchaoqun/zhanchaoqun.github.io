extends Node2D
class_name DungeonWorld

const TILES := "res://assets/pixel/tiles.png"
const PROPS := "res://assets/pixel/props.png"
const ENEMY := "res://assets/pixel/enemy_spore.png"

var player: PixelPlayer
var _hint: Label
var _hint_bg: Sprite2D
var _title: Label
var _room_kind: String = ""
var _cleared: bool = false
var _built_for := -1

func _ready() -> void:
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	refresh()

func refresh() -> void:
	var idx := -1
	if not Game.dungeon.is_empty():
		idx = int(Game.dungeon.room_index)
	if idx == _built_for and get_child_count() > 0 and player != null:
		_sync_flags()
		_update_combat_visibility()
		return
	_built_for = idx
	for c in get_children():
		c.free()
	if Game.dungeon.is_empty():
		return
	_build()
	_update_combat_visibility()

func _sync_flags() -> void:
	if Game.dungeon.is_empty():
		return
	var rooms: Array = Game.dungeon.rooms
	var idx: int = clampi(int(Game.dungeon.room_index), 0, rooms.size() - 1)
	_room_kind = str(rooms[idx].kind)
	_cleared = bool(rooms[idx].cleared)

func _build() -> void:
	var rooms: Array = Game.dungeon.rooms
	var idx: int = clampi(int(Game.dungeon.room_index), 0, rooms.size() - 1)
	var room: Dictionary = rooms[idx]
	_room_kind = str(room.kind)
	_cleared = bool(room.cleared)
	var rng := RandomNumberGenerator.new()
	rng.seed = int(Game.dungeon.get("seed", 1)) + idx * 31

	# 柔和草地混铺，降低高对比噪点
	for y in range(17):
		for x in range(30):
			var id := 3
			if y == 0 or y == 16 or x == 0 or x == 29:
				id = 2
			elif rng.randf() < 0.04:
				id = 5
			elif rng.randf() < 0.12:
				id = 4
			PixelArt.sprite_from(TILES, Rect2(id * 16, 0, 16, 16), self, Vector2(x * 16, y * 16), 0)

	# 柔和暗角（田园而非阴森）
	for rect in [Rect2(16, 16, 48, 36), Rect2(416, 16, 48, 36), Rect2(16, 212, 48, 36), Rect2(416, 212, 48, 36)]:
		var dim := ColorRect.new()
		dim.color = Color(0.35, 0.28, 0.18, 0.18)
		dim.position = rect.position
		dim.size = rect.size
		dim.mouse_filter = Control.MOUSE_FILTER_IGNORE
		dim.z_index = 1
		add_child(dim)

	_add_wall_rect(Rect2(0, 0, 480, 16))
	_add_wall_rect(Rect2(0, 256, 480, 16))
	_add_wall_rect(Rect2(0, 0, 16, 270))
	_add_wall_rect(Rect2(464, 0, 16, 270))

	_title = PixelArt.make_label("房间 %d/%d · %s" % [idx + 1, rooms.size(), _kind_name(_room_kind)], 8, PixelArt.MOSS_6)
	_title.position = Vector2(140, 4)
	_title.z_index = 10
	_title.name = "RoomTitle"
	add_child(_title)

	if _room_kind in ["combat", "elite"] and not _cleared:
		PixelArt.sprite_from(ENEMY, Rect2(0, 0, 20, 20), self, Vector2(230, 120), 3)
	elif _room_kind == "exit":
		PixelArt.sprite_from(PROPS, Rect2(40, 40, 32, 20), self, Vector2(224, 120), 3)
	else:
		PixelArt.sprite_from(TILES, Rect2(6 * 16, 0, 16, 16), self, Vector2(232, 128), 2)

	PixelArt.sprite_from(PROPS, Rect2(0, 32, 32, 32), self, Vector2(416, 104), 2)

	_hint_bg = Sprite2D.new()
	_hint_bg.texture = PixelArt.tex("res://assets/pixel/ui_hint.png")
	_hint_bg.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_hint_bg.centered = false
	_hint_bg.z_index = 19
	_hint_bg.visible = false
	add_child(_hint_bg)
	_hint = PixelArt.make_label("", 8, PixelArt.AMBER_5)
	_hint.z_index = 20
	add_child(_hint)

	player = preload("res://scenes/pixel/Player.tscn").instantiate()
	player.position = Vector2(64, 140)
	add_child(player)

func _kind_name(k: String) -> String:
	return {
		"combat": "遭遇", "elite": "精英", "gather": "采集", "shrine": "祭坛",
		"investigate": "调查", "cache": "木匣", "exit": "出口", "trade": "交易",
	}.get(k, k)

func _add_wall_rect(r: Rect2) -> void:
	var body := StaticBody2D.new()
	var shape := CollisionShape2D.new()
	var rect := RectangleShape2D.new()
	rect.size = r.size
	shape.shape = rect
	shape.position = r.position + r.size * 0.5
	body.add_child(shape)
	add_child(body)

func _update_combat_visibility() -> void:
	var should_hide: bool = bool(Game.combat.get("active", false)) or Game.screen == "combat" or Game.screen == "result"
	if _title:
		_title.visible = not should_hide
	if _hint:
		_hint.visible = not should_hide and _hint.visible
	if _hint_bg:
		_hint_bg.visible = not should_hide and _hint_bg.visible
	if player:
		player.visible = not should_hide
		player.locked = should_hide

func _process(_delta: float) -> void:
	if player == null or Game.dungeon.is_empty():
		return
	if Game.combat.get("active", false) or Game.screen in ["combat", "result"]:
		_update_combat_visibility()
		return
	if player.locked:
		return
	_sync_flags()
	var p := player.position + Vector2(8, 12)
	var center := Rect2(210, 110, 60, 50)
	var door := Rect2(408, 100, 52, 52)
	var msg := ""
	var act := false
	if center.has_point(p):
		if not _cleared:
			msg = "E 探索"
			act = true
		elif _room_kind == "exit":
			msg = "E 离开"
			act = true
		else:
			msg = "去右门"
	elif door.has_point(p):
		if _cleared or _room_kind == "exit":
			msg = "E 前进"
			act = true
		else:
			msg = "先探索"
	if msg == "":
		_hint.visible = false
		_hint_bg.visible = false
	else:
		_hint.text = msg
		_hint.visible = true
		_hint_bg.visible = true
		var hp := player.position + Vector2(-16, -22)
		hp.x = clampf(hp.x, 4.0, 480.0 - 68.0)
		hp.y = clampf(hp.y, 4.0, 250.0)
		_hint_bg.position = hp
		_hint.position = hp + Vector2(8, 2)
	if act and (Input.is_action_just_pressed("interact") or Input.is_action_just_pressed("ui_accept")):
		_built_for = -1
		Game.explore_room()
	if Input.is_action_just_pressed("retreat"):
		Game.abandon_run()
