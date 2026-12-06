export type Screen =
  | 'title'
  | 'hub'
  | 'workshop'
  | 'inventory'
  | 'story'
  | 'help'
  | 'codex'
  | 'quests'
  | 'investigate'
  | 'dialogue'
  | 'dungeon'
  | 'combat'
  | 'event'
  | 'result';

export type MaterialId =
  | 'moon_dew'
  | 'ember_root'
  | 'silver_moss'
  | 'crystal_shard'
  | 'shadow_petal'
  | 'iron_spore'
  | 'star_resin'
  | 'abyss_ink'
  | 'phoenix_ash'
  | 'dream_silk'
  | 'glow_cap'
  | 'frost_thorn'
  | 'echo_ore'
  | 'mist_thread'
  | 'memory_dust';

export type RecipeId =
  | 'heal_salve'
  | 'ember_draught'
  | 'antidote_mist'
  | 'clarity_tea'
  | 'ward_charm'
  | 'reveal_ink'
  | 'mist_banish'
  | 'focus_tonic'
  | 'bomblet'
  | 'quick_step'
  | 'guardian_oil'
  | 'return_echo'
  | 'seal_echo'
  | 'moon_lantern'
  | 'starlight_ink'
  | 'phoenix_elixir'
  | 'covenant_ink_a'
  | 'covenant_ink_b'
  | 'night_veil'
  | 'dream_key';

export type EnemyId =
  | 'spore_mite'
  | 'ash_wolf'
  | 'mirror_imp'
  | 'moss_golem'
  | 'veil_wraith'
  | 'glow_bat'
  | 'frost_sprite'
  | 'mist_bell'
  | 'nameless_one'
  | 'master_shade';

export type BiomeId = 'moss_fog_path' | 'silver_moss_shaft' | 'abyss_ink_hall' | 'shop_mist';

export type RoomKind =
  | 'combat'
  | 'elite'
  | 'gather'
  | 'trade'
  | 'shrine'
  | 'trap'
  | 'cache'
  | 'investigate'
  | 'exit';

export type ExclusivePairId = 'pair_reveal' | 'pair_echo' | 'pair_covenant';

export type RecipeUnlock =
  | { type: 'starter' }
  | { type: 'chapter'; chapterId: number }
  | { type: 'commission'; commissionId: string }
  | { type: 'investigate'; investigateId: string }
  | { type: 'exclusive'; pairId: ExclusivePairId; choice: 'a' | 'b' };

export interface MaterialDef {
  id: MaterialId;
  name: string;
  rarity: 1 | 2 | 3 | 4;
  desc: string;
  tags: string[];
}

export interface RecipeDef {
  id: RecipeId;
  name: string;
  desc: string;
  inputs: Partial<Record<MaterialId, number>>;
  unlock: RecipeUnlock;
  heal?: number;
  atkBonus?: number;
  defBonus?: number;
  combatOnly?: boolean;
  storyFlag?: string;
  exclusivePair?: ExclusivePairId;
  exclusiveChoice?: 'a' | 'b';
}

export interface EnemyDef {
  id: EnemyId;
  name: string;
  hp: number;
  atk: number;
  def: number;
  loot: Partial<Record<MaterialId, [number, number]>>;
  minChapter: number;
  boss?: boolean;
}

export interface ChapterDef {
  id: number;
  actId: 1 | 2 | 3;
  title: string;
  summary: string;
  goal: string;
  biome: BiomeId;
  requireCraft?: RecipeId[];
  requireDungeonClear?: boolean;
  requireExclusive?: ExclusivePairId;
  requireBoss?: EnemyId;
  rewardMaterials?: Partial<Record<MaterialId, number>>;
  rewardRecipes?: RecipeId[];
  rewardLore?: string[];
  furnaceWard?: boolean;
}

export interface CommissionDef {
  id: string;
  title: string;
  npc: string;
  blurb: string;
  minChapter: number;
  maxChapter?: number;
  requireCraft?: RecipeId;
  requireGather?: { materialId: MaterialId; amount: number };
  requireDefeat?: EnemyId;
  requireDungeonClear?: boolean;
  rewardMaterials?: Partial<Record<MaterialId, number>>;
  rewardRecipe?: RecipeId;
  unlockHint?: string;
}

export interface LorePageDef {
  id: string;
  title: string;
  body: string;
  mainline: boolean;
  chapterId?: number;
}

export interface InvestigateDef {
  id: string;
  title: string;
  chapterId: number;
  lines: { speaker: string; text: string }[];
  choices?: {
    id: string;
    label: string;
    exclusivePair?: ExclusivePairId;
    exclusiveChoice?: 'a' | 'b';
    unlockRecipe?: RecipeId;
    setFlag?: string;
  }[];
}

export interface PlayerStats {
  maxHp: number;
  hp: number;
  atk: number;
  def: number;
}

export interface Inventory {
  materials: Partial<Record<MaterialId, number>>;
  products: Partial<Record<RecipeId, number>>;
}

/** 腰包：最多 6 格，战斗中使用 */
export type WaistBag = Array<RecipeId | null>;

export type DungeonEvent =
  | {
      type: 'trade';
      offerId: MaterialId;
      amount: number;
      costId: MaterialId;
      costAmount: number;
    }
  | { type: 'shrine'; heal: number }
  | { type: 'trap'; damage: number }
  | { type: 'cache'; materialId: MaterialId; amount: number }
  | { type: 'investigate'; hint: string };

export interface MapRoom {
  kind: RoomKind;
  revealed: boolean;
  cleared: boolean;
}

export interface DungeonState {
  seed: number;
  biome: BiomeId;
  roomIndex: number;
  rooms: MapRoom[];
  bag: Partial<Record<MaterialId, number>>;
  log: string[];
  runAtkBonus: number;
  runDefBonus: number;
  elite?: boolean;
  pendingEnemy?: EnemyId;
  pendingEvent?: DungeonEvent;
}

export interface CombatFx {
  id: number;
  side: 'player' | 'enemy';
  kind: 'attack' | 'hurt' | 'guard' | 'heal' | 'crit';
  text?: string;
}

export interface DialogueQueue {
  title: string;
  lines: { speaker: string; text: string }[];
  returnScreen: Screen;
}

export interface GameState {
  screen: Screen;
  chapter: number;
  completedChapters: number[];
  unlockedRecipes: RecipeId[];
  exclusiveChoices: Partial<Record<ExclusivePairId, 'a' | 'b'>>;
  completedCommissions: string[];
  loreUnlocked: string[];
  investigationsDone: string[];
  waistBag: WaistBag;
  player: PlayerStats;
  inventory: Inventory;
  dungeon: DungeonState | null;
  runResult: {
    survived: boolean;
    roomsCleared: number;
    materials: Partial<Record<MaterialId, number>>;
    message: string;
  } | null;
  dialogue: DialogueQueue | null;
  pendingInvestigate: string | null;
  flags: Record<string, boolean | number | string>;
  toast: string | null;
  seenHelp: boolean;
  combatFx: CombatFx | null;
  actWard: number;
}
