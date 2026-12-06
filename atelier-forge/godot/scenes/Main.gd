extends Control

@onready var bg: TextureRect = $Background
@onready var stack: Control = $Stack
@onready var toast_label: Label = $Toast

const SCREENS := ["title", "dialogue", "hub", "workshop", "inventory", "dungeon", "combat", "result", "story", "investigate"]

func _ready() -> void:
	Game.load_game()
	# 每次启动回到标题；有存档时显示「继续经营」
	Game.screen = "title"
	Game.screen_changed.connect(_on_screen)
	Game.toast_changed.connect(_on_toast)
	Game.state_changed.connect(_refresh_all)
	_build_screens()
	_on_screen("title")
	_on_toast(Game.toast)

func _build_screens() -> void:
	for child in stack.get_children():
		child.queue_free()
	for id in SCREENS:
		var panel: Control = _make_panel(id)
		panel.name = id
		panel.visible = false
		stack.add_child(panel)

func _make_panel(id: String) -> Control:
	match id:
		"title":
			return TitleScreen.new()
		"dialogue":
			return DialogueScreen.new()
		"hub":
			return HubScreen.new()
		"workshop":
			return WorkshopScreen.new()
		"inventory":
			return InventoryScreen.new()
		"dungeon":
			return DungeonScreen.new()
		"combat":
			return CombatScreen.new()
		"result":
			return ResultScreen.new()
		"story":
			return StoryScreen.new()
		"investigate":
			return InvestigateScreen.new()
	return Control.new()

func _on_screen(screen: String) -> void:
	_set_bg(screen)
	for child in stack.get_children():
		child.visible = child.name == screen
		if child.visible and child.has_method("refresh"):
			child.refresh()

func _refresh_all() -> void:
	for child in stack.get_children():
		if child.visible and child.has_method("refresh"):
			child.refresh()

func _on_toast(text: String) -> void:
	toast_label.text = text
	toast_label.visible = text != ""

func _set_bg(screen: String) -> void:
	var path := "res://assets/bg/title_bg.jpg"
	if screen in ["hub", "workshop", "inventory", "story", "investigate", "dialogue"]:
		path = "res://assets/bg/hub_workshop.jpg"
	elif screen in ["dungeon", "combat", "result"]:
		path = "res://assets/bg/dungeon_fog.jpg"
	if ResourceLoader.exists(path):
		bg.texture = load(path)
