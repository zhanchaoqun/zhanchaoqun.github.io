import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  CHAPTERS,
  COMMISSIONS,
  ENEMIES,
  INVESTIGATIONS,
  MATERIALS,
  RECIPES,
} from '../data/content';
import { STORY_CHAPTERS } from '../data/story';
import { generateRunRooms } from './dungeonMap';
import { canUnlockExclusive, starterRecipes } from './recipes';
import { chance, createRng, pick, randInt } from './rng';
import { SAVE_KEY, saveStorage } from './saveStorage';
import type {
  EnemyId,
  GameState,
  MaterialId,
  RecipeId,
  Screen,
  WaistBag,
} from './types';

const WAIST_SIZE = 6;

function freshPlayer() {
  return { maxHp: 72, hp: 72, atk: 9, def: 3 };
}

function emptyWaist(): WaistBag {
  return Array.from({ length: WAIST_SIZE }, () => null);
}

function starterKit() {
  return {
    materials: {
      moon_dew: 6,
      ember_root: 3,
      silver_moss: 3,
      glow_cap: 3,
      mist_thread: 1,
      crystal_shard: 1,
    } as Partial<Record<MaterialId, number>>,
    products: {
      heal_salve: 1,
    } as Partial<Record<RecipeId, number>>,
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

function unlockRecipeList(list: RecipeId[], ids: RecipeId[]) {
  const set = new Set(list);
  for (const id of ids) set.add(id);
  return [...set];
}

function hasCrafted(flags: Record<string, boolean | number | string>, id: RecipeId) {
  return Boolean(flags[`crafted_${id}`]);
}

function dungeonClears(flags: Record<string, boolean | number | string>) {
  return Number(flags.dungeon_clears ?? 0);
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

function pickEnemy(
  rng: () => number,
  chapter: number,
  elite: boolean,
  bossId?: EnemyId,
): EnemyId {
  if (bossId) return bossId;
  if (elite) {
    const elites = ENEMIES.filter(
      (e) => !e.boss && e.minChapter <= chapter && e.hp >= 34,
    );
    return pick(rng, elites.length ? elites : ENEMIES).id;
  }
  const pool = ENEMIES.filter((e) => !e.boss && e.minChapter <= chapter);
  return pick(rng, pool).id;
}

function effectiveAtk(state: GameState) {
  return state.player.atk + (state.dungeon?.runAtkBonus ?? 0) + state.actWard;
}

function effectiveDef(state: GameState) {
  return state.player.def + (state.dungeon?.runDefBonus ?? 0) + Math.floor(state.actWard / 2);
}

export function getChapterMissing(state: GameState): string[] {
  const chapter = CHAPTERS.find((c) => c.id === state.chapter);
  if (!chapter) return ['主线已完成'];
  if (state.completedChapters.includes(chapter.id)) return ['本章已完成'];

  const missing: string[] = [];

  if (chapter.requireExclusive) {
    if (!state.exclusiveChoices[chapter.requireExclusive]) {
      missing.push('完成互斥调查并作出选择');
    }
  }

  if (chapter.requireCraft?.length) {
    const craftedAny = chapter.requireCraft.some((id) => hasCrafted(state.flags, id));
    if (chapter.requireExclusive) {
      if (!craftedAny) missing.push('炼成所选互斥配方');
    } else {
      for (const id of chapter.requireCraft) {
        if (!hasCrafted(state.flags, id)) {
          const name = RECIPES.find((r) => r.id === id)?.name ?? id;
          missing.push(`炼成「${name}」`);
        }
      }
    }
  }

  if (chapter.requireDungeonClear) {
    const key = `chapter_${chapter.id}_dungeon`;
    if (!state.flags[key]) missing.push('完成一次雾廊短途（抵达出口）');
  }

  if (chapter.requireBoss) {
    if (!state.flags[`boss_${chapter.requireBoss}`]) {
      const name = ENEMIES.find((e) => e.id === chapter.requireBoss)?.name;
      missing.push(`击败「${name}」`);
    }
  }

  return missing;
}

export function getCommissionMissing(
  state: GameState,
  commissionId: string,
): string[] {
  const c = COMMISSIONS.find((x) => x.id === commissionId);
  if (!c) return ['未知委托'];
  if (state.completedCommissions.includes(commissionId)) return ['已完成'];
  const missing: string[] = [];
  if (c.requireCraft && !hasCrafted(state.flags, c.requireCraft)) {
    missing.push(`炼成「${RECIPES.find((r) => r.id === c.requireCraft)?.name}」`);
  }
  if (c.requireGather) {
    const have = state.inventory.materials[c.requireGather.materialId] ?? 0;
    if (have < c.requireGather.amount) {
      missing.push(
        `持有 ${MATERIALS[c.requireGather.materialId].name} ${c.requireGather.amount}（现有 ${have}）`,
      );
    }
  }
  if (c.requireDefeat && !state.flags[`defeated_${c.requireDefeat}`]) {
    missing.push(`击败「${ENEMIES.find((e) => e.id === c.requireDefeat)?.name}」`);
  }
  if (c.requireDungeonClear) {
    if (dungeonClears(state.flags) < 1 && !state.flags[`commission_run_${commissionId}`]) {
      missing.push('完成一次雾廊短途');
    }
  }
  return missing;
}

function initialState(): GameState {
  return {
    screen: 'title',
    chapter: 1,
    completedChapters: [],
    unlockedRecipes: starterRecipes(),
    exclusiveChoices: {},
    completedCommissions: [],
    loreUnlocked: [],
    investigationsDone: [],
    waistBag: emptyWaist(),
    player: freshPlayer(),
    inventory: starterKit(),
    dungeon: null,
    runResult: null,
    dialogue: null,
    pendingInvestigate: null,
    flags: {},
    toast: null,
    seenHelp: false,
    combatFx: null,
    actWard: 0,
  };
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
  packWaist: (recipeId: RecipeId) => void;
  unpackWaist: (slot: number) => void;
  useProduct: (recipeId: RecipeId) => void;
  rest: () => void;
  claimChapter: () => void;
  startInvestigation: (id: string) => void;
  finishDialogue: () => void;
  chooseInvestigation: (choiceId: string) => void;
  acceptCommission: (id: string) => void;
  claimCommission: (id: string) => void;
  enterDungeon: (boss?: boolean) => void;
  exploreRoom: () => void;
  resolveEvent: (choice: 'accept' | 'leave') => void;
  combatAction: (action: 'attack' | 'guard' | 'item') => void;
  fleeCombat: () => void;
  abandonRun: () => void;
  collectRun: () => void;
  playChapterIntro: () => void;
}

export const useGame = create<GameState & Actions>()(
  persist(
    (set, get) => ({
      ...initialState(),

      setScreen: (screen) => set({ screen }),
      clearToast: () => set({ toast: null }),
      clearCombatFx: () => set({ combatFx: null }),
      markHelpSeen: () => set({ seenHelp: true }),

      newGame: () => {
        const story = STORY_CHAPTERS.find((c) => c.id === 1);
        set({
          ...initialState(),
          screen: story ? 'dialogue' : 'hub',
          dialogue: story
            ? {
                title: story.title,
                lines: story.townScene,
                returnScreen: 'hub',
              }
            : null,
          toast: '炉火重新点燃。调查 → 炼药装腰包 → 短途雾廊。',
        });
      },

      continueGame: () =>
        set({
          screen: 'hub',
          dungeon: null,
          runResult: null,
          combatFx: null,
          dialogue: null,
        }),

      playChapterIntro: () => {
        const state = get();
        const story = STORY_CHAPTERS.find((c) => c.id === state.chapter);
        if (!story) {
          set({ screen: 'story' });
          return;
        }
        set({
          screen: 'dialogue',
          dialogue: {
            title: story.title,
            lines: story.townScene,
            returnScreen: 'hub',
          },
        });
      },

      finishDialogue: () => {
        const state = get();
        const next = state.dialogue?.returnScreen ?? 'hub';
        set({ dialogue: null, screen: next });
      },

      craft: (recipeId) => {
        const state = get();
        const recipe = RECIPES.find((r) => r.id === recipeId);
        if (!recipe) return;
        if (!state.unlockedRecipes.includes(recipeId)) {
          set({ toast: '尚未学会这条配方。' });
          return;
        }
        if (recipe.exclusivePair) {
          const choice = state.exclusiveChoices[recipe.exclusivePair];
          if (choice && choice !== recipe.exclusiveChoice) {
            set({ toast: '你已选择另一条互斥配方。' });
            return;
          }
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

      packWaist: (recipeId) => {
        const state = get();
        const recipe = RECIPES.find((r) => r.id === recipeId);
        if (!recipe?.combatOnly && !recipe?.heal && !recipe?.atkBonus && !recipe?.defBonus) {
          set({ toast: '剧情道具不必装入腰包。' });
          return;
        }
        const slot = state.waistBag.findIndex((s) => s === null);
        if (slot < 0) {
          set({ toast: '腰包已满（6 格）。' });
          return;
        }
        const products = consumeStack(state.inventory.products, recipeId, 1);
        if (!products) {
          set({ toast: '库存没有这件成品。' });
          return;
        }
        const waistBag = [...state.waistBag] as WaistBag;
        waistBag[slot] = recipeId;
        set({
          inventory: { ...state.inventory, products },
          waistBag,
          toast: `已装入腰包：${recipe!.name}`,
        });
      },

      unpackWaist: (slot) => {
        const state = get();
        const id = state.waistBag[slot];
        if (!id) return;
        const waistBag = [...state.waistBag] as WaistBag;
        waistBag[slot] = null;
        const products = addStack(state.inventory.products, id, 1);
        set({
          waistBag,
          inventory: { ...state.inventory, products },
          toast: '已从腰包取回成品。',
        });
      },

      useProduct: (recipeId) => {
        const state = get();
        const recipe = RECIPES.find((r) => r.id === recipeId);
        if (!recipe) return;
        if (!recipe.heal && !recipe.atkBonus && !recipe.defBonus) {
          set({ toast: '这件成品是剧情道具。' });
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
          combatFx: recipe.heal
            ? { id: fxSeq++, side: 'player', kind: 'heal', text: `+${recipe.heal}` }
            : state.combatFx,
        });
      },

      rest: () => {
        const state = get();
        const baseAtk = 9;
        const baseDef = 3;
        set({
          player: {
            ...state.player,
            hp: state.player.maxHp,
            atk: Math.max(baseAtk, Math.min(state.player.atk, baseAtk + 2)),
            def: Math.max(baseDef, Math.min(state.player.def, baseDef + 2)),
          },
          toast: '在炉边睡了一觉，伤势痊愈。',
        });
      },

      startInvestigation: (id) => {
        const inv = INVESTIGATIONS.find((x) => x.id === id);
        if (!inv) return;
        const state = get();
        if (state.chapter < inv.chapterId) {
          set({ toast: '调查尚未开放。' });
          return;
        }
        if (state.investigationsDone.includes(id) && inv.choices?.length) {
          set({ toast: '这项调查已经完成。' });
          return;
        }
        set({
          pendingInvestigate: id,
          screen: 'dialogue',
          dialogue: {
            title: inv.title,
            lines: inv.lines,
            returnScreen: inv.choices?.length ? 'investigate' : 'hub',
          },
        });
      },

      chooseInvestigation: (choiceId) => {
        const state = get();
        const inv = INVESTIGATIONS.find((x) => x.id === state.pendingInvestigate);
        if (!inv) return;
        const choice = inv.choices?.find((c) => c.id === choiceId);
        if (!choice) return;

        let unlockedRecipes = state.unlockedRecipes;
        let exclusiveChoices = { ...state.exclusiveChoices };
        const flags = { ...state.flags };

        if (choice.exclusivePair && choice.exclusiveChoice) {
          if (!canUnlockExclusive(state, choice.exclusivePair, choice.exclusiveChoice)) {
            set({ toast: '你已经选过另一边。' });
            return;
          }
          exclusiveChoices[choice.exclusivePair] = choice.exclusiveChoice;
        }
        if (choice.unlockRecipe) {
          unlockedRecipes = unlockRecipeList(unlockedRecipes, [choice.unlockRecipe]);
        }
        if (choice.setFlag) flags[choice.setFlag] = true;

        const done = [...state.investigationsDone];
        if (!done.includes(inv.id)) done.push(inv.id);

        set({
          unlockedRecipes,
          exclusiveChoices,
          flags,
          investigationsDone: done,
          pendingInvestigate: null,
          screen: 'hub',
          toast: choice.unlockRecipe
            ? `学会了「${RECIPES.find((r) => r.id === choice.unlockRecipe)?.name}」`
            : '调查完成。',
        });
      },

      acceptCommission: (id) => {
        const c = COMMISSIONS.find((x) => x.id === id);
        if (!c) return;
        const state = get();
        if (state.chapter < c.minChapter) {
          set({ toast: '委托尚未开放。' });
          return;
        }
        if (state.completedCommissions.includes(id)) {
          set({ toast: '已完成。' });
          return;
        }
        let unlockedRecipes = state.unlockedRecipes;
        if (c.rewardRecipe && c.unlockHint) {
          unlockedRecipes = unlockRecipeList(unlockedRecipes, [c.rewardRecipe]);
        }
        set({
          unlockedRecipes,
          flags: { ...state.flags, [`commission_accepted_${id}`]: true },
          toast: c.unlockHint ?? `接取委托：${c.title}`,
        });
      },

      claimCommission: (id) => {
        const state = get();
        const c = COMMISSIONS.find((x) => x.id === id);
        if (!c) return;
        const missing = getCommissionMissing(state, id);
        if (missing.length && missing[0] !== '已完成') {
          set({ toast: missing[0] });
          return;
        }
        if (state.completedCommissions.includes(id)) return;

        let materials = { ...state.inventory.materials };
        if (c.requireGather) {
          const next = consumeStack(
            materials,
            c.requireGather.materialId,
            c.requireGather.amount,
          );
          if (!next) {
            set({ toast: '素材不足。' });
            return;
          }
          materials = next;
        }
        if (c.requireCraft) {
          const next = consumeStack(state.inventory.products, c.requireCraft, 1);
          if (!next && !hasCrafted(state.flags, c.requireCraft)) {
            set({ toast: '需要交出成品。' });
            return;
          }
          if (next) {
            set({ inventory: { ...state.inventory, products: next, materials } });
            materials = get().inventory.materials;
          }
        }
        if (c.rewardMaterials) {
          for (const [mid, n] of Object.entries(c.rewardMaterials) as [
            MaterialId,
            number,
          ][]) {
            materials = addStack(materials, mid, n);
          }
        }
        let unlockedRecipes = state.unlockedRecipes;
        if (c.rewardRecipe) {
          unlockedRecipes = unlockRecipeList(unlockedRecipes, [c.rewardRecipe]);
        }
        set({
          completedCommissions: [...state.completedCommissions, id],
          inventory: { ...get().inventory, materials },
          unlockedRecipes,
          toast: `完成委托「${c.title}」`,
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
        const rewardRecipes = chapter.rewardRecipes ?? [];
        const unlockedRecipes = unlockRecipeList(
          state.unlockedRecipes,
          rewardRecipes,
        );
        const loreUnlocked = [
          ...state.loreUnlocked,
          ...(chapter.rewardLore ?? []),
        ];
        const done = chapter.id >= 9;
        const nextChapter = done ? 9 : chapter.id + 1;
        const actWard = chapter.furnaceWard ? state.actWard + 1 : state.actWard;
        const story = STORY_CHAPTERS.find((c) => c.id === chapter.id);

        set({
          chapter: nextChapter,
          completedChapters: [...state.completedChapters, chapter.id],
          unlockedRecipes,
          loreUnlocked: [...new Set(loreUnlocked)],
          actWard,
          player: {
            ...state.player,
            maxHp: state.player.maxHp + (done ? 0 : 6),
            hp: Math.min(state.player.maxHp + (done ? 0 : 6), state.player.hp + 18),
          },
          inventory: { ...state.inventory, materials },
          flags: { ...state.flags, [`chapter_${chapter.id}`]: true },
          toast: done
            ? '雾境暂告段落——尾声钩子已写入手记。'
            : `完成「${chapter.title}」`,
          screen: story ? 'dialogue' : 'story',
          dialogue: story
            ? {
                title: `${story.title} · 收束`,
                lines: story.clearScene,
                returnScreen: 'hub',
              }
            : null,
        });
      },

      enterDungeon: (boss = false) => {
        const state = get();
        if (state.player.hp <= 0) {
          set({ toast: '先回去休息吧。' });
          return;
        }
        const chapter = CHAPTERS.find((c) => c.id === state.chapter)!;
        const seed = (Date.now() ^ ((Math.random() * 1e9) | 0)) >>> 0;
        const preferSafer = state.exclusiveChoices.pair_reveal === 'b';
        const preferInvestigate = state.exclusiveChoices.pair_reveal === 'a';
        const rooms = generateRunRooms(seed, chapter.biome, {
          preferSafer,
          preferInvestigate,
        });

        if (boss && chapter.requireBoss) {
          rooms[rooms.length - 2] = {
            kind: 'elite',
            revealed: false,
            cleared: false,
          };
        }

        const story = STORY_CHAPTERS.find((c) => c.id === state.chapter);
        set({
          screen: 'dungeon',
          combatFx: null,
          dungeon: {
            seed,
            biome: chapter.biome,
            roomIndex: 0,
            rooms,
            bag: {},
            runAtkBonus: 0,
            runDefBonus: preferSafer ? 1 : 0,
            log: [
              preferInvestigate
                ? '显影墨的气味让隐物边缘发亮。'
                : preferSafer
                  ? '驱雾香推开一层雾，脚步更稳。'
                  : '你推开雾廊的门。短途地图已展开。',
              ...(story?.dungeonIntro[0]
                ? [story.dungeonIntro[0].text]
                : []),
            ],
          },
          runResult: null,
          flags: {
            ...state.flags,
            ...(boss ? { seeking_boss: chapter.requireBoss ?? '' } : {}),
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
        const rng = createRng(dungeon.seed + idx * 13 + 7);
        rooms[idx] = { ...room, revealed: true };
        const revealNext = () => {
          if (idx + 1 < rooms.length) rooms[idx + 1].revealed = true;
        };

        if (room.kind === 'exit') {
          rooms[idx].cleared = true;
          const chapter = CHAPTERS.find((c) => c.id === state.chapter)!;
          const flags = {
            ...state.flags,
            dungeon_clears: dungeonClears(state.flags) + 1,
            [`chapter_${chapter.id}_dungeon`]: true,
          };
          set({
            screen: 'result',
            flags,
            combatFx: null,
            dungeon: null,
            runResult: {
              survived: true,
              roomsCleared: rooms.filter((r) => r.cleared).length,
              materials: dungeon.bag,
              message: '你抵达出口，带着收获撤回工坊。',
            },
          });
          return;
        }

        const kind = room.kind;

        if (kind === 'combat' || kind === 'elite') {
          const elite = kind === 'elite';
          const seeking = state.flags.seeking_boss as EnemyId | undefined;
          const useBoss =
            elite &&
            seeking &&
            ENEMIES.find((e) => e.id === seeking)?.boss &&
            idx >= rooms.length - 3;
          const enemyId = pickEnemy(
            rng,
            state.chapter,
            elite,
            useBoss ? seeking : undefined,
          );
          const enemy = ENEMIES.find((e) => e.id === enemyId)!;
          const combatHp =
            (elite ? Math.floor(enemy.hp * 1.25) : enemy.hp) + randInt(rng, 0, 4);
          rooms[idx] = { ...rooms[idx], cleared: true };
          revealNext();
          set({
            screen: 'combat',
            dungeon: {
              ...dungeon,
              roomIndex: idx + 1,
              rooms,
              pendingEnemy: enemyId,
              elite: elite || Boolean(enemy.boss),
              log: [
                ...dungeon.log.slice(-6),
                enemy.boss
                  ? `Boss——${enemy.name}挡住去路！`
                  : elite
                    ? `精英气息——${enemy.name}！`
                    : `遭遇了 ${enemy.name}！`,
              ],
            },
            flags: { ...state.flags, combat_hp: combatHp },
          });
          return;
        }

        if (kind === 'gather') {
          const mats = (Object.keys(MATERIALS) as MaterialId[]).filter((m) => {
            const r = MATERIALS[m].rarity;
            return r <= (state.chapter >= 4 ? 3 : 2);
          });
          const id = pick(rng, mats);
          const amount =
            randInt(rng, 1, 2) +
            (state.exclusiveChoices.pair_reveal === 'a' ? 1 : 0);
          rooms[idx].cleared = true;
          revealNext();
          set({
            dungeon: {
              ...dungeon,
              roomIndex: idx + 1,
              rooms,
              bag: addStack(dungeon.bag, id, amount),
              log: [
                ...dungeon.log.slice(-6),
                `采到了 ${MATERIALS[id].name} x${amount}。`,
              ],
            },
          });
          return;
        }

        rooms[idx].cleared = true;
        revealNext();

        if (kind === 'trade') {
          const offerPool = (Object.keys(MATERIALS) as MaterialId[]).filter(
            (m) => MATERIALS[m].rarity <= 2,
          );
          const costPool = (Object.keys(MATERIALS) as MaterialId[]).filter(
            (m) => MATERIALS[m].rarity === 1,
          );
          const offerId = pick(rng, offerPool);
          const costId = pick(rng, costPool);
          set({
            screen: 'event',
            dungeon: {
              ...dungeon,
              roomIndex: idx + 1,
              rooms,
              pendingEvent: {
                type: 'trade',
                offerId,
                amount: 1,
                costId,
                costAmount: 2,
              },
              log: [...dungeon.log.slice(-6), '雾里闪出苔婆的笑容。'],
            },
          });
          return;
        }

        if (kind === 'shrine') {
          set({
            screen: 'event',
            dungeon: {
              ...dungeon,
              roomIndex: idx + 1,
              rooms,
              pendingEvent: { type: 'shrine', heal: randInt(rng, 10, 18) },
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

        if (kind === 'investigate') {
          const hint =
            state.exclusiveChoices.pair_reveal === 'a'
              ? '显影墨照出壁缝里的雾丝。'
              : '你摸到潮湿的石纹，记下一条线索。';
          set({
            screen: 'event',
            dungeon: {
              ...dungeon,
              roomIndex: idx + 1,
              rooms,
              pendingEvent: { type: 'investigate', hint },
              log: [...dungeon.log.slice(-6), '这里适合停步调查。'],
            },
          });
          return;
        }

        // cache
        {
          const mats = (Object.keys(MATERIALS) as MaterialId[]).filter(
            (m) => MATERIALS[m].rarity <= 3,
          );
          const materialId = pick(rng, mats);
          const amount = randInt(rng, 1, 2);
          set({
            screen: 'event',
            dungeon: {
              ...dungeon,
              roomIndex: idx + 1,
              rooms,
              pendingEvent: { type: 'cache', materialId, amount },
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
        let materials = { ...state.inventory.materials };
        const logs = [...dungeon.log.slice(-6)];

        if (event.type === 'trade') {
          if (choice === 'accept') {
            const fromBag = bag[event.costId] ?? 0;
            const fromInv = materials[event.costId] ?? 0;
            if (fromBag + fromInv < event.costAmount) {
              set({ toast: `缺少 ${MATERIALS[event.costId].name}。` });
              return;
            }
            let need = event.costAmount;
            if (fromBag > 0) {
              const take = Math.min(fromBag, need);
              bag = consumeStack(bag, event.costId, take) ?? bag;
              need -= take;
            }
            if (need > 0) {
              materials = consumeStack(materials, event.costId, need)!;
            }
            bag = addStack(bag, event.offerId, event.amount);
            logs.push(
              `用 ${MATERIALS[event.costId].name} 换得 ${MATERIALS[event.offerId].name}。`,
            );
          } else logs.push('你摆摆手，苔婆隐入雾中。');
        } else if (event.type === 'shrine') {
          if (choice === 'accept') {
            player.hp = Math.min(player.maxHp, player.hp + event.heal);
            logs.push(`祭坛回应：恢复 ${event.heal} 生命。`);
          } else logs.push('你悄然离开祭坛。');
        } else if (event.type === 'trap') {
          player.hp = Math.max(1, player.hp - event.damage);
          logs.push(`机关刮伤，损失 ${event.damage} 生命。`);
        } else if (event.type === 'cache') {
          bag = addStack(bag, event.materialId, event.amount);
          logs.push(
            `木匣：${MATERIALS[event.materialId].name} x${event.amount}。`,
          );
        } else if (event.type === 'investigate') {
          if (choice === 'accept') {
            bag = addStack(bag, 'mist_thread', 1);
            logs.push(`${event.hint} 获得雾丝 x1。`);
          } else logs.push('你选择继续前进。');
        }

        if (player.hp <= 0) {
          set({
            screen: 'result',
            player: { ...player, hp: 0 },
            inventory: { ...state.inventory, materials },
            dungeon: null,
            runResult: {
              survived: false,
              roomsCleared: dungeon.rooms.filter((r) => r.cleared).length,
              materials: Object.fromEntries(
                Object.entries(bag).map(([k, v]) => [
                  k,
                  Math.floor((v ?? 0) / 2),
                ]),
              ),
              message: '奇遇变成了灾难。你勉强爬回工坊。',
            },
          });
          return;
        }

        set({
          screen: 'dungeon',
          player,
          inventory: { ...state.inventory, materials },
          dungeon: {
            ...dungeon,
            bag,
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
            dungeon.roomIndex * 17 +
            state.player.hp * 3 +
            Number(state.flags.combat_hp ?? 0),
        );

        let enemyHp = Number(state.flags.combat_hp ?? enemyDef.hp);
        let player = { ...state.player };
        const logs = [...dungeon.log.slice(-5)];
        let guarding = false;
        let waistBag = [...state.waistBag] as WaistBag;
        const atk = effectiveAtk(state);
        const def = effectiveDef(state);
        const eliteMul = dungeon.elite ? 1.2 : 1;
        let fx = state.combatFx;

        if (action === 'item') {
          const slot = waistBag.findIndex((id) => {
            if (!id) return false;
            const r = RECIPES.find((x) => x.id === id);
            return Boolean(r?.heal);
          });
          if (slot < 0) {
            set({ toast: '腰包里没有回复药。' });
            return;
          }
          const recipeId = waistBag[slot]!;
          const recipe = RECIPES.find((r) => r.id === recipeId)!;
          waistBag[slot] = null;
          const heal = recipe.heal ?? 12;
          player.hp = Math.min(player.maxHp, player.hp + heal);
          if (recipe.atkBonus) player.atk += recipe.atkBonus;
          if (recipe.defBonus) player.def += recipe.defBonus;
          logs.push(`你使用腰包里的「${recipe.name}」。`);
          fx = { id: fxSeq++, side: 'player', kind: 'heal', text: `+${heal}` };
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
          const loot = rollLoot(rng, enemyDef.id);
          const bag = mergeBags(dungeon.bag, loot);
          const lootText = Object.entries(loot)
            .map(([id, n]) => `${MATERIALS[id as MaterialId].name}x${n}`)
            .join('、');
          const flags = { ...state.flags };
          delete flags.combat_hp;
          flags[`defeated_${enemyDef.id}`] = true;
          if (enemyDef.boss) flags[`boss_${enemyDef.id}`] = true;
          set({
            screen: 'dungeon',
            player,
            waistBag,
            flags,
            combatFx: fx,
            dungeon: {
              ...dungeon,
              pendingEnemy: undefined,
              elite: false,
              bag,
              log: [
                ...logs,
                `${enemyDef.name}倒下${lootText ? `，获得 ${lootText}` : ''}。`,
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
          set({
            screen: 'result',
            player: { ...player, hp: 0 },
            waistBag,
            flags,
            combatFx: null,
            toast: null,
            dungeon: null,
            runResult: {
              survived: false,
              roomsCleared: dungeon.rooms.filter((r) => r.cleared).length,
              materials: kept,
              message: '你在雾廊倒下，仍带回了半数素材。',
            },
          });
          return;
        }

        set({
          player,
          waistBag,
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
          if (get().screen === 'result') {
            set({ toast: null });
          }
        }
      },

      abandonRun: () => {
        const state = get();
        const dungeon = state.dungeon;
        if (!dungeon) return;
        const flags = { ...state.flags };
        delete flags.combat_hp;
        set({
          screen: 'result',
          flags,
          combatFx: null,
          toast: null,
          dungeon: null,
          runResult: {
            survived: true,
            roomsCleared: dungeon.rooms.filter((r) => r.cleared).length,
            materials: dungeon.bag,
            message: '你中途撤回了工坊。',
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
      storage: createJSONStorage(() => saveStorage),
      partialize: (s) => ({
        chapter: s.chapter,
        completedChapters: s.completedChapters,
        unlockedRecipes: s.unlockedRecipes,
        exclusiveChoices: s.exclusiveChoices,
        completedCommissions: s.completedCommissions,
        loreUnlocked: s.loreUnlocked,
        investigationsDone: s.investigationsDone,
        waistBag: s.waistBag,
        player: s.player,
        inventory: s.inventory,
        flags: s.flags,
        seenHelp: s.seenHelp,
        actWard: s.actWard,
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
          exclusiveChoices: p.exclusiveChoices ?? {},
          completedCommissions: p.completedCommissions ?? [],
          loreUnlocked: p.loreUnlocked ?? [],
          investigationsDone: p.investigationsDone ?? [],
          waistBag: p.waistBag?.length === WAIST_SIZE ? p.waistBag : emptyWaist(),
          inventory: {
            materials: inv?.materials ?? {},
            products: inv?.products ?? {},
          },
          actWard: p.actWard ?? 0,
          screen: 'title' as Screen,
          dungeon: null,
          runResult: null,
          dialogue: null,
          pendingInvestigate: null,
          toast: null,
          combatFx: null,
        };
      },
    },
  ),
);

