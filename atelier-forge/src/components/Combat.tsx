import { useEffect } from 'react';
import { ENEMIES } from '../data/content';
import { totalAtk, totalDef, totalMaxHp } from '../game/equipment';
import { useGame } from '../game/store';
import { PixelSprite } from '../pixel/PixelSprite';
import { StatBar } from './StatBar';

export function Combat() {
  const state = useGame();
  const dungeon = state.dungeon;
  const combatFx = state.combatFx;
  const clearCombatFx = state.clearCombatFx;
  const combatAction = state.combatAction;
  const fleeCombat = state.fleeCombat;
  const products = state.inventory.products;

  useEffect(() => {
    if (!combatFx) return;
    const t = window.setTimeout(clearCombatFx, 520);
    return () => window.clearTimeout(t);
  }, [combatFx, clearCombatFx]);

  if (!dungeon?.pendingEnemy) return null;
  const enemy = ENEMIES.find((e) => e.id === dungeon.pendingEnemy)!;
  const enemyHp = Number(state.flags.combat_hp ?? enemy.hp);
  const enemyMax = enemy.hp + Math.floor(dungeon.floor * 3) + 4;
  const pct = Math.max(0, Math.min(100, (enemyHp / enemyMax) * 100));
  const hasHeal =
    (products.heal_salve ?? 0) > 0 ||
    (products.phoenix_elixir ?? 0) > 0 ||
    (products.clarity_tea ?? 0) > 0;

  const playerAnim =
    combatFx?.kind === 'guard'
      ? 'guard'
      : combatFx?.kind === 'heal'
        ? 'heal'
        : combatFx?.kind === 'attack' || combatFx?.kind === 'crit'
          ? 'attack'
          : 'idle';
  const enemyAnim =
    combatFx?.kind === 'hurt' ||
    combatFx?.kind === 'crit' ||
    combatFx?.kind === 'attack'
      ? 'hurt'
      : 'idle';

  return (
    <section className="screen combat-screen">
      <StatBar />
      <div className="combat-stage">
        <div className="fighter fighter--player">
          <p className="eyebrow">你</p>
          <PixelSprite kind="player" anim={playerAnim} scale={5} />
          <p className="hp-label">
            HP {state.player.hp}/{totalMaxHp(state)} · ATK {totalAtk(state)} · DEF{' '}
            {totalDef(state)}
          </p>
          {combatFx?.kind === 'heal' && combatFx.text && (
            <span className={`fx-float fx-float--heal`}>{combatFx.text}</span>
          )}
        </div>
        <div className="fighter fighter--enemy">
          <p className="eyebrow">{dungeon.elite ? '精英' : '敌人'}</p>
          <h2>{enemy.name}</h2>
          <PixelSprite kind="enemy" enemyId={enemy.id} anim={enemyAnim} scale={5} flip />
          <div className="enemy-meter">
            <div style={{ width: `${pct}%` }} />
          </div>
          <p className="hp-label">
            HP {Math.max(0, enemyHp)} · ATK {enemy.atk} · DEF {enemy.def}
          </p>
          {(combatFx?.kind === 'hurt' ||
            combatFx?.kind === 'crit' ||
            combatFx?.kind === 'attack') &&
            combatFx.text && (
              <span className={`fx-float fx-float--${combatFx.kind}`}>{combatFx.text}</span>
            )}
        </div>
      </div>
      <div className="combat-log">
        <ul className="log-list">
          {dungeon.log.slice(-5).map((line, i) => (
            <li key={`${i}-${line}`}>{line}</li>
          ))}
        </ul>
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
