import { MATERIALS, RECIPES } from '../data/content';
import { useGame } from '../game/store';
import type { MaterialId } from '../game/types';
import { StatBar } from './StatBar';

export function Workshop() {
  const setScreen = useGame((s) => s.setScreen);
  const craft = useGame((s) => s.craft);
  const unlockedRecipes = useGame((s) => s.unlockedRecipes);
  const materials = useGame((s) => s.inventory.materials);
  const exclusiveChoices = useGame((s) => s.exclusiveChoices);

  const unlocked = RECIPES.filter((r) => {
    if (!unlockedRecipes.includes(r.id)) return false;
    if (r.exclusivePair) {
      const choice = exclusiveChoices[r.exclusivePair];
      if (choice && choice !== r.exclusiveChoice) return false;
    }
    return true;
  });

  return (
    <section className="screen panel-screen">
      <StatBar />
      <div className="panel-head">
        <div>
          <p className="eyebrow">炼金台</p>
          <h2>组装与生产</h2>
          <p className="lede">只显示已学会的配方。互斥配方只会留下你选中的那一条。</p>
        </div>
        <div className="btn-cluster">
          <button type="button" className="btn btn--ghost" onClick={() => setScreen('codex')}>
            配方书
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => setScreen('hub')}>
            返回大厅
          </button>
        </div>
      </div>
      {unlocked.length === 0 ? (
        <p className="empty">还没有可用配方。</p>
      ) : (
        <div className="recipe-grid">
          {unlocked.map((recipe) => {
            const canCraft = Object.entries(recipe.inputs).every(
              ([id, need]) => (materials[id as MaterialId] ?? 0) >= (need ?? 0),
            );
            return (
              <article key={recipe.id} className="recipe-card">
                <header>
                  <h3>{recipe.name}</h3>
                  {recipe.exclusivePair && <span className="price">互斥</span>}
                </header>
                <p>{recipe.desc}</p>
                <ul className="need-list">
                  {Object.entries(recipe.inputs).map(([id, need]) => {
                    const have = materials[id as MaterialId] ?? 0;
                    const ok = have >= (need ?? 0);
                    return (
                      <li key={id} className={ok ? 'ok' : 'lack'}>
                        {MATERIALS[id].name} {have}/{need}
                      </li>
                    );
                  })}
                </ul>
                <button
                  type="button"
                  className="btn btn--primary"
                  disabled={!canCraft}
                  onClick={() => craft(recipe.id)}
                >
                  炼成
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
