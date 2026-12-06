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
	var root := Control.new()
	root.position = Vector2.ZERO
	root.size = Vector2(480, 270)
	add_child(root)
	_panel = root
	var bg := TextureRect.new()
	bg.texture = PixelArt.tex("res://assets/pixel/title_bg.png")
	bg.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bg.stretch_mode = TextureRect.STRETCH_SCALE
	bg.position = Vector2.ZERO
	bg.size = Vector2(480, 270)
	root.add_child(bg)
	var banner := TextureRect.new()
	banner.texture = PixelArt.tex("res://assets/pixel/title_banner.png")
	banner.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	banner.position = Vector2(120, 28)
	banner.size = Vector2(240, 48)
	root.add_child(banner)
	var title := PixelArt.make_label("雾境炼金铺", 16, PixelArt.WOOD)
	title.position = Vector2(168, 40)
	root.add_child(title)
	var start := PixelArt.make_btn("点燃炉火", true)
	start.position = Vector2(204, 168)
	start.pressed.connect(func(): Game.new_game())
	root.add_child(start)
	if Game.has_save():
		var cont := PixelArt.make_btn("继续经营")
		cont.position = Vector2(204, 192)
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
	set_meta("d_i", 0)
	var root := Control.new()
	root.size = Vector2(480, 270)
	add_child(root)
	_panel = root
	var bar := PixelArt.nine_panel(Vector2(464, 80))
	bar.position = Vector2(8, 182)
	root.add_child(bar)
	var line: Dictionary = lines[0]
	var speaker := PixelArt.make_label(str(line.get("speaker", "")), 8, PixelArt.AMBER_5)
	speaker.position = Vector2(20, 190)
	speaker.name = "speaker"
	root.add_child(speaker)
	var body := PixelArt.make_label(str(line.get("text", "")), 8, PixelArt.MOSS_6)
	body.position = Vector2(20, 208)
	body.size = Vector2(360, 40)
	body.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	body.name = "body"
	root.add_child(body)
	var next := PixelArt.make_btn("继续", true)
	next.position = Vector2(380, 230)
	next.pressed.connect(_advance_dialogue)
	root.add_child(next)
	var skip := PixelArt.make_btn("跳过")
	skip.position = Vector2(300, 230)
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
	var root := _modal(Vector2(40, 16), Vector2(400, 238))
	root.add_child(_title_at("炼金釜", Vector2(16, 10)))
	var y := 36
	for rid in Game.unlocked_recipes:
		var recipe: Dictionary = Content.RECIPES.get(rid, {})
		if recipe.is_empty():
			continue
		if recipe.get("pair", "") != "" and Game.exclusive_choices.has(recipe.pair) and str(Game.exclusive_choices[recipe.pair]) != str(recipe.choice):
			continue
		root.add_child(_label_at(str(recipe.name), Vector2(16, y), PixelArt.AMBER_5))
		var needs: PackedStringArray = []
		var can := true
		for mid in recipe.inputs.keys():
			var have := int(Game.materials.get(mid, 0))
			var need := int(recipe.inputs[mid])
			needs.append("%s %d/%d" % [Content.material_name(str(mid)), have, need])
			if have < need:
				can = false
		root.add_child(_label_at(" · ".join(needs), Vector2(16, y + 12), PixelArt.MOSS_5))
		var craft := PixelArt.make_btn("炼成", can)
		craft.position = Vector2(300, y + 4)
		craft.disabled = not can
		var capture: String = str(rid)
		craft.pressed.connect(func():
			Game.craft(capture)
			show_workshop()
		)
		root.add_child(craft)
		y += 40
	_close_btn(root)

func show_inventory() -> void:
	_clear()
	_mode = "inventory"
	var root := _modal(Vector2(40, 16), Vector2(400, 238))
	root.add_child(_title_at("腰包柜", Vector2(16, 10)))
	root.add_child(_label_at("腰包 6 格", Vector2(16, 32), PixelArt.MOSS_5))
	for i in Game.waist.size():
		var slot := TextureRect.new()
		slot.texture = PixelArt.tex("res://assets/pixel/ui_slot.png")
		slot.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		slot.position = Vector2(16 + (i % 6) * 24, 50)
		slot.size = Vector2(20, 20)
		root.add_child(slot)
		var rid = Game.waist[i]
		if rid != null:
			var l := PixelArt.make_label(Content.recipe_name(str(rid)).substr(0, 1), 8, PixelArt.AMBER_5)
			l.position = slot.position + Vector2(4, 4)
			root.add_child(l)
			var u := PixelArt.make_btn("取")
			u.custom_minimum_size = Vector2(28, 16)
			u.position = Vector2(16 + (i % 6) * 24, 74)
			var slot_i := i
			u.pressed.connect(func():
				Game.unpack_waist(slot_i)
				show_inventory()
			)
			root.add_child(u)
	var y := 100
	root.add_child(_label_at("成品", Vector2(16, y), PixelArt.AMBER_5))
	y += 16
	for rid in Game.products.keys():
		root.add_child(_label_at("%s x%d" % [Content.recipe_name(str(rid)), int(Game.products[rid])], Vector2(16, y), PixelArt.MOSS_6))
		var recipe: Dictionary = Content.RECIPES.get(rid, {})
		if recipe.get("combat", false):
			var pack := PixelArt.make_btn("装入", true)
			pack.position = Vector2(220, y)
			var capture: String = str(rid)
			pack.pressed.connect(func():
				Game.pack_waist(capture)
				show_inventory()
			)
			root.add_child(pack)
		y += 20
	_close_btn(root)

func show_story() -> void:
	_clear()
	_mode = "story"
	var root := _modal(Vector2(50, 24), Vector2(380, 220))
	root.add_child(_title_at("主线手记", Vector2(16, 10)))
	var ch: Dictionary = Content.chapter(Game.chapter)
	root.add_child(_label_at(str(ch.get("title", "")), Vector2(16, 36), PixelArt.AMBER_5))
	var goal := PixelArt.make_label(str(ch.get("goal", "")), 8, PixelArt.MOSS_5)
	goal.position = Vector2(16, 56)
	goal.size = Vector2(340, 48)
	goal.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	root.add_child(goal)
	var missing: Array = Game.chapter_missing()
	var y := 110
	if missing.is_empty():
		var claim := PixelArt.make_btn("领取进度", true)
		claim.position = Vector2(16, y)
		claim.pressed.connect(func(): Game.claim_chapter())
		root.add_child(claim)
	else:
		for m in missing:
			root.add_child(_label_at("· " + str(m), Vector2(16, y), PixelArt.MOSS_6))
			y += 14
	_close_btn(root)

func show_combat() -> void:
	_clear()
	_mode = "combat"
	if not Game.combat.get("active", false):
		hide_menus()
		return
	var root := Control.new()
	root.size = Vector2(480, 270)
	add_child(root)
	_panel = root
	var veil := ColorRect.new()
	veil.color = Color(0.62, 0.83, 0.94, 1.0)
	veil.position = Vector2.ZERO
	veil.size = Vector2(480, 270)
	veil.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(veil)
	var bg := TextureRect.new()
	bg.texture = PixelArt.tex("res://assets/pixel/combat_bg.png")
	bg.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bg.stretch_mode = TextureRect.STRETCH_SCALE
	bg.position = Vector2(20, 24)
	bg.size = Vector2(440, 160)
	root.add_child(bg)
	var eid: String = str(Game.combat.enemy_id)
	var edef: Dictionary = Content.ENEMIES[eid]
	var p := Sprite2D.new()
	p.texture = PixelArt.atlas("res://assets/pixel/player.png", Rect2(0, 0, 16, 24))
	p.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	p.position = Vector2(80, 70)
	p.scale = Vector2(3, 3)
	p.centered = false
	root.add_child(p)
	var e := Sprite2D.new()
	e.texture = PixelArt.atlas("res://assets/pixel/enemy_spore.png", Rect2(0, 0, 20, 20))
	e.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	e.position = Vector2(310, 80)
	e.scale = Vector2(3, 3)
	e.centered = false
	root.add_child(e)
	# HP bars
	_hp_row(root, Vector2(64, 48), "你", Game.player.hp, Game.player.max_hp)
	_hp_row(root, Vector2(290, 48), str(edef.name), int(Game.combat.enemy_hp), int(edef.get("hp", Game.combat.enemy_hp)))
	var logs: Array = Game.combat.get("log", [])
	if logs.size():
		root.add_child(_label_at(str(logs[logs.size() - 1]), Vector2(40, 170), PixelArt.MOSS_5))
	var actions := HBoxContainer.new()
	actions.position = Vector2(60, 210)
	actions.add_theme_constant_override("separation", 10)
	root.add_child(actions)
	for pair in [["攻击", "attack", true], ["防御", "guard", false], ["用药", "item", false]]:
		var b := PixelArt.make_btn(str(pair[0]), bool(pair[2]))
		var act: String = str(pair[1])
		if act == "item":
			var has_item := false
			for w in Game.waist:
				if w != null:
					has_item = true
					break
			b.disabled = not has_item
		b.pressed.connect(func():
			Game.combat_action(act)
			if Game.combat.get("active", false):
				show_combat()
		)
		actions.add_child(b)
	var flee := PixelArt.make_btn("逃跑")
	flee.pressed.connect(func(): Game.flee_combat())
	actions.add_child(flee)

func show_result() -> void:
	_clear()
	_mode = "result"
	var root := _modal(Vector2(70, 40), Vector2(340, 190))
	var rr: Dictionary = Game.run_result
	var survived: bool = rr.get("survived", false)
	root.add_child(_title_at("短途结束" if survived else "战败归来", Vector2(16, 10)))
	var msg := PixelArt.make_label(str(rr.get("message", "")), 8, PixelArt.MOSS_6)
	msg.position = Vector2(16, 36)
	msg.size = Vector2(300, 36)
	msg.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	root.add_child(msg)
	root.add_child(_label_at("清理房间：%d" % int(rr.get("rooms", 0)), Vector2(16, 80), PixelArt.MOSS_5))
	var y := 96
	var mats: Dictionary = rr.get("materials", {})
	if mats.is_empty():
		root.add_child(_label_at("未带回素材", Vector2(16, y), PixelArt.MOSS_5))
	else:
		for mid in mats.keys():
			root.add_child(_label_at("%s x%d" % [Content.material_name(str(mid)), int(mats[mid])], Vector2(16, y), PixelArt.AMBER_5))
			y += 14
	var collect := PixelArt.make_btn("收入工坊", true)
	collect.position = Vector2(110, 150)
	collect.pressed.connect(func(): Game.collect_run())
	root.add_child(collect)

func show_investigate() -> void:
	_clear()
	_mode = "investigate"
	var root := _modal(Vector2(50, 40), Vector2(380, 180))
	root.add_child(_title_at("雾丝抉择", Vector2(16, 10)))
	root.add_child(_label_at("只能选一边，另一条配方会消失。", Vector2(16, 36), PixelArt.MOSS_5))
	var y := 60
	for c in Content.INVESTIGATE_REVEAL.choices:
		var b := PixelArt.make_btn(str(c.label), true)
		b.position = Vector2(24, y)
		b.custom_minimum_size = Vector2(300, 18)
		var capture: String = str(c.id)
		b.pressed.connect(func(): Game.choose_investigate(capture))
		root.add_child(b)
		y += 36

func hide_menus() -> void:
	_clear()
	_mode = ""
	closed.emit()

func is_blocking() -> bool:
	return _mode in ["workshop", "inventory", "story", "dialogue", "combat", "result", "investigate", "title"]

func _process(_delta: float) -> void:
	if _mode in ["workshop", "inventory", "story"] and Input.is_action_just_pressed("ui_cancel"):
		hide_menus()
		closed.emit()
	if _mode == "dialogue" and Input.is_action_just_pressed("ui_accept"):
		_advance_dialogue()

func _modal(pos: Vector2, size: Vector2) -> Control:
	var root := Control.new()
	root.position = pos
	root.size = size
	var bg := PixelArt.nine_panel(size)
	root.add_child(bg)
	add_child(root)
	_panel = root
	return root

func _title_at(t: String, pos: Vector2) -> Label:
	var l := PixelArt.make_label(t, 10, PixelArt.AMBER_5)
	l.position = pos
	return l

func _label_at(text: String, pos: Vector2, color: Color = PixelArt.MOSS_6) -> Label:
	var l := PixelArt.make_label(text, 8, color)
	l.position = pos
	return l

func _close_btn(root: Control) -> void:
	var b := PixelArt.make_btn("关闭")
	b.position = Vector2(root.size.x - 84, 10)
	b.pressed.connect(func():
		hide_menus()
		closed.emit()
	)
	root.add_child(b)

func _hp_row(root: Control, pos: Vector2, who: String, cur: int, mx: int) -> void:
	var heart := TextureRect.new()
	heart.texture = PixelArt.tex("res://assets/pixel/heart.png")
	heart.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	heart.position = pos
	heart.size = Vector2(16, 16)
	root.add_child(heart)
	root.add_child(_label_at("%s %d/%d" % [who, cur, mx], pos + Vector2(18, 2), PixelArt.MOSS_6))
	var bar_bg := ColorRect.new()
	bar_bg.color = PixelArt.MOSS_0
	bar_bg.position = pos + Vector2(18, 14)
	bar_bg.size = Vector2(72, 5)
	root.add_child(bar_bg)
	var fill := ColorRect.new()
	fill.color = PixelArt.HP if float(cur) / maxf(mx, 1) < 0.35 else PixelArt.AMBER_4
	fill.position = bar_bg.position + Vector2(1, 1)
	fill.size = Vector2(maxi(1, int(70.0 * float(cur) / maxf(mx, 1))), 3)
	root.add_child(fill)

func _clear() -> void:
	for c in get_children():
		c.queue_free()
	_panel = null
