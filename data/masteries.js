/**
 * 行動タグ連動熟練度（マスタリー）のマスターデータ
 */

export const MASTERIES = [
  {
    id: "swordsmanship",
    name: "剣術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: ["weapon:sword"],
    trigger_tags_any: [],
    stat_per_rank: { ATK: 1, HP: 2 },
    description: "剣での攻撃・剣技で成長。ATKとHPを少しずつ永続強化する。"
  },
  {
    id: "dagger_arts",
    name: "短剣・体術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: ["weapon:dagger"],
    trigger_tags_any: [],
    stat_per_rank: { SPD: 1, TEC: 1 },
    description: "短剣での攻撃で成長。行動速度と技巧を少しずつ永続強化する。"
  },
  {
    id: "fire_magic",
    name: "火炎魔法",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: ["element:fire"],
    trigger_tags_any: ["action:magic", "action:spellblade"],
    stat_per_rank: { MATK: 1, MP: 2 },
    description: "火属性スキル・魔法で成長。MATKとMPを少しずつ永続強化する。"
  },
  {
    id: "thunder_magic",
    name: "雷鳴魔法",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: ["element:thunder"],
    trigger_tags_any: ["action:magic", "action:spellblade"],
    stat_per_rank: { MATK: 1, SPD: 1, MP: 1 },
    description: "雷属性スキル・魔法で成長。MATKとSPD、MPを少しずつ永続強化する。"
  },
  {
    id: "water_ice_magic",
    name: "流水・氷結魔法",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: [],
    trigger_tags_any: ["element:water", "element:ice"],
    stat_per_rank: { MATK: 1, MDEF: 1, MP: 1 },
    description: "水・氷属性スキルで成長。MATKとMDEF、MPを少しずつ永続強化する。"
  },
  {
    id: "wind_magic",
    name: "疾風術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: ["element:wind"],
    trigger_tags_any: [],
    stat_per_rank: { SPD: 1, MATK: 1 },
    description: "風属性スキルで成長。SPDとMATKを少しずつ永続強化する。"
  },
  {
    id: "magic_swordsmanship",
    name: "魔法剣術",
    category: "hybrid",
    unlock_conditions: {
      masteries: { swordsmanship: 5, fire_magic: 5 }
    },
    trigger_tags_all: ["weapon:sword"],
    trigger_tags_any: ["element:fire", "element:ice", "element:thunder"],
    stat_per_rank: { ATK: 1, MATK: 1, MP: 2 },
    description: "剣術と火炎魔法がRank5に達すると自動解放。属性剣技や剣×魔法の行動で成長する。"
  },
  {
    id: "gathering_excavation",
    name: "採集・発掘学",
    category: "adventure",
    unlock_conditions: null,
    trigger_tags_all: ["adventure:gather"],
    trigger_tags_any: [],
    stat_per_rank: { HP: 1, TEC: 1 },
    passive_bonus_per_rank: { rare_material_rate: 1, hidden_spot_rate: 0.5 },
    description: "探索や素材入手で成長。隠し狩場やレア素材の発見率を底上げする。"
  },
  {
    id: "appraisal_treasure",
    name: "鑑定・トレハン学",
    category: "adventure",
    unlock_conditions: null,
    trigger_tags_all: ["adventure:appraise"],
    trigger_tags_any: [],
    stat_per_rank: { TEC: 1 },
    passive_bonus_per_rank: { drop_rate_pct: 0.5, rarity_up_pct: 2 },
    description: "マジック以上の装備獲得や売却で成長。ドロップ率とレア装備出現率を底上げする。"
  }
];

/**
 * 熟練度IDから熟練度データを取得する
 * @param {string} masteryId
 * @returns {object|undefined}
 */
export function getMasteryById(masteryId) {
  return MASTERIES.find((mastery) => mastery.id === masteryId);
}
