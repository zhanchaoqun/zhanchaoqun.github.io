import { MATERIALS, RARITY_LABEL, RECIPES } from '../data/content';
import { useGame } from '../game/store';
import type { MaterialId, RecipeId } from '../game/types';
import { StatBar } from './StatBar';

export function Inventory() {
  const setScreen = useGame((s) => s.setScreen);
  const inventory = useGame((s) => s.inventory);
  const useProduct = useGame((s) => s.useProduct);
  const sellProduct = useGame((s) => s.sellProduct);
  const sellMaterial = useGame((s) => s.sellMaterial);

  const mats = (Object.entries(inventory.materials) as [MaterialId, number][]).filter(
    ([, n]) => n > 0,
  );
  const products = (Object.entries(inventory.products) as [RecipeId, number][]).filter(
    ([, n]) => n > 0,
  );

  return (
    <section className="screen panel-screen">
      <StatBar />
      <div className="panel-head">
        <div>
          <p className="eyebrow">库存柜</p>
          <h2>素材与成品</h2>
          <p className="lede">药剂可在战前或战斗中使用；多余素材也能卖成金币。</p>
        </div>
        <button type="button" className="btn btn--ghost" onClick={() => setScreen('hub')}>
          返回大厅
        </button>
      </div>

      <div className="inv-columns">
        <div>
          <h3 className="section-label">素材</h3>
          {mats.length === 0 && <p className="empty">空空如也——去雾廊采一点吧。</p>}
          <ul className="inv-list">
            {mats.map(([id, n]) => {
              const m = MATERIALS[id];
              return (
                <li key={id}>
                  <div>
                    <strong>{m.name}</strong>
                    <span>
                      x{n} · {RARITY_LABEL[m.rarity]} · {m.desc}
                    </span>
                  </div>
                  <button type="button" className="btn btn--tiny" onClick={() => sellMaterial(id)}>
                    卖 1
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div>
          <h3 className="section-label">成品</h3>
          {products.length === 0 && <p className="empty">还没有成品。去炼金台组装。</p>}
          <ul className="inv-list">
            {products.map(([id, n]) => {
              const r = RECIPES.find((x) => x.id === id)!;
              return (
                <li key={id}>
                  <div>
                    <strong>
                      {r.name} x{n}
                    </strong>
                    <span>{r.desc}</span>
                  </div>
                  <div className="btn-cluster">
                    {(r.heal || r.atkBonus || r.defBonus) && (
                      <button type="button" className="btn btn--tiny" onClick={() => useProduct(id)}>
                        使用
                      </button>
                    )}
                    <button type="button" className="btn btn--tiny" onClick={() => sellProduct(id)}>
                      卖出
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
