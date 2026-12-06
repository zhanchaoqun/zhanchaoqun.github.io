import { UPGRADES } from '../data/content';
import { useGame } from '../game/store';
import { StatBar } from './StatBar';

export function Upgrades() {
  const setScreen = useGame((s) => s.setScreen);
  const workshop = useGame((s) => s.workshop);
  const gold = useGame((s) => s.player.gold);
  const upgradeWorkshop = useGame((s) => s.upgradeWorkshop);

  return (
    <section className="screen panel-screen">
      <StatBar />
      <div className="panel-head">
        <div>
          <p className="eyebrow">工坊改造</p>
          <h2>永久养成</h2>
          <p className="lede">
            用金币升级炉具与设施。攻击、防御、生命与售价都会留下痕迹。当前 {gold}{' '}
            金。
          </p>
        </div>
        <button type="button" className="btn btn--ghost" onClick={() => setScreen('hub')}>
          返回大厅
        </button>
      </div>
      <div className="recipe-grid">
        {UPGRADES.map((u) => {
          const level = workshop[u.id];
          const maxed = level >= u.levels.length;
          const next = maxed ? null : u.levels[level];
          return (
            <article key={u.id} className="recipe-card">
              <header>
                <h3>{u.name}</h3>
                <span className="price">
                  Lv.{level}/{u.levels.length}
                </span>
              </header>
              <p>{u.blurb}</p>
              {next ? (
                <>
                  <p className="goal">
                    下一档「{next.label}」：{next.desc}（{next.cost} 金）
                  </p>
                  <button
                    type="button"
                    className="btn btn--primary"
                    disabled={gold < next.cost}
                    onClick={() => upgradeWorkshop(u.id)}
                  >
                    升级
                  </button>
                </>
              ) : (
                <p className="empty">已是最高档。</p>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
