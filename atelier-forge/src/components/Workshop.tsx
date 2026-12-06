import { MATERIALS, RECIPES, SELL_BONUS } from '../data/content';
import { useGame } from '../game/store';
import type { MaterialId } from '../game/types';
import { StatBar } from './StatBar';

export function Workshop() {
  const setScreen = useGame((s) => s.setScreen);
  const craft = useGame((s) => s.craft);
  const chapter = useGame((s) => s.chapter);
  const materials = useGame((s) => s.inventory.materials);
  const cauldron = useGame((s) => s.workshop.cauldron);
  const sellMul = 1 + (SELL_BONUS[cauldron] ?? 0);

  const unlocked = RECIPES.filter((r) => r.unlockChapter <= chapter);

  return (
    <section className="screen panel-screen">
      <StatBar />
      <div className="panel-head">
        <div>
          <p className="eyebrow">炼金台</p>
          <h2>组装与生产</h2>
          <p className="lede">选好配方，消耗库存素材。剧情配方会推进主线。</p>
        </div>
        <button type="button" className="btn btn--ghost" onClick={() => setScreen('hub')}>
          返回大厅
        </button>
      </div>
      <div className="recipe-grid">
        {unlocked.map((recipe) => {
          const canCraft = Object.entries(recipe.inputs).every(
            ([id, need]) => (materials[id as MaterialId] ?? 0) >= (need ?? 0),
          );
          return (
            <article key={recipe.id} className="recipe-card">
              <header>
                <h3>{recipe.name}</h3>
                <span className="price">{Math.floor(recipe.sellPrice * sellMul)} 金</span>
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
    </section>
  );
}
