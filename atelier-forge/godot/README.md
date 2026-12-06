# 雾境炼金铺 · Godot（Mac 本地推荐）

Godot **4.3+** 工程。你本机有 Godot 即可打开运行 / 导出 `.app`。

## 在 Mac 的 Godot 项目列表里打开

你本机 Project Manager（Projects 页）目前只有「村长远征 Demo」时，按下面把「雾境炼金铺」加进去：

1. 先拉代码（分支 `cursor/mist-atelier-v1-c792`）：
   ```bash
   git clone https://github.com/zhanchaoqun/zhanchaoqun.github.io.git
   cd zhanchaoqun.github.io
   git checkout cursor/mist-atelier-v1-c792
   ```
   若仓库已在本机（例如 Dropbox / 其它路径），只要切到上述分支即可。
2. 打开 Godot → **Projects** → 点 **Import**
3. 选中这个文件：
   `…/zhanchaoqun.github.io/atelier-forge/godot/project.godot`
4. 点 **Import & Edit**（或 Edit）
5. 列表里会出现 **雾境炼金铺**，以后双击即可进编辑器；进编辑器后按 **F5** 运行

Godot **4.3+** 均可（含你本机的 4.7）。

## 导出 macOS

1. 安装 Godot 的 macOS export template  
2. **Project → Export → macOS**（已有 `export_presets.cfg`）  
3. 导出到 `atelier-forge/dist-mac/雾境炼金铺.app`

## 美术

`assets/bg/` 与 `assets/chars/` 为当前生成图（标题 / 工坊 / 雾廊 / 角色 / 孢螨）。  
可继续用本机 **ComfyUI** 按同色板替换同名文件即可热替换。

## 与 Web 版关系

玩法与存档键理念对齐（v4、配方书成长、互斥①）。Web 仍可浏览器试玩；**Mac 正式游玩优先本 Godot 工程**。
