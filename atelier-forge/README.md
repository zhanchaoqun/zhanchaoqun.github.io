# 雾境炼金铺（Atelier Forge）

浏览器可玩的炼金工坊 + 地牢素材 + 主线 + 短途 roguelike MVP。

## 核心循环

1. **工坊**：用素材按配方炼成药剂 / 护符 / 剧情道具  
2. **雾廊地牢**：短途 roguelike——战斗、精英、商人、祭坛、遗物、陷阱；战败半素材，撤回全拿  
3. **工坊改造**：金币永久提升攻击 / 防御 / 生命 / 成品售价  
4. **主线**：4 章目标（炼成特定配方 + 抵达指定层数）

## 本地运行

```bash
cd atelier-forge
npm install
npm run dev
```

```bash
npm run build
npm run preview
```

存档使用浏览器 `localStorage`（键名 `atelier-forge-save-v1`）。
