import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  ATK_BONUS,
  CHAPTERS,
  DEF_BONUS,
  ENEMIES,
  HP_BONUS,
  MATERIALS,
  RECIPES,
  RELICS,
  SELL_BONUS,
  UPGRADES,
} from '../data/content';
import { chance, createRng, pick, randInt } from './rng';
import type {
  EnemyId,
  GameState,
  MaterialId,
  RecipeId,
  RelicId,
  Screen,
  UpgradeId,
  WorkshopState,
} from './types';

const SAVE_KEY = 'atelier-forge-save-v2';

function freshPlayer() {
  return { maxHp: 60, hp: 60, atk: 8, def: 2, gold: 30 };
}

function freshWorkshop(): WorkshopState {
  return { cauldron: 0, anvil: 0, ward: 0, hearth: 0 };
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

function roomsForFloor(floor: number) {
  return 3 + Math.min(3, Math.floor(floor / 2));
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

function runAtk(state: GameState) {
  let atk = state.player.atk + (state.dungeon?.runAtkBonus ?? 0);
  if (state.dungeon?.relics.includes('keen_edge')) atk += 3;
  return atk;
}

function runDef(state: GameState) {
  let def = state.player.def;
  if (state.dungeon?.relics.includes('iron_skin')) def += 3;
  return def;
}

function lootExtra(relics: RelicId[]) {
  return relics.includes('loot_magnet') ? 1 : 0;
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
    workshop: freshWorkshop(),
    dungeon: null,
    runResult: null,
    flags: {},
    toast: null,
    seenHelp: false,
  };
}

function afterExploreTick(state: GameState, playerHp: number) {
  if (!state.dungeon?.relics.includes('second_wind')) return playerHp;
  return Math.min(state.player.maxHp, playerHp + 3);
}

interface Actions {
  setScreen: (screen: Screen) => void;
  clearToast: () => void;
  newGame: () => void;
  continueGame: () => void;
  markHelpSeen: () => void;
  craft: (recipeId: RecipeId) => void;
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
      markHelpSeen: () => set({ seenHelp: true }),

      newGame: () =>
        set({
          ...initialState(),
          screen: 'hub',
          toast: '炉火重新点燃。先炼愈伤软膏，再下雾廊取料。',
        }),

      continueGame: () =>
        set({ screen: 'hub', dungeon: null, runResult: null }),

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
          player = {
            ...player,
            hp: Math.min(player.maxHp, player.hp + recipe.heal),
          };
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
          player: {
            ...state.player,
            gold: state.player.gold + price,
          },
          toast: `卖出「${recipe.name}」，获得 ${price} 金。`,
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
        let player = {
          ...state.player,
          gold: state.player.gold - next.cost,
        };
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
        if (player.gold < 8) {
          set({ toast: '休息需要 8 金。' });
          return;
        }
        set({
          player: {
            ...player,
            gold: player.gold - 8,
            hp: player.maxHp,
            atk: Math.max(baseAtk(workshop), player.atk - (player.atk > baseAtk(workshop) ? 1 : 0)),
            def: Math.max(baseDef(workshop), player.def - (player.def > baseDef(workshop) ? 1 : 0)),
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
            relics: [],
            runAtkBonus: 0,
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
        if (!dungeon || dungeon.pendingEvent || dungeon.pendingEnemy) return;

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
        const extra = lootExtra(dungeon.relics);

        const finish = (patch: Partial<typeof dungeon>, hp = state.player.hp) => {
          const healed = afterExploreTick(state, hp);
          set({
            player: { ...state.player, hp: healed },
            dungeon: {
              ...dungeon,
              roomIndex: nextIndex,
              ...patch,
              log: patch.log ?? dungeon.log,
            },
          });
        };

        // Elite
        if (dungeon.floor >= 2 && roll < 0.1) {
          const enemyId = pickEnemy(rng, dungeon.floor, true);
          const enemy = ENEMIES.find((e) => e.id === enemyId)!;
          const combatHp =
            Math.floor((enemy.hp + dungeon.floor * 4) * 1.35) +
            randInt(rng, 0, 6);
          set({
            screen: 'combat',
            dungeon: {
              ...dungeon,
              roomIndex: nextIndex,
              pendingEnemy: enemyId,
              elite: true,
              log: [
                ...dungeon.log.slice(-6),
                `精英气息逼近——${enemy.name}挡住了去路！`,
              ],
            },
            flags: { ...state.flags, combat_hp: combatHp },
          });
          return;
        }

        // Normal combat
        if (roll < 0.52) {
          const enemyId = pickEnemy(rng, dungeon.floor, false);
          const enemy = ENEMIES.find((e) => e.id === enemyId)!;
          const combatHp =
            enemy.hp + Math.floor(dungeon.floor * 3) + randInt(rng, 0, 4);
          set({
            screen: 'combat',
            dungeon: {
              ...dungeon,
              roomIndex: nextIndex,
              pendingEnemy: enemyId,
              elite: false,
              log: [...dungeon.log.slice(-6), `遭遇了 ${enemy.name}！`],
            },
            flags: { ...state.flags, combat_hp: combatHp },
          });
          return;
        }

        // Gather
        if (roll < 0.68) {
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
          finish({
            bag: addStack(dungeon.bag, id, amount),
            log: [
              ...dungeon.log.slice(-6),
              `在角落采到了 ${MATERIALS[id].name} x${amount}。`,
            ],
          });
          return;
        }

        // Merchant event
        if (roll < 0.78) {
          const mats = (Object.keys(MATERIALS) as MaterialId[]).filter(
            (m) => MATERIALS[m].rarity <= Math.min(4, 1 + Math.floor(dungeon.floor / 2)),
          );
          const offerId = pick(rng, mats);
          const amount = 1 + extra;
          const price = MATERIALS[offerId].sellPrice * 2 + dungeon.floor * 2;
          set({
            screen: 'event',
            dungeon: {
              ...dungeon,
              roomIndex: nextIndex,
              pendingEvent: { type: 'merchant', offerId, price, amount },
              log: [
                ...dungeon.log.slice(-6),
                '雾中走出一位背篓商人，向你亮出货色。',
              ],
            },
          });
          return;
        }

        // Relic
        if (roll < 0.86) {
          const available = RELICS.filter((r) => !dungeon.relics.includes(r.id));
          if (available.length) {
            const relic = pick(rng, available);
            set({
              screen: 'event',
              dungeon: {
                ...dungeon,
                roomIndex: nextIndex,
                pendingEvent: { type: 'relic', relicId: relic.id },
                log: [
                  ...dungeon.log.slice(-6),
                  `你发现了奇物「${relic.name}」。`,
                ],
              },
            });
            return;
          }
        }

        // Shrine
        if (roll < 0.93) {
          const heal = randInt(rng, 10, 18);
          set({
            screen: 'event',
            dungeon: {
              ...dungeon,
              roomIndex: nextIndex,
              pendingEvent: { type: 'shrine', heal, blessAtk: 1 },
              log: [
                ...dungeon.log.slice(-6),
                '静谧祭坛发出微光，似乎可以祈愿。',
              ],
            },
          });
          return;
        }

        // Trap or cache
        if (chance(rng, 0.5)) {
          const damage = randInt(rng, 6, 12);
          set({
            screen: 'event',
            dungeon: {
              ...dungeon,
              roomIndex: nextIndex,
              pendingEvent: { type: 'trap', damage },
              log: [
                ...dungeon.log.slice(-6),
                '脚下机关咔哒一声——来不及躲开。',
              ],
            },
          });
        } else {
          const mats = Object.keys(MATERIALS) as MaterialId[];
          const materialId = pick(rng, mats.filter((m) => MATERIALS[m].rarity <= 3));
          const amount = randInt(rng, 1, 2) + extra;
          const gold = randInt(rng, 8, 14 + dungeon.floor * 2);
          set({
            screen: 'event',
            dungeon: {
              ...dungeon,
              roomIndex: nextIndex,
              pendingEvent: { type: 'cache', materialId, amount, gold },
              log: [
                ...dungeon.log.slice(-6),
                '你撬开一只落灰的木匣。',
              ],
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
        const logs = [...dungeon.log.slice(-6)];

        if (event.type === 'merchant') {
          if (choice === 'accept') {
            if (player.gold + goldBag < event.price) {
              set({ toast: '金币不够。' });
              return;
            }
            let price = event.price;
            if (goldBag >= price) {
              goldBag -= price;
            } else {
              price -= goldBag;
              goldBag = 0;
              player.gold -= price;
            }
            bag = addStack(bag, event.offerId, event.amount);
            logs.push(
              `买下 ${MATERIALS[event.offerId].name} x${event.amount}。`,
            );
          } else {
            logs.push('你摆摆手，商人隐入雾中。');
          }
        } else if (event.type === 'relic') {
          if (choice === 'accept') {
            relics.push(event.relicId);
            const relic = RELICS.find((r) => r.id === event.relicId)!;
            logs.push(`获得本趟遗物：${relic.name}。`);
          } else {
            logs.push('你留下了奇物，继续前行。');
          }
        } else if (event.type === 'shrine') {
          if (choice === 'accept') {
            player.hp = Math.min(player.maxHp, player.hp + event.heal);
            runAtkBonus += event.blessAtk;
            logs.push(
              `祭坛回应你：恢复 ${event.heal} 生命，本趟攻击 +${event.blessAtk}。`,
            );
          } else {
            logs.push('你不敢惊动祭坛，悄然离开。');
          }
        } else if (event.type === 'trap') {
          player.hp = Math.max(1, player.hp - event.damage);
          logs.push(`机关刮伤了你，损失 ${event.damage} 生命。`);
        } else if (event.type === 'cache') {
          bag = addStack(bag, event.materialId, event.amount);
          goldBag += event.gold;
          logs.push(
            `木匣里有 ${MATERIALS[event.materialId].name} x${event.amount} 与 ${event.gold} 金。`,
          );
        }

        player.hp = afterExploreTick(
          { ...state, dungeon: { ...dungeon, relics, runAtkBonus } },
          player.hp,
        );

        if (player.hp <= 0) {
          set({
            screen: 'result',
            player: { ...player, hp: 0 },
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
              message: '奇遇变成了灾难。你勉强爬回工坊。',
              relics,
            },
          });
          return;
        }

        set({
          screen: 'dungeon',
          player,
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
        const atk = runAtk(state);
        const def = runDef(state);
        const eliteMul = dungeon.elite ? 1.25 : 1;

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
          const dmg = Math.max(1, atk - enemyDef.def + variance);
          enemyHp -= dmg;
          logs.push(`你击中 ${enemyDef.name}，造成 ${dmg} 伤害。`);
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
          const flags = { ...state.flags };
          delete flags.combat_hp;
          flags.max_floor = Math.max(maxFloor(flags), dungeon.floor);
          player.hp = afterExploreTick(state, player.hp);
          set({
            screen: 'dungeon',
            player,
            inventory,
            flags,
            dungeon: {
              ...dungeon,
              pendingEnemy: undefined,
              elite: false,
              bag,
              goldBag: dungeon.goldBag + gold,
              log: [
                ...logs,
                `${dungeon.elite ? '精英' : ''}${enemyDef.name}倒下。获得 ${gold} 金${lootText ? `，以及 ${lootText}` : ''}。`,
              ],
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
            dungeon: null,
            runResult: {
              survived: false,
              floors: dungeon.maxFloorReached,
              gold: Math.floor(dungeon.goldBag / 2),
              materials: kept,
              message: '你在雾廊倒下。仍带回了半数搜刮到的素材。',
              relics: dungeon.relics,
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
        workshop: s.workshop,
        flags: s.flags,
        seenHelp: s.seenHelp,
      }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<GameState>;
        return {
          ...current,
          ...p,
          workshop: { ...freshWorkshop(), ...(p.workshop ?? {}) },
          screen: 'title' as Screen,
          dungeon: null,
          runResult: null,
          toast: null,
        };
      },
    },
  ),
);
