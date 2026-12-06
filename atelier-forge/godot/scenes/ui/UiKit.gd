extends RefCounted
class_name UiKit

const INK := Color("1e3328")
const MUTED := Color("4d6a5c")
const PINE := Color("2a7a5c")
const AMBER := Color("b8862d")
const PANEL_BG := Color(1.0, 0.99, 0.96, 0.9)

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
	sb.bg_color = Color(0.83, 0.64, 0.25, 0.35) if primary else Color(1, 1, 1, 0.55)
	sb.border_color = AMBER if primary else Color(0.35, 0.55, 0.45, 0.45)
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
	sb.border_color = Color(0.35, 0.55, 0.45, 0.28)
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
