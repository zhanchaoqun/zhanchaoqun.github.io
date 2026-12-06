# 雾境炼金铺 · Godot 像素版（Mac 本地）

Godot **4.3+**。顶视角像素风（参考星露谷物语的温馨田园气质）：在工坊里走动交互，进雾廊探索战斗。

## 操作

| 键 | 作用 |
|---|---|
| WASD / 方向键 | 移动 |
| E / 空格 / Enter | 交互（炼金釜、腰包柜、床、手记、雾廊门、探索） |
| Esc | 关闭菜单 |
| Q | 雾廊中撤回工坊 |
| 鼠标 | 点菜单按钮（炼成 / 战斗指令等） |

## 运行

1. Godot → **Import** → 本目录 `project.godot`
2. F5 运行（主场景 `scenes/pixel/PixelRoot.tscn`）

```bash
godot4 --path atelier-forge/godot
```

## 导出 macOS

Project → Export → macOS（`export_presets.cfg`）→ `dist-mac/雾境炼金铺.app`

## 目录

- `assets/pixel/` — 像素地砖 / 角色 / 敌人 / 道具
- `scenes/pixel/` — 可操作世界与 HUD
- `autoload/` — 玩法与存档（v4，与 Web 对齐）
