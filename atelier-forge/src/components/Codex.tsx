import { RECIPES } from '../data/content';
import { piecesNeeded } from '../game/recipes';
import { useGame } from '../game/store';
import type { RecipeId } from '../game/types';
import { StatBar } from './StatBar';

export function Codex() {
  const setScreen = useGame((s) => s.setScreen);
  const unlocked = useGame((s) => s.unlockedRecipes);
  const fragments = useGame((s) => s.inventory.fragments);
  const chapter = useGame((s) => s.chapter);
  const assembleRecipe = useGame((s) => s.assembleRecipe);

  const lockedFragment = RECIPES.filter(
    (r) => r.unlock.type === 'fragments' && !unlocked.includes(r.id),
  );
  const chapterLocked = RECIPES.filter(
    (r) =>
      r.unlock.type === 'chapter' &&
      !unlocked.includes(r.id),
  );

  return (
    <section className="screen panel-screen">
      <StatBar />
      <div className="panel-head">
        <div>
          <p className="eyebrow">配方图鉴</p>
          <h2>任务奖励 · 碎片拼合</h2>
          <p className="lede">
            主线配方做完章节就送；便利/强度配方靠地牢掉碎片拼起来。碎片掉率不高，不强制肝。
          </p>
        </div>
        <button type="button" className="btn btn--ghost" onClick={() => setScreen('hub')}>
          返回大厅
        </button>
      </div>

      <h3 className="section-label">已学会（{unlocked.length}/{RECIPES.length}）</h3>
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

      <h3 className="section-label">碎片拼合</h3>
      {lockedFragment.length === 0 ? (
        <p className="empty">暂无待拼合配方，或都已学会。</p>
      ) : (
        <div className="recipe-grid">
          {lockedFragment.map((recipe) => {
            const need = piecesNeeded(recipe.id);
            const have = fragments[recipe.id as RecipeId] ?? 0;
            const unlock = recipe.unlock;
            const minChapter =
              unlock.type === 'fragments' ? unlock.minChapter : 1;
            const ready = have >= need && chapter >= minChapter;
            return (
              <article key={recipe.id} className="recipe-card">
                <header>
                  <h3>{recipe.name}</h3>
                  <span className="price">
                    碎片 {have}/{need}
                  </span>
                </header>
                <p>{recipe.desc}</p>
                <p className="goal">开放章节：第 {minChapter} 章起</p>
                <div className="frag-meter" aria-hidden>
                  <div style={{ width: `${Math.min(100, (have / need) * 100)}%` }} />
                </div>
                <button
                  type="button"
                  className="btn btn--primary"
                  disabled={!ready}
                  onClick={() => assembleRecipe(recipe.id)}
                >
                  拼合成配方
                </button>
              </article>
            );
          })}
        </div>
      )}

      {chapterLocked.length > 0 && (
        <>
          <h3 className="section-label">任务解锁（推进主线）</h3>
          <ul className="inv-list">
            {chapterLocked.map((r) => (
              <li key={r.id}>
                <div>
                  <strong>{r.name}</strong>
                  <span>
                    完成第{' '}
                    {r.unlock.type === 'chapter' ? r.unlock.chapterId : '?'}{' '}
                    章后学会
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
