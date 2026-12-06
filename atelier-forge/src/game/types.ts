export type Screen =
  | 'title'
  | 'hub'
  | 'workshop'
  | 'inventory'
  | 'gear'
  | 'story'
  | 'upgrades'
  | 'help'
  | 'codex'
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
  | 'echo_ore';

export type RecipeId =
  | 'heal_salve'
  | 'ember_draught'
  | 'focus_tonic'
  | 'ward_charm'
  | 'starlight_ink'
  | 'moon_lantern'
  | 'phoenix_elixir'
  | 'dream_key'
  | 'antidote_mist'
  | 'quick_step'
  | 'bomblet'
  | 'clarity_tea'
  | 'guardian_oil'
  | 'night_veil';

export type EquipmentId =
  | 'moss_blade'
  | 'ember_knife'
  | 'crystal_rod'
  | 'iron_vest'
  | 'shadow_cloak'
  | 'moon_amulet'
  | 'star_ring'
  | 'dream_circlet';

export type EquipSlot = 'weapon' | 'armor' | 'accessory';

export type EnemyId =
  | 'spore_mite'
  | 'ash_wolf'
  | 'mirror_imp'
  | 'moss_golem'
  | 'veil_wraith'
  | 'forge_guardian'
  | 'glow_bat'
  | 'frost_sprite';

export type UpgradeId = 'cauldron' | 'anvil' | 'ward' | 'hearth';

export type RelicId =
  | 'loot_magnet'
  | 'iron_skin'
  | 'keen_edge'
  | 'second_wind';

export type RoomKind =
  | 'combat'
  | 'elite'
  | 'gather'
  | 'gold'
  | 'merchant'
  | 'shrine'
  | 'relic'
  | 'trap'
  | 'cache'
  | 'exit';

export interface MaterialDef {
  id: MaterialId;
  name: string;
  rarity: 1 | 2 | 3 | 4;
  desc: string;
  sellPrice: number;
}

export type RecipeUnlock =
  | { type: 'starter' }
  | { type: 'chapter'; chapterId: number }
  | { type: 'fragments'; pieces: number; minChapter: number; dropWeight: number };

export interface RecipeDef {
  id: RecipeId;
  name: string;
  desc: string;
  inputs: Partial<Record<MaterialId, number>>;
  sellPrice: number;
  unlock: RecipeUnlock;
  heal?: number;
  atkBonus?: number;
  defBonus?: number;
  storyFlag?: string;
}

export interface EquipmentDef {
  id: EquipmentId;
  name: string;
  slot: EquipSlot;
  desc: string;
  inputs: Partial<Record<MaterialId, number>>;
  unlockChapter: number;
  atk: number;
  def: number;
  maxHp: number;
  upgradeCost: Partial<Record<MaterialId, number>>;
  upgradeGold: number;
  upgradeAtk: number;
  upgradeDef: number;
  upgradeHp: number;
  maxLevel: number;
}

export interface OwnedEquipment {
  id: EquipmentId;
  level: number;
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
  rewardRecipes?: RecipeId[];
  rewardFragments?: Partial<Record<RecipeId, number>>;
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
  fragments: Partial<Record<RecipeId, number>>;
}

export type DungeonEvent =
  | { type: 'merchant'; offerId: MaterialId; price: number; amount: number }
  | { type: 'shrine'; heal: number; blessAtk: number }
  | { type: 'trap'; damage: number }
  | { type: 'cache'; materialId: MaterialId; amount: number; gold: number }
  | { type: 'relic'; relicId: RelicId };

export interface MapRoom {
  kind: RoomKind;
  revealed: boolean;
  cleared: boolean;
}

export interface DungeonState {
  seed: number;
  floor: number;
  maxFloorReached: number;
  roomIndex: number;
  roomsThisFloor: number;
  rooms: MapRoom[];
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

export interface EquippedLoadout {
  weapon: EquipmentId | null;
  armor: EquipmentId | null;
  accessory: EquipmentId | null;
}

export interface CombatFx {
  id: number;
  side: 'player' | 'enemy';
  kind: 'attack' | 'hurt' | 'guard' | 'heal' | 'crit';
  text?: string;
}

export interface GameState {
  screen: Screen;
  chapter: number;
  completedChapters: number[];
  unlockedRecipes: RecipeId[];
  player: PlayerStats;
  inventory: Inventory;
  workshop: WorkshopState;
  equipment: OwnedEquipment[];
  equipped: EquippedLoadout;
  dungeon: DungeonState | null;
  runResult: {
    survived: boolean;
    floors: number;
    gold: number;
    materials: Partial<Record<MaterialId, number>>;
    fragments: Partial<Record<RecipeId, number>>;
    message: string;
    relics: RelicId[];
  } | null;
  flags: Record<string, boolean | number>;
  toast: string | null;
  seenHelp: boolean;
  combatFx: CombatFx | null;
}
