extends CharacterBody2D
class_name PixelPlayer

const SPEED := 70.0
const FRAME_TIME := 0.14

var facing := Vector2.DOWN
var _anim_t := 0.0
var _frame := 0
var locked := false

@onready var sprite: Sprite2D = $Sprite

func _ready() -> void:
	_update_sprite()

func _physics_process(delta: float) -> void:
	if locked:
		velocity = Vector2.ZERO
		move_and_slide()
		return
	var input := Vector2(
		Input.get_axis("ui_left", "ui_right"),
		Input.get_axis("ui_up", "ui_down")
	)
	# WASD（不依赖编辑器里是否改过 ui_* 映射）
	if Input.is_physical_key_pressed(KEY_A):
		input.x -= 1
	if Input.is_physical_key_pressed(KEY_D):
		input.x += 1
	if Input.is_physical_key_pressed(KEY_W):
		input.y -= 1
	if Input.is_physical_key_pressed(KEY_S):
		input.y += 1
	input = input.limit_length(1.0)
	if input != Vector2.ZERO:
		facing = input.normalized()
		velocity = facing * SPEED
		_anim_t += delta
		if _anim_t >= FRAME_TIME:
			_anim_t = 0.0
			_frame = 1 - _frame
		_update_sprite()
	else:
		velocity = Vector2.ZERO
		_frame = 0
		_anim_t = 0.0
		_update_sprite()
	move_and_slide()

func _update_sprite() -> void:
	var row := 0
	if absf(facing.y) >= absf(facing.x):
		row = 0 if facing.y > 0 else 1
	else:
		row = 2 if facing.x < 0 else 3
	sprite.texture = PixelArt.atlas("res://assets/pixel/player.png", Rect2(_frame * 16, row * 24, 16, 24))
