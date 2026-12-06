extends Node2D
class_name DungeonWorld

const TILES := "res://assets/pixel/tiles.png"
const PROPS := "res://assets/pixel/props.png"
const ENEMY := "res://assets/pixel/enemy_spore.png"

var player: PixelPlayer
var _hint: Label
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
		return
	_built_for = idx
	for c in get_children():
		c.free()
	if Game.dungeon.is_empty():
		return
	_build()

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

	for y in range(17):
		for x in range(30):
			var id := 4
			if y == 0 or y == 16 or x == 0 or x == 29:
				id = 2
			elif (x * y) % 13 == 0:
				id = 5
			PixelArt.sprite_from(TILES, Rect2(id * 16, 0, 16, 16), self, Vector2(x * 16, y * 16), 0)

	_add_wall_rect(Rect2(0, 0, 480, 16))
	_add_wall_rect(Rect2(0, 256, 480, 16))
	_add_wall_rect(Rect2(0, 0, 16, 270))
	_add_wall_rect(Rect2(464, 0, 16, 270))

	var title := PixelArt.make_label("雾廊 · 房间 %d/%d · %s" % [idx + 1, rooms.size(), _kind_name(_room_kind)], 8, Color("e8f6ff"))
	title.position = Vector2(16, 20)
	title.z_index = 10
	add_child(title)

	if _room_kind in ["combat", "elite"] and not _cleared:
		PixelArt.sprite_from(ENEMY, Rect2(0, 0, 20, 20), self, Vector2(230, 120), 3)
	elif _room_kind == "exit":
		PixelArt.sprite_from(PROPS, Rect2(40, 40, 32, 20), self, Vector2(224, 120), 3)
	else:
		PixelArt.sprite_from(TILES, Rect2(6 * 16, 0, 16, 16), self, Vector2(232, 128), 2)

	PixelArt.sprite_from(PROPS, Rect2(0, 32, 32, 32), self, Vector2(420, 112), 2)

	_hint = PixelArt.make_label("WASD 移动 · E 探索 · Q 撤回", 8, Color("f7f0c8"))
	_hint.position = Vector2(12, 250)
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

func _process(_delta: float) -> void:
	if player == null or player.locked or Game.dungeon.is_empty():
		return
	if Game.combat.get("active", false):
		return
	_sync_flags()
	var p := player.position + Vector2(8, 12)
	var center := Rect2(210, 110, 60, 50)
	var door := Rect2(410, 105, 48, 48)
	var msg := "WASD 移动 · Q 撤回工坊"
	var act := false
	if center.has_point(p):
		if not _cleared:
			msg = "E · 探索此间"
			act = true
		elif _room_kind == "exit":
			msg = "E · 离开雾廊"
			act = true
		else:
			msg = "已清理 · 去右侧门"
	elif door.has_point(p):
		if _cleared or _room_kind == "exit":
			msg = "E · 前进"
			act = true
		else:
			msg = "先探索房间中央"
	_hint.text = msg
	if act and (Input.is_action_just_pressed("interact") or Input.is_action_just_pressed("ui_accept")):
		_built_for = -1
		Game.explore_room()
	if Input.is_action_just_pressed("retreat"):
		Game.abandon_run()
