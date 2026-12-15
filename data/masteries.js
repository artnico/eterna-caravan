/**
 * 行動タグ連動熟練度（マスタリー：全21種）のマスターデータ
 */

export const MASTERIES = [
  // === 戦闘（武器・魔法）：12種 ===
  {
    id: "swordsmanship",
    name: "剣・斧術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: [],
    trigger_tags_any: ["weapon:sword", "weapon:greatsword", "weapon:axe"],
    stat_per_rank: { ATK: 1, HP: 2 },
    description: "剣・大剣・斧での攻撃や斬撃技で成長。ATKとHPを少しずつ永続強化する。"
  },
  {
    id: "shield_arts",
    name: "盾術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: ["weapon:shield"],
    trigger_tags_any: [],
    stat_per_rank: { DEF: 1, HP: 3 },
    description: "盾を装備した行動や盾技で成長。DEFとHPを少しずつ永続強化する。"
  },
  {
    id: "dagger_arts",
    name: "短剣・体術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: ["weapon:dagger"],
    trigger_tags_any: [],
    stat_per_rank: { SPD: 1, TEC: 1 },
    description: "短剣での攻撃で成長。行動速度と器用を少しずつ永続強化する。"
  },
  {
    id: "spear_arts",
    name: "槍術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: ["weapon:spear"],
    trigger_tags_any: [],
    stat_per_rank: { ATK: 1, SPD: 1 },
    description: "槍を装備した攻撃や突撃技で成長。ATKとSPDを少しずつ永続強化する。"
  },
  {
    id: "ranged_gun_arts",
    name: "弓・魔導銃術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: [],
    trigger_tags_any: ["weapon:bow", "weapon:gun"],
    stat_per_rank: { ATK: 1, TEC: 1 },
    description: "弓や魔導銃による射撃行動で成長。ATKとTECを少しずつ永続強化する。"
  },
  {
    id: "fire_magic",
    name: "火炎魔法",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: ["element:fire"],
    trigger_tags_any: ["action:magic", "action:spellblade", "action:ranged"],
    stat_per_rank: { MATK: 1, MP: 2 },
    description: "火属性スキル・魔法で成長。MATKとMPを少しずつ永続強化する。"
  },
  {
    id: "thunder_magic",
    name: "雷鳴魔法",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: ["element:thunder"],
    trigger_tags_any: ["action:magic", "action:spellblade", "action:ranged"],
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
    id: "earth_magic",
    name: "大地・重力魔法",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: ["element:earth"],
    trigger_tags_any: [],
    stat_per_rank: { DEF: 1, MATK: 1 },
    description: "土属性スキルで成長。DEFとMATKを少しずつ永続強化する。"
  },
  {
    id: "holy_healing",
    name: "神聖・治癒術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: [],
    trigger_tags_any: ["element:holy", "action:heal"],
    stat_per_rank: { MDEF: 1, MP: 2 },
    description: "聖属性スキルや回復行動で成長。MDEFとMPを少しずつ永続強化する。"
  },
  {
    id: "dark_curse",
    name: "呪詛・暗黒術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: [],
    trigger_tags_any: ["element:dark", "action:curse"],
    stat_per_rank: { MATK: 1, TEC: 1 },
    description: "闇属性スキルや呪詛行動で成長。MATKとTECを少しずつ永続強化する。"
  },

  // === 上位・複合：4種（自動派生） ===
  {
    id: "magic_swordsmanship",
    name: "魔法剣術",
    category: "hybrid",
    unlock_conditions: {
      masteries: { swordsmanship: 5, fire_magic: 5 }
    },
    trigger_tags_all: [],
    trigger_tags_any: ["action:spellblade", "weapon:sword", "element:fire", "element:thunder"],
    stat_per_rank: { ATK: 1, MATK: 1, MP: 2 },
    description: "剣・斧術と火炎魔法がRank5で自動解放。剣技や火・雷属性、属性剣技でさらに成長する。"
  },
  {
    id: "magma_burst_arts",
    name: "爆裂・熔岩術",
    category: "hybrid",
    unlock_conditions: {
      masteries: { fire_magic: 8, earth_magic: 8 }
    },
    trigger_tags_all: [],
    trigger_tags_any: ["element:fire", "element:earth"],
    stat_per_rank: { ATK: 1, MATK: 1, DEF: 1 },
    description: "火炎魔法と大地・重力魔法がRank8で自動解放。火・土属性行動でさらに成長する。"
  },
  {
    id: "storm_thunder_arts",
    name: "嵐雷術",
    category: "hybrid",
    unlock_conditions: {
      masteries: { wind_magic: 8, thunder_magic: 8 }
    },
    trigger_tags_all: [],
    trigger_tags_any: ["element:wind", "element:thunder"],
    stat_per_rank: { MATK: 1, SPD: 2 },
    description: "疾風術と雷鳴魔法がRank8で自動解放。風・雷属性行動でSPDを大きく伸ばす。"
  },
  {
    id: "heavy_artillery_arts",
    name: "重装砲撃術",
    category: "hybrid",
    unlock_conditions: {
      masteries: { shield_arts: 6, ranged_gun_arts: 6 }
    },
    trigger_tags_all: [],
    trigger_tags_any: ["weapon:gun", "weapon:shield"],
    stat_per_rank: { ATK: 1, DEF: 1, HP: 3 },
    description: "盾術と弓・魔導銃術がRank6で自動解放。重火器と盾を扱う攻防一体の砲撃術。"
  },

  // === 冒険・生活：5種 ===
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
    stat_per_rank: { TEC: 1, LUK: 1 },
    passive_bonus_per_rank: { drop_rate_pct: 0.5, rarity_up_pct: 2 },
    description: "マジック以上の装備獲得や売却で成長。器用・運・ドロップ率・レア装備出現率を底上げする。"
  },
  {
    id: "lockpick_trap",
    name: "開錠・罠解除",
    category: "adventure",
    unlock_conditions: null,
    trigger_tags_all: ["adventure:lockpick"],
    trigger_tags_any: [],
    stat_per_rank: { SPD: 1, LUK: 1 },
    passive_bonus_per_rank: { drop_rate_pct: 0.5 },
    description: "ダンジョンの宝箱解除などで成長。ドロップ率と運・速度を底上げする。"
  },
  {
    id: "alchemy_potion",
    name: "調合・ポーション学",
    category: "adventure",
    unlock_conditions: null,
    trigger_tags_all: ["adventure:potion"],
    trigger_tags_any: [],
    stat_per_rank: { HP: 2, MP: 2 },
    description: "ポーションや錬金回復スキルの使用で成長。HPとMPを底上げする。"
  },
  {
    id: "trade_negotiation",
    name: "交易・交渉術",
    category: "adventure",
    unlock_conditions: null,
    trigger_tags_all: ["adventure:trade"],
    trigger_tags_any: [],
    stat_per_rank: { TEC: 1, LUK: 1 },
    passive_bonus_per_rank: { rare_material_rate: 0.5 },
    description: "装備売却やギルド依頼達成で成長。レア素材獲得率と器用・運を底上げする。"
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
