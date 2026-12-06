import { RECIPES } from '../data/content';
import type { GameState, RecipeId } from './types';

export function starterRecipes(): RecipeId[] {
  return RECIPES.filter((r) => r.unlock.type === 'starter').map((r) => r.id);
}

export function isRecipeUnlocked(state: GameState, id: RecipeId) {
  return state.unlockedRecipes.includes(id);
}

export function fragmentRecipes() {
  return RECIPES.filter((r) => r.unlock.type === 'fragments');
}

/** Recipes eligible for fragment drops at current progress. */
export function droppableFragmentTargets(state: GameState): RecipeId[] {
  return fragmentRecipes()
    .filter((r) => {
      if (state.unlockedRecipes.includes(r.id)) return false;
      if (r.unlock.type !== 'fragments') return false;
      return state.chapter >= r.unlock.minChapter;
    })
    .map((r) => r.id);
}

export function weightedPickFragment(
  state: GameState,
  rng: () => number,
): RecipeId | null {
  const pool = fragmentRecipes().filter((r) => {
    if (state.unlockedRecipes.includes(r.id)) return false;
    if (r.unlock.type !== 'fragments') return false;
    return state.chapter >= r.unlock.minChapter;
  });
  if (!pool.length) return null;
  const total = pool.reduce((s, r) => {
    const w = r.unlock.type === 'fragments' ? r.unlock.dropWeight : 1;
    return s + w;
  }, 0);
  let roll = rng() * total;
  for (const r of pool) {
    const w = r.unlock.type === 'fragments' ? r.unlock.dropWeight : 1;
    roll -= w;
    if (roll <= 0) return r.id;
  }
  return pool[pool.length - 1].id;
}

/**
 * Drop chance by source, with mild floor bonus.
 * Kept low so fragments feel rewarding but not mandatory grind.
 */
export function fragmentDropChance(
  source: 'combat' | 'elite' | 'cache' | 'gather',
  floor: number,
) {
  const base = { combat: 0.14, elite: 0.32, cache: 0.22, gather: 0.08 }[source];
  const floorBonus = Math.min(0.08, (floor - 1) * 0.015);
  return Math.min(0.42, base + floorBonus);
}

export function piecesNeeded(id: RecipeId) {
  const r = RECIPES.find((x) => x.id === id);
  if (!r || r.unlock.type !== 'fragments') return 0;
  return r.unlock.pieces;
}
