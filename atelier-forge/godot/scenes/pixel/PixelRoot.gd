extends Node2D
## 像素风可操作主场景（美术色板 + 产品信息架构）

@onready var world: Node2D = $World
@onready var hud: PixelHUD = $HUD
@onready var toast: Label = $Toast
@onready var status: Label = $Status
@onready var status_chip: Sprite2D = $StatusChip

var hub: HubWorld
var dungeon: DungeonWorld
var _menu_open := false

func _ready() -> void:
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	Game.load_game()
	Game.screen = "title"
	Game.screen_changed.connect(_on_screen)
	Game.toast_changed.connect(_on_toast)
	Game.state_changed.connect(_on_state)
	hud.closed.connect(_on_menu_closed)
	_on_screen("title")
	_on_toast("")
	_refresh_status()

func _on_screen(screen: String) -> void:
	Game.clear_toast()
	_clear_world()
	_menu_open = false
	match screen:
		"title":
			hud.show_title()
		"dialogue":
			_ensure_hub()
			_lock_player(true)
			hud.show_dialogue()
		"hub":
			hud.hide_menus()
			_ensure_hub()
			_lock_player(false)
		"workshop":
			_ensure_hub()
			_open_menu("workshop")
		"inventory":
			_ensure_hub()
			_open_menu("inventory")
		"story":
			_ensure_hub()
			_open_menu("story")
		"investigate":
			_ensure_hub()
			_lock_player(true)
			hud.show_investigate()
		"dungeon":
			hud.hide_menus()
			_ensure_dungeon()
		"combat":
			_ensure_dungeon()
			_lock_player(true)
			hud.show_combat()
		"result":
			_lock_player(true)
			hud.show_result()
		_:
			hud.hide_menus()
			_ensure_hub()
	_refresh_status()

func _on_state() -> void:
	_refresh_status()
	if Game.screen == "combat" and Game.combat.get("active", false):
		hud.show_combat()
	elif Game.screen == "dungeon" and dungeon:
		dungeon.refresh()

func _on_toast(t: String) -> void:
	toast.text = t
	toast.visible = t != ""
	if t != "":
		var capture := t
		get_tree().create_timer(2.0).timeout.connect(func():
			if toast.text == capture:
				Game.clear_toast()
		)

func _refresh_status() -> void:
	var should_hide: bool = Game.screen in ["title", "dialogue", "combat", "result", "investigate"] or _menu_open
	status.visible = not should_hide
	status_chip.visible = not should_hide
	if should_hide:
		return
	if Game.screen == "dungeon" and not Game.dungeon.is_empty():
		var rooms: Array = Game.dungeon.rooms
		var idx: int = clampi(int(Game.dungeon.room_index), 0, rooms.size() - 1)
		status.text = "HP %d/%d" % [Game.player.hp, Game.player.max_hp]
		# room title lives in DungeonWorld; keep status short
	else:
		status.text = "HP %d/%d" % [Game.player.hp, Game.player.max_hp]

func _clear_world() -> void:
	for c in world.get_children():
		c.queue_free()
	hub = null
	dungeon = null

func _ensure_hub() -> void:
	if hub and is_instance_valid(hub):
		return
	_clear_world()
	hub = HubWorld.new()
	hub.request_menu.connect(_open_menu)
	world.add_child(hub)

func _ensure_dungeon() -> void:
	_clear_world()
	dungeon = DungeonWorld.new()
	world.add_child(dungeon)

func _open_menu(kind: String) -> void:
	_menu_open = true
	_lock_player(true)
	_refresh_status()
	match kind:
		"workshop":
			hud.show_workshop()
		"inventory":
			hud.show_inventory()
		"story":
			hud.show_story()

func _on_menu_closed() -> void:
	_menu_open = false
	if Game.screen in ["hub", "workshop", "inventory", "story"]:
		Game.screen = "hub"
		_lock_player(false)
	_refresh_status()

func _lock_player(v: bool) -> void:
	if hub and hub.player:
		hub.player.locked = v
	if dungeon and dungeon.player:
		dungeon.player.locked = v

func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo:
		if event.keycode == KEY_E and _menu_open:
			hud.hide_menus()
			_on_menu_closed()
			get_viewport().set_input_as_handled()
