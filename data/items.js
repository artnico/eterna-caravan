/**
 * 装備9スロット・ベース装備・クレスト・ランダムオプション・素材のマスターデータ
 */

export const EQUIP_SLOTS = [
  { id: "main_weapon", label: "メイン武器", group: "weapon" },
  { id: "sub_weapon", label: "サブ武器 / 盾", group: "weapon" },
  { id: "head", label: "頭", group: "armor" },
  { id: "body", label: "胴", group: "armor" },
  { id: "arms", label: "腕", group: "armor" },
  { id: "legs", label: "脚", group: "armor" },
  { id: "accessory_a", label: "装飾品A", group: "accessory" },
  { id: "accessory_b", label: "装飾品B", group: "accessory" },
  { id: "crest", label: "クレスト（紋章）", group: "crest" }
];

export const RARITY_META = {
  common: { order: 0, label: "コモン", priceMult: 1.0, statMult: 1.0 },
  magic: { order: 1, label: "マジック", priceMult: 1.8, statMult: 1.15 },
  rare: { order: 2, label: "レア", priceMult: 3.0, statMult: 1.3 },
  epic: { order: 3, label: "エピック", priceMult: 5.0, statMult: 1.5 },
  legendary: { order: 4, label: "レジェンダリー", priceMult: 9.0, statMult: 1.8 }
};

/**
 * レアリティ抽選の基本ウェイトと「レア度UP（rarity_up_pct）」によるスケーリング係数
 * 装備OP・熟練度・狩場補正などの合算値によって上位レアの重みが上昇する
 */
export const RARITY_BASE_WEIGHTS = {
  common: { weight: 740, bonusScale: 0 },
  magic: { weight: 200, bonusScale: 0.01 },
  rare: { weight: 50, bonusScale: 0.015 },
  epic: { weight: 9, bonusScale: 0.02 },
  legendary: { weight: 1, bonusScale: 0.025 }
};

export const MODIFIER_LABELS = {
  hp_pct: "最大HP",
  atk_pct: "物理攻撃",
  def_pct: "物理防御",
  matk_pct: "魔法攻撃",
  spd_pct: "行動速度",
  crit_rate_pct: "会心率",
  crit_dmg_pct: "会心ダメージ",
  drop_rate_pct: "ドロップ率",
  rarity_up_pct: "レア度UP",
  follow_up_pct: "追撃発生率",
  on_kill_heal_pct: "討伐時回復",
  fire_dmg_pct: "火属性与ダメ",
  thunder_dmg_pct: "雷属性与ダメ",
  wind_dmg_pct: "風属性与ダメ"
};

export const BASE_ITEMS = [
  {
    id: "sword_apprentice",
    name: "見習いの鉄剣",
    slot: "main_weapon",
    weapon_type: "sword",
    sub_category: "剣",
    base_price: 18,
    base_stats: { ATK: 6, SPD: 1 },
    tags: ["weapon:sword"],
    description: "ギルドで支給される扱いやすい鉄剣。"
  },
  {
    id: "sword_knight",
    name: "騎士団の長剣",
    slot: "main_weapon",
    weapon_type: "sword",
    sub_category: "剣",
    base_price: 42,
    base_stats: { ATK: 11, DEF: 2, SPD: 2 },
    tags: ["weapon:sword"],
    description: "アルカディア騎士団が制式採用するバランスの良い長剣。"
  },
  {
    id: "dagger_scout",
    name: "斥候の短剣",
    slot: "main_weapon",
    weapon_type: "dagger",
    sub_category: "短剣",
    base_price: 28,
    base_stats: { ATK: 7, SPD: 5, TEC: 4 },
    tags: ["weapon:dagger"],
    description: "取り回しに優れ、手数と急所攻撃を支える軽量短剣。"
  },
  {
    id: "staff_oak",
    name: "樫の魔導杖",
    slot: "main_weapon",
    weapon_type: "staff",
    sub_category: "杖",
    base_price: 28,
    base_stats: { MATK: 9, MP: 8 },
    tags: ["weapon:staff"],
    description: "魔力伝導に優れた樫の木から削り出された魔術師用の杖。"
  },
  {
    id: "staff_coral",
    name: "珊瑚の水魔杖",
    slot: "main_weapon",
    weapon_type: "staff",
    sub_category: "杖",
    base_price: 72,
    base_stats: { MATK: 15, MP: 12, MDEF: 4 },
    grant_skill_id: "skill_tidal_surge",
    tags: ["weapon:staff"],
    description: "水属性スキル『タイダルサージ』を宿した海洋魔導杖。"
  },
  {
    id: "shield_buckler",
    name: "旅人のバックラー",
    slot: "sub_weapon",
    sub_category: "盾",
    base_price: 22,
    base_stats: { DEF: 4, HP: 10 },
    tags: [],
    description: "携帯しやすい小型の円盾。"
  },
  {
    id: "shield_knight",
    name: "騎士団の鉄盾",
    slot: "sub_weapon",
    sub_category: "盾",
    base_price: 45,
    base_stats: { DEF: 8, HP: 22, MDEF: 3 },
    tags: [],
    description: "堅牢な造りで攻撃を受け止める騎士用の盾。"
  },
  {
    id: "armor_traveler",
    name: "旅人の革鎧",
    slot: "body",
    sub_category: "軽鎧",
    base_price: 20,
    base_stats: { HP: 15, DEF: 5 },
    tags: [],
    description: "長旅向けに軽く仕立てられた丈夫な革鎧。"
  },
  {
    id: "armor_chain",
    name: "鎖帷子",
    slot: "body",
    sub_category: "重鎧",
    base_price: 44,
    base_stats: { HP: 28, DEF: 9, MDEF: 2 },
    tags: [],
    description: "金属環を編み込んだ実戦向けの防具。"
  },
  {
    id: "robe_apprentice",
    name: "見習いのローブ",
    slot: "body",
    sub_category: "ローブ",
    base_price: 24,
    base_stats: { MP: 12, MATK: 4, MDEF: 6 },
    tags: [],
    description: "魔力を保護し魔法攻撃を補助する布製の法衣。"
  },
  {
    id: "ring_copper",
    name: "銅の指輪",
    slot: "accessory_a",
    sub_category: "指輪",
    base_price: 25,
    base_stats: { ATK: 3, MATK: 3, TEC: 2 },
    tags: [],
    description: "魔導の刻印が淡く施された汎用アクセサリー。"
  },
  {
    id: "amulet_breeze",
    name: "緑風のアミュレット",
    slot: "accessory_b",
    sub_category: "護符",
    base_price: 36,
    base_stats: { SPD: 4, HP: 12, MDEF: 3 },
    tags: [],
    description: "街道のそよ風を封じたお守り。"
  },
  {
    id: "sword_lightning_rod",
    name: "ベルーガの避雷針剣",
    slot: "main_weapon",
    weapon_type: "sword",
    sub_category: "剣",
    base_price: 78,
    base_stats: { ATK: 17, SPD: 4 },
    modifiers: { thunder_dmg_pct: 12 },
    tags: ["weapon:sword"],
    description: "嵐の海の避雷針技術を鍛え込んだ群島連合ベルーガの銘剣。"
  },
  {
    id: "armor_beluga_scale",
    name: "深海獣の鱗鎧",
    slot: "body",
    sub_category: "重鎧",
    base_price: 82,
    base_stats: { HP: 46, DEF: 15, MDEF: 8 },
    tags: [],
    description: "深海の巨獣の蒼鱗を継ぎ合わせた、水と雷に強い重厚な鎧。"
  }
];

export const CRESTS = [
  {
    id: "crest_green_wind",
    name: "緑風の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "rare",
    region_origin: "arcadia",
    base_price: 90,
    base_stats: { ATK: 4, MATK: 4, SPD: 5 },
    modifiers: { wind_dmg_pct: 12 },
    grant_skill_id: "skill_wind_crest_gust",
    unique_effect: {
      id: "wind_crest_blessing",
      description: "風属性スキル『緑風の旋風』を使用可能にする"
    }
  },
  {
    id: "crest_aqua_drop",
    name: "滴の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "magic",
    region_origin: "arcadia",
    base_price: 55,
    base_stats: { MATK: 4, MP: 6, SPD: 2 },
    modifiers: {},
    grant_skill_id: "skill_aqua_shot",
    unique_effect: {
      id: "aqua_drop_blessing",
      description: "水属性スキル『アクアショット（浸水付与）』を使用可能にする"
    }
  },
  {
    id: "crest_ancient_knight",
    name: "古騎士の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "legendary",
    region_origin: "arcadia",
    base_price: 180,
    base_stats: { HP: 35, ATK: 10, DEF: 8 },
    modifiers: { crit_rate_pct: 8, follow_up_pct: 10, rarity_up_pct: 15 },
    grant_skill_id: null,
    unique_effect: {
      id: "ancient_knight_vow",
      description: "会心率+8%・追撃発生率+10%・レア度UP+15%を付与する古代騎士の誓印"
    }
  },
  {
    id: "crest_beluga_tide",
    name: "潮騒の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "rare",
    region_origin: "beluga",
    base_price: 110,
    base_stats: { MATK: 8, SPD: 6, TEC: 5 },
    modifiers: { thunder_dmg_pct: 15, follow_up_pct: 8 },
    grant_skill_id: "skill_tidal_surge",
    unique_effect: {
      id: "beluga_tide_blessing",
      description: "水技『タイダルサージ』付与・雷属性与ダメ+15%・追撃+8%"
    }
  }
];

export const AFFIXES = [
  {
    id: "prefix_blazing",
    type: "prefix",
    name: "業火の",
    weight_by_region: { zahar: 2.5, gearheim: 1.5, default: 1.0 },
    flat_stats: { ATK: [2, 5] },
    modifiers: { fire_dmg_pct: [12, 24] }
  },
  {
    id: "prefix_gale",
    type: "prefix",
    name: "疾風の",
    weight_by_region: { arcadia: 1.8, default: 1.0 },
    flat_stats: { SPD: [3, 8], TEC: [2, 5] },
    modifiers: { wind_dmg_pct: [8, 16] }
  },
  {
    id: "prefix_heavy",
    type: "prefix",
    name: "重厚な",
    weight_by_region: { arcadia: 1.6, nornheim: 2.0, default: 1.0 },
    flat_stats: { HP: [12, 28], DEF: [3, 7] },
    modifiers: {}
  },
  {
    id: "prefix_sage",
    type: "prefix",
    name: "賢者の",
    weight_by_region: { default: 1.0 },
    flat_stats: { MATK: [3, 8], MP: [5, 12] },
    modifiers: { matk_pct: [5, 12] }
  },
  {
    id: "prefix_sharp",
    type: "prefix",
    name: "鋭利な",
    weight_by_region: { arcadia: 1.8, default: 1.0 },
    flat_stats: { ATK: [3, 7], TEC: [2, 5] },
    modifiers: { crit_rate_pct: [3, 7] }
  },
  {
    id: "prefix_thunder",
    type: "prefix",
    name: "雷鳴の",
    weight_by_region: { beluga: 1.8, gearheim: 1.6, default: 1.0 },
    flat_stats: { MATK: [2, 6], SPD: [2, 4] },
    modifiers: { thunder_dmg_pct: [12, 22] }
  },
  {
    id: "suffix_plunderer",
    type: "suffix",
    name: "の略奪者",
    weight_by_region: { beluga: 2.0, default: 1.0 },
    flat_stats: {},
    modifiers: { drop_rate_pct: [6, 14], on_kill_heal_pct: [3, 6] }
  },
  {
    id: "suffix_combo",
    type: "suffix",
    name: "の連撃手",
    weight_by_region: { beluga: 1.8, default: 1.0 },
    flat_stats: { SPD: [2, 5] },
    modifiers: { follow_up_pct: [10, 18] }
  },
  {
    id: "suffix_guardian",
    type: "suffix",
    name: "の守護者",
    weight_by_region: { arcadia: 1.7, default: 1.0 },
    flat_stats: { DEF: [3, 6], MDEF: [2, 5] },
    modifiers: { hp_pct: [5, 12] }
  },
  {
    id: "suffix_artisan",
    type: "suffix",
    name: "の技巧師",
    weight_by_region: { default: 1.0 },
    flat_stats: { TEC: [3, 8] },
    modifiers: { crit_dmg_pct: [10, 22] }
  },
  {
    id: "suffix_circuit",
    type: "suffix",
    name: "の魔導回路",
    weight_by_region: { gearheim: 2.0, default: 1.0 },
    flat_stats: { MP: [4, 10], MATK: [2, 5] },
    modifiers: { matk_pct: [5, 10] }
  },
  {
    id: "suffix_seeker",
    type: "suffix",
    name: "の探求者",
    weight_by_region: { arcadia: 1.5, default: 1.0 },
    flat_stats: { HP: [8, 16] },
    modifiers: { drop_rate_pct: [4, 10], rarity_up_pct: [5, 12], crit_rate_pct: [2, 5] }
  }
];

export const MATERIALS = [
  {
    id: "mat_slime_gel",
    name: "スライムゼリー",
    description: "練成やポーション調合の基礎素材となる弾力ある魔素の塊。"
  },
  {
    id: "mat_wind_feather",
    name: "風精の欠片",
    description: "風の魔力を帯びた微細な結晶。軽装や魔導具の素材になる。"
  },
  {
    id: "mat_ancient_shard",
    name: "古代遺跡の魔導片",
    description: "アルカディア各地の遺跡から流れ出た古い魔導の欠片。"
  },
  {
    id: "mat_beluga_scale",
    name: "深海獣の蒼鱗",
    description: "ベルーガ近海に生息する深海モンスターの硬質な鱗。"
  },
  {
    id: "mat_beluga_pearl",
    name: "ベルーガの真珠",
    description: "群島連合ベルーガの特産品。遠方の国で高値で取引される美しい真珠。"
  }
];

/**
 * ベース装備またはクレストの定義を取得する
 * @param {string} itemId
 * @returns {object|undefined}
 */
export function getItemById(itemId) {
  return (
    BASE_ITEMS.find((item) => item.id === itemId) ||
    CRESTS.find((crest) => crest.id === itemId)
  );
}

/**
 * 素材IDから素材データを取得する
 * @param {string} materialId
 * @returns {object|undefined}
 */
export function getMaterialById(materialId) {
  return MATERIALS.find((mat) => mat.id === materialId);
}

/**
 * アフィックスIDから定義を取得する
 * @param {string} affixId
 * @returns {object|undefined}
 */
export function getAffixById(affixId) {
  return AFFIXES.find((affix) => affix.id === affixId);
}
