extends Node2D
class_name HubWorld

signal request_menu(kind: String)

const TILES := "res://assets/pixel/tiles.png"
const PROPS := "res://assets/pixel/props.png"

var player: PixelPlayer
var _hint: Label
var _hint_bg: Sprite2D
var _near: String = ""

func _ready() -> void:
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_build_room()
	_spawn_player()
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

func _build_room() -> void:
	# 室内木地板 + 墙，星露谷小农舍气质
	for y in range(17):
		for x in range(30):
			var id := 0
			if y == 0 or x == 0 or x == 29 or y == 16:
				id = 2
			elif x >= 19 and x <= 24 and y >= 9 and y <= 12:
				id = 6
			elif y == 15 and x > 0 and x < 29:
				id = 3 # 门口外一点草
			elif (x + y * 5) % 19 == 0:
				id = 5
			else:
				id = 0
			PixelArt.sprite_from(TILES, Rect2(id * 16, 0, 16, 16), self, Vector2(x * 16, y * 16), 0)

	_add_wall_rect(Rect2(0, 0, 480, 16))
	_add_wall_rect(Rect2(0, 256, 480, 16))
	_add_wall_rect(Rect2(0, 0, 16, 270))
	_add_wall_rect(Rect2(464, 0, 16, 270))

	# rug under cauldron
	PixelArt.sprite_from(PROPS, Rect2(80, 40, 16, 16), self, Vector2(336, 176), 1)
	PixelArt.sprite_from(PROPS, Rect2(80, 40, 16, 16), self, Vector2(352, 176), 1)
	# shelf
	PixelArt.sprite_from(PROPS, Rect2(112, 36, 16, 24), self, Vector2(32, 32), 2)
	# props — art-directed layout
	PixelArt.sprite_from(PROPS, Rect2(112, 4, 24, 32), self, Vector2(192, 32), 2) # book top-center
	PixelArt.sprite_from(PROPS, Rect2(40, 8, 24, 20), self, Vector2(48, 48), 2) # chest
	PixelArt.sprite_from(PROPS, Rect2(72, 4, 32, 28), self, Vector2(32, 176), 2) # bed
	PixelArt.sprite_from(PROPS, Rect2(0, 0, 32, 32), self, Vector2(336, 152), 2) # cauldron
	PixelArt.sprite_from(PROPS, Rect2(0, 32, 32, 32), self, Vector2(416, 104), 2) # door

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
	player.position = Vector2(220, 130)
	add_child(player)

func _process(_delta: float) -> void:
	if player == null or player.locked:
		_hint.visible = false
		_hint_bg.visible = false
		return
	_near = _detect()
	if _near == "":
		_hint.visible = false
		_hint_bg.visible = false
	else:
		var names := {
			"workshop": "E 炼金",
			"inventory": "E 腰包",
			"rest": "E 休息",
			"story": "E 手记",
			"dungeon": "E 雾廊",
		}
		_hint.text = str(names.get(_near, "E"))
		_hint_bg.visible = true
		_hint.visible = true
		var hp := player.position + Vector2(-16, -22)
		hp.x = clampf(hp.x, 4.0, 480.0 - 68.0)
		hp.y = clampf(hp.y, 4.0, 250.0)
		_hint_bg.position = hp
		_hint.position = hp + Vector2(10, 2)
	if _near != "" and (Input.is_action_just_pressed("interact") or Input.is_action_just_pressed("ui_accept")):
		_interact(_near)

func _detect() -> String:
	var p := player.position + Vector2(8, 12)
	var spots := {
		"workshop": Rect2(328, 148, 52, 52),
		"inventory": Rect2(40, 40, 48, 40),
		"rest": Rect2(28, 170, 56, 44),
		"story": Rect2(184, 28, 48, 48),
		"dungeon": Rect2(408, 100, 52, 52),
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
