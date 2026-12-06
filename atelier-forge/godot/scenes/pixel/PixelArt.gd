extends RefCounted
class_name PixelArt

const NEAREST := CanvasItem.TEXTURE_FILTER_NEAREST
const INK := Color("141C18")
const MOSS_0 := Color("1A2A22")
const MOSS_5 := Color("A8C8B0")
const MOSS_6 := Color("D4E8D8")
const AMBER_4 := Color("E8B048")
const AMBER_5 := Color("F4D878")
const HP := Color("D06058")

static func tex(path: String) -> Texture2D:
	if ResourceLoader.exists(path):
		return load(path) as Texture2D
	return null

static func atlas(path: String, region: Rect2) -> AtlasTexture:
	var at := AtlasTexture.new()
	at.atlas = tex(path)
	at.region = region
	return at

static func sprite_from(path: String, region: Rect2, parent: Node, pos: Vector2, z: int = 0) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = atlas(path, region)
	s.texture_filter = NEAREST
	s.position = pos
	s.centered = false
	s.z_index = z
	parent.add_child(s)
	return s

static func make_label(text: String, size: int = 8, color: Color = MOSS_6) -> Label:
	var l := Label.new()
	l.text = text
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", color)
	l.texture_filter = NEAREST
	return l

static func make_btn(text: String, primary: bool = false) -> Button:
	var b := Button.new()
	b.text = text
	b.custom_minimum_size = Vector2(72, 16)
	b.add_theme_font_size_override("font_size", 8)
	var path := "res://assets/pixel/ui_btn_primary.png" if primary else "res://assets/pixel/ui_btn.png"
	var tex_btn := tex(path)
	if tex_btn:
		var sb := StyleBoxTexture.new()
		sb.texture = tex_btn
		sb.texture_margin_left = 6
		sb.texture_margin_right = 6
		sb.texture_margin_top = 3
		sb.texture_margin_bottom = 3
		b.add_theme_stylebox_override("normal", sb)
		b.add_theme_stylebox_override("hover", sb)
		b.add_theme_stylebox_override("pressed", sb)
	else:
		var sb := StyleBoxFlat.new()
		sb.bg_color = AMBER_4 if primary else Color("2C4036")
		sb.set_border_width_all(1)
		sb.border_color = AMBER_5 if primary else Color("7A9E82")
		b.add_theme_stylebox_override("normal", sb)
	b.add_theme_color_override("font_color", MOSS_0 if primary else MOSS_6)
	return b

static func nine_panel(size: Vector2) -> NinePatchRect:
	var n := NinePatchRect.new()
	n.texture = tex("res://assets/pixel/ui_panel.png")
	n.texture_filter = NEAREST
	n.patch_margin_left = 12
	n.patch_margin_top = 12
	n.patch_margin_right = 12
	n.patch_margin_bottom = 12
	n.custom_minimum_size = size
	n.size = size
	return n
