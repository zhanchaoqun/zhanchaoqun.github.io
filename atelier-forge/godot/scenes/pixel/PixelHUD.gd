extends CanvasLayer
class_name PixelHUD

signal closed

var _panel: Control
var _mode: String = ""

func _ready() -> void:
	layer = 20

func show_title() -> void:
	_clear()
	_mode = "title"
	var root := _frame(Rect2(40, 30, 400, 210))
	var bg := TextureRect.new()
	bg.texture = PixelArt.tex("res://assets/pixel/title_bg.png")
	bg.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bg.stretch_mode = TextureRect.STRETCH_SCALE
	bg.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	root.add_child(bg)
	var banner := TextureRect.new()
	banner.texture = PixelArt.tex("res://assets/pixel/title_banner.png")
	banner.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	banner.position = Vector2(80, 36)
	banner.custom_minimum_size = Vector2(240, 64)
	root.add_child(banner)
	var title := PixelArt.make_label("雾境炼金铺", 16, Color("f0d878"))
	title.position = Vector2(150, 52)
	root.add_child(title)
	var sub := PixelArt.make_label("WASD 走动 · E 交互 · 像素短途炼金", 8, Color("dce8e0"))
	sub.position = Vector2(110, 100)
	root.add_child(sub)
	var start := PixelArt.make_btn("点燃炉火", true)
	start.position = Vector2(160, 140)
	start.pressed.connect(func(): Game.new_game())
	root.add_child(start)
	if Game.has_save():
		var cont := PixelArt.make_btn("继续经营")
		cont.position = Vector2(160, 168)
		cont.pressed.connect(func(): Game.continue_game())
		root.add_child(cont)

func show_dialogue() -> void:
	_clear()
	_mode = "dialogue"
	var d: Dictionary = Game.dialogue
	var lines: Array = d.get("lines", [])
	if lines.is_empty():
		Game.finish_dialogue()
		return
	var root := _frame(Rect2(40, 150, 400, 100))
	var line: Dictionary = lines[0]
	# store index on meta
	set_meta("d_i", 0)
	var speaker := PixelArt.make_label(str(line.get("speaker", "")), 8, Color("9fe0b8"))
	speaker.position = Vector2(12, 8)
	speaker.name = "speaker"
	root.add_child(speaker)
	var body := PixelArt.make_label(str(line.get("text", "")), 8, Color("f2efe4"))
	body.position = Vector2(12, 28)
	body.size = Vector2(320, 40)
	body.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	body.name = "body"
	root.add_child(body)
	var next := PixelArt.make_btn("下一句 / 空格", true)
	next.position = Vector2(280, 70)
	next.pressed.connect(_advance_dialogue)
	root.add_child(next)
	var skip := PixelArt.make_btn("跳过")
	skip.position = Vector2(200, 70)
	skip.pressed.connect(func(): Game.finish_dialogue())
	root.add_child(skip)

func _advance_dialogue() -> void:
	var lines: Array = Game.dialogue.get("lines", [])
	var i: int = int(get_meta("d_i", 0)) + 1
	if i >= lines.size():
		Game.finish_dialogue()
		return
	set_meta("d_i", i)
	var line: Dictionary = lines[i]
	if _panel:
		var sp: Label = _panel.get_node_or_null("speaker")
		var body: Label = _panel.get_node_or_null("body")
		if sp:
			sp.text = str(line.get("speaker", ""))
		if body:
			body.text = str(line.get("text", ""))

func show_workshop() -> void:
	_clear()
	_mode = "workshop"
	var root := _frame(Rect2(50, 20, 380, 230))
	root.add_child(_title("炼金釜 · E/Esc 关闭"))
	var y := 28
	for rid in Game.unlocked_recipes:
		var recipe: Dictionary = Content.RECIPES.get(rid, {})
		if recipe.is_empty():
			continue
		if recipe.get("pair", "") != "" and Game.exclusive_choices.has(recipe.pair) and str(Game.exclusive_choices[recipe.pair]) != str(recipe.choice):
			continue
		var row := PixelArt.make_label("%s  %s" % [str(recipe.name), str(recipe.desc)], 8)
		row.position = Vector2(12, y)
		root.add_child(row)
		var needs: PackedStringArray = []
		for mid in recipe.inputs.keys():
			needs.append("%s%d" % [Content.material_name(str(mid))[0], int(recipe.inputs[mid])])
		var need_l := PixelArt.make_label(" ".join(needs), 8, Color("a8c0b0"))
		need_l.position = Vector2(12, y + 12)
		root.add_child(need_l)
		var craft := PixelArt.make_btn("炼成", true)
		craft.position = Vector2(290, y)
		var capture: String = str(rid)
		craft.pressed.connect(func():
			Game.craft(capture)
			show_workshop()
		)
		root.add_child(craft)
		y += 36
	_close_btn(root)

func show_inventory() -> void:
	_clear()
	_mode = "inventory"
	var root := _frame(Rect2(50, 20, 380, 230))
	root.add_child(_title("腰包柜"))
	var y := 28
	root.add_child(_at(Vector2(12, y), "腰包", Color("f0d878"))); y += 14
	for i in Game.waist.size():
		var rid = Game.waist[i]
		var t := "空" if rid == null else Content.recipe_name(str(rid))
		var l := PixelArt.make_label("%d.%s" % [i + 1, t], 8)
		l.position = Vector2(12 + (i % 3) * 100, y + int(i / 3.0) * 18)
		root.add_child(l)
		if rid != null:
			var u := PixelArt.make_btn("取")
			u.custom_minimum_size = Vector2(28, 16)
			u.position = Vector2(70 + (i % 3) * 100, y + int(i / 3.0) * 18)
			var slot := i
			u.pressed.connect(func():
				Game.unpack_waist(slot)
				show_inventory()
			)
			root.add_child(u)
	y += 44
	root.add_child(_at(Vector2(12, y), "成品", Color("f0d878"))); y += 14
	for rid in Game.products.keys():
		var row := HBoxContainer.new()
		row.position = Vector2(12, y)
		root.add_child(row)
		row.add_child(PixelArt.make_label("%s x%d" % [Content.recipe_name(str(rid)), int(Game.products[rid])], 8))
		var recipe: Dictionary = Content.RECIPES.get(rid, {})
		if recipe.get("combat", false):
			var pack := PixelArt.make_btn("装腰包", true)
			var capture: String = str(rid)
			pack.pressed.connect(func():
				Game.pack_waist(capture)
				show_inventory()
			)
			row.add_child(pack)
		y += 20
	_close_btn(root)

func show_story() -> void:
	_clear()
	_mode = "story"
	var root := _frame(Rect2(50, 20, 380, 230))
	root.add_child(_title("主线手记"))
	var ch: Dictionary = Content.chapter(Game.chapter)
	root.add_child(_at(Vector2(12, 28), str(ch.get("title", "")), Color("f0d878")))
	var goal := PixelArt.make_label(str(ch.get("goal", "")), 8, Color("d0ddd4"))
	goal.position = Vector2(12, 48)
	goal.size = Vector2(350, 40)
	goal.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	root.add_child(goal)
	var missing: Array = Game.chapter_missing()
	var y := 100
	if missing.is_empty():
		var claim := PixelArt.make_btn("领取进度", true)
		claim.position = Vector2(12, y)
		claim.pressed.connect(func(): Game.claim_chapter())
		root.add_child(claim)
	else:
		for m in missing:
			root.add_child(_at(Vector2(12, y), "· " + str(m), Color("9fe0b8")))
			y += 14
	_close_btn(root)

func show_combat() -> void:
	_clear()
	_mode = "combat"
	var root := _frame(Rect2(20, 20, 440, 230))
	if not Game.combat.get("active", false):
		hide_menus()
		return
	var eid: String = str(Game.combat.enemy_id)
	var edef: Dictionary = Content.ENEMIES[eid]
	# arena art
	var p := Sprite2D.new()
	p.texture = PixelArt.atlas("res://assets/pixel/player.png", Rect2(0, 0, 16, 24))
	p.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	p.position = Vector2(80, 80)
	p.scale = Vector2(3, 3)
	p.centered = false
	root.add_child(p)
	var e := Sprite2D.new()
	e.texture = PixelArt.atlas("res://assets/pixel/enemy_spore.png", Rect2(0, 0, 20, 20))
	e.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	e.position = Vector2(300, 90)
	e.scale = Vector2(3, 3)
	e.centered = false
	root.add_child(e)
	root.add_child(_at(Vector2(70, 50), "你 HP %d/%d" % [Game.player.hp, Game.player.max_hp], Color("e8f0ea")))
	root.add_child(_at(Vector2(280, 50), "%s HP %d" % [edef.name, int(Game.combat.enemy_hp)], Color("f0d878")))
	var log_y := 160
	var logs: Array = Game.combat.get("log", [])
	if logs.size():
		root.add_child(_at(Vector2(20, log_y), str(logs[logs.size() - 1]), Color("c8d8d0")))
	var actions := HBoxContainer.new()
	actions.position = Vector2(40, 190)
	actions.add_theme_constant_override("separation", 8)
	root.add_child(actions)
	for pair in [["攻击", "attack", true], ["防御", "guard", false], ["用药", "item", false], ["逃跑", "flee", false]]:
		var b := PixelArt.make_btn(str(pair[0]), bool(pair[2]))
		var act: String = str(pair[1])
		if act == "flee":
			b.pressed.connect(func(): Game.flee_combat())
		else:
			b.pressed.connect(func():
				Game.combat_action(act)
				if Game.combat.get("active", false):
					show_combat()
			)
		actions.add_child(b)

func show_result() -> void:
	_clear()
	_mode = "result"
	var root := _frame(Rect2(80, 50, 320, 170))
	var rr: Dictionary = Game.run_result
	root.add_child(_title("短途结束" if rr.get("survived", false) else "战败归来"))
	var msg := PixelArt.make_label(str(rr.get("message", "")), 8)
	msg.position = Vector2(12, 40)
	msg.size = Vector2(290, 60)
	msg.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	root.add_child(msg)
	var collect := PixelArt.make_btn("收入工坊", true)
	collect.position = Vector2(110, 120)
	collect.pressed.connect(func(): Game.collect_run())
	root.add_child(collect)

func show_investigate() -> void:
	_clear()
	_mode = "investigate"
	var root := _frame(Rect2(60, 40, 360, 180))
	root.add_child(_title("雾丝抉择 · 互斥"))
	var y := 40
	for c in Content.INVESTIGATE_REVEAL.choices:
		var b := PixelArt.make_btn(str(c.label), true)
		b.position = Vector2(24, y)
		b.custom_minimum_size = Vector2(300, 22)
		var capture: String = str(c.id)
		b.pressed.connect(func(): Game.choose_investigate(capture))
		root.add_child(b)
		y += 36

func hide_menus() -> void:
	_clear()
	_mode = ""
	closed.emit()

func is_open() -> bool:
	return _mode != "" and _mode not in ["", "hud"]

func _process(_delta: float) -> void:
	if _mode in ["workshop", "inventory", "story"] and (Input.is_action_just_pressed("ui_cancel") or Input.is_key_pressed(KEY_E) and Input.is_action_just_pressed("ui_accept") == false):
		# Esc closes; also allow E to toggle close when menu open via ui_cancel mainly
		pass
	if _mode in ["workshop", "inventory", "story"] and Input.is_action_just_pressed("ui_cancel"):
		hide_menus()
		closed.emit()
	if _mode == "dialogue" and Input.is_action_just_pressed("ui_accept"):
		_advance_dialogue()

func _frame(r: Rect2) -> Control:
	_panel = Control.new()
	_panel.position = r.position
	_panel.size = r.size
	var bg := NinePatchRect.new()
	bg.texture = PixelArt.tex("res://assets/pixel/ui_panel.png")
	bg.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	bg.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	bg.patch_margin_left = 8
	bg.patch_margin_top = 8
	bg.patch_margin_right = 8
	bg.patch_margin_bottom = 8
	_panel.add_child(bg)
	add_child(_panel)
	return _panel

func _title(t: String) -> Label:
	var l := PixelArt.make_label(t, 10, Color("f0d878"))
	l.position = Vector2(12, 8)
	return l

func _at(pos: Vector2, text: String, color: Color = Color("f2efe4")) -> Label:
	var l := PixelArt.make_label(text, 8, color)
	l.position = pos
	return l

func _close_btn(root: Control) -> void:
	var b := PixelArt.make_btn("关闭")
	b.position = Vector2(root.size.x - 80, 8)
	b.pressed.connect(func():
		hide_menus()
		closed.emit()
	)
	root.add_child(b)

func _clear() -> void:
	for c in get_children():
		c.queue_free()
	_panel = null
