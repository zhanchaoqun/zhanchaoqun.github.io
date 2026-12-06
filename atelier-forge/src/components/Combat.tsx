import { ENEMIES } from '../data/content';
import { useGame } from '../game/store';
import { StatBar } from './StatBar';

export function Combat() {
  const dungeon = useGame((s) => s.dungeon);
  const flags = useGame((s) => s.flags);
  const products = useGame((s) => s.inventory.products);
  const combatAction = useGame((s) => s.combatAction);
  const fleeCombat = useGame((s) => s.fleeCombat);

  if (!dungeon?.pendingEnemy) return null;
  const enemy = ENEMIES.find((e) => e.id === dungeon.pendingEnemy)!;
  const enemyHp = Number(flags.combat_hp ?? enemy.hp);
  const enemyMax = enemy.hp + Math.floor(dungeon.floor * 3) + 4;
  const pct = Math.max(0, Math.min(100, (enemyHp / enemyMax) * 100));
  const hasHeal =
    (products.heal_salve ?? 0) > 0 || (products.phoenix_elixir ?? 0) > 0;

  return (
    <section className="screen combat-screen">
      <StatBar />
      <div className="combat-arena">
        <div className="enemy-block">
          <p className="eyebrow">{dungeon.elite ? '精英战' : '遭遇战'}</p>
          <h2>{enemy.name}</h2>
          <div className="enemy-meter">
            <div style={{ width: `${pct}%` }} />
          </div>
          <p className="hp-label">
            HP {Math.max(0, enemyHp)} · ATK {enemy.atk} · DEF {enemy.def}
          </p>
          <div className="enemy-glyph" aria-hidden data-id={enemy.id} />
        </div>
        <div className="combat-log">
          <ul className="log-list">
            {dungeon.log.slice(-5).map((line, i) => (
              <li key={`${i}-${line}`}>{line}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="combat-actions">
        <button type="button" className="btn btn--primary" onClick={() => combatAction('attack')}>
          攻击
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => combatAction('guard')}>
          防御
        </button>
        <button
          type="button"
          className="btn btn--ghost"
          disabled={!hasHeal}
          onClick={() => combatAction('item')}
        >
          用药
        </button>
        <button type="button" className="btn btn--ghost" onClick={fleeCombat}>
          逃跑
        </button>
      </div>
    </section>
  );
}
