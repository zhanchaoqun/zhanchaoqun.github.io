extends RefCounted
class_name UiKit

const INK := Color("e8d5b5")
const MUTED := Color("9bb0a4")
const PINE := Color("2f9a74")
const AMBER := Color("c8922a")
const PANEL_BG := Color(0.05, 0.09, 0.07, 0.82)

static func label(text: String, size: int = 16, color: Color = INK) -> Label:
	var l := Label.new()
	l.text = text
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", color)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	return l

static func button(text: String, primary: bool = false) -> Button:
	var b := Button.new()
	b.text = text
	b.custom_minimum_size = Vector2(0, 36)
	var sb := StyleBoxFlat.new()
	sb.bg_color = Color(0.78, 0.57, 0.16, 0.25) if primary else Color(0, 0, 0, 0.35)
	sb.border_color = AMBER if primary else Color(0.55, 0.65, 0.58, 0.45)
	sb.set_border_width_all(1)
	sb.set_corner_radius_all(3)
	sb.content_margin_left = 12
	sb.content_margin_right = 12
	sb.content_margin_top = 6
	sb.content_margin_bottom = 6
	b.add_theme_stylebox_override("normal", sb)
	b.add_theme_color_override("font_color", INK)
	return b

static func panel() -> PanelContainer:
	var p := PanelContainer.new()
	var sb := StyleBoxFlat.new()
	sb.bg_color = PANEL_BG
	sb.set_border_width_all(1)
	sb.border_color = Color(0.55, 0.65, 0.58, 0.35)
	sb.set_corner_radius_all(4)
	sb.content_margin_left = 16
	sb.content_margin_right = 16
	sb.content_margin_top = 14
	sb.content_margin_bottom = 14
	p.add_theme_stylebox_override("panel", sb)
	p.set_anchors_preset(Control.PRESET_FULL_RECT)
	p.offset_left = 24
	p.offset_top = 24
	p.offset_right = -24
	p.offset_bottom = -72
	return p

static func clear(node: Node) -> void:
	for c in node.get_children():
		c.queue_free()
