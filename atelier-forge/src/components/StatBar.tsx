import { totalAtk, totalDef, totalMaxHp } from '../game/equipment';
import { useGame } from '../game/store';

export function StatBar() {
  const state = useGame();
  const maxHp = totalMaxHp(state);
  const hpPct = Math.max(0, Math.min(100, (state.player.hp / Math.max(1, maxHp)) * 100));

  return (
    <header className="statbar">
      <div className="statbar__brand">雾境炼金铺</div>
      <div className="statbar__stats">
        <span>第 {state.chapter} 章</span>
        <span className="gold">{state.player.gold} 金</span>
        <span>
          ATK {totalAtk(state)} · DEF {totalDef(state)}
        </span>
      </div>
      <div className="hp" aria-label="生命值">
        <div className="hp__fill" style={{ width: `${hpPct}%` }} />
        <span className="hp__text">
          {state.player.hp}/{maxHp}
        </span>
      </div>
    </header>
  );
}
