import type {
  ChapterDef,
  EnemyDef,
  MaterialDef,
  RecipeDef,
  RelicDef,
  UpgradeDef,
} from '../game/types';

export const MATERIALS: Record<string, MaterialDef> = {
  moon_dew: {
    id: 'moon_dew',
    name: '月露',
    rarity: 1,
    desc: '清晨凝在苔上的银亮水珠，炼金入门必备。',
    sellPrice: 4,
  },
  ember_root: {
    id: 'ember_root',
    name: '烬根',
    rarity: 1,
    desc: '地底余温仍未散尽的根须，带着淡淡火息。',
    sellPrice: 5,
  },
  silver_moss: {
    id: 'silver_moss',
    name: '银苔',
    rarity: 2,
    desc: '地牢壁上的冷色苔藓，研磨后可稳固药剂。',
    sellPrice: 8,
  },
  crystal_shard: {
    id: 'crystal_shard',
    name: '碎晶',
    rarity: 2,
    desc: '断裂的魔力晶体，能给成品补一层锋芒。',
    sellPrice: 10,
  },
  shadow_petal: {
    id: 'shadow_petal',
    name: '影瓣',
    rarity: 2,
    desc: '只在无光处开放的花瓣，气味像旧墨。',
    sellPrice: 12,
  },
  iron_spore: {
    id: 'iron_spore',
    name: '铁孢',
    rarity: 3,
    desc: '坚硬如砂的孢子，适合做护符骨架。',
    sellPrice: 16,
  },
  star_resin: {
    id: 'star_resin',
    name: '星脂',
    rarity: 3,
    desc: '像凝固星光的树脂，工坊灯火会因此更亮。',
    sellPrice: 20,
  },
  abyss_ink: {
    id: 'abyss_ink',
    name: '渊墨',
    rarity: 3,
    desc: '从深层裂缝渗出的黑液，写契约也写咒文。',
    sellPrice: 22,
  },
  phoenix_ash: {
    id: 'phoenix_ash',
    name: '凤烬',
    rarity: 4,
    desc: '传说火鸟留下的余烬，能重燃枯竭的生命。',
    sellPrice: 40,
  },
  dream_silk: {
    id: 'dream_silk',
    name: '梦丝',
    rarity: 4,
    desc: '柔软却不断的丝线，据说能缝合现实与梦境。',
    sellPrice: 45,
  },
};

export const RECIPES: RecipeDef[] = [
  {
    id: 'heal_salve',
    name: '愈伤软膏',
    desc: '基础疗伤药剂。探索前先备几瓶。',
    inputs: { moon_dew: 2, silver_moss: 1 },
    sellPrice: 28,
    unlockChapter: 1,
    heal: 18,
  },
  {
    id: 'ember_draught',
    name: '烬火饮',
    desc: '短暂提升攻击，适合硬仗开场。',
    inputs: { ember_root: 2, crystal_shard: 1 },
    sellPrice: 34,
    unlockChapter: 1,
    atkBonus: 4,
  },
  {
    id: 'focus_tonic',
    name: '凝神汤',
    desc: '让手稳、眼明，工坊与战场都用得上。',
    inputs: { moon_dew: 1, shadow_petal: 1, silver_moss: 1 },
    sellPrice: 40,
    unlockChapter: 2,
    atkBonus: 2,
    defBonus: 2,
  },
  {
    id: 'ward_charm',
    name: '护符铃',
    desc: '挂在腰间的小铃，能挡下一记凶狠的爪击。',
    inputs: { iron_spore: 1, silver_moss: 2, moon_dew: 1 },
    sellPrice: 55,
    unlockChapter: 2,
    defBonus: 5,
  },
  {
    id: 'starlight_ink',
    name: '星光墨',
    desc: '主线关键：写给镇长的安抚契约。',
    inputs: { star_resin: 1, abyss_ink: 1, moon_dew: 2 },
    sellPrice: 70,
    unlockChapter: 3,
    storyFlag: 'starlight_ink',
  },
  {
    id: 'moon_lantern',
    name: '月灯',
    desc: '照亮深层雾廊的工坊招牌灯。',
    inputs: { star_resin: 2, crystal_shard: 2, silver_moss: 1 },
    sellPrice: 90,
    unlockChapter: 3,
    heal: 10,
    defBonus: 3,
    storyFlag: 'moon_lantern',
  },
  {
    id: 'phoenix_elixir',
    name: '凤烬灵药',
    desc: '濒死也能拉回一口气的传说药剂。',
    inputs: { phoenix_ash: 1, moon_dew: 3, ember_root: 2 },
    sellPrice: 140,
    unlockChapter: 4,
    heal: 40,
    storyFlag: 'phoenix_elixir',
  },
  {
    id: 'dream_key',
    name: '梦丝钥',
    desc: '打开雾境最深处门扉的钥匙。',
    inputs: { dream_silk: 1, abyss_ink: 2, star_resin: 1, shadow_petal: 2 },
    sellPrice: 180,
    unlockChapter: 4,
    storyFlag: 'dream_key',
  },
];

export const ENEMIES: EnemyDef[] = [
  {
    id: 'spore_mite',
    name: '孢螨',
    hp: 22,
    atk: 5,
    def: 1,
    loot: { moon_dew: [1, 2], ember_root: [0, 1] },
    gold: [4, 9],
    minFloor: 1,
  },
  {
    id: 'ash_wolf',
    name: '灰烬狼',
    hp: 34,
    atk: 8,
    def: 2,
    loot: { ember_root: [1, 2], silver_moss: [0, 1] },
    gold: [8, 14],
    minFloor: 1,
  },
  {
    id: 'mirror_imp',
    name: '镜小鬼',
    hp: 28,
    atk: 9,
    def: 1,
    loot: { crystal_shard: [1, 2], moon_dew: [0, 1] },
    gold: [10, 16],
    minFloor: 2,
  },
  {
    id: 'moss_golem',
    name: '苔傀',
    hp: 48,
    atk: 10,
    def: 5,
    loot: { silver_moss: [1, 3], iron_spore: [0, 1] },
    gold: [14, 22],
    minFloor: 3,
  },
  {
    id: 'veil_wraith',
    name: '纱影',
    hp: 42,
    atk: 13,
    def: 3,
    loot: { shadow_petal: [1, 2], abyss_ink: [0, 1], star_resin: [0, 1] },
    gold: [18, 28],
    minFloor: 4,
  },
  {
    id: 'forge_guardian',
    name: '炉心守卫',
    hp: 70,
    atk: 15,
    def: 6,
    loot: {
      phoenix_ash: [0, 1],
      dream_silk: [0, 1],
      star_resin: [1, 2],
      iron_spore: [1, 2],
    },
    gold: [30, 48],
    minFloor: 6,
  },
];

export const CHAPTERS: ChapterDef[] = [
  {
    id: 1,
    title: '重新点亮炉火',
    summary: '你继承了雾镇边缘的旧炼金铺。镇民需要疗伤软膏，也需要有人下地牢取料。',
    goal: '炼成 1 份「愈伤软膏」，并至少深入地牢第 2 层。',
    requireCraft: 'heal_salve',
    requireFloor: 2,
    rewardGold: 40,
    rewardMaterials: { moon_dew: 2, ember_root: 1 },
  },
  {
    id: 2,
    title: '镇口的不安',
    summary: '灰烬狼开始靠近工坊后门。镇长拜托你做出能壮胆的药剂与护符。',
    goal: '炼成「烬火饮」与「护符铃」，并抵达地牢第 3 层。',
    requireCraft: 'ward_charm',
    requireFloor: 3,
    rewardGold: 70,
    rewardMaterials: { crystal_shard: 1, silver_moss: 2 },
  },
  {
    id: 3,
    title: '契约与灯火',
    summary: '雾气越来越浓。只有星光墨写成的契约，再加上月灯，才能稳住镇子的边界。',
    goal: '炼成「星光墨」与「月灯」，并抵达地牢第 5 层。',
    requireCraft: 'moon_lantern',
    requireFloor: 5,
    rewardGold: 120,
    rewardMaterials: { star_resin: 1, abyss_ink: 1 },
  },
  {
    id: 4,
    title: '雾境之门',
    summary: '深层传来古老炉心的心跳。用凤烬灵药保住命，再用梦丝钥打开最后的门。',
    goal: '炼成「梦丝钥」，并击败第 6 层的炉心守卫。',
    requireCraft: 'dream_key',
    requireFloor: 6,
    rewardGold: 200,
    rewardMaterials: { phoenix_ash: 1, dream_silk: 1 },
  },
];

export const RARITY_LABEL = ['', '普通', '少见', '珍稀', '传说'] as const;

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'cauldron',
    name: '炼金炉',
    blurb: '炉火越稳，成品卖得越贵。',
    levels: [
      { cost: 35, label: '铜炉', desc: '成品售价 +15%' },
      { cost: 70, label: '青铜炉', desc: '成品售价 +30%' },
      { cost: 120, label: '星纹炉', desc: '成品售价 +50%' },
    ],
  },
  {
    id: 'anvil',
    name: '锻材砧',
    blurb: '锤打护具与刃器的底座，永久提高攻击。',
    levels: [
      { cost: 40, label: '粗砧', desc: '永久攻击 +2' },
      { cost: 80, label: '钢砧', desc: '永久攻击 +4' },
      { cost: 130, label: '雾钢砧', desc: '永久攻击 +7' },
    ],
  },
  {
    id: 'ward',
    name: '护符架',
    blurb: '挂满铃铛与符纸，永久提高防御。',
    levels: [
      { cost: 40, label: '木架', desc: '永久防御 +1' },
      { cost: 75, label: '铁架', desc: '永久防御 +3' },
      { cost: 125, label: '月纹架', desc: '永久防御 +5' },
    ],
  },
  {
    id: 'hearth',
    name: '炉边卧榻',
    blurb: '睡得更安稳，生命上限提高。',
    levels: [
      { cost: 45, label: '薄褥', desc: '生命上限 +12' },
      { cost: 90, label: '厚毯', desc: '生命上限 +24' },
      { cost: 140, label: '暖炉床', desc: '生命上限 +40' },
    ],
  },
];

export const RELICS: RelicDef[] = [
  {
    id: 'loot_magnet',
    name: '拾穗指环',
    desc: '本趟采集与战利品素材数量 +1。',
  },
  {
    id: 'iron_skin',
    name: '铁苔披风',
    desc: '本趟防御 +3。',
  },
  {
    id: 'keen_edge',
    name: '碎晶刃油',
    desc: '本趟攻击 +3。',
  },
  {
    id: 'second_wind',
    name: '回息符',
    desc: '本趟每次探索结束回复 3 生命。',
  },
];

export const SELL_BONUS = [0, 0.15, 0.3, 0.5];
export const ATK_BONUS = [0, 2, 4, 7];
export const DEF_BONUS = [0, 1, 3, 5];
export const HP_BONUS = [0, 12, 24, 40];
