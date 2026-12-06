# 雾境炼金铺（Atelier Forge）

本地优先的炼金工坊 + 短途雾廊 + 配方书成长。V1：9 章 / 3 幕，无装备无金币墙。

**Mac 推荐：Godot 工程**（`godot/`）。浏览器 / Tauri 亦可。

## Mac · Godot（推荐）

本机已装 Godot 4.3+ 时：

```bash
# 用 Godot 打开
open -a Godot atelier-forge/godot/project.godot
# 或
godot4 --path atelier-forge/godot
```

导出 `.app`：Godot → Project → Export → macOS（见 `godot/export_presets.cfg`）。

美术在 `godot/assets/`；可用本机 ComfyUI 按同名文件替换。

## 浏览器开发

```bash
cd atelier-forge
npm install
npm run dev
```

存档键：`atelier-forge-save-v4`（localStorage；不迁移 v3）。标题页可导入/导出 JSON。

## 可选 · Tauri 壳

```bash
npm run mac:dev
npm run mac:build   # 需在 Mac 上
```

## 核心循环

调查 / 委托 → 炼药 → 腰包 6 格 → 短途雾廊 5–8 房 → 回铺。成长只靠配方书。

## 互斥三对

| 对 | 选择 |
| --- | --- |
| ① 起炉 | 显影墨 ↔ 驱雾香 |
| ② 镇影 | 归还回声 ↔ 封存回声 |
| ③ 契约 | 定契约墨·还忆 ↔ 封缄 |
