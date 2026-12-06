extends Control
class_name DungeonScreen

const ROOM_LABEL := {
	"combat": "战斗", "elite": "精英", "gather": "采集", "shrine": "祭坛",
	"investigate": "调查", "cache": "木匣", "exit": "出口", "trade": "交易",
}

func _ready() -> void:
	set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	refresh()

func refresh() -> void:
	UiKit.clear(self)
	var root := UiKit.panel()
	add_child(root)
	var col := UiKit.scroll_body(root)
	col.add_child(UiKit.label("短途雾廊 · 苔径", 26, UiKit.AMBER))
	if Game.dungeon.is_empty():
		col.add_child(UiKit.label("没有进行中的探索。", 14, UiKit.MUTED))
		return
	var rooms: Array = Game.dungeon.rooms
	var idx: int = int(Game.dungeon.room_index)
	col.add_child(UiKit.label("房间 %d / %d · HP %d/%d" % [mini(idx + 1, rooms.size()), rooms.size(), Game.player.hp, Game.player.max_hp], 14, UiKit.MUTED))

	var map := HFlowContainer.new()
	map.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	col.add_child(map)
	for i in rooms.size():
		var r: Dictionary = rooms[i]
		var cell := UiKit.label(
			str(ROOM_LABEL.get(r.kind, r.kind)) if r.revealed else "???",
			12,
			UiKit.AMBER if i == idx else UiKit.MUTED
		)
		map.add_child(cell)

	col.add_child(UiKit.label("探索记录", 14, UiKit.MUTED))
	for line in Game.dungeon.get("log", []):
		col.add_child(UiKit.label(str(line), 13, UiKit.INK, true))

	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 8)
	col.add_child(row)
	var explore := UiKit.button("探索当前房间", true)
	explore.custom_minimum_size = Vector2(160, 40)
	explore.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	explore.pressed.connect(func(): Game.explore_room())
	row.add_child(explore)
	var leave := UiKit.button("撤回工坊")
	leave.custom_minimum_size = Vector2(120, 40)
	leave.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	leave.pressed.connect(func(): Game.abandon_run())
	row.add_child(leave)
