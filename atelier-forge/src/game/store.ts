import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CHAPTERS, ENEMIES, MATERIALS, RECIPES } from '../data/content';
import { chance, createRng, pick, randInt } from './rng';
import type {
  EnemyId,
  GameState,
  MaterialId,
  RecipeId,
  Screen,
} from './types';

const SAVE_KEY = 'atelier-forge-save-v1';

function freshPlayer() {
  return { maxHp: 60, hp: 60, atk: 8, def: 2, gold: 30 };
}

function starterKit() {
  return {
    materials: {
      moon_dew: 3,
      ember_root: 2,
      silver_moss: 1,
    } as Partial<Record<MaterialId, number>>,
    products: {} as Partial<Record<RecipeId, number>>,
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

function mergeBags(
  a: Partial<Record<MaterialId, number>>,
  b: Partial<Record<MaterialId, number>>,
) {
  const out = { ...a };
  for (const [k, v] of Object.entries(b) as [MaterialId, number][]) {
    out[k] = (out[k] ?? 0) + v;
  }
  return out;
}

function rollLoot(
  rng: () => number,
  enemyId: EnemyId,
): Partial<Record<MaterialId, number>> {
  const enemy = ENEMIES.find((e) => e.id === enemyId)!;
  const loot: Partial<Record<MaterialId, number>> = {};
  for (const [mat, range] of Object.entries(enemy.loot) as [
    MaterialId,
    [number, number],
  ][]) {
    const n = randInt(rng, range[0], range[1]);
    if (n > 0) loot[mat] = n;
  }
  return loot;
}

function pickEnemy(rng: () => number, floor: number): EnemyId {
  const pool = ENEMIES.filter((e) => e.minFloor <= floor);
  if (floor >= 6 && chance(rng, 0.4)) return 'forge_guardian';
  return pick(rng, pool).id;
}

function roomsForFloor(floor: number) {
  return 3 + Math.min(3, Math.floor(floor / 2));
}

function maxFloor(flags: Record<string, boolean | number>) {
  return Number(flags.max_floor ?? 0);
}

function hasCrafted(flags: Record<string, boolean | number>, id: RecipeId) {
  return Boolean(flags[`crafted_${id}`]);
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

function initialState(): GameState {
  return {
    screen: 'title',
    chapter: 1,
    completedChapters: [],
    player: freshPlayer(),
    inventory: starterKit(),
    dungeon: null,
    runResult: null,
    flags: {},
    toast: null,
  };
}

interface Actions {
  setScreen: (screen: Screen) => void;
  clearToast: () => void;
  newGame: () => void;
  continueGame: () => void;
  craft: (recipeId: RecipeId) => void;
  useProduct: (recipeId: RecipeId) => void;
  sellProduct: (recipeId: RecipeId) => void;
  sellMaterial: (materialId: MaterialId) => void;
  rest: () => void;
  claimChapter: () => void;
  enterDungeon: () => void;
  exploreRoom: () => void;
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

      newGame: () =>
        set({
          ...initialState(),
          screen: 'hub',
          toast: '炉火重新点燃。先炼一瓶愈伤软膏，再下雾廊取料。',
        }),

      continueGame: () => set({ screen: 'hub', dungeon: null, runResult: null }),

      craft: (recipeId) => {
        const state = get();
        const recipe = RECIPES.find((r) => r.id === recipeId);
        if (!recipe) return;
        if (recipe.unlockChapter > state.chapter) {
          set({ toast: '这条配方尚未解锁。' });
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
          inventory: { materials: mats, products },
          flags,
          toast: `炼成了「${recipe.name}」！`,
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
        if (recipe.heal) {
          const healed = recipe.heal;
          player = {
            ...player,
            hp: Math.min(player.maxHp, player.hp + healed),
          };
          toast += ` 恢复 ${healed} 生命。`;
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
        });
      },

      sellProduct: (recipeId) => {
        const state = get();
        const recipe = RECIPES.find((r) => r.id === recipeId);
        if (!recipe) return;
        const products = consumeStack(state.inventory.products, recipeId, 1);
        if (!products) return;
        set({
          inventory: { ...state.inventory, products },
          player: {
            ...state.player,
            gold: state.player.gold + recipe.sellPrice,
          },
          toast: `卖出「${recipe.name}」，获得 ${recipe.sellPrice} 金。`,
        });
      },

      sellMaterial: (materialId) => {
        const state = get();
        const mat = MATERIALS[materialId];
        const materials = consumeStack(
          state.inventory.materials,
          materialId,
          1,
        );
        if (!materials || !mat) return;
        set({
          inventory: { ...state.inventory, materials },
          player: {
            ...state.player,
            gold: state.player.gold + mat.sellPrice,
          },
          toast: `卖出 ${mat.name}，获得 ${mat.sellPrice} 金。`,
        });
      },

      rest: () => {
        const { player } = get();
        if (player.gold < 8) {
          set({ toast: '休息需要 8 金。' });
          return;
        }
        set({
          player: {
            ...player,
            gold: player.gold - 8,
            hp: player.maxHp,
            atk: Math.max(8, player.atk - (player.atk > 8 ? 1 : 0)),
            def: Math.max(2, player.def - (player.def > 2 ? 1 : 0)),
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
        const done = chapter.id >= 4;
        const nextChapter = done ? 4 : chapter.id + 1;
        const bonusHp = done ? 0 : 8;
        set({
          chapter: nextChapter,
          completedChapters: [...state.completedChapters, chapter.id],
          player: {
            ...state.player,
            gold: state.player.gold + chapter.rewardGold,
            maxHp: state.player.maxHp + bonusHp,
            hp: Math.min(
              state.player.maxHp + bonusHp,
              state.player.hp + 20,
            ),
          },
          inventory: { ...state.inventory, materials },
          flags: { ...state.flags, [`chapter_${chapter.id}`]: true },
          toast: done
            ? '雾境之门开启——主线暂告段落。你仍可继续炼金与探索。'
            : `完成「${chapter.title}」！金币 +${chapter.rewardGold}`,
          screen: 'story',
        });
      },

      enterDungeon: () => {
        if (get().player.hp <= 0) {
          set({ toast: '先回去休息吧。' });
          return;
        }
        const seed = (Date.now() ^ ((Math.random() * 1e9) | 0)) >>> 0;
        set({
          screen: 'dungeon',
          dungeon: {
            seed,
            floor: 1,
            maxFloorReached: 1,
            roomIndex: 0,
            roomsThisFloor: roomsForFloor(1),
            bag: {},
            goldBag: 0,
            log: ['你推开雾廊的门。空气里有苔藓与铁锈味。'],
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
        if (!dungeon) return;

        if (dungeon.roomIndex >= dungeon.roomsThisFloor) {
          const newFloor = dungeon.floor + 1;
          set({
            dungeon: {
              ...dungeon,
              floor: newFloor,
              maxFloorReached: Math.max(dungeon.maxFloorReached, newFloor),
              roomIndex: 0,
              roomsThisFloor: roomsForFloor(newFloor),
              log: [
                ...dungeon.log.slice(-6),
                `石阶向下延伸——你进入第 ${newFloor} 层。`,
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
          dungeon.seed + dungeon.floor * 97 + dungeon.roomIndex * 13 + 7,
        );
        const nextIndex = dungeon.roomIndex + 1;
        const roll = rng();

        if (roll < 0.58) {
          const enemyId = pickEnemy(rng, dungeon.floor);
          const enemy = ENEMIES.find((e) => e.id === enemyId)!;
          const combatHp =
            enemy.hp + Math.floor(dungeon.floor * 3) + randInt(rng, 0, 4);
          set({
            screen: 'combat',
            dungeon: {
              ...dungeon,
              roomIndex: nextIndex,
              pendingEnemy: enemyId,
              log: [...dungeon.log.slice(-6), `遭遇了 ${enemy.name}！`],
            },
            flags: { ...state.flags, combat_hp: combatHp },
          });
          return;
        }

        if (roll < 0.78) {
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
          const amount = randInt(rng, 1, dungeon.floor >= 5 ? 3 : 2);
          set({
            dungeon: {
              ...dungeon,
              roomIndex: nextIndex,
              bag: addStack(dungeon.bag, id, amount),
              log: [
                ...dungeon.log.slice(-6),
                `在角落采到了 ${MATERIALS[id].name} x${amount}。`,
              ],
            },
          });
          return;
        }

        if (roll < 0.9) {
          const gold = randInt(rng, 5, 8 + dungeon.floor * 3);
          set({
            dungeon: {
              ...dungeon,
              roomIndex: nextIndex,
              goldBag: dungeon.goldBag + gold,
              log: [...dungeon.log.slice(-6), `捡到了 ${gold} 金。`],
            },
          });
          return;
        }

        const heal = randInt(rng, 8, 16);
        set({
          player: {
            ...state.player,
            hp: Math.min(state.player.maxHp, state.player.hp + heal),
          },
          dungeon: {
            ...dungeon,
            roomIndex: nextIndex,
            log: [
              ...dungeon.log.slice(-6),
              `发现静谧祭坛，恢复 ${heal} 生命。`,
            ],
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

        if (action === 'item') {
          if ((inventory.products.phoenix_elixir ?? 0) > 0) {
            inventory = {
              ...inventory,
              products: consumeStack(inventory.products, 'phoenix_elixir', 1)!,
            };
            player.hp = Math.min(player.maxHp, player.hp + 40);
            logs.push('你灌下凤烬灵药，伤势大好！');
          } else if ((inventory.products.heal_salve ?? 0) > 0) {
            inventory = {
              ...inventory,
              products: consumeStack(inventory.products, 'heal_salve', 1)!,
            };
            player.hp = Math.min(player.maxHp, player.hp + 18);
            logs.push('你涂上愈伤软膏。');
          } else {
            set({ toast: '没有可用的回复药剂。' });
            return;
          }
        } else if (action === 'guard') {
          guarding = true;
          logs.push('你举起护臂，准备硬接。');
        } else {
          const variance = randInt(rng, -2, 3);
          const dmg = Math.max(1, player.atk - enemyDef.def + variance);
          enemyHp -= dmg;
          logs.push(`你击中 ${enemyDef.name}，造成 ${dmg} 伤害。`);
        }

        if (enemyHp <= 0) {
          const loot = rollLoot(rng, enemyDef.id);
          const gold = randInt(rng, enemyDef.gold[0], enemyDef.gold[1]);
          const bag = mergeBags(dungeon.bag, loot);
          const lootText = Object.entries(loot)
            .map(([id, n]) => `${MATERIALS[id as MaterialId].name}x${n}`)
            .join('、');
          const flags = { ...state.flags };
          delete flags.combat_hp;
          flags.max_floor = Math.max(maxFloor(flags), dungeon.floor);
          set({
            screen: 'dungeon',
            player,
            inventory,
            flags,
            dungeon: {
              ...dungeon,
              pendingEnemy: undefined,
              bag,
              goldBag: dungeon.goldBag + gold,
              log: [
                ...logs,
                `${enemyDef.name}倒下。获得 ${gold} 金${lootText ? `，以及 ${lootText}` : ''}。`,
              ],
            },
          });
          return;
        }

        const eVar = randInt(rng, -1, 2);
        let eDmg = Math.max(1, enemyDef.atk - player.def + eVar);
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
            dungeon: null,
            runResult: {
              survived: false,
              floors: dungeon.maxFloorReached,
              gold: Math.floor(dungeon.goldBag / 2),
              materials: kept,
              message: '你在雾廊倒下。仍带回了半数搜刮到的素材。',
            },
          });
          return;
        }

        set({
          player,
          inventory,
          flags: { ...state.flags, combat_hp: enemyHp },
          dungeon: { ...dungeon, log: logs },
        });
      },

      fleeCombat: () => {
        const state = get();
        const dungeon = state.dungeon;
        if (!dungeon?.pendingEnemy) return;
        const rng = createRng(dungeon.seed + state.player.hp * 3 + 11);
        if (chance(rng, 0.55)) {
          const flags = { ...state.flags };
          delete flags.combat_hp;
          const dmg = randInt(rng, 2, 6);
          set({
            screen: 'dungeon',
            player: {
              ...state.player,
              hp: Math.max(1, state.player.hp - dmg),
            },
            flags,
            dungeon: {
              ...dungeon,
              pendingEnemy: undefined,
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
        flags.max_floor = Math.max(
          maxFloor(flags),
          dungeon.maxFloorReached,
        );
        set({
          screen: 'result',
          flags,
          dungeon: null,
          runResult: {
            survived: true,
            floors: dungeon.maxFloorReached,
            gold: dungeon.goldBag,
            materials: dungeon.bag,
            message: '你带着收获撤回了工坊。',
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
        set({
          inventory: { ...state.inventory, materials },
          player: {
            ...state.player,
            gold: state.player.gold + state.runResult.gold,
            hp:
              state.player.hp <= 0
                ? Math.max(12, Math.floor(state.player.maxHp * 0.4))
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
        player: s.player,
        inventory: s.inventory,
        flags: s.flags,
      }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<GameState>;
        return {
          ...current,
          ...p,
          screen: 'title' as Screen,
          dungeon: null,
          runResult: null,
          toast: null,
        };
      },
    },
  ),
);
