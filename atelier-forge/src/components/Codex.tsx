import { RECIPES } from '../data/content';
import { useGame } from '../game/store';
import { StatBar } from './StatBar';

function unlockLabel(recipe: (typeof RECIPES)[number]) {
  const u = recipe.unlock;
  if (u.type === 'starter') return '起手';
  if (u.type === 'chapter') return `第 ${u.chapterId} 章奖励`;
  if (u.type === 'commission') return `委托 ${u.commissionId}`;
  if (u.type === 'investigate') return `调查 ${u.investigateId}`;
  if (u.type === 'exclusive') return `互斥 ${u.pairId}/${u.choice}`;
  return '未知';
}

export function Codex() {
  const setScreen = useGame((s) => s.setScreen);
  const unlocked = useGame((s) => s.unlockedRecipes);
  const exclusiveChoices = useGame((s) => s.exclusiveChoices);
  const loreUnlocked = useGame((s) => s.loreUnlocked);

  const locked = RECIPES.filter((r) => !unlocked.includes(r.id));

  return (
    <section className="screen panel-screen">
      <StatBar />
      <div className="panel-head">
        <div>
          <p className="eyebrow">配方书</p>
          <h2>唯一成长轴</h2>
          <p className="lede">
            配方来自主线、委托与互斥调查。无碎片拼合、无装备数值养成。
          </p>
        </div>
        <button type="button" className="btn btn--ghost" onClick={() => setScreen('hub')}>
          返回大厅
        </button>
      </div>

      <h3 className="section-label">
        已学会（{unlocked.length}/{RECIPES.length}）
      </h3>
      <ul className="chip-row">
        {unlocked.map((id) => {
          const r = RECIPES.find((x) => x.id === id)!;
          return (
            <li key={id} className="chip chip--ok">
              {r.name}
            </li>
          );
        })}
      </ul>

      {Object.keys(exclusiveChoices).length > 0 && (
        <>
          <h3 className="section-label">互斥选择</h3>
          <ul className="chip-row">
            {Object.entries(exclusiveChoices).map(([pair, choice]) => (
              <li key={pair} className="chip">
                {pair} → {choice}
              </li>
            ))}
          </ul>
        </>
      )}

      <h3 className="section-label">尚未学会</h3>
      {locked.length === 0 ? (
        <p className="empty">配方书已读完。</p>
      ) : (
        <ul className="inv-list">
          {locked.map((r) => (
            <li key={r.id}>
              <div>
                <strong>{r.name}</strong>
                <span>
                  {r.desc} · {unlockLabel(r)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}

      <h3 className="section-label">残页 {loreUnlocked.length}/18</h3>
      <p className="lede">主线残页随章节解锁；可选残页稍后扩展。当前已持有：</p>
      <ul className="chip-row">
        {loreUnlocked.length === 0 ? (
          <li className="chip">尚无残页</li>
        ) : (
          loreUnlocked.map((id) => (
            <li key={id} className="chip chip--ok">
              {id}
            </li>
          ))
        )}
      </ul>
    </section>
  );
}
