import { useGame } from '../game/store';

export function StatBar() {
  const state = useGame();
  const maxHp = state.player.maxHp;
  const hpPct = Math.max(0, Math.min(100, (state.player.hp / Math.max(1, maxHp)) * 100));
  const atk = state.player.atk + state.actWard + (state.dungeon?.runAtkBonus ?? 0);
  const def =
    state.player.def +
    Math.floor(state.actWard / 2) +
    (state.dungeon?.runDefBonus ?? 0);

  return (
    <header className="statbar">
      <div className="statbar__brand">雾境炼金铺</div>
      <div className="statbar__stats">
        <span>第 {state.chapter} 章</span>
        {state.actWard > 0 && <span>炉火加护 ×{state.actWard}</span>}
        <span>
          ATK {atk} · DEF {def}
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
