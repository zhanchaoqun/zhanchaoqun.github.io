import { EQUIPMENT, MATERIALS, SLOT_LABEL } from '../data/content';
import { useGame } from '../game/store';
import type { MaterialId } from '../game/types';
import { StatBar } from './StatBar';

export function Gear() {
  const setScreen = useGame((s) => s.setScreen);
  const chapter = useGame((s) => s.chapter);
  const materials = useGame((s) => s.inventory.materials);
  const gold = useGame((s) => s.player.gold);
  const equipment = useGame((s) => s.equipment);
  const equipped = useGame((s) => s.equipped);
  const craftEquipment = useGame((s) => s.craftEquipment);
  const equipItem = useGame((s) => s.equipItem);
  const upgradeEquipment = useGame((s) => s.upgradeEquipment);

  const available = EQUIPMENT.filter((e) => e.unlockChapter <= chapter);

  return (
    <section className="screen panel-screen">
      <StatBar />
      <div className="panel-head">
        <div>
          <p className="eyebrow">装备工坊</p>
          <h2>打造 · 穿戴 · 强化</h2>
          <p className="lede">
            装备提供永久攻防与生命。强化消耗素材与金币，上限 +5。当前 {gold} 金。
          </p>
        </div>
        <button type="button" className="btn btn--ghost" onClick={() => setScreen('hub')}>
          返回大厅
        </button>
      </div>

      <div className="loadout">
        {(['weapon', 'armor', 'accessory'] as const).map((slot) => {
          const id = equipped[slot];
          const def = id ? EQUIPMENT.find((e) => e.id === id) : null;
          const owned = id ? equipment.find((e) => e.id === id) : null;
          return (
            <div key={slot} className="loadout__slot">
              <span>{SLOT_LABEL[slot]}</span>
              <strong>{def ? `${def.name} +${owned?.level ?? 0}` : '空'}</strong>
            </div>
          );
        })}
      </div>

      <div className="recipe-grid">
        {available.map((def) => {
          const owned = equipment.find((e) => e.id === def.id);
          const canCraft =
            !owned &&
            Object.entries(def.inputs).every(
              ([id, need]) => (materials[id as MaterialId] ?? 0) >= (need ?? 0),
            );
          const wearing = equipped[def.slot] === def.id;
          return (
            <article key={def.id} className="recipe-card">
              <header>
                <h3>{def.name}</h3>
                <span className="price">{SLOT_LABEL[def.slot]}</span>
              </header>
              <p>{def.desc}</p>
              <p className="goal">
                基础 ATK+{def.atk} DEF+{def.def} HP+{def.maxHp}
                {owned ? ` · 当前 +${owned.level}` : ''}
              </p>
              {!owned ? (
                <>
                  <ul className="need-list">
                    {Object.entries(def.inputs).map(([id, need]) => {
                      const have = materials[id as MaterialId] ?? 0;
                      return (
                        <li key={id} className={have >= (need ?? 0) ? 'ok' : 'lack'}>
                          {MATERIALS[id].name} {have}/{need}
                        </li>
                      );
                    })}
                  </ul>
                  <button
                    type="button"
                    className="btn btn--primary"
                    disabled={!canCraft}
                    onClick={() => craftEquipment(def.id)}
                  >
                    打造
                  </button>
                </>
              ) : (
                <div className="btn-cluster">
                  <button
                    type="button"
                    className="btn btn--primary"
                    disabled={wearing}
                    onClick={() => equipItem(def.id)}
                  >
                    {wearing ? '穿戴中' : '装备'}
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost"
                    disabled={owned.level >= def.maxLevel || gold < def.upgradeGold}
                    onClick={() => upgradeEquipment(def.id)}
                  >
                    强化 ({def.upgradeGold}金)
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
