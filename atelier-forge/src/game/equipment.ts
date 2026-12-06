import { EQUIPMENT } from '../data/content';
import type {
  EquipmentId,
  EquippedLoadout,
  GameState,
  OwnedEquipment,
} from './types';

export function equipmentStats(
  owned: OwnedEquipment[],
  equipped: EquippedLoadout,
) {
  let atk = 0;
  let def = 0;
  let maxHp = 0;
  for (const slot of ['weapon', 'armor', 'accessory'] as const) {
    const id = equipped[slot];
    if (!id) continue;
    const item = owned.find((o) => o.id === id);
    const defn = EQUIPMENT.find((e) => e.id === id);
    if (!item || !defn) continue;
    const lv = item.level;
    atk += defn.atk + defn.upgradeAtk * lv;
    def += defn.def + defn.upgradeDef * lv;
    maxHp += defn.maxHp + defn.upgradeHp * lv;
  }
  return { atk, def, maxHp };
}

export function totalAtk(state: GameState) {
  return (
    state.player.atk +
    equipmentStats(state.equipment, state.equipped).atk +
    (state.dungeon?.runAtkBonus ?? 0) +
    (state.dungeon?.relics.includes('keen_edge') ? 3 : 0)
  );
}

export function totalDef(state: GameState) {
  return (
    state.player.def +
    equipmentStats(state.equipment, state.equipped).def +
    (state.dungeon?.relics.includes('iron_skin') ? 3 : 0)
  );
}

export function totalMaxHp(state: GameState) {
  return state.player.maxHp + equipmentStats(state.equipment, state.equipped).maxHp;
}

export function ownedLevel(owned: OwnedEquipment[], id: EquipmentId) {
  return owned.find((o) => o.id === id)?.level ?? -1;
}
