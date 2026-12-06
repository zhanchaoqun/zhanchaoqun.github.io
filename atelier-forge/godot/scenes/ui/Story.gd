extends Control
class_name StoryScreen

func _ready() -> void:
	set_anchors_preset(PRESET_FULL_RECT)
	refresh()

func refresh() -> void:
	UiKit.clear(self)
	var root := UiKit.panel()
	add_child(root)
	var col := VBoxContainer.new()
	col.add_theme_constant_override("separation", 10)
	root.add_child(col)
	var head := HBoxContainer.new()
	col.add_child(head)
	head.add_child(UiKit.label("主线手记", 26, UiKit.AMBER))
	var back := UiKit.button("返回大厅")
	back.pressed.connect(func(): Game.set_screen("hub"))
	head.add_child(back)
	var ch: Dictionary = Content.chapter(Game.chapter)
	col.add_child(UiKit.label(str(ch.get("title", "")), 22))
	col.add_child(UiKit.label(str(ch.get("goal", "")), 14, UiKit.MUTED))
	var missing: Array = Game.chapter_missing()
	if missing.is_empty():
		var claim := UiKit.button("领取章节进度", true)
		claim.pressed.connect(func(): Game.claim_chapter())
		col.add_child(claim)
	else:
		for m in missing:
			col.add_child(UiKit.label("· %s" % m, 14, UiKit.PINE))
	for c in Content.CHAPTERS:
		var done := int(c.id) in Game.completed_chapters
		var active := int(c.id) == Game.chapter and not done
		var status := "已完成" if done else ("进行中" if active else "未开启")
		col.add_child(UiKit.label("%d. %s — %s" % [int(c.id), str(c.title), status], 13, UiKit.MUTED))
