# 雾境炼金铺（Atelier Forge）

本地优先的炼金工坊 + 短途雾廊 + 配方书成长。V1：9 章 / 3 幕，无装备无金币墙。

**推荐平台：macOS 本地壳（Tauri）**；浏览器亦可玩，支持存档导入/导出。

## 核心循环

1. **调查 / 委托**：解锁互斥配方与手写委托  
2. **炼金台**：用已学配方生产药剂 / 剧情道具  
3. **腰包**：最多 6 格战斗用药  
4. **短途雾廊**：5–8 房单图，抵达出口结算  
5. **配方书**：唯一成长轴（章节 / 委托 / 互斥）

## Mac 本地运行（推荐）

需要：**macOS 11+**、[Node 20+](https://nodejs.org)、[Rust](https://rustup.rs)（`rustup` 默认工具链即可）。

```bash
cd atelier-forge
npm install
npm run mac:icon    # 首次：从 icons/icon.png 生成 icns 等
npm run mac:dev     # 开发：打开原生窗口 + Vite HMR
npm run mac:build   # 产出 .app 与 .dmg（仅可在 Mac 上执行）
```

产物一般在：

- `src-tauri/target/release/bundle/macos/雾境炼金铺.app`
- `src-tauri/target/release/bundle/dmg/`

存档：Tauri 壳使用本机 store 文件（`mist-atelier-save.json`，位于应用数据目录）。标题画面可 **导出 / 导入** JSON，便于备份或从浏览器迁到 Mac 壳。

### 首次在 Mac 打开未签名 .app

若 Gatekeeper 拦截：右键 → 打开，或在「系统设置 → 隐私与安全性」允许。开发构建默认本地签名即可调试。

## 浏览器开发

```bash
cd atelier-forge
npm install
npm run dev
```

存档键：`atelier-forge-save-v4`（localStorage；不迁移 v3）。

## 互斥三对

| 对 | 选择 |
| --- | --- |
| ① 起炉 | 显影墨 ↔ 驱雾香 |
| ② 镇影 | 归还回声 ↔ 封存回声 |
| ③ 契约 | 定契约墨·还忆 ↔ 封缄 |
