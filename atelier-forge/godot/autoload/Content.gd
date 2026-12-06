extends Node
## 雾境炼金铺 · 静态内容表（与 Web content.ts 对齐的精简版）

const ACT_NAMES := {1: "起炉", 2: "镇影", 3: "契约"}

const MATERIALS := {
	"moon_dew": {"name": "月露", "rarity": 1, "desc": "清晨凝在苔上的银亮水珠。"},
	"ember_root": {"name": "烬根", "rarity": 1, "desc": "地底余温未散的根须。"},
	"glow_cap": {"name": "萤菇", "rarity": 1, "desc": "会轻轻发光的小伞菌。"},
	"silver_moss": {"name": "银苔", "rarity": 2, "desc": "壁上冷色苔藓，可稳固药剂。"},
	"crystal_shard": {"name": "碎晶", "rarity": 2, "desc": "断裂的魔力晶体。"},
	"mist_thread": {"name": "雾丝", "rarity": 2, "desc": "从雾缘抽出的细丝。"},
	"iron_spore": {"name": "铁孢", "rarity": 3, "desc": "坚硬如砂的孢子。"},
	"abyss_ink": {"name": "渊墨", "rarity": 3, "desc": "裂缝渗出的黑液。"},
}

const RECIPES := {
	"heal_salve": {
		"name": "愈伤软膏",
		"desc": "基础疗伤。",
		"inputs": {"moon_dew": 2, "silver_moss": 1},
		"unlock": "starter",
		"heal": 18,
		"combat": true,
	},
	"ember_draught": {
		"name": "烬火饮",
		"desc": "短暂提升攻击。",
		"inputs": {"ember_root": 2, "crystal_shard": 1},
		"unlock": "starter",
		"atk": 4,
		"combat": true,
	},
	"antidote_mist": {
		"name": "清障雾",
		"desc": "临时提高防御。",
		"inputs": {"glow_cap": 2, "moon_dew": 1},
		"unlock": "starter",
		"def": 3,
		"combat": true,
	},
	"clarity_tea": {
		"name": "澄心茶",
		"desc": "温润回血。第 1 章奖励。",
		"inputs": {"glow_cap": 1, "silver_moss": 1, "moon_dew": 2},
		"unlock": "chapter",
		"chapter": 1,
		"heal": 22,
		"combat": true,
	},
	"reveal_ink": {
		"name": "显影墨",
		"desc": "互斥①：让隐物显形。",
		"inputs": {"mist_thread": 2, "abyss_ink": 1, "moon_dew": 1},
		"unlock": "exclusive",
		"pair": "pair_reveal",
		"choice": "a",
	},
	"mist_banish": {
		"name": "驱雾香",
		"desc": "互斥①：推开雾墙。",
		"inputs": {"mist_thread": 2, "glow_cap": 2, "ember_root": 1},
		"unlock": "exclusive",
		"pair": "pair_reveal",
		"choice": "b",
	},
}

const ENEMIES := {
	"spore_mite": {"name": "孢螨", "hp": 18, "atk": 4, "def": 0, "loot": {"moon_dew": [1, 2], "glow_cap": [0, 1]}},
	"glow_bat": {"name": "萤蝠", "hp": 20, "atk": 5, "def": 0, "loot": {"glow_cap": [1, 2], "mist_thread": [0, 1]}},
	"ash_wolf": {"name": "灰烬狼", "hp": 28, "atk": 6, "def": 1, "loot": {"ember_root": [1, 2], "silver_moss": [0, 1]}},
}

const CHAPTERS := [
	{
		"id": 1,
		"act": 1,
		"title": "重新点亮炉火",
		"summary": "你继承雾镇边缘的旧炼金铺。镇民需要疗伤软膏，也需要有人敢下苔径雾廊取料。",
		"goal": "炼成「愈伤软膏」，并完成一次雾廊短途（抵达出口）。",
		"require_craft": ["heal_salve"],
		"require_dungeon": true,
		"reward_recipes": ["clarity_tea"],
		"reward_mats": {"moon_dew": 2, "ember_root": 1, "mist_thread": 1},
	},
	{
		"id": 2,
		"act": 1,
		"title": "雾中二选一",
		"summary": "雾丝既能显影，也能驱散。两条路只能走一条。",
		"goal": "完成调查并炼成显影墨或驱雾香，再完成一次雾廊。",
		"require_exclusive": "pair_reveal",
		"require_craft_any": ["reveal_ink", "mist_banish"],
		"require_dungeon": true,
		"reward_mats": {"crystal_shard": 1, "silver_moss": 2, "mist_thread": 2},
	},
]

const STORY_CH1 := {
	"town": [
		{"speaker": "镇长阿洛", "text": "孩子，钥匙给你了。铺子空了三年，可炉心……据说还在睡。"},
		{"speaker": "学徒小苇", "text": "我打扫过台面！月露瓶子只碎了……好吧三个。"},
		{"speaker": "游商苔婆", "text": "浅层有月露和烬根。别贪深，活着回来才算会做生意。"},
		{"speaker": "你", "text": "先把炉火点着。药香起来，雾才会退半寸。"},
	],
	"clear": [
		{"speaker": "学徒小苇", "text": "软膏好香！伤口不刺啦。"},
		{"speaker": "镇长阿洛", "text": "镇口的伤员今晚能睡了。铺子亮着，人心就稳一半。"},
		{"speaker": "守夜人灰", "text": "雾退了一指宽。别高兴太早——它会再贴回来。"},
	],
}

const INVESTIGATE_REVEAL := {
	"id": "inv_reveal_choice",
	"title": "雾丝抉择",
	"lines": [
		{"speaker": "游商苔婆", "text": "雾丝只有这么一卷。显影墨能看见隐物；驱雾香能推开雾墙。"},
		{"speaker": "学徒小苇", "text": "选了就不能反悔吗？"},
		{"speaker": "游商苔婆", "text": "雾只认一次选择。另一面的写法，会从你的配方书里消失。"},
	],
	"choices": [
		{"id": "a", "label": "学显影墨——让隐物显形", "recipe": "reveal_ink", "pair": "pair_reveal", "choice": "a"},
		{"id": "b", "label": "学驱雾香——推开雾墙", "recipe": "mist_banish", "pair": "pair_reveal", "choice": "b"},
	],
}

func material_name(id: String) -> String:
	return MATERIALS.get(id, {}).get("name", id)

func recipe_name(id: String) -> String:
	return RECIPES.get(id, {}).get("name", id)

func chapter(id: int) -> Dictionary:
	for c in CHAPTERS:
		if int(c.id) == id:
			return c
	return {}
