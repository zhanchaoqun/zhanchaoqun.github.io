import { MATERIALS, RELICS } from '../data/content';
import { useGame } from '../game/store';
import type { MaterialId } from '../game/types';
import { StatBar } from './StatBar';

export function Dungeon() {
  const dungeon = useGame((s) => s.dungeon);
  const exploreRoom = useGame((s) => s.exploreRoom);
  const abandonRun = useGame((s) => s.abandonRun);

  if (!dungeon) return null;

  const progress = Math.min(
    100,
    (dungeon.roomIndex / Math.max(1, dungeon.roomsThisFloor)) * 100,
  );
  const bag = (Object.entries(dungeon.bag) as [MaterialId, number][]).filter(
    ([, n]) => n > 0,
  );
  const floorClear = dungeon.roomIndex >= dungeon.roomsThisFloor;

  return (
    <section className="screen dungeon-screen">
      <StatBar />
      <div className="dungeon-hero">
        <div className="dungeon-fog" aria-hidden />
        <div className="dungeon-copy">
          <p className="eyebrow">雾廊地牢 · Roguelike 短途</p>
          <h2>第 {dungeon.floor} 层</h2>
          <p className="lede">
            房间 {Math.min(dungeon.roomIndex + 1, dungeon.roomsThisFloor)} /{' '}
            {dungeon.roomsThisFloor}
            {floorClear ? ' · 本层探完，可继续下行' : ''}
          </p>
          <div className="floor-meter" aria-hidden>
            <div style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      <div className="dungeon-body">
        <div className="log-panel">
          <h3 className="section-label">探索记录</h3>
          <ul className="log-list">
            {dungeon.log.map((line, i) => (
              <li key={`${i}-${line}`}>{line}</li>
            ))}
          </ul>
        </div>
        <aside className="run-bag">
          <h3 className="section-label">本趟背包</h3>
          <p className="gold">金币 +{dungeon.goldBag}</p>
          {dungeon.relics.length > 0 && (
            <ul className="relic-list">
              {dungeon.relics.map((id) => {
                const r = RELICS.find((x) => x.id === id)!;
                return <li key={id}>{r.name}</li>;
              })}
            </ul>
          )}
          {bag.length === 0 ? (
            <p className="empty">还没采到东西。</p>
          ) : (
            <ul>
              {bag.map(([id, n]) => (
                <li key={id}>
                  {MATERIALS[id].name} x{n}
                </li>
              ))}
            </ul>
          )}
          <p className="hint">战败只保留半数素材；主动撤回则全拿。</p>
        </aside>
      </div>

      <div className="cta-row dungeon-actions">
        <button type="button" className="btn btn--primary" onClick={exploreRoom}>
          {floorClear ? '深入下一层' : '继续探索'}
        </button>
        <button type="button" className="btn btn--ghost" onClick={abandonRun}>
          撤回工坊
        </button>
      </div>
    </section>
  );
}
