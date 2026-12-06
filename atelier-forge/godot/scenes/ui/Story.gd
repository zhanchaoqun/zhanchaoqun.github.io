extends Control
class_name StoryScreen

func _ready() -> void:
	set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	refresh()

func refresh() -> void:
	UiKit.clear(self)
	var root := UiKit.panel()
	add_child(root)
	var col := UiKit.scroll_body(root)
	var head := HBoxContainer.new()
	head.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	col.add_child(head)
	var title := UiKit.label("主线手记", 26, UiKit.AMBER)
	title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	head.add_child(title)
	var back := UiKit.button("返回大厅")
	back.custom_minimum_size = Vector2(120, 40)
	back.size_flags_horizontal = Control.SIZE_SHRINK_END
	back.pressed.connect(func(): Game.set_screen("hub"))
	head.add_child(back)
	var ch: Dictionary = Content.chapter(Game.chapter)
	col.add_child(UiKit.label(str(ch.get("title", "")), 22))
	col.add_child(UiKit.label(str(ch.get("goal", "")), 14, UiKit.MUTED, true))
	var missing: Array = Game.chapter_missing()
	if missing.is_empty():
		var claim := UiKit.button("领取章节进度", true)
		claim.custom_minimum_size = Vector2(160, 40)
		claim.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
		claim.pressed.connect(func(): Game.claim_chapter())
		col.add_child(claim)
	else:
		for m in missing:
			col.add_child(UiKit.label("· %s" % str(m), 14, UiKit.PINE, true))
	for c in Content.CHAPTERS:
		var done := int(c.id) in Game.completed_chapters
		var active := int(c.id) == Game.chapter and not done
		var status := "已完成" if done else ("进行中" if active else "未开启")
		col.add_child(UiKit.label("%d. %s — %s" % [int(c.id), str(c.title), status], 13, UiKit.MUTED))
