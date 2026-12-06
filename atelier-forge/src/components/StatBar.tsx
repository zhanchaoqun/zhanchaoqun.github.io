import { useGame } from '../game/store';

export function StatBar() {
  const player = useGame((s) => s.player);
  const chapter = useGame((s) => s.chapter);
  const hpPct = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));

  return (
    <header className="statbar">
      <div className="statbar__brand">雾境炼金铺</div>
      <div className="statbar__stats">
        <span>第 {chapter} 章</span>
        <span className="gold">{player.gold} 金</span>
        <span>
          ATK {player.atk} · DEF {player.def}
        </span>
      </div>
      <div className="hp" aria-label="生命值">
        <div className="hp__fill" style={{ width: `${hpPct}%` }} />
        <span className="hp__text">
          {player.hp}/{player.maxHp}
        </span>
      </div>
    </header>
  );
}
