extends Node
## 运行时状态 · 存档 user://mist_atelier_save_v4.json

signal screen_changed(screen: String)
signal toast_changed(text: String)
signal state_changed

const SAVE_PATH := "user://mist_atelier_save_v4.json"
const WAIST_SIZE := 6

var screen: String = "title"
var chapter: int = 1
var completed_chapters: Array = []
var unlocked_recipes: Array = ["heal_salve", "ember_draught", "antidote_mist"]
var exclusive_choices: Dictionary = {}
var investigations_done: Array = []
var waist: Array = [] # size 6, String or null
var player: Dictionary = {"max_hp": 72, "hp": 72, "atk": 9, "def": 3}
var materials: Dictionary = {}
var products: Dictionary = {}
var flags: Dictionary = {}
var toast: String = ""
var dungeon: Dictionary = {}
var run_result: Dictionary = {}
var dialogue: Dictionary = {}
var combat: Dictionary = {}

func _ready() -> void:
	_reset_waist()
	_starter_kit()

func _reset_waist() -> void:
	waist = []
	for i in WAIST_SIZE:
		waist.append(null)

func _starter_kit() -> void:
	materials = {
		"moon_dew": 6, "ember_root": 3, "silver_moss": 3,
		"glow_cap": 3, "mist_thread": 1, "crystal_shard": 1,
	}
	products = {"heal_salve": 1}

func set_screen(s: String) -> void:
	screen = s
	screen_changed.emit(s)
	state_changed.emit()

func show_toast(t: String) -> void:
	toast = t
	toast_changed.emit(t)
	state_changed.emit()

func clear_toast() -> void:
	toast = ""
	toast_changed.emit("")

func new_game() -> void:
	chapter = 1
	completed_chapters = []
	unlocked_recipes = ["heal_salve", "ember_draught", "antidote_mist"]
	exclusive_choices = {}
	investigations_done = []
	_reset_waist()
	_starter_kit()
	player = {"max_hp": 72, "hp": 72, "atk": 9, "def": 3}
	flags = {}
	dungeon = {}
	run_result = {}
	combat = {}
	dialogue = {
		"title": "重新点亮炉火",
		"lines": Content.STORY_CH1.town.duplicate(true),
		"return": "hub",
	}
	save_game()
	set_screen("dialogue")
	show_toast("炉火重新点燃。调查 → 炼药装腰包 → 短途雾廊。")

func continue_game() -> void:
	dungeon = {}
	run_result = {}
	combat = {}
	dialogue = {}
	set_screen("hub")

func finish_dialogue() -> void:
	var ret: String = str(dialogue.get("return", "hub"))
	dialogue = {}
	set_screen(ret)

func craft(recipe_id: String) -> void:
	if recipe_id not in unlocked_recipes:
		show_toast("尚未学会这条配方。")
		return
	var recipe: Dictionary = Content.RECIPES.get(recipe_id, {})
	if recipe.is_empty():
		return
	if recipe.get("pair", "") != "":
		var pair: String = recipe.pair
		var choice: String = recipe.choice
		if exclusive_choices.has(pair) and exclusive_choices[pair] != choice:
			show_toast("你已选择另一条互斥配方。")
			return
	var mats: Dictionary = materials.duplicate()
	for mid in recipe.inputs.keys():
		var need: int = int(recipe.inputs[mid])
		if int(mats.get(mid, 0)) < need:
			show_toast("缺少素材：%s" % Content.material_name(mid))
			return
		mats[mid] = int(mats[mid]) - need
		if mats[mid] <= 0:
			mats.erase(mid)
	materials = mats
	products[recipe_id] = int(products.get(recipe_id, 0)) + 1
	flags["crafted_%s" % recipe_id] = true
	save_game()
	show_toast("炼成了「%s」！" % Content.recipe_name(recipe_id))
	state_changed.emit()

func pack_waist(recipe_id: String) -> void:
	var recipe: Dictionary = Content.RECIPES.get(recipe_id, {})
	if not recipe.get("combat", false):
		show_toast("剧情道具不必装入腰包。")
		return
	var slot := -1
	for i in waist.size():
		if waist[i] == null:
			slot = i
			break
	if slot < 0:
		show_toast("腰包已满（6 格）。")
		return
	if int(products.get(recipe_id, 0)) < 1:
		show_toast("库存没有这件成品。")
		return
	products[recipe_id] = int(products[recipe_id]) - 1
	if products[recipe_id] <= 0:
		products.erase(recipe_id)
	waist[slot] = recipe_id
	save_game()
	show_toast("已装入腰包：%s" % Content.recipe_name(recipe_id))
	state_changed.emit()

func unpack_waist(slot: int) -> void:
	if slot < 0 or slot >= waist.size() or waist[slot] == null:
		return
	var rid: String = waist[slot]
	waist[slot] = null
	products[rid] = int(products.get(rid, 0)) + 1
	save_game()
	show_toast("已从腰包取回成品。")
	state_changed.emit()

func rest() -> void:
	player.hp = player.max_hp
	player.atk = mini(player.atk, 11)
	player.atk = maxi(player.atk, 9)
	player.def = mini(player.def, 5)
	player.def = maxi(player.def, 3)
	save_game()
	show_toast("在炉边睡了一觉，伤势痊愈。")

func chapter_missing() -> Array:
	var ch: Dictionary = Content.chapter(chapter)
	if ch.is_empty():
		return ["主线已完成"]
	if chapter in completed_chapters:
		return ["本章已完成"]
	var missing: Array = []
	if ch.get("require_exclusive", "") != "":
		if not exclusive_choices.has(ch.require_exclusive):
			missing.append("完成互斥调查并作出选择")
	if ch.has("require_craft"):
		for rid in ch.require_craft:
			if not flags.get("crafted_%s" % rid, false):
				missing.append("炼成「%s」" % Content.recipe_name(rid))
	if ch.has("require_craft_any"):
		var any_ok := false
		for rid in ch.require_craft_any:
			if flags.get("crafted_%s" % rid, false):
				any_ok = true
				break
		if not any_ok:
			missing.append("炼成所选互斥配方")
	if ch.get("require_dungeon", false):
		if not flags.get("chapter_%d_dungeon" % chapter, false):
			missing.append("完成一次雾廊短途（抵达出口）")
	return missing

func claim_chapter() -> void:
	var missing: Array = chapter_missing()
	var ch: Dictionary = Content.chapter(chapter)
	if ch.is_empty() or missing.size() > 0:
		show_toast(str(missing[0]) if missing.size() else "条件未满足。")
		return
	for mid in ch.get("reward_mats", {}).keys():
		materials[mid] = int(materials.get(mid, 0)) + int(ch.reward_mats[mid])
	for rid in ch.get("reward_recipes", []):
		if rid not in unlocked_recipes:
			unlocked_recipes.append(rid)
	completed_chapters.append(chapter)
	flags["chapter_%d" % chapter] = true
	if chapter < 2:
		chapter += 1
		player.max_hp += 6
		player.hp = mini(player.max_hp, player.hp + 18)
		dialogue = {
			"title": "%s · 收束" % str(ch.title),
			"lines": Content.STORY_CH1.clear.duplicate(true),
			"return": "hub",
		}
		save_game()
		set_screen("dialogue")
		show_toast("完成「%s」" % str(ch.title))
	else:
		save_game()
		show_toast("第 2 章进度已记录（后续章节继续扩展）。")
		set_screen("hub")

func start_investigate() -> void:
	if chapter < 2:
		show_toast("调查尚未开放。")
		return
	if "inv_reveal_choice" in investigations_done:
		show_toast("这项调查已经完成。")
		return
	dialogue = {
		"title": Content.INVESTIGATE_REVEAL.title,
		"lines": Content.INVESTIGATE_REVEAL.lines.duplicate(true),
		"return": "investigate",
	}
	set_screen("dialogue")

func choose_investigate(choice_id: String) -> void:
	var choice: Dictionary = {}
	for c in Content.INVESTIGATE_REVEAL.choices:
		if c.id == choice_id:
			choice = c
			break
	if choice.is_empty():
		return
	exclusive_choices[choice.pair] = choice.choice
	var rid: String = choice.recipe
	if rid not in unlocked_recipes:
		unlocked_recipes.append(rid)
	if "inv_reveal_choice" not in investigations_done:
		investigations_done.append("inv_reveal_choice")
	save_game()
	set_screen("hub")
	show_toast("学会了「%s」" % Content.recipe_name(rid))

func enter_dungeon() -> void:
	if player.hp <= 0:
		show_toast("先回去休息吧。")
		return
	var prefer_safer: bool = str(exclusive_choices.get("pair_reveal", "")) == "b"
	var prefer_invest: bool = str(exclusive_choices.get("pair_reveal", "")) == "a"
	var rooms: Array = _gen_rooms(prefer_safer, prefer_invest)
	dungeon = {
		"seed": Time.get_unix_time_from_system(),
		"room_index": 0,
		"rooms": rooms,
		"bag": {},
		"log": ["你推开雾廊的门。短途地图已展开。"],
		"run_def": 1 if prefer_safer else 0,
	}
	run_result = {}
	combat = {}
	set_screen("dungeon")

func _gen_rooms(safer: bool, more_invest: bool) -> Array:
	var rng := RandomNumberGenerator.new()
	rng.randomize()
	var count: int = rng.randi_range(5, 8)
	var rooms: Array = []
	for i in count:
		var kind := "combat"
		if i == count - 1:
			kind = "exit"
		elif i == 0:
			kind = "gather" if rng.randf() < 0.7 else "investigate"
		else:
			var roll := rng.randf()
			if roll < (0.06 if safer else 0.1):
				kind = "elite"
			elif roll < (0.28 if safer else 0.38):
				kind = "combat"
			elif roll < 0.62:
				kind = "gather"
			elif roll < 0.78:
				kind = "shrine"
			elif roll < (0.93 if more_invest else 0.88):
				kind = "investigate"
			else:
				kind = "cache"
		rooms.append({"kind": kind, "revealed": i == 0, "cleared": false})
	return rooms

func explore_room() -> void:
	if dungeon.is_empty() or combat.get("active", false):
		return
	var idx: int = int(dungeon.room_index)
	var rooms: Array = dungeon.rooms
	if idx >= rooms.size():
		return
	var room: Dictionary = rooms[idx]
	room.revealed = true
	if idx + 1 < rooms.size():
		rooms[idx + 1].revealed = true
	var kind: String = room.kind
	var rng := RandomNumberGenerator.new()
	rng.seed = int(dungeon.seed) + idx * 17

	if kind == "exit":
		room.cleared = true
		flags["chapter_%d_dungeon" % chapter] = true
		flags["dungeon_clears"] = int(flags.get("dungeon_clears", 0)) + 1
		run_result = {
			"survived": true,
			"rooms": _cleared_count(),
			"materials": dungeon.bag.duplicate(),
			"message": "你抵达出口，带着收获撤回工坊。",
		}
		dungeon = {}
		save_game()
		set_screen("result")
		return

	room.cleared = true
	dungeon.room_index = idx + 1

	if kind == "combat" or kind == "elite":
		var pool: Array = ["spore_mite", "glow_bat"]
		if chapter >= 2:
			pool.append("ash_wolf")
		var eid: String = pool[rng.randi_range(0, pool.size() - 1)]
		var edef: Dictionary = Content.ENEMIES[eid]
		var hp: int = int(edef.hp)
		if kind == "elite":
			hp = int(hp * 1.25)
		combat = {
			"active": true,
			"enemy_id": eid,
			"enemy_hp": hp,
			"elite": kind == "elite",
			"log": dungeon.log,
		}
		_push_log("遭遇了 %s！" % edef.name)
		set_screen("combat")
		return

	if kind == "gather":
		var ids: Array = Content.MATERIALS.keys()
		var mid: String = ids[rng.randi_range(0, mini(3, ids.size() - 1))]
		var amount: int = rng.randi_range(1, 2)
		_add_bag(mid, amount)
		_push_log("采到了 %s x%d。" % [Content.material_name(mid), amount])
		state_changed.emit()
		return

	if kind == "shrine":
		var heal: int = rng.randi_range(10, 18)
		player.hp = mini(player.max_hp, player.hp + heal)
		_push_log("祭坛回应：恢复 %d 生命。" % heal)
		state_changed.emit()
		return

	if kind == "investigate":
		_add_bag("mist_thread", 1)
		_push_log("调查现场，获得雾丝 x1。")
		state_changed.emit()
		return

	# cache
	var mid2: String = "silver_moss"
	_add_bag(mid2, rng.randi_range(1, 2))
	_push_log("木匣：%s。" % Content.material_name(mid2))
	state_changed.emit()

func combat_action(action: String) -> void:
	if not combat.get("active", false):
		return
	var eid: String = combat.enemy_id
	var edef: Dictionary = Content.ENEMIES[eid]
	var rng := RandomNumberGenerator.new()
	rng.randomize()
	var atk: int = int(player.atk)
	var def: int = int(player.def) + int(dungeon.get("run_def", 0))
	var logs: Array = combat.get("log", []).duplicate()

	if action == "item":
		var slot := -1
		for i in waist.size():
			if waist[i] != null:
				var r: Dictionary = Content.RECIPES.get(waist[i], {})
				if r.get("heal", 0) > 0:
					slot = i
					break
		if slot < 0:
			show_toast("腰包里没有回复药。")
			return
		var rid: String = waist[slot]
		var recipe: Dictionary = Content.RECIPES[rid]
		waist[slot] = null
		var heal: int = int(recipe.get("heal", 12))
		player.hp = mini(player.max_hp, player.hp + heal)
		if recipe.get("atk", 0):
			player.atk += int(recipe.atk)
		if recipe.get("def", 0):
			player.def += int(recipe.def)
		logs.append("你使用腰包里的「%s」。" % recipe.name)
	elif action == "guard":
		logs.append("你举起护臂。")
	else:
		var dmg: int = maxi(1, atk - int(edef.def) + rng.randi_range(-2, 3))
		combat.enemy_hp = int(combat.enemy_hp) - dmg
		logs.append("你击中 %s，造成 %d 伤害。" % [edef.name, dmg])

	if int(combat.enemy_hp) <= 0:
		var loot: Dictionary = {}
		for mid in edef.loot.keys():
			var pair: Array = edef.loot[mid]
			var n: int = rng.randi_range(int(pair[0]), int(pair[1]))
			if n > 0:
				loot[mid] = n
				_add_bag(mid, n)
		var loot_txt := ""
		for mid in loot.keys():
			loot_txt += "%sx%d " % [Content.material_name(mid), loot[mid]]
		logs.append("%s倒下。%s" % [edef.name, loot_txt])
		dungeon.log = logs
		combat = {}
		set_screen("dungeon")
		state_changed.emit()
		return

	var guarding := action == "guard"
	var e_dmg: int = maxi(1, int(edef.atk) - def + rng.randi_range(-1, 2))
	if guarding:
		e_dmg = maxi(1, int(e_dmg * 0.45))
	player.hp -= e_dmg
	logs.append("%s反击，你受到 %d 伤害。" % [edef.name, e_dmg])
	combat.log = logs
	dungeon.log = logs

	if player.hp <= 0:
		player.hp = 0
		var kept: Dictionary = {}
		for mid in dungeon.bag.keys():
			var keep: int = int(floor(float(dungeon.bag[mid]) / 2.0))
			if keep > 0:
				kept[mid] = keep
		run_result = {
			"survived": false,
			"rooms": _cleared_count(),
			"materials": kept,
			"message": "你在雾廊倒下，仍带回了半数素材。",
		}
		dungeon = {}
		combat = {}
		clear_toast()
		set_screen("result")
		return
	state_changed.emit()

func flee_combat() -> void:
	var rng := RandomNumberGenerator.new()
	rng.randomize()
	if rng.randf() < 0.55:
		player.hp = maxi(1, player.hp - rng.randi_range(2, 6))
		_push_log("你狼狈逃开。")
		combat = {}
		set_screen("dungeon")
	else:
		show_toast("逃跑失败！")
		combat_action("guard")
		if screen == "result":
			clear_toast()

func abandon_run() -> void:
	run_result = {
		"survived": true,
		"rooms": _cleared_count(),
		"materials": dungeon.get("bag", {}).duplicate(),
		"message": "你中途撤回了工坊。",
	}
	dungeon = {}
	combat = {}
	clear_toast()
	set_screen("result")

func collect_run() -> void:
	if run_result.is_empty():
		set_screen("hub")
		return
	for mid in run_result.get("materials", {}).keys():
		materials[mid] = int(materials.get(mid, 0)) + int(run_result.materials[mid])
	if player.hp <= 0:
		player.hp = maxi(12, int(player.max_hp * 0.4))
	run_result = {}
	save_game()
	set_screen("hub")
	show_toast("战利品已收入工坊库存。")

func _add_bag(mid: String, amount: int) -> void:
	var bag: Dictionary = dungeon.get("bag", {})
	bag[mid] = int(bag.get(mid, 0)) + amount
	dungeon.bag = bag

func _push_log(line: String) -> void:
	var logs: Array = dungeon.get("log", [])
	logs.append(line)
	if logs.size() > 12:
		logs = logs.slice(logs.size() - 12)
	dungeon.log = logs

func _cleared_count() -> int:
	var n := 0
	for r in dungeon.get("rooms", []):
		if r.get("cleared", false):
			n += 1
	return n

func save_game() -> void:
	var data := {
		"chapter": chapter,
		"completed_chapters": completed_chapters,
		"unlocked_recipes": unlocked_recipes,
		"exclusive_choices": exclusive_choices,
		"investigations_done": investigations_done,
		"waist": waist,
		"player": player,
		"materials": materials,
		"products": products,
		"flags": flags,
	}
	var f := FileAccess.open(SAVE_PATH, FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(data))

func load_game() -> bool:
	if not FileAccess.file_exists(SAVE_PATH):
		return false
	var f := FileAccess.open(SAVE_PATH, FileAccess.READ)
	if not f:
		return false
	var parsed = JSON.parse_string(f.get_as_text())
	if typeof(parsed) != TYPE_DICTIONARY:
		return false
	var data: Dictionary = parsed
	chapter = int(data.get("chapter", 1))
	completed_chapters = data.get("completed_chapters", [])
	unlocked_recipes = data.get("unlocked_recipes", unlocked_recipes)
	exclusive_choices = data.get("exclusive_choices", {})
	investigations_done = data.get("investigations_done", [])
	waist = data.get("waist", [])
	if waist.size() != WAIST_SIZE:
		_reset_waist()
	player = data.get("player", player)
	materials = data.get("materials", {})
	products = data.get("products", {})
	flags = data.get("flags", {})
	return true

func has_save() -> bool:
	return FileAccess.file_exists(SAVE_PATH)
