import { useRef, useState, useSyncExternalStore } from 'react';
import { exportSaveBlob, importSaveText } from '../game/saveStorage';
import { useGame } from '../game/store';
import { PixelSprite } from '../pixel/PixelSprite';

function isMacTauri() {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

function usePersistHydrated() {
  return useSyncExternalStore(
    (onChange) => useGame.persist.onFinishHydration(onChange),
    () => useGame.persist.hasHydrated(),
    () => false,
  );
}

export function TitleScreen() {
  const newGame = useGame((s) => s.newGame);
  const continueGame = useGame((s) => s.continueGame);
  const hasSave = useGame(
    (s) =>
      s.completedChapters.length > 0 ||
      s.chapter > 1 ||
      Object.keys(s.flags).length > 0 ||
      Object.keys(s.inventory.products).length > 0 ||
      s.unlockedRecipes.length > 3 ||
      s.investigationsDone.length > 0,
  );
  const hydrated = usePersistHydrated();
  const [note, setNote] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const macApp = isMacTauri();

  const onExport = async () => {
    const blob = await exportSaveBlob();
    if (!blob) {
      setNote('没有可导出的存档。');
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mist-atelier-save-v4.json';
    a.click();
    URL.revokeObjectURL(url);
    setNote('已导出存档 JSON。');
  };

  const onImportFile = async (file: File | null) => {
    if (!file) return;
    try {
      const text = await file.text();
      await importSaveText(text);
      setNote('存档已导入，正在刷新…');
      window.location.reload();
    } catch {
      setNote('导入失败：不是有效的存档 JSON。');
    }
  };

  return (
    <section className="screen title-screen">
      <div className="title-screen__glow" aria-hidden />
      <div className="title-screen__mist" aria-hidden />
      <div className="title-screen__pixel" aria-hidden>
        <PixelSprite kind="player" anim="idle" scale={5} />
      </div>
      <div className="title-screen__content">
        <p className="eyebrow">
          {macApp ? 'macOS · 本地单机' : '雾镇 · 可导出到 Mac 本地'}
        </p>
        <h1 className="brand">雾境炼金铺</h1>
        <p className="lede">
          {macApp
            ? '本机应用运行中。存档写入 macOS 应用数据目录。配方书是唯一成长轴（存档 v4）。'
            : '调查、炼药、短途雾廊；成长只靠配方书（存档 v4）。Mac 推荐用本地 Godot 工程，也可浏览器试玩并导出存档。'}
        </p>
        <div className="cta-row">
          <button type="button" className="btn btn--primary" onClick={newGame}>
            点燃炉火
          </button>
          {hydrated && hasSave && (
            <button type="button" className="btn btn--ghost" onClick={continueGame}>
              继续经营
            </button>
          )}
        </div>
        <div className="cta-row" style={{ marginTop: 12 }}>
          <button type="button" className="btn btn--ghost" onClick={onExport}>
            导出存档
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => fileRef.current?.click()}
          >
            导入存档
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => onImportFile(e.target.files?.[0] ?? null)}
          />
        </div>
        {note && <p className="hint">{note}</p>}
      </div>
    </section>
  );
}
