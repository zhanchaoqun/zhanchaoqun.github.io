import { RECIPES } from '../data/content';
import type { ExclusivePairId, GameState, RecipeId } from './types';

export function starterRecipes(): RecipeId[] {
  return RECIPES.filter((r) => r.unlock.type === 'starter').map((r) => r.id);
}

export function isRecipeUnlocked(state: GameState, id: RecipeId) {
  return state.unlockedRecipes.includes(id);
}

export function siblingExclusive(id: RecipeId): RecipeId | null {
  const recipe = RECIPES.find((r) => r.id === id);
  if (!recipe?.exclusivePair) return null;
  const other = RECIPES.find(
    (r) =>
      r.exclusivePair === recipe.exclusivePair &&
      r.id !== id &&
      r.exclusiveChoice !== undefined,
  );
  return other?.id ?? null;
}

export function canUnlockExclusive(
  state: GameState,
  pairId: ExclusivePairId,
  choice: 'a' | 'b',
) {
  const existing = state.exclusiveChoices[pairId];
  if (existing && existing !== choice) return false;
  return true;
}
