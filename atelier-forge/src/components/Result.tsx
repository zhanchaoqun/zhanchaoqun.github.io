import { MATERIALS, RELICS } from '../data/content';
import { useGame } from '../game/store';
import type { MaterialId } from '../game/types';

export function Result() {
  const runResult = useGame((s) => s.runResult);
  const collectRun = useGame((s) => s.collectRun);

  if (!runResult) return null;
  const mats = (Object.entries(runResult.materials) as [MaterialId, number][]).filter(
    ([, n]) => n > 0,
  );

  return (
    <section className="screen result-screen">
      <div className="result-card">
        <p className="eyebrow">{runResult.survived ? '安全撤回' : '战败归来'}</p>
        <h2>{runResult.survived ? '雾廊远征结束' : '在黑暗中倒下'}</h2>
        <p className="lede">{runResult.message}</p>
        <ul className="result-stats">
          <li>最深层数：{runResult.floors}</li>
          <li>带回金币：{runResult.gold}</li>
          {runResult.relics.length > 0 && (
            <li>
              本趟遗物：
              {runResult.relics
                .map((id) => RELICS.find((r) => r.id === id)?.name)
                .filter(Boolean)
                .join('、')}
              （仅本趟生效）
            </li>
          )}
        </ul>
        {mats.length > 0 ? (
          <ul className="result-loot">
            {mats.map(([id, n]) => (
              <li key={id}>
                {MATERIALS[id].name} x{n}
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty">这次几乎两手空空。</p>
        )}
        <button type="button" className="btn btn--primary" onClick={collectRun}>
          收入工坊
        </button>
      </div>
    </section>
  );
}
