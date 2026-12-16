/**
 * 行動タグ連動熟練度（マスタリー：全27種）のマスターデータ
 * stat_per_rank が空（{}）の熟練度は基礎ステを上げず専用パッシブ効果のみを伸ばす
 */

export const MASTERY_PASSIVE_META = {
  drop_rate_pct: { label: "ドロップ率", unit: "%", sign: "+" },
  rarity_up_pct: { label: "レア度UP", unit: "%", sign: "+" },
  rare_material_rate: { label: "レア素材率", unit: "%", sign: "+" },
  hidden_spot_rate: { label: "隠し発見率", unit: "%", sign: "+" },
  mp_cost_cut_pct: { label: "MP消費軽減", unit: "%", sign: "-" },
  heal_power_pct: { label: "回復力", unit: "%", sign: "+" },
  init_ct_pct: { label: "開幕CT", unit: "%", sign: "+" },
  dmg_cut_pct: { label: "被ダメ軽減", unit: "%", sign: "-" },
  status_resist_pct: { label: "異常耐性", unit: "%", sign: "+" },
  defend_mp_flat: { label: "防御MP回復", unit: "", sign: "+" },
  reaction_dmg_pct: { label: "連携倍率", unit: "%", sign: "+" },
  status_chance_pct: { label: "異常付与率", unit: "%", sign: "+" },
  smith_discount_pct: { label: "鍛冶・再鍛費用", unit: "%", sign: "-" },
  overtune_break_cut_pct: { label: "OT破損率", unit: "%", sign: "-" },
  chain_continue_pct: { label: "連鎖継続率", unit: "%", sign: "+" },
  dungeon_potion_bonus: { label: "初期ポーション", unit: "個", sign: "+" },
  defeat_exp_pct: { label: "敗戦EXP", unit: "%", sign: "+" },
  low_hp_dmg_cut_pct: { label: "瀕死被ダメ軽減", unit: "%", sign: "-" }
};

/**
 * 熟練度ランクに応じたパッシブ効果の現在値（上限あり）を算出する
 * @param {object} masteryDef
 * @param {string} key
 * @param {number} rank
 * @returns {number}
 */
export function computeMasteryPassiveValue(masteryDef, key, rank) {
  const perRank = masteryDef?.passive_bonus_per_rank?.[key] || 0;
  const raw = perRank * (rank || 0);
  const cap = masteryDef?.passive_caps?.[key];
  const clamped = cap !== undefined ? Math.min(cap, raw) : raw;
  if (key === "defend_mp_flat" || key === "dungeon_potion_bonus") {
    return Math.floor(clamped);
  }
  return Math.round(clamped * 10) / 10;
}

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
  {
    id: "staff_wand_arts",
    name: "杖・魔導具術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: [],
    trigger_tags_any: ["weapon:staff", "weapon:wand", "weapon:mace"],
    stat_per_rank: { MATK: 1, MP: 2 },
    passive_bonus_per_rank: { mp_cost_cut_pct: 1, heal_power_pct: 1.5, init_ct_pct: 1 },
    passive_caps: { mp_cost_cut_pct: 20, heal_power_pct: 35, init_ct_pct: 20 },
    description: "杖・ワンド・メイスを装備した行動で成長。MATKとMPを永続強化しつつ、MP消費軽減・回復力・開幕CTを高める。"
  },
  {
    id: "guard_evasion_arts",
    name: "防御・見切り術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: [],
    trigger_tags_any: ["action:support", "action:guard", "action:damaged", "action:counter"],
    stat_per_rank: { DEF: 1, MDEF: 1 },
    passive_bonus_per_rank: { dmg_cut_pct: 0.6, status_resist_pct: 1.5, defend_mp_flat: 0.4 },
    passive_caps: { dmg_cut_pct: 15, status_resist_pct: 30, defend_mp_flat: 8 },
    description: "防御・支援スキル・被弾・反撃で成長。DEFとMDEFを永続強化しつつ、被ダメ軽減・異常耐性・防御MP回復を高める。"
  },
  {
    id: "tactics_combo_arts",
    name: "連携・戦術学",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: [],
    trigger_tags_any: ["action:reaction", "action:break"],
    stat_per_rank: {},
    passive_bonus_per_rank: { reaction_dmg_pct: 1.5, status_chance_pct: 0.8 },
    passive_caps: { reaction_dmg_pct: 35, status_chance_pct: 18 },
    description: "属性・状態異常連携の起爆やボス大技ブレイクで成長。連携ダメージ倍率と状態異常付与率を底上げする。"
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
  },
  {
    id: "smithing_alchemy",
    name: "鍛冶・錬成学",
    category: "adventure",
    unlock_conditions: null,
    trigger_tags_all: [],
    trigger_tags_any: ["adventure:smith", "adventure:craft"],
    stat_per_rank: {},
    passive_bonus_per_rank: { smith_discount_pct: 1.0, overtune_break_cut_pct: 0.5 },
    passive_caps: { smith_discount_pct: 25, overtune_break_cut_pct: 15 },
    description: "装備強化・オーバーチューン・リフォージ・欠片刻印・ご当地クラフトで成長。工房費用割引とOT破損率軽減を得る。"
  },
  {
    id: "expedition_lore",
    name: "探索・踏破学",
    category: "adventure",
    unlock_conditions: null,
    trigger_tags_all: [],
    trigger_tags_any: ["adventure:explore", "adventure:dungeon"],
    stat_per_rank: {},
    passive_bonus_per_rank: { hidden_spot_rate: 0.4, chain_continue_pct: 0.5, dungeon_potion_bonus: 0.25 },
    passive_caps: { hidden_spot_rate: 10, chain_continue_pct: 10, dungeon_potion_bonus: 3 },
    description: "道中探索・ダンジョン踏破・泉や仕掛け扉で成長。隠し発見率・連鎖継続率・ダンジョン初期ポーション数を底上げする。"
  },
  {
    id: "indomitable_spirit",
    name: "不屈・逆境学",
    category: "adventure",
    unlock_conditions: null,
    trigger_tags_all: [],
    trigger_tags_any: ["action:defeat", "action:trap_hit", "action:low_hp"],
    stat_per_rank: {},
    passive_bonus_per_rank: { defeat_exp_pct: 4, low_hp_dmg_cut_pct: 1.0 },
    passive_caps: { defeat_exp_pct: 80, low_hp_dmg_cut_pct: 20 },
    description: "敗北・罠被弾・瀕死時の行動で成長。敗戦時の獲得EXPと、HP35%以下での被ダメージ軽減率を高める。"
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
