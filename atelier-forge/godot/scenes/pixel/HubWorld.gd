extends Node2D
class_name HubWorld

signal request_menu(kind: String)

const TILES := "res://assets/pixel/tiles.png"
const PROPS := "res://assets/pixel/props.png"

var player: PixelPlayer
var _hint: Label
var _near: String = ""

func _ready() -> void:
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_build_room()
	_spawn_player()
	_hint = PixelArt.make_label("", 8, Color("f7f0c8"))
	_hint.z_index = 20
	add_child(_hint)

func _build_room() -> void:
	# 30x17 tiles around 480x270
	for y in range(17):
		for x in range(30):
			var id := 0
			if y == 0 or x == 0 or x == 29 or y == 16:
				id = 2
			elif y >= 14:
				id = 3 if (x + y) % 5 == 0 else 0
			elif (x + y * 3) % 11 == 0:
				id = 5
			else:
				id = 0
			if x >= 20 and x <= 24 and y >= 10 and y <= 13:
				id = 6
			var s := PixelArt.sprite_from(TILES, Rect2(id * 16, 0, 16, 16), self, Vector2(x * 16, y * 16), 0)
			s.name = "t_%d_%d" % [x, y]

	# walls collision
	_add_wall_rect(Rect2(0, 0, 480, 16))
	_add_wall_rect(Rect2(0, 256, 480, 16))
	_add_wall_rect(Rect2(0, 0, 16, 270))
	_add_wall_rect(Rect2(464, 0, 16, 270))

	# props
	PixelArt.sprite_from(PROPS, Rect2(0, 0, 32, 32), self, Vector2(336, 160), 2) # cauldron
	PixelArt.sprite_from(PROPS, Rect2(40, 8, 24, 20), self, Vector2(80, 64), 2) # chest
	PixelArt.sprite_from(PROPS, Rect2(72, 4, 32, 28), self, Vector2(48, 180), 2) # bed
	PixelArt.sprite_from(PROPS, Rect2(112, 4, 24, 32), self, Vector2(200, 48), 2) # book
	PixelArt.sprite_from(PROPS, Rect2(0, 32, 32, 32), self, Vector2(420, 112), 2) # door

	_label_at(Vector2(330, 150), "炼金釜")
	_label_at(Vector2(78, 54), "腰包柜")
	_label_at(Vector2(52, 170), "休息床")
	_label_at(Vector2(196, 38), "手记")
	_label_at(Vector2(412, 102), "雾廊门")

func _label_at(pos: Vector2, text: String) -> void:
	var l := PixelArt.make_label(text, 8, Color("d8e8d8"))
	l.position = pos
	l.z_index = 5
	add_child(l)

func _add_wall_rect(r: Rect2) -> void:
	var body := StaticBody2D.new()
	var shape := CollisionShape2D.new()
	var rect := RectangleShape2D.new()
	rect.size = r.size
	shape.shape = rect
	shape.position = r.position + r.size * 0.5
	body.add_child(shape)
	add_child(body)

func _spawn_player() -> void:
	player = preload("res://scenes/pixel/Player.tscn").instantiate()
	player.position = Vector2(240, 140)
	add_child(player)

func _process(_delta: float) -> void:
	if player == null or player.locked:
		_hint.text = ""
		return
	_near = _detect()
	if _near == "":
		_hint.text = "WASD 移动 · 靠近物件按 E"
		_hint.position = Vector2(12, 250)
	else:
		var names := {
			"workshop": "E · 使用炼金釜",
			"inventory": "E · 打开腰包柜",
			"rest": "E · 炉边休息",
			"story": "E · 翻主线手记",
			"dungeon": "E · 进入雾廊",
		}
		_hint.text = str(names.get(_near, "E · 交互"))
		_hint.position = player.position + Vector2(-20, -18)
	if _near != "" and (Input.is_action_just_pressed("interact") or Input.is_action_just_pressed("ui_accept")):
		_interact(_near)

func _detect() -> String:
	var p := player.position + Vector2(8, 12)
	var spots := {
		"workshop": Rect2(328, 155, 48, 48),
		"inventory": Rect2(70, 55, 48, 40),
		"rest": Rect2(40, 175, 56, 40),
		"story": Rect2(190, 40, 48, 48),
		"dungeon": Rect2(410, 105, 48, 48),
	}
	for k in spots.keys():
		if spots[k].has_point(p):
			return str(k)
	return ""

func _interact(kind: String) -> void:
	match kind:
		"workshop":
			request_menu.emit("workshop")
		"inventory":
			request_menu.emit("inventory")
		"rest":
			Game.rest()
		"story":
			request_menu.emit("story")
		"dungeon":
			Game.enter_dungeon()
