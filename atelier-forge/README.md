# 雾境炼金铺（Atelier Forge）

浏览器可玩的炼金工坊 + 地牢素材 + 主线 + 短途 roguelike MVP。

## 核心循环

1. **工坊**：用素材按配方炼成药剂 / 护符 / 剧情道具  
2. **雾廊地牢**：每趟短途探索，战斗与采集，战败只留半数素材  
3. **主线**：4 章目标（炼成特定配方 + 抵达指定层数）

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
