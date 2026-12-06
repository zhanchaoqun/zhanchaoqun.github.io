import { MATERIALS, RARITY_LABEL, RECIPES } from '../data/content';
import { useGame } from '../game/store';
import type { MaterialId, RecipeId } from '../game/types';
import { StatBar } from './StatBar';

export function Inventory() {
  const setScreen = useGame((s) => s.setScreen);
  const inventory = useGame((s) => s.inventory);
  const waistBag = useGame((s) => s.waistBag);
  const packWaist = useGame((s) => s.packWaist);
  const unpackWaist = useGame((s) => s.unpackWaist);
  const applyProduct = useGame((s) => s.useProduct);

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
          <h2>素材、成品与腰包</h2>
          <p className="lede">战斗用药装进腰包（最多 6 格）。剧情道具留在库存即可。</p>
        </div>
        <button type="button" className="btn btn--ghost" onClick={() => setScreen('hub')}>
          返回大厅
        </button>
      </div>

      <h3 className="section-label">腰包（战斗携带）</h3>
      <ul className="waist-grid">
        {waistBag.map((id, i) => (
          <li key={i} className="waist-slot">
            {id ? (
              <>
                <strong>{RECIPES.find((r) => r.id === id)?.name}</strong>
                <button type="button" className="btn btn--tiny" onClick={() => unpackWaist(i)}>
                  取回
                </button>
              </>
            ) : (
              <span className="empty">空格 {i + 1}</span>
            )}
          </li>
        ))}
      </ul>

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
              const combat =
                Boolean(r.combatOnly) || Boolean(r.heal || r.atkBonus || r.defBonus);
              return (
                <li key={id}>
                  <div>
                    <strong>
                      {r.name} x{n}
                    </strong>
                    <span>{r.desc}</span>
                  </div>
                  <div className="btn-cluster">
                    {combat && (
                      <button type="button" className="btn btn--tiny" onClick={() => packWaist(id)}>
                        装腰包
                      </button>
                    )}
                    {combat && (
                      <button type="button" className="btn btn--tiny" onClick={() => applyProduct(id)}>
                        店内用
                      </button>
                    )}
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
