import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  ATK_BONUS,
  CHAPTERS,
  DEF_BONUS,
  ENEMIES,
  EQUIPMENT,
  HP_BONUS,
  MATERIALS,
  RECIPES,
  RELICS,
  SELL_BONUS,
  UPGRADES,
} from '../data/content';
import { generateFloorRooms, roomsForFloor } from './dungeonMap';
import { equipmentStats, totalAtk, totalDef } from './equipment';
import {
  fragmentDropChance,
  starterRecipes,
  weightedPickFragment,
} from './recipes';
import { chance, createRng, pick, randInt } from './rng';
import type {
  EnemyId,
  EquipmentId,
  GameState,
  MaterialId,
  RecipeId,
  RelicId,
  Screen,
  UpgradeId,
  WorkshopState,
} from './types';

const SAVE_KEY = 'atelier-forge-save-v3';

function freshPlayer() {
  return { maxHp: 60, hp: 60, atk: 8, def: 2, gold: 36 };
}

function freshWorkshop(): WorkshopState {
  return { cauldron: 0, anvil: 0, ward: 0, hearth: 0 };
}

function starterKit() {
  return {
    materials: {
      moon_dew: 4,
      ember_root: 2,
      silver_moss: 1,
      glow_cap: 2,
    } as Partial<Record<MaterialId, number>>,
    products: {} as Partial<Record<RecipeId, number>>,
    fragments: {} as Partial<Record<RecipeId, number>>,
  };
}

function addStack<T extends string>(
  bag: Partial<Record<T, number>>,
  id: T,
  amount: number,
) {
  if (amount <= 0) return bag;
  return { ...bag, [id]: (bag[id] ?? 0) + amount };
}

function consumeStack<T extends string>(
  bag: Partial<Record<T, number>>,
  id: T,
  amount: number,
) {
  const have = bag[id] ?? 0;
  if (have < amount) return null;
  const next = { ...bag };
  const left = have - amount;
  if (left <= 0) delete next[id];
  else next[id] = left;
  return next;
}

function mergeBags<T extends string>(
  a: Partial<Record<T, number>>,
  b: Partial<Record<T, number>>,
) {
  const out = { ...a };
  for (const [k, v] of Object.entries(b) as [T, number][]) {
    out[k] = (out[k] ?? 0) + v;
  }
  return out;
}

function rollLoot(
  rng: () => number,
  enemyId: EnemyId,
  extra = 0,
): Partial<Record<MaterialId, number>> {
  const enemy = ENEMIES.find((e) => e.id === enemyId)!;
  const loot: Partial<Record<MaterialId, number>> = {};
  for (const [mat, range] of Object.entries(enemy.loot) as [
    MaterialId,
    [number, number],
  ][]) {
    const n = randInt(rng, range[0], range[1]) + extra;
    if (n > 0) loot[mat] = n;
  }
  return loot;
}

function pickEnemy(rng: () => number, floor: number, elite: boolean): EnemyId {
  if (elite) {
    if (floor >= 6) return 'forge_guardian';
    if (floor >= 4) return chance(rng, 0.5) ? 'veil_wraith' : 'moss_golem';
    return chance(rng, 0.5) ? 'moss_golem' : 'ash_wolf';
  }
  const pool = ENEMIES.filter((e) => e.minFloor <= floor);
  if (floor >= 6 && chance(rng, 0.35)) return 'forge_guardian';
  return pick(rng, pool).id;
}

function maxFloor(flags: Record<string, boolean | number>) {
  return Number(flags.max_floor ?? 0);
}

function hasCrafted(flags: Record<string, boolean | number>, id: RecipeId) {
  return Boolean(flags[`crafted_${id}`]);
}

function baseAtk(workshop: WorkshopState) {
  return 8 + ATK_BONUS[workshop.anvil];
}

function baseDef(workshop: WorkshopState) {
  return 2 + DEF_BONUS[workshop.ward];
}

function lootExtra(relics: RelicId[]) {
  return relics.includes('loot_magnet') ? 1 : 0;
}

function unlockRecipeList(list: RecipeId[], ids: RecipeId[]) {
  const set = new Set(list);
  for (const id of ids) set.add(id);
  return [...set];
}

function tryFragmentDrop(
  state: GameState,
  rng: () => number,
  source: 'combat' | 'elite' | 'cache' | 'gather',
  floor: number,
): { fragments: Partial<Record<RecipeId, number>>; note: string | null } {
  if (!chance(rng, fragmentDropChance(source, floor))) {
    return { fragments: {}, note: null };
  }
  const id = weightedPickFragment(state, rng);
  if (!id) return { fragments: {}, note: null };
  const amount = source === 'elite' && chance(rng, 0.25) ? 2 : 1;
  const recipe = RECIPES.find((r) => r.id === id)!;
  return {
    fragments: { [id]: amount },
    note: `获得配方碎片「${recipe.name}」x${amount}`,
  };
}

export function getChapterMissing(state: GameState): string[] {
  const chapter = CHAPTERS.find((c) => c.id === state.chapter);
  if (!chapter) return ['主线已完成'];
  if (state.completedChapters.includes(chapter.id)) return ['本章已完成'];

  const missing: string[] = [];
  const floor = maxFloor(state.flags);

  if (chapter.id === 1) {
    if (!hasCrafted(state.flags, 'heal_salve')) missing.push('炼成「愈伤软膏」');
    if (floor < 2) missing.push('抵达地牢第 2 层');
  } else if (chapter.id === 2) {
    if (!hasCrafted(state.flags, 'ember_draught')) missing.push('炼成「烬火饮」');
    if (!hasCrafted(state.flags, 'ward_charm')) missing.push('炼成「护符铃」');
    if (floor < 3) missing.push('抵达地牢第 3 层');
  } else if (chapter.id === 3) {
    if (!hasCrafted(state.flags, 'starlight_ink')) missing.push('炼成「星光墨」');
    if (!hasCrafted(state.flags, 'moon_lantern')) missing.push('炼成「月灯」');
    if (floor < 5) missing.push('抵达地牢第 5 层');
  } else if (chapter.id === 4) {
    if (!hasCrafted(state.flags, 'dream_key')) missing.push('炼成「梦丝钥」');
    if (floor < 6) missing.push('抵达地牢第 6 层（挑战炉心守卫）');
  }
  return missing;
}

function effectiveMaxHp(state: GameState) {
  return state.player.maxHp + equipmentStats(state.equipment, state.equipped).maxHp;
}

function initialState(): GameState {
  return {
    screen: 'title',
    chapter: 1,
    completedChapters: [],
    unlockedRecipes: starterRecipes(),
    player: freshPlayer(),
    inventory: starterKit(),
    workshop: freshWorkshop(),
    equipment: [],
    equipped: { weapon: null, armor: null, accessory: null },
    dungeon: null,
    runResult: null,
    flags: {},
    toast: null,
    seenHelp: false,
    combatFx: null,
  };
}

function afterExploreTick(state: GameState, playerHp: number) {
  if (!state.dungeon?.relics.includes('second_wind')) return playerHp;
  return Math.min(effectiveMaxHp(state), playerHp + 3);
}

let fxSeq = 1;

interface Actions {
  setScreen: (screen: Screen) => void;
  clearToast: () => void;
  clearCombatFx: () => void;
  newGame: () => void;
  continueGame: () => void;
  markHelpSeen: () => void;
  craft: (recipeId: RecipeId) => void;
  assembleRecipe: (recipeId: RecipeId) => void;
  craftEquipment: (id: EquipmentId) => void;
  equipItem: (id: EquipmentId) => void;
  upgradeEquipment: (id: EquipmentId) => void;
  useProduct: (recipeId: RecipeId) => void;
  sellProduct: (recipeId: RecipeId) => void;
  sellMaterial: (materialId: MaterialId) => void;
  upgradeWorkshop: (id: UpgradeId) => void;
  rest: () => void;
  claimChapter: () => void;
  enterDungeon: () => void;
  exploreRoom: () => void;
  resolveEvent: (choice: 'accept' | 'leave') => void;
  combatAction: (action: 'attack' | 'guard' | 'item') => void;
  fleeCombat: () => void;
  abandonRun: () => void;
  collectRun: () => void;
}

export const useGame = create<GameState & Actions>()(
  persist(
    (set, get) => ({
      ...initialState(),

      setScreen: (screen) => set({ screen }),
      clearToast: () => set({ toast: null }),
      clearCombatFx: () => set({ combatFx: null }),
      markHelpSeen: () => set({ seenHelp: true }),

      newGame: () =>
        set({
          ...initialState(),
          screen: 'hub',
          toast: '炉火重新点燃。先炼愈伤软膏；额外配方可做任务或拼碎片获得。',
        }),

      continueGame: () =>
        set({ screen: 'hub', dungeon: null, runResult: null, combatFx: null }),

      craft: (recipeId) => {
        const state = get();
        const recipe = RECIPES.find((r) => r.id === recipeId);
        if (!recipe) return;
        if (!state.unlockedRecipes.includes(recipeId)) {
          set({ toast: '尚未学会这条配方。' });
          return;
        }
        let mats = { ...state.inventory.materials };
        for (const [id, need] of Object.entries(recipe.inputs) as [
          MaterialId,
          number,
        ][]) {
          const next = consumeStack(mats, id, need);
          if (!next) {
            set({ toast: `缺少素材：${MATERIALS[id].name}` });
            return;
          }
          mats = next;
        }
        const products = addStack(state.inventory.products, recipeId, 1);
        const flags = {
          ...state.flags,
          [`crafted_${recipeId}`]: true,
          ...(recipe.storyFlag ? { [recipe.storyFlag]: true } : {}),
        };
        set({
          inventory: { ...state.inventory, materials: mats, products },
          flags,
          toast: `炼成了「${recipe.name}」！`,
        });
      },

      assembleRecipe: (recipeId) => {
        const state = get();
        const recipe = RECIPES.find((r) => r.id === recipeId);
        if (!recipe || recipe.unlock.type !== 'fragments') {
          set({ toast: '这条配方不能用碎片拼合。' });
          return;
        }
        if (state.unlockedRecipes.includes(recipeId)) {
          set({ toast: '已经学会了。' });
          return;
        }
        if (state.chapter < recipe.unlock.minChapter) {
          set({ toast: `需推进到第 ${recipe.unlock.minChapter} 章后才能拼合。` });
          return;
        }
        const need = recipe.unlock.pieces;
        const have = state.inventory.fragments[recipeId] ?? 0;
        if (have < need) {
          set({ toast: `碎片不足：${have}/${need}` });
          return;
        }
        const fragments = consumeStack(state.inventory.fragments, recipeId, need)!;
        set({
          unlockedRecipes: unlockRecipeList(state.unlockedRecipes, [recipeId]),
          inventory: { ...state.inventory, fragments },
          toast: `拼合成功！学会了「${recipe.name}」。`,
        });
      },

      craftEquipment: (id) => {
        const state = get();
        const def = EQUIPMENT.find((e) => e.id === id);
        if (!def) return;
        if (def.unlockChapter > state.chapter) {
          set({ toast: '装备图纸尚未开放。' });
          return;
        }
        if (state.equipment.some((e) => e.id === id)) {
          set({ toast: '已经拥有这件装备。' });
          return;
        }
        let mats = { ...state.inventory.materials };
        for (const [mid, need] of Object.entries(def.inputs) as [
          MaterialId,
          number,
        ][]) {
          const next = consumeStack(mats, mid, need);
          if (!next) {
            set({ toast: `缺少素材：${MATERIALS[mid].name}` });
            return;
          }
          mats = next;
        }
        set({
          inventory: { ...state.inventory, materials: mats },
          equipment: [...state.equipment, { id, level: 0 }],
          toast: `打造成功：${def.name}`,
        });
      },

      equipItem: (id) => {
        const state = get();
        const def = EQUIPMENT.find((e) => e.id === id);
        const owned = state.equipment.find((e) => e.id === id);
        if (!def || !owned) return;
        const prev = equipmentStats(state.equipment, state.equipped);
        const equipped = { ...state.equipped, [def.slot]: id };
        const next = equipmentStats(state.equipment, equipped);
        const hpDelta = next.maxHp - prev.maxHp;
        const maxHpBody = state.player.maxHp;
        const newEffMax = maxHpBody + next.maxHp;
        set({
          equipped,
          player: {
            ...state.player,
            hp: Math.min(newEffMax, Math.max(1, state.player.hp + Math.max(0, hpDelta))),
          },
          toast: `已装备 ${def.name}`,
        });
      },

      upgradeEquipment: (id) => {
        const state = get();
        const def = EQUIPMENT.find((e) => e.id === id);
        const idx = state.equipment.findIndex((e) => e.id === id);
        if (!def || idx < 0) return;
        const item = state.equipment[idx];
        if (item.level >= def.maxLevel) {
          set({ toast: '已强化到上限。' });
          return;
        }
        if (state.player.gold < def.upgradeGold) {
          set({ toast: `需要 ${def.upgradeGold} 金。` });
          return;
        }
        let mats = { ...state.inventory.materials };
        for (const [mid, need] of Object.entries(def.upgradeCost) as [
          MaterialId,
          number,
        ][]) {
          const next = consumeStack(mats, mid, need);
          if (!next) {
            set({ toast: `缺少素材：${MATERIALS[mid].name}` });
            return;
          }
          mats = next;
        }
        const equipment = [...state.equipment];
        equipment[idx] = { id, level: item.level + 1 };
        set({
          equipment,
          inventory: { ...state.inventory, materials: mats },
          player: {
            ...state.player,
            gold: state.player.gold - def.upgradeGold,
            hp: Math.min(
              effectiveMaxHp({ ...state, equipment }) + def.upgradeHp,
              state.player.hp + def.upgradeHp,
            ),
          },
          toast: `${def.name} 强化至 +${item.level + 1}`,
        });
      },

      useProduct: (recipeId) => {
        const state = get();
        const recipe = RECIPES.find((r) => r.id === recipeId);
        if (!recipe) return;
        if (!recipe.heal && !recipe.atkBonus && !recipe.defBonus) {
          set({ toast: '这件成品是剧情道具，留着推进主线吧。' });
          return;
        }
        const products = consumeStack(state.inventory.products, recipeId, 1);
        if (!products) {
          set({ toast: '库存里没有这件成品。' });
          return;
        }
        let { player } = state;
        let toast = `使用了「${recipe.name}」。`;
        const maxHp = effectiveMaxHp(state);
        if (recipe.heal) {
          player = { ...player, hp: Math.min(maxHp, player.hp + recipe.heal) };
          toast += ` 恢复 ${recipe.heal} 生命。`;
        }
        if (recipe.atkBonus) {
          player = { ...player, atk: player.atk + recipe.atkBonus };
          toast += ` 攻击 +${recipe.atkBonus}。`;
        }
        if (recipe.defBonus) {
          player = { ...player, def: player.def + recipe.defBonus };
          toast += ` 防御 +${recipe.defBonus}。`;
        }
        set({
          inventory: { ...state.inventory, products },
          player,
          toast,
          combatFx: recipe.heal
            ? { id: fxSeq++, side: 'player', kind: 'heal', text: `+${recipe.heal}` }
            : state.combatFx,
        });
      },

      sellProduct: (recipeId) => {
        const state = get();
        const recipe = RECIPES.find((r) => r.id === recipeId);
        if (!recipe) return;
        const products = consumeStack(state.inventory.products, recipeId, 1);
        if (!products) return;
        const bonus = SELL_BONUS[state.workshop.cauldron] ?? 0;
        const price = Math.floor(recipe.sellPrice * (1 + bonus));
        set({
          inventory: { ...state.inventory, products },
          player: { ...state.player, gold: state.player.gold + price },
          toast: `卖出「${recipe.name}」，获得 ${price} 金。`,
        });
      },

      sellMaterial: (materialId) => {
        const state = get();
        const mat = MATERIALS[materialId];
        const materials = consumeStack(state.inventory.materials, materialId, 1);
        if (!materials || !mat) return;
        set({
          inventory: { ...state.inventory, materials },
          player: { ...state.player, gold: state.player.gold + mat.sellPrice },
          toast: `卖出 ${mat.name}，获得 ${mat.sellPrice} 金。`,
        });
      },

      upgradeWorkshop: (id) => {
        const state = get();
        const def = UPGRADES.find((u) => u.id === id);
        if (!def) return;
        const level = state.workshop[id];
        if (level >= def.levels.length) {
          set({ toast: '已升到最高档。' });
          return;
        }
        const next = def.levels[level];
        if (state.player.gold < next.cost) {
          set({ toast: `需要 ${next.cost} 金。` });
          return;
        }
        const workshop = { ...state.workshop, [id]: level + 1 };
        let player = { ...state.player, gold: state.player.gold - next.cost };
        if (id === 'hearth') {
          const gained = HP_BONUS[level + 1] - HP_BONUS[level];
          player = {
            ...player,
            maxHp: player.maxHp + gained,
            hp: Math.min(player.maxHp + gained, player.hp + gained),
          };
        } else if (id === 'anvil') {
          player = {
            ...player,
            atk: player.atk + (ATK_BONUS[level + 1] - ATK_BONUS[level]),
          };
        } else if (id === 'ward') {
          player = {
            ...player,
            def: player.def + (DEF_BONUS[level + 1] - DEF_BONUS[level]),
          };
        }
        set({
          workshop,
          player,
          toast: `升级完成：${def.name} → ${next.label}`,
        });
      },

      rest: () => {
        const { player, workshop } = get();
        const state = get();
        if (player.gold < 8) {
          set({ toast: '休息需要 8 金。' });
          return;
        }
        set({
          player: {
            ...player,
            gold: player.gold - 8,
            hp: effectiveMaxHp(state),
            atk: Math.max(
              baseAtk(workshop),
              player.atk - (player.atk > baseAtk(workshop) ? 1 : 0),
            ),
            def: Math.max(
              baseDef(workshop),
              player.def - (player.def > baseDef(workshop) ? 1 : 0),
            ),
          },
          toast: '在炉边睡了一觉，伤势痊愈。',
        });
      },

      claimChapter: () => {
        const state = get();
        const missing = getChapterMissing(state);
        const chapter = CHAPTERS.find((c) => c.id === state.chapter);
        if (!chapter || missing.length > 0) {
          set({ toast: missing[0] ?? '条件未满足。' });
          return;
        }
        let materials = { ...state.inventory.materials };
        if (chapter.rewardMaterials) {
          for (const [id, n] of Object.entries(chapter.rewardMaterials) as [
            MaterialId,
            number,
          ][]) {
            materials = addStack(materials, id, n);
          }
        }
        let fragments = { ...state.inventory.fragments };
        if (chapter.rewardFragments) {
          for (const [id, n] of Object.entries(chapter.rewardFragments) as [
            RecipeId,
            number,
          ][]) {
            fragments = addStack(fragments, id, n);
          }
        }
        const rewardRecipes = chapter.rewardRecipes ?? [];
        const unlockedRecipes = unlockRecipeList(
          state.unlockedRecipes,
          rewardRecipes,
        );
        const done = chapter.id >= 4;
        const nextChapter = done ? 4 : chapter.id + 1;
        const bonusHp = done ? 0 : 8;
        const recipeNames = rewardRecipes
          .map((id) => RECIPES.find((r) => r.id === id)?.name)
          .filter(Boolean)
          .join('、');
        set({
          chapter: nextChapter,
          completedChapters: [...state.completedChapters, chapter.id],
          unlockedRecipes,
          player: {
            ...state.player,
            gold: state.player.gold + chapter.rewardGold,
            maxHp: state.player.maxHp + bonusHp,
            hp: Math.min(
              state.player.maxHp + bonusHp,
              state.player.hp + 20,
            ),
          },
          inventory: { ...state.inventory, materials, fragments },
          flags: { ...state.flags, [`chapter_${chapter.id}`]: true },
          toast: done
            ? '雾境之门开启——主线暂告段落。'
            : `完成「${chapter.title}」！${recipeNames ? `学会 ${recipeNames}。` : ''} 金币 +${chapter.rewardGold}`,
          screen: 'story',
        });
      },

      enterDungeon: () => {
        if (get().player.hp <= 0) {
          set({ toast: '先回去休息吧。' });
          return;
        }
        const seed = (Date.now() ^ ((Math.random() * 1e9) | 0)) >>> 0;
        const rooms = generateFloorRooms(seed, 1);
        set({
          screen: 'dungeon',
          combatFx: null,
          dungeon: {
            seed,
            floor: 1,
            maxFloorReached: 1,
            roomIndex: 0,
            roomsThisFloor: rooms.length,
            rooms,
            bag: {},
            goldBag: 0,
            relics: [],
            runAtkBonus: 0,
            log: ['你推开雾廊的门。前方房间已在地图上亮起。'],
          },
          runResult: null,
          flags: {
            ...get().flags,
            max_floor: Math.max(maxFloor(get().flags), 1),
          },
        });
      },

      exploreRoom: () => {
        const state = get();
        const dungeon = state.dungeon;
        if (!dungeon || dungeon.pendingEvent || dungeon.pendingEnemy) return;

        const rooms = dungeon.rooms.map((r) => ({ ...r }));
        const idx = dungeon.roomIndex;
        if (idx >= rooms.length) return;

        const room = rooms[idx];
        if (room.cleared && room.kind === 'exit') {
          const newFloor = dungeon.floor + 1;
          const nextRooms = generateFloorRooms(dungeon.seed, newFloor);
          set({
            dungeon: {
              ...dungeon,
              floor: newFloor,
              maxFloorReached: Math.max(dungeon.maxFloorReached, newFloor),
              roomIndex: 0,
              roomsThisFloor: nextRooms.length,
              rooms: nextRooms,
              log: [
                ...dungeon.log.slice(-6),
                `石阶向下——进入第 ${newFloor} 层。地图重新展开。`,
              ],
            },
            flags: {
              ...state.flags,
              max_floor: Math.max(maxFloor(state.flags), newFloor),
            },
          });
          return;
        }

        const rng = createRng(
          dungeon.seed + dungeon.floor * 97 + idx * 13 + 7,
        );
        const kind = room.kind;
        const extra = lootExtra(dungeon.relics);
        rooms[idx] = { ...room, revealed: true };

        const revealNext = () => {
          if (idx + 1 < rooms.length) rooms[idx + 1].revealed = true;
        };

        if (kind === 'exit') {
          rooms[idx].cleared = true;
          revealNext();
          set({
            dungeon: {
              ...dungeon,
              rooms,
              roomIndex: idx,
              log: [...dungeon.log.slice(-6), '本层出口就在眼前，可继续深入。'],
            },
          });
          return;
        }

        if (kind === 'combat' || kind === 'elite') {
          const elite = kind === 'elite';
          const enemyId = pickEnemy(rng, dungeon.floor, elite);
          const enemy = ENEMIES.find((e) => e.id === enemyId)!;
          const combatHp = elite
            ? Math.floor((enemy.hp + dungeon.floor * 4) * 1.35) + randInt(rng, 0, 6)
            : enemy.hp + Math.floor(dungeon.floor * 3) + randInt(rng, 0, 4);
          rooms[idx] = { ...rooms[idx], cleared: true };
          revealNext();
          set({
            screen: 'combat',
            dungeon: {
              ...dungeon,
              roomIndex: idx + 1,
              rooms,
              pendingEnemy: enemyId,
              elite,
              log: [
                ...dungeon.log.slice(-6),
                elite
                  ? `精英气息——${enemy.name}挡住去路！`
                  : `遭遇了 ${enemy.name}！`,
              ],
            },
            flags: { ...state.flags, combat_hp: combatHp },
          });
          return;
        }

        if (kind === 'gather') {
          const mats = Object.keys(MATERIALS) as MaterialId[];
          const byRarity = (maxR: number, minR = 1) =>
            mats.filter((m) => {
              const r = MATERIALS[m].rarity;
              return r >= minR && r <= maxR;
            });
          const pool =
            dungeon.floor >= 6
              ? byRarity(4, 2)
              : dungeon.floor >= 4
                ? byRarity(3, 1)
                : byRarity(2, 1);
          const id = pick(rng, pool.length ? pool : mats);
          const amount = randInt(rng, 1, dungeon.floor >= 5 ? 3 : 2) + extra;
          const drop = tryFragmentDrop(state, rng, 'gather', dungeon.floor);
          rooms[idx].cleared = true;
          revealNext();
          let bag = addStack(dungeon.bag, id, amount);
          const logs = [
            ...dungeon.log.slice(-6),
            `采到了 ${MATERIALS[id].name} x${amount}。`,
          ];
          let runFrags: Partial<Record<RecipeId, number>> = {};
          if (drop.note) {
            // stash fragments in bag via flags? keep on dungeon as part of bag materials only —
            // store run fragments in dungeon by piggybacking inventory on collect.
            // Use a side channel: merge into a temporary field via goldBag unused —
            // Better: add fragmentsFound on dungeon. For minimal change, put in player inventory immediately (safe on death? User might want half - keep in runResult).
            // Add to dungeon via extending bag isn't typed. Use flags run_frag_* during run.
          }
          // Keep fragments in a transient map on dungeon by encoding in log only is bad.
          // I'll add fragments to inventory immediately but on death we don't remove them - slight generosity balanced by low drop rate.
          // Actually put fragments into inventory.fragments immediately for simplicity and less code.
          let fragments = { ...state.inventory.fragments };
          if (drop.note) {
            for (const [fid, n] of Object.entries(drop.fragments) as [
              RecipeId,
              number,
            ][]) {
              fragments = addStack(fragments, fid, n);
            }
            logs.push(drop.note);
          }
          set({
            player: {
              ...state.player,
              hp: afterExploreTick(state, state.player.hp),
            },
            inventory: { ...state.inventory, fragments },
            dungeon: {
              ...dungeon,
              roomIndex: idx + 1,
              rooms,
              bag,
              log: logs,
            },
          });
          void runFrags;
          return;
        }

        if (kind === 'gold') {
          const gold = randInt(rng, 5, 8 + dungeon.floor * 3);
          rooms[idx].cleared = true;
          revealNext();
          set({
            player: {
              ...state.player,
              hp: afterExploreTick(state, state.player.hp),
            },
            dungeon: {
              ...dungeon,
              roomIndex: idx + 1,
              rooms,
              goldBag: dungeon.goldBag + gold,
              log: [...dungeon.log.slice(-6), `捡到了 ${gold} 金。`],
            },
          });
          return;
        }

        // Event rooms
        rooms[idx].cleared = true;
        revealNext();
        if (kind === 'merchant') {
          const mats = (Object.keys(MATERIALS) as MaterialId[]).filter(
            (m) =>
              MATERIALS[m].rarity <=
              Math.min(4, 1 + Math.floor(dungeon.floor / 2)),
          );
          const offerId = pick(rng, mats);
          const amount = 1 + extra;
          const price = MATERIALS[offerId].sellPrice * 2 + dungeon.floor * 2;
          set({
            screen: 'event',
            dungeon: {
              ...dungeon,
              roomIndex: idx + 1,
              rooms,
              pendingEvent: { type: 'merchant', offerId, price, amount },
              log: [...dungeon.log.slice(-6), '雾中商人向你亮出货色。'],
            },
          });
          return;
        }
        if (kind === 'relic') {
          const available = RELICS.filter((r) => !dungeon.relics.includes(r.id));
          if (available.length) {
            const relic = pick(rng, available);
            set({
              screen: 'event',
              dungeon: {
                ...dungeon,
                roomIndex: idx + 1,
                rooms,
                pendingEvent: { type: 'relic', relicId: relic.id },
                log: [
                  ...dungeon.log.slice(-6),
                  `发现奇物「${relic.name}」。`,
                ],
              },
            });
            return;
          }
        }
        if (kind === 'shrine') {
          set({
            screen: 'event',
            dungeon: {
              ...dungeon,
              roomIndex: idx + 1,
              rooms,
              pendingEvent: {
                type: 'shrine',
                heal: randInt(rng, 10, 18),
                blessAtk: 1,
              },
              log: [...dungeon.log.slice(-6), '静谧祭坛发出微光。'],
            },
          });
          return;
        }
        if (kind === 'trap') {
          set({
            screen: 'event',
            dungeon: {
              ...dungeon,
              roomIndex: idx + 1,
              rooms,
              pendingEvent: { type: 'trap', damage: randInt(rng, 6, 12) },
              log: [...dungeon.log.slice(-6), '脚下机关咔哒一声！'],
            },
          });
          return;
        }
        // cache
        {
          const mats = Object.keys(MATERIALS) as MaterialId[];
          const materialId = pick(
            rng,
            mats.filter((m) => MATERIALS[m].rarity <= 3),
          );
          const amount = randInt(rng, 1, 2) + extra;
          const gold = randInt(rng, 8, 14 + dungeon.floor * 2);
          set({
            screen: 'event',
            dungeon: {
              ...dungeon,
              roomIndex: idx + 1,
              rooms,
              pendingEvent: { type: 'cache', materialId, amount, gold },
              log: [...dungeon.log.slice(-6), '你撬开一只落灰的木匣。'],
            },
          });
        }
      },

      resolveEvent: (choice) => {
        const state = get();
        const dungeon = state.dungeon;
        if (!dungeon?.pendingEvent) return;
        const event = dungeon.pendingEvent;
        let player = { ...state.player };
        let bag = { ...dungeon.bag };
        let goldBag = dungeon.goldBag;
        let relics = [...dungeon.relics];
        let runAtkBonus = dungeon.runAtkBonus;
        let fragments = { ...state.inventory.fragments };
        const logs = [...dungeon.log.slice(-6)];
        const rng = createRng(dungeon.seed + dungeon.roomIndex * 19 + 3);

        if (event.type === 'merchant') {
          if (choice === 'accept') {
            if (player.gold + goldBag < event.price) {
              set({ toast: '金币不够。' });
              return;
            }
            let price = event.price;
            if (goldBag >= price) goldBag -= price;
            else {
              price -= goldBag;
              goldBag = 0;
              player.gold -= price;
            }
            bag = addStack(bag, event.offerId, event.amount);
            logs.push(
              `买下 ${MATERIALS[event.offerId].name} x${event.amount}。`,
            );
          } else logs.push('你摆摆手，商人隐入雾中。');
        } else if (event.type === 'relic') {
          if (choice === 'accept') {
            relics.push(event.relicId);
            logs.push(
              `获得本趟遗物：${RELICS.find((r) => r.id === event.relicId)!.name}。`,
            );
          } else logs.push('你留下了奇物，继续前行。');
        } else if (event.type === 'shrine') {
          if (choice === 'accept') {
            player.hp = Math.min(effectiveMaxHp(state), player.hp + event.heal);
            runAtkBonus += event.blessAtk;
            logs.push(
              `祭坛回应：恢复 ${event.heal} 生命，本趟攻击 +${event.blessAtk}。`,
            );
          } else logs.push('你悄然离开祭坛。');
        } else if (event.type === 'trap') {
          player.hp = Math.max(1, player.hp - event.damage);
          logs.push(`机关刮伤，损失 ${event.damage} 生命。`);
        } else if (event.type === 'cache') {
          bag = addStack(bag, event.materialId, event.amount);
          goldBag += event.gold;
          logs.push(
            `木匣：${MATERIALS[event.materialId].name} x${event.amount} 与 ${event.gold} 金。`,
          );
          const drop = tryFragmentDrop(state, rng, 'cache', dungeon.floor);
          if (drop.note) {
            for (const [fid, n] of Object.entries(drop.fragments) as [
              RecipeId,
              number,
            ][]) {
              fragments = addStack(fragments, fid, n);
            }
            logs.push(drop.note);
          }
        }

        player.hp = afterExploreTick(
          { ...state, dungeon: { ...dungeon, relics, runAtkBonus } },
          player.hp,
        );

        if (player.hp <= 0) {
          set({
            screen: 'result',
            player: { ...player, hp: 0 },
            inventory: { ...state.inventory, fragments },
            dungeon: null,
            runResult: {
              survived: false,
              floors: dungeon.maxFloorReached,
              gold: Math.floor(goldBag / 2),
              materials: Object.fromEntries(
                Object.entries(bag).map(([k, v]) => [
                  k,
                  Math.floor((v ?? 0) / 2),
                ]),
              ),
              fragments: {},
              message: '奇遇变成了灾难。你勉强爬回工坊。',
              relics,
            },
          });
          return;
        }

        set({
          screen: 'dungeon',
          player,
          inventory: { ...state.inventory, fragments },
          dungeon: {
            ...dungeon,
            bag,
            goldBag,
            relics,
            runAtkBonus,
            pendingEvent: undefined,
            log: logs,
          },
        });
      },

      combatAction: (action) => {
        const state = get();
        const dungeon = state.dungeon;
        if (!dungeon?.pendingEnemy) return;
        const enemyDef = ENEMIES.find((e) => e.id === dungeon.pendingEnemy)!;
        const rng = createRng(
          dungeon.seed +
            dungeon.floor * 31 +
            dungeon.roomIndex * 17 +
            state.player.hp * 3 +
            Number(state.flags.combat_hp ?? 0),
        );

        let enemyHp = Number(state.flags.combat_hp ?? enemyDef.hp);
        let player = { ...state.player };
        const logs = [...dungeon.log.slice(-5)];
        let guarding = false;
        let inventory = state.inventory;
        const atk = totalAtk(state);
        const def = totalDef(state);
        const eliteMul = dungeon.elite ? 1.25 : 1;
        const maxHp = effectiveMaxHp(state);
        let fx = state.combatFx;

        if (action === 'item') {
          if ((inventory.products.phoenix_elixir ?? 0) > 0) {
            inventory = {
              ...inventory,
              products: consumeStack(inventory.products, 'phoenix_elixir', 1)!,
            };
            player.hp = Math.min(maxHp, player.hp + 40);
            logs.push('你灌下凤烬灵药！');
            fx = { id: fxSeq++, side: 'player', kind: 'heal', text: '+40' };
          } else if ((inventory.products.heal_salve ?? 0) > 0) {
            inventory = {
              ...inventory,
              products: consumeStack(inventory.products, 'heal_salve', 1)!,
            };
            player.hp = Math.min(maxHp, player.hp + 18);
            logs.push('你涂上愈伤软膏。');
            fx = { id: fxSeq++, side: 'player', kind: 'heal', text: '+18' };
          } else if ((inventory.products.clarity_tea ?? 0) > 0) {
            inventory = {
              ...inventory,
              products: consumeStack(inventory.products, 'clarity_tea', 1)!,
            };
            player.hp = Math.min(maxHp, player.hp + 22);
            logs.push('你喝下澄心茶。');
            fx = { id: fxSeq++, side: 'player', kind: 'heal', text: '+22' };
          } else {
            set({ toast: '没有可用的回复药剂。' });
            return;
          }
        } else if (action === 'guard') {
          guarding = true;
          logs.push('你举起护臂。');
          fx = { id: fxSeq++, side: 'player', kind: 'guard' };
        } else {
          const crit = chance(rng, 0.12);
          const variance = randInt(rng, -2, 3);
          let dmg = Math.max(1, atk - enemyDef.def + variance);
          if (crit) dmg = Math.floor(dmg * 1.5);
          enemyHp -= dmg;
          logs.push(
            crit
              ? `暴击！对 ${enemyDef.name} 造成 ${dmg} 伤害。`
              : `你击中 ${enemyDef.name}，造成 ${dmg} 伤害。`,
          );
          fx = {
            id: fxSeq++,
            side: 'player',
            kind: crit ? 'crit' : 'attack',
            text: `-${dmg}`,
          };
        }

        if (enemyHp <= 0) {
          const extra = lootExtra(dungeon.relics);
          const loot = rollLoot(rng, enemyDef.id, extra);
          let gold = randInt(rng, enemyDef.gold[0], enemyDef.gold[1]);
          if (dungeon.elite) gold = Math.floor(gold * 1.8);
          const bag = mergeBags(dungeon.bag, loot);
          const lootText = Object.entries(loot)
            .map(([id, n]) => `${MATERIALS[id as MaterialId].name}x${n}`)
            .join('、');
          const drop = tryFragmentDrop(
            state,
            rng,
            dungeon.elite ? 'elite' : 'combat',
            dungeon.floor,
          );
          let fragments = { ...inventory.fragments };
          const winLogs = [
            ...logs,
            `${dungeon.elite ? '精英' : ''}${enemyDef.name}倒下。获得 ${gold} 金${lootText ? `，以及 ${lootText}` : ''}。`,
          ];
          if (drop.note) {
            for (const [fid, n] of Object.entries(drop.fragments) as [
              RecipeId,
              number,
            ][]) {
              fragments = addStack(fragments, fid, n);
            }
            winLogs.push(drop.note);
          }
          const flags = { ...state.flags };
          delete flags.combat_hp;
          flags.max_floor = Math.max(maxFloor(flags), dungeon.floor);
          player.hp = afterExploreTick(state, player.hp);
          set({
            screen: 'dungeon',
            player,
            inventory: { ...inventory, fragments },
            flags,
            combatFx: fx,
            dungeon: {
              ...dungeon,
              pendingEnemy: undefined,
              elite: false,
              bag,
              goldBag: dungeon.goldBag + gold,
              log: winLogs,
            },
          });
          return;
        }

        const eVar = randInt(rng, -1, 2);
        let eDmg = Math.max(
          1,
          Math.floor(enemyDef.atk * eliteMul) - def + eVar,
        );
        if (guarding) eDmg = Math.max(1, Math.floor(eDmg * 0.45));
        player.hp -= eDmg;
        logs.push(`${enemyDef.name}反击，你受到 ${eDmg} 伤害。`);

        if (player.hp <= 0) {
          const kept: Partial<Record<MaterialId, number>> = {};
          for (const [id, n] of Object.entries(dungeon.bag) as [
            MaterialId,
            number,
          ][]) {
            const keep = Math.floor(n / 2);
            if (keep > 0) kept[id] = keep;
          }
          const flags = { ...state.flags };
          delete flags.combat_hp;
          flags.max_floor = Math.max(maxFloor(flags), dungeon.maxFloorReached);
          set({
            screen: 'result',
            player: { ...player, hp: 0 },
            inventory,
            flags,
            combatFx: null,
            dungeon: null,
            runResult: {
              survived: false,
              floors: dungeon.maxFloorReached,
              gold: Math.floor(dungeon.goldBag / 2),
              materials: kept,
              fragments: {},
              message: '你在雾廊倒下。仍带回了半数素材；配方碎片已提前记入图鉴袋。',
              relics: dungeon.relics,
            },
          });
          return;
        }

        set({
          player,
          inventory,
          combatFx: fx,
          flags: { ...state.flags, combat_hp: enemyHp },
          dungeon: { ...dungeon, log: logs },
        });
      },

      fleeCombat: () => {
        const state = get();
        const dungeon = state.dungeon;
        if (!dungeon?.pendingEnemy) return;
        const rng = createRng(dungeon.seed + state.player.hp * 3 + 11);
        const fleeChance = dungeon.elite ? 0.35 : 0.55;
        if (chance(rng, fleeChance)) {
          const flags = { ...state.flags };
          delete flags.combat_hp;
          const dmg = randInt(rng, 2, dungeon.elite ? 10 : 6);
          set({
            screen: 'dungeon',
            player: {
              ...state.player,
              hp: Math.max(1, state.player.hp - dmg),
            },
            flags,
            combatFx: null,
            dungeon: {
              ...dungeon,
              pendingEnemy: undefined,
              elite: false,
              log: [...dungeon.log.slice(-6), `你狼狈逃开，擦伤 ${dmg} 点。`],
            },
          });
        } else {
          set({ toast: '逃跑失败！' });
          get().combatAction('guard');
        }
      },

      abandonRun: () => {
        const state = get();
        const dungeon = state.dungeon;
        if (!dungeon) return;
        const flags = { ...state.flags };
        delete flags.combat_hp;
        flags.max_floor = Math.max(maxFloor(flags), dungeon.maxFloorReached);
        set({
          screen: 'result',
          flags,
          combatFx: null,
          dungeon: null,
          runResult: {
            survived: true,
            floors: dungeon.maxFloorReached,
            gold: dungeon.goldBag,
            materials: dungeon.bag,
            fragments: {},
            message: '你带着收获撤回了工坊。',
            relics: dungeon.relics,
          },
        });
      },

      collectRun: () => {
        const state = get();
        if (!state.runResult) {
          set({ screen: 'hub' });
          return;
        }
        const materials = mergeBags(
          state.inventory.materials,
          state.runResult.materials,
        );
        const fragments = mergeBags(
          state.inventory.fragments,
          state.runResult.fragments,
        );
        set({
          inventory: { ...state.inventory, materials, fragments },
          player: {
            ...state.player,
            gold: state.player.gold + state.runResult.gold,
            hp:
              state.player.hp <= 0
                ? Math.max(12, Math.floor(effectiveMaxHp(state) * 0.4))
                : state.player.hp,
          },
          runResult: null,
          screen: 'hub',
          toast: '战利品已收入工坊库存。',
        });
      },
    }),
    {
      name: SAVE_KEY,
      partialize: (s) => ({
        chapter: s.chapter,
        completedChapters: s.completedChapters,
        unlockedRecipes: s.unlockedRecipes,
        player: s.player,
        inventory: s.inventory,
        workshop: s.workshop,
        equipment: s.equipment,
        equipped: s.equipped,
        flags: s.flags,
        seenHelp: s.seenHelp,
      }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<GameState>;
        const inv = p.inventory;
        return {
          ...current,
          ...p,
          unlockedRecipes: p.unlockedRecipes?.length
            ? p.unlockedRecipes
            : starterRecipes(),
          workshop: { ...freshWorkshop(), ...(p.workshop ?? {}) },
          equipment: p.equipment ?? [],
          equipped: p.equipped ?? { weapon: null, armor: null, accessory: null },
          inventory: {
            materials: inv?.materials ?? {},
            products: inv?.products ?? {},
            fragments: inv?.fragments ?? {},
          },
          screen: 'title' as Screen,
          dungeon: null,
          runResult: null,
          toast: null,
          combatFx: null,
        };
      },
    },
  ),
);

// silence unused in map helper import used via roomsForFloor in types sync
void roomsForFloor;
