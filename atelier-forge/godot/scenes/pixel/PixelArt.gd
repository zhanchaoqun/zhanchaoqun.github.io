extends RefCounted
class_name PixelArt

const TILE := 16
const NEAREST := CanvasItem.TEXTURE_FILTER_NEAREST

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

static func make_label(text: String, size: int = 8, color: Color = Color("f2efe4")) -> Label:
	var l := Label.new()
	l.text = text
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", color)
	l.texture_filter = NEAREST
	return l

static func make_btn(text: String, primary: bool = false) -> Button:
	var b := Button.new()
	b.text = text
	b.custom_minimum_size = Vector2(72, 18)
	b.add_theme_font_size_override("font_size", 8)
	var sb := StyleBoxFlat.new()
	sb.bg_color = Color("c9a227") if primary else Color("2f463c")
	sb.border_color = Color("f0d878") if primary else Color("7ea08c")
	sb.set_border_width_all(1)
	sb.content_margin_left = 6
	sb.content_margin_right = 6
	sb.content_margin_top = 2
	sb.content_margin_bottom = 2
	b.add_theme_stylebox_override("normal", sb)
	b.add_theme_color_override("font_color", Color("1a2a22") if primary else Color("e8f0ea"))
	return b
