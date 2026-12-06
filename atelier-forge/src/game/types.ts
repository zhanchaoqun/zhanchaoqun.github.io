export type Screen =
  | 'title'
  | 'hub'
  | 'workshop'
  | 'inventory'
  | 'story'
  | 'upgrades'
  | 'help'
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
  | 'dream_silk';

export type RecipeId =
  | 'heal_salve'
  | 'ember_draught'
  | 'focus_tonic'
  | 'ward_charm'
  | 'starlight_ink'
  | 'moon_lantern'
  | 'phoenix_elixir'
  | 'dream_key';

export type EnemyId =
  | 'spore_mite'
  | 'ash_wolf'
  | 'mirror_imp'
  | 'moss_golem'
  | 'veil_wraith'
  | 'forge_guardian';

export type UpgradeId = 'cauldron' | 'anvil' | 'ward' | 'hearth';

export type RelicId =
  | 'loot_magnet'
  | 'iron_skin'
  | 'keen_edge'
  | 'second_wind';

export interface MaterialDef {
  id: MaterialId;
  name: string;
  rarity: 1 | 2 | 3 | 4;
  desc: string;
  sellPrice: number;
}

export interface RecipeDef {
  id: RecipeId;
  name: string;
  desc: string;
  inputs: Partial<Record<MaterialId, number>>;
  sellPrice: number;
  unlockChapter: number;
  heal?: number;
  atkBonus?: number;
  defBonus?: number;
  storyFlag?: string;
}

export interface EnemyDef {
  id: EnemyId;
  name: string;
  hp: number;
  atk: number;
  def: number;
  loot: Partial<Record<MaterialId, [number, number]>>;
  gold: [number, number];
  minFloor: number;
}

export interface ChapterDef {
  id: number;
  title: string;
  summary: string;
  goal: string;
  requireCraft?: RecipeId;
  requireFloor?: number;
  rewardGold: number;
  rewardMaterials?: Partial<Record<MaterialId, number>>;
}

export interface UpgradeLevel {
  cost: number;
  label: string;
  desc: string;
}

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  blurb: string;
  levels: UpgradeLevel[];
}

export interface RelicDef {
  id: RelicId;
  name: string;
  desc: string;
}

export interface PlayerStats {
  maxHp: number;
  hp: number;
  atk: number;
  def: number;
  gold: number;
}

export interface Inventory {
  materials: Partial<Record<MaterialId, number>>;
  products: Partial<Record<RecipeId, number>>;
}

export type DungeonEvent =
  | { type: 'merchant'; offerId: MaterialId; price: number; amount: number }
  | { type: 'shrine'; heal: number; blessAtk: number }
  | { type: 'trap'; damage: number }
  | { type: 'cache'; materialId: MaterialId; amount: number; gold: number }
  | { type: 'relic'; relicId: RelicId };

export interface DungeonState {
  seed: number;
  floor: number;
  maxFloorReached: number;
  roomIndex: number;
  roomsThisFloor: number;
  bag: Partial<Record<MaterialId, number>>;
  goldBag: number;
  log: string[];
  relics: RelicId[];
  runAtkBonus: number;
  elite?: boolean;
  pendingEnemy?: EnemyId;
  pendingEvent?: DungeonEvent;
}

export interface WorkshopState {
  cauldron: number;
  anvil: number;
  ward: number;
  hearth: number;
}

export interface GameState {
  screen: Screen;
  chapter: number;
  completedChapters: number[];
  player: PlayerStats;
  inventory: Inventory;
  workshop: WorkshopState;
  dungeon: DungeonState | null;
  runResult: {
    survived: boolean;
    floors: number;
    gold: number;
    materials: Partial<Record<MaterialId, number>>;
    message: string;
    relics: RelicId[];
  } | null;
  flags: Record<string, boolean | number>;
  toast: string | null;
  seenHelp: boolean;
}
