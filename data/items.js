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
  common: { weight: 815, bonusScale: 0 },
  magic: { weight: 135, bonusScale: 0.008 },
  rare: { weight: 40, bonusScale: 0.012 },
  epic: { weight: 9, bonusScale: 0.018 },
  legendary: { weight: 1, bonusScale: 0.025 }
};

/**
 * レアリティ別のアフィックス（接頭辞・接尾辞）付与個数確率（案C：確率付与型）
 * none: 銘なし / one: 接頭辞または接尾辞1つ / two: 接頭辞＋接尾辞2つ
 */
export const AFFIX_ROLL_RATES = {
  common: { none: 1.0, one: 0, two: 0 },
  magic: { none: 0.45, one: 0.55, two: 0 },
  rare: { none: 0.20, one: 0.55, two: 0.25 },
  epic: { none: 0, one: 0.45, two: 0.55 },
  legendary: { none: 0, one: 0.25, two: 0.75 }
};

/**
 * 無属性メイン武器の固有メリット設定（純火力・貫通・鍛冶強化伸び優遇）
 */
export const NON_ELEMENTAL_WEAPON_CONFIG = {
  pureDamageBonusPct: 10, // 無属性武器×無属性攻撃の純威力ボーナス（+10%）
  pureDefIgnorePct: 10,   // 無属性武器×無属性攻撃の追加防御貫通（+10%）
  enhanceGrowthMult: 1.2  // 無属性メイン武器の鍛冶強化伸び倍率（+20%）
};

/**
 * 武器種ごとの片手／両手区分
 * one_hand: 盾・魔導書・副短剣を装備可能
 * two_hand: 完全両手（サブ不可・高基礎ステ＆両手武器術対応）
 * two_hand_bow: 弓（矢筒のみ装備可能）
 * two_hand_gun: 魔導銃（弾倉のみ装備可能）
 */
export const WEAPON_HANDEDNESS_BY_TYPE = {
  sword: "one_hand",
  axe: "one_hand",
  dagger: "one_hand",
  wand: "one_hand",
  mace: "one_hand",
  greatsword: "two_hand",
  spear: "two_hand",
  staff: "two_hand",
  bow: "two_hand_bow",
  gun: "two_hand_gun"
};

/**
 * サブ武器5カテゴリのメタ定義・熟練度タグ・装備制限ラベル
 */
export const SUB_WEAPON_META = {
  shield: { label: "盾", tag: "weapon:shield", equipRuleLabel: "片手用" },
  grimoire: { label: "魔導書", tag: "sub:grimoire", equipRuleLabel: "片手用" },
  offhand_dagger: { label: "副短剣", tag: "sub:offhand_dagger", equipRuleLabel: "片手用" },
  quiver: { label: "矢筒", tag: "sub:quiver", equipRuleLabel: "弓専用" },
  magazine: { label: "弾倉", tag: "sub:magazine", equipRuleLabel: "銃専用" }
};

export const MODIFIER_LABELS = {
  hp_pct: "最大HP",
  atk_pct: "物理攻撃",
  def_pct: "物理防御",
  matk_pct: "魔法攻撃",
  spd_pct: "行動速度",
  luk_pct: "運",
  crit_rate_pct: "会心率",
  crit_dmg_pct: "会心ダメージ",
  status_chance_pct: "異常付与率",
  drop_rate_pct: "ドロップ率",
  rarity_up_pct: "レア度UP",
  follow_up_pct: "追撃発生率",
  assist_extra_hits: "援護追撃回数",
  cover_pct: "かばう率",
  thorns_pct: "棘反射",
  on_kill_heal_pct: "討伐時回復",
  reaction_dmg_pct: "連携ダメ強化",
  def_pen_pct: "防御貫通",
  lifesteal_pct: "吸血",
  lifesteal_cap_pct: "吸血上限",
  dmg_cut_pct: "被ダメ軽減",
  status_resist_pct: "状態異常耐性",
  mp_cost_cut_pct: "MP消費軽減",
  init_ct_pct: "開幕CT加速",
  hp_regen_pct: "行動時HP再生",
  mp_regen_flat: "行動時MP再生",
  counter_pct: "反撃率",
  chain_counter_pct: "連続反撃率",
  boss_dmg_pct: "ボス特効",
  heal_power_pct: "回復効果UP",
  exp_gain_pct: "獲得EXP UP",
  gold_gain_pct: "獲得G UP",
  fire_dmg_pct: "火属性与ダメ",
  thunder_dmg_pct: "雷属性与ダメ",
  wind_dmg_pct: "風属性与ダメ",
  water_dmg_pct: "水属性与ダメ",
  ice_dmg_pct: "氷属性与ダメ",
  earth_dmg_pct: "土属性与ダメ",
  holy_dmg_pct: "聖属性与ダメ",
  dark_dmg_pct: "闇属性与ダメ"
};

/**
 * ％ではなく固定値として表記するモディファイアキー集合
 */
export const FLAT_MODIFIER_KEYS = new Set(["mp_regen_flat", "assist_extra_hits"]);

/**
 * モディファイア数値を単位付き文字列へ整形する
 * @param {string} modKey
 * @param {number} value
 * @returns {string}
 */
export function formatModifierValue(modKey, value) {
  if (modKey === "assist_extra_hits") return `+${value}回`;
  return FLAT_MODIFIER_KEYS.has(modKey) ? `+${value}` : `+${value}%`;
}

/**
 * モディファイアの「名称+数値(単位)」文字列を返す
 * @param {string} modKey
 * @param {number} value
 * @returns {string}
 */
export function formatModifierLabelValue(modKey, value) {
  return `${MODIFIER_LABELS[modKey] || modKey}${formatModifierValue(modKey, value)}`;
}

/**
 * 強化値（+1〜+99）付きの装備名表示を返す
 * @param {object} item
 * @returns {string}
 */
export function formatEquipmentName(item) {
  if (!item) return "";
  const lv = item.enhanceLevel || 0;
  return lv > 0 ? `${item.name} +${lv}` : item.name;
}

/**
 * エピック・レジェンダリー装備向けの追加ランダムOPプール
 * [min, max] 範囲付きでデータ駆動抽選を行う
 */
export const EXTRA_OP_POOL = [
  { type: "stat", key: "HP", range: [12, 32], weight: 1.1 },
  { type: "stat", key: "ATK", range: [3, 8], weight: 1.0 },
  { type: "stat", key: "MATK", range: [3, 8], weight: 1.0 },
  { type: "stat", key: "SPD", range: [2, 6], weight: 0.9 },
  { type: "stat", key: "LUK", range: [3, 8], weight: 0.9 },
  { type: "mod", key: "crit_rate_pct", range: [2, 6], weight: 1.0 },
  { type: "mod", key: "crit_dmg_pct", range: [6, 16], weight: 1.0 },
  { type: "mod", key: "follow_up_pct", range: [4, 10], weight: 0.9 },
  { type: "mod", key: "status_chance_pct", range: [4, 10], weight: 0.9 },
  { type: "mod", key: "drop_rate_pct", range: [4, 10], weight: 0.9 },
  { type: "mod", key: "rarity_up_pct", range: [4, 12], weight: 0.8 },
  { type: "mod", key: "on_kill_heal_pct", range: [3, 7], weight: 0.9 },
  { type: "mod", key: "reaction_dmg_pct", range: [6, 16], weight: 1.0 },
  { type: "mod", key: "def_pen_pct", range: [4, 12], weight: 0.9 },
  { type: "mod", key: "lifesteal_pct", range: [3, 8], weight: 0.8 },
  { type: "mod", key: "lifesteal_cap_pct", range: [3, 7], weight: 0.65 },
  { type: "mod", key: "dmg_cut_pct", range: [3, 8], weight: 0.9 },
  { type: "mod", key: "status_resist_pct", range: [8, 18], weight: 0.9 },
  { type: "mod", key: "mp_cost_cut_pct", range: [5, 14], weight: 0.9 },
  { type: "mod", key: "init_ct_pct", range: [10, 25], weight: 0.8 },
  { type: "mod", key: "hp_regen_pct", range: [2, 5], weight: 0.8 },
  { type: "mod", key: "mp_regen_flat", range: [1, 3], weight: 0.7 },
  { type: "mod", key: "counter_pct", range: [6, 15], weight: 0.8 },
  { type: "mod", key: "chain_counter_pct", range: [12, 24], weight: 0.6 },
  { type: "mod", key: "cover_pct", range: [8, 16], weight: 0.7 },
  { type: "mod", key: "thorns_pct", range: [8, 16], weight: 0.7 },
  { type: "mod", key: "boss_dmg_pct", range: [6, 16], weight: 0.9 },
  { type: "mod", key: "heal_power_pct", range: [6, 16], weight: 0.8 },
  { type: "mod", key: "exp_gain_pct", range: [6, 15], weight: 0.9 },
  { type: "mod", key: "gold_gain_pct", range: [6, 15], weight: 0.9 }
];

export const BASE_ITEMS = [
  // === メイン武器：序盤（アルカディア〜ベルーガ） ===
  {
    id: "sword_apprentice",
    name: "見習いの鉄剣",
    slot: "main_weapon",
    weapon_type: "sword",
    sub_category: "剣",
    min_level: 1,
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
    min_level: 4,
    base_price: 42,
    base_stats: { ATK: 11, DEF: 2, SPD: 2 },
    tags: ["weapon:sword"],
    description: "アルカディア騎士団が制式採用するバランスの良い長剣。"
  },
  {
    id: "greatsword_iron",
    name: "鉄の大剣",
    slot: "main_weapon",
    weapon_type: "greatsword",
    sub_category: "大剣",
    min_level: 5,
    base_price: 48,
    base_stats: { ATK: 21, HP: 20 },
    tags: ["weapon:greatsword"],
    description: "ずっしりとした重みで敵の装甲を叩き割る両手大剣。"
  },
  {
    id: "axe_battle",
    name: "旅人の戦斧",
    slot: "main_weapon",
    weapon_type: "axe",
    sub_category: "斧",
    min_level: 3,
    base_price: 34,
    base_stats: { ATK: 12, HP: 8 },
    tags: ["weapon:axe"],
    description: "力強い一撃を叩き込める実践向けの片手戦斧。"
  },
  {
    id: "dagger_scout",
    name: "斥候の短剣",
    slot: "main_weapon",
    weapon_type: "dagger",
    sub_category: "短剣",
    min_level: 1,
    base_price: 28,
    base_stats: { ATK: 7, SPD: 5, TEC: 4 },
    tags: ["weapon:dagger"],
    description: "取り回しに優れ、手数と急所攻撃を支える軽量短剣。"
  },
  {
    id: "spear_iron",
    name: "騎士の鉄槍",
    slot: "main_weapon",
    weapon_type: "spear",
    sub_category: "槍",
    min_level: 5,
    base_price: 44,
    base_stats: { ATK: 17, SPD: 6, TEC: 4 },
    tags: ["weapon:spear"],
    description: "長いリーチと鋭い突きで敵を貫く長槍。"
  },
  {
    id: "bow_hunter",
    name: "狩人の短弓",
    slot: "main_weapon",
    weapon_type: "bow",
    sub_category: "弓",
    min_level: 2,
    base_price: 30,
    base_stats: { ATK: 9, SPD: 4, TEC: 5 },
    tags: ["weapon:bow"],
    description: "軽快に連射できる狩猟用の短弓。"
  },
  {
    id: "gun_apprentice",
    name: "見習いの魔導銃",
    slot: "main_weapon",
    weapon_type: "gun",
    sub_category: "魔導銃",
    min_level: 3,
    base_price: 36,
    base_stats: { ATK: 10, MATK: 4, TEC: 5 },
    tags: ["weapon:gun"],
    description: "魔石の火花で弾丸を撃ち出す入門用の魔導銃。"
  },
  {
    id: "staff_oak",
    name: "樫の魔導杖",
    slot: "main_weapon",
    weapon_type: "staff",
    sub_category: "杖",
    min_level: 1,
    base_price: 28,
    base_stats: { MATK: 13, MP: 14 },
    tags: ["weapon:staff"],
    description: "魔力伝導に優れた樫の木から削り出された魔術師用の杖。"
  },
  {
    id: "wand_arcane",
    name: "秘術の魔導ワンド",
    slot: "main_weapon",
    weapon_type: "wand",
    sub_category: "ワンド",
    min_level: 4,
    base_price: 40,
    base_stats: { MATK: 11, TEC: 4, SPD: 3 },
    tags: ["weapon:wand"],
    description: "状態異常や呪詛の詠唱に適した細身の短杖。"
  },
  {
    id: "mace_prayer",
    name: "祈りの戦鎚",
    slot: "main_weapon",
    weapon_type: "mace",
    sub_category: "メイス",
    min_level: 2,
    base_price: 32,
    base_stats: { ATK: 7, MATK: 8, MDEF: 4 },
    tags: ["weapon:mace"],
    description: "聖職者が護身と聖魔法の媒介に用いる白銀のメイス。"
  },

  // === メイン武器：中盤（ベルーガ〜ギアヘイム〜ザハール） ===
  {
    id: "sword_lightning_rod",
    name: "ベルーガの避雷針剣",
    element: "thunder",
    slot: "main_weapon",
    weapon_type: "sword",
    sub_category: "剣",
    min_level: 8,
    base_price: 78,
    base_stats: { ATK: 17, SPD: 4 },
    modifiers: { thunder_dmg_pct: 12 },
    tags: ["weapon:sword"],
    description: "嵐の海の避雷針技術を鍛え込んだ群島連合ベルーガの銘剣。"
  },
  {
    id: "staff_coral",
    name: "珊瑚の水魔杖",
    element: "water",
    slot: "main_weapon",
    weapon_type: "staff",
    sub_category: "杖",
    min_level: 8,
    base_price: 72,
    base_stats: { MATK: 21, MP: 18, MDEF: 7 },
    grant_skill_id: "skill_tidal_surge",
    tags: ["weapon:staff"],
    description: "水属性スキル『タイダルサージ』を宿した海洋魔導杖。"
  },
  {
    id: "gun_steam_rifle",
    name: "ギアヘイム式蒸気銃",
    element: "fire",
    slot: "main_weapon",
    weapon_type: "gun",
    sub_category: "魔導銃",
    min_level: 16,
    base_price: 125,
    base_stats: { ATK: 24, MATK: 10, TEC: 9 },
    modifiers: { fire_dmg_pct: 12 },
    tags: ["weapon:gun"],
    description: "高圧蒸気機関を内蔵した機工都市製の最新式ライフル。"
  },
  {
    id: "spear_steam_lance",
    name: "蒸気竜騎槍",
    element: "wind",
    slot: "main_weapon",
    weapon_type: "spear",
    sub_category: "槍",
    min_level: 18,
    base_price: 135,
    base_stats: { ATK: 39, SPD: 11, DEF: 7 },
    modifiers: { wind_dmg_pct: 12 },
    tags: ["weapon:spear"],
    description: "蒸気噴射で突きを加速させる竜騎兵向けの機工槍。"
  },
  {
    id: "axe_blazing",
    name: "業火の戦斧",
    element: "fire",
    slot: "main_weapon",
    weapon_type: "axe",
    sub_category: "斧",
    min_level: 20,
    base_price: 145,
    base_stats: { ATK: 34, HP: 28 },
    modifiers: { fire_dmg_pct: 15 },
    tags: ["weapon:axe"],
    description: "赤熱した刃で装甲ごと焼き斬る狂戦士用の大斧。"
  },
  {
    id: "sword_desert_scimitar",
    name: "砂塵の曲刀",
    element: "earth",
    slot: "main_weapon",
    weapon_type: "sword",
    sub_category: "剣",
    min_level: 26,
    base_price: 190,
    base_stats: { ATK: 36, SPD: 10, TEC: 6 },
    modifiers: { earth_dmg_pct: 15 },
    tags: ["weapon:sword"],
    description: "ザハールの名工が鍛えた軽量かつ鋭利な砂漠の曲刀。"
  },
  {
    id: "bow_desert_composite",
    name: "砂漠の複合弓",
    slot: "main_weapon",
    weapon_type: "bow",
    sub_category: "弓",
    min_level: 28,
    base_price: 200,
    base_stats: { ATK: 38, SPD: 12, TEC: 12 },
    modifiers: { crit_rate_pct: 8 },
    tags: ["weapon:bow"],
    description: "角と木を貼り合わせて高い張力と連射性を両立した強弓。"
  },
  {
    id: "mace_sun_scepter",
    name: "太陽王の聖杖鎚",
    element: "holy",
    slot: "main_weapon",
    weapon_type: "mace",
    sub_category: "メイス",
    min_level: 30,
    base_price: 220,
    base_stats: { ATK: 26, MATK: 34, MDEF: 12 },
    modifiers: { holy_dmg_pct: [14, 20], heal_power_pct: [10, 16] },
    tags: ["weapon:mace"],
    description: "ザハールの黄金宝飾を施した、治癒と聖光を強める聖鎚。"
  },
  {
    id: "wand_obsidian_curse",
    name: "黒曜の呪杖",
    element: "dark",
    slot: "main_weapon",
    weapon_type: "wand",
    sub_category: "ワンド",
    min_level: 30,
    base_price: 215,
    base_stats: { MATK: 38, TEC: 12, MP: 18 },
    modifiers: { dark_dmg_pct: 16 },
    tags: ["weapon:wand"],
    description: "闇の呪詛を凝縮して放つ黒曜石削り出しの魔導ワンド。"
  },

  // === メイン武器：終盤（ノルンヘイム〜エテルナ） ===
  {
    id: "greatsword_frost_dragon",
    name: "蒼氷竜の大剣",
    element: "ice",
    slot: "main_weapon",
    weapon_type: "greatsword",
    sub_category: "大剣",
    min_level: 38,
    base_price: 310,
    base_stats: { ATK: 80, MATK: 30, HP: 68 },
    modifiers: { ice_dmg_pct: 18 },
    tags: ["weapon:greatsword"],
    description: "古氷竜の牙を鍛え上げた、凍気を纏う巨剣。"
  },
  {
    id: "dagger_shadow_fang",
    name: "影縫いの暗殺刃",
    element: "dark",
    slot: "main_weapon",
    weapon_type: "dagger",
    sub_category: "短剣",
    min_level: 38,
    base_price: 295,
    base_stats: { ATK: 44, MATK: 20, SPD: 18, TEC: 16 },
    modifiers: { dark_dmg_pct: 15, crit_rate_pct: 8 },
    tags: ["weapon:dagger"],
    description: "影を縫い止める闇魔導の術式が刻まれた双刃短剣。"
  },
  {
    id: "spear_glacial_dragon",
    name: "氷結の竜槍",
    element: "ice",
    slot: "main_weapon",
    weapon_type: "spear",
    sub_category: "槍",
    min_level: 40,
    base_price: 320,
    base_stats: { ATK: 75, SPD: 19, TEC: 15 },
    modifiers: { ice_dmg_pct: 18 },
    tags: ["weapon:spear"],
    description: "極寒の霊峰で鍛えられた冷気を纏う竜騎士の槍。"
  },
  {
    id: "gun_railgun",
    name: "高圧電磁レールガン",
    element: "thunder",
    slot: "main_weapon",
    weapon_type: "gun",
    sub_category: "魔導銃",
    min_level: 42,
    base_price: 350,
    base_stats: { ATK: 58, MATK: 28, TEC: 16 },
    modifiers: { thunder_dmg_pct: 20 },
    tags: ["weapon:gun"],
    description: "超伝導コイルで弾丸を音速の数倍へ加速させる魔導銃。"
  },
  {
    id: "staff_glacial_sage",
    name: "氷晶の賢者杖",
    element: "ice",
    slot: "main_weapon",
    weapon_type: "staff",
    sub_category: "杖",
    min_level: 44,
    base_price: 360,
    base_stats: { MATK: 86, MDEF: 28, MP: 48 },
    modifiers: { ice_dmg_pct: 18, matk_pct: 10 },
    tags: ["weapon:staff"],
    description: "万年氷の結晶を杖頭に据えた賢者用の最高級魔導杖。"
  },
  {
    id: "sword_astral_star",
    name: "星屑の聖剣",
    element: "holy",
    slot: "main_weapon",
    weapon_type: "sword",
    sub_category: "剣",
    min_level: 52,
    base_price: 520,
    base_stats: { ATK: 74, MATK: 42, SPD: 16, TEC: 14 },
    modifiers: { holy_dmg_pct: [18, 26], crit_rate_pct: [8, 12], boss_dmg_pct: [12, 18] },
    tags: ["weapon:sword"],
    description: "空中遺跡エテルナの星晶石から鍛え上げられた伝説の聖剣。"
  },
  {
    id: "bow_astral_sky",
    name: "星環の天弓",
    element: "wind",
    slot: "main_weapon",
    weapon_type: "bow",
    sub_category: "弓",
    min_level: 52,
    base_price: 500,
    base_stats: { ATK: 72, SPD: 22, TEC: 22 },
    modifiers: { wind_dmg_pct: 20, crit_dmg_pct: 20 },
    tags: ["weapon:bow"],
    description: "星光の矢を放ちあらゆる障壁を貫く古代天弓。"
  },
  {
    id: "gun_astral_cannon",
    name: "星環魔導砲",
    element: "thunder",
    slot: "main_weapon",
    weapon_type: "gun",
    sub_category: "魔導銃",
    min_level: 54,
    base_price: 540,
    base_stats: { ATK: 76, MATK: 44, TEC: 20 },
    modifiers: { thunder_dmg_pct: [18, 26], holy_dmg_pct: [12, 18], def_pen_pct: [10, 16] },
    tags: ["weapon:gun"],
    description: "星辰炉の魔力を圧縮して発射する究極の携帯魔導砲。"
  },

  // === サブ武器・盾 ===
  {
    id: "shield_buckler",
    name: "旅人のバックラー",
    slot: "sub_weapon",
    sub_weapon_type: "shield",
    sub_category: "盾",
    min_level: 1,
    base_price: 22,
    base_stats: { DEF: 4, HP: 10 },
    tags: ["weapon:shield"],
    description: "携帯しやすい小型の円盾。"
  },
  {
    id: "shield_knight",
    name: "騎士団の鉄盾",
    slot: "sub_weapon",
    sub_weapon_type: "shield",
    sub_category: "盾",
    min_level: 4,
    base_price: 45,
    base_stats: { DEF: 8, HP: 22, MDEF: 3 },
    tags: ["weapon:shield"],
    description: "堅牢な造りで攻撃を受け止める騎士用の盾。"
  },
  {
    id: "shield_steam_aegis",
    name: "蒸気装甲盾",
    slot: "sub_weapon",
    sub_weapon_type: "shield",
    sub_category: "盾",
    min_level: 18,
    base_price: 120,
    base_stats: { DEF: 18, HP: 48, MDEF: 8, ATK: 4 },
    tags: ["weapon:shield"],
    description: "衝撃吸収機構を備えたギアヘイム製の重厚な機工盾。"
  },
  {
    id: "shield_glacial_dragon",
    name: "竜鱗の氷盾",
    slot: "sub_weapon",
    sub_weapon_type: "shield",
    sub_category: "盾",
    min_level: 40,
    base_price: 280,
    base_stats: { DEF: 34, MDEF: 22, HP: 95 },
    modifiers: { def_pct: [6, 10], dmg_cut_pct: [5, 9] },
    tags: ["weapon:shield"],
    description: "古竜の鱗で覆われ、物理も魔法も弾き返す大盾。"
  },
  {
    id: "grimoire_apprentice",
    name: "見習いの魔導書",
    slot: "sub_weapon",
    sub_weapon_type: "grimoire",
    sub_category: "魔導書",
    min_level: 1,
    base_price: 24,
    base_stats: { MATK: 5, MP: 10, MDEF: 3 },
    modifiers: { mp_cost_cut_pct: [3, 6] },
    tags: ["sub:grimoire"],
    description: "基礎術式が記された入門用の魔導書。MP消費を少し抑える。"
  },
  {
    id: "grimoire_tide",
    name: "潮風の魔導書",
    slot: "sub_weapon",
    sub_weapon_type: "grimoire",
    sub_category: "魔導書",
    min_level: 8,
    base_price: 68,
    base_stats: { MATK: 11, MP: 16, MDEF: 6 },
    modifiers: { status_chance_pct: [4, 8], heal_power_pct: [5, 9] },
    tags: ["sub:grimoire"],
    description: "海霧の術理を綴った魔導書。状態異常付与と回復力を支える。"
  },
  {
    id: "grimoire_gear",
    name: "機工魔導書",
    slot: "sub_weapon",
    sub_weapon_type: "grimoire",
    sub_category: "魔導書",
    min_level: 18,
    base_price: 128,
    base_stats: { MATK: 17, MP: 20, TEC: 6 },
    modifiers: { mp_cost_cut_pct: [6, 10], reaction_dmg_pct: [6, 11] },
    tags: ["sub:grimoire"],
    description: "ギアヘイムで組版された演算術書。消費軽減と連携威力を高める。"
  },
  {
    id: "grimoire_astral",
    name: "星導の魔導書",
    slot: "sub_weapon",
    sub_weapon_type: "grimoire",
    sub_category: "魔導書",
    min_level: 28,
    base_price: 195,
    base_stats: { MATK: 22, MP: 24, MDEF: 12 },
    modifiers: { matk_pct: [6, 10], mp_cost_cut_pct: [8, 14] },
    tags: ["sub:grimoire"],
    description: "副手に携えることで魔力循環を高める古の魔導書。"
  },
  {
    id: "grimoire_sun",
    name: "太陽の古文書",
    slot: "sub_weapon",
    sub_weapon_type: "grimoire",
    sub_category: "魔導書",
    min_level: 38,
    base_price: 265,
    base_stats: { MATK: 32, MP: 30, MDEF: 15 },
    modifiers: { status_chance_pct: [7, 12], reaction_dmg_pct: [10, 16] },
    tags: ["sub:grimoire"],
    description: "ザハールの陽光を封じた古文書。異常付与と元素連携を加速する。"
  },
  {
    id: "grimoire_frost",
    name: "氷結の魔導書",
    slot: "sub_weapon",
    sub_weapon_type: "grimoire",
    sub_category: "魔導書",
    min_level: 48,
    base_price: 345,
    base_stats: { MATK: 40, MP: 38, MDEF: 20 },
    modifiers: { mp_cost_cut_pct: [10, 16], mp_regen_flat: [1, 3] },
    tags: ["sub:grimoire"],
    description: "万年氷の表紙を持つ魔導書。尽きない魔力循環を実現する。"
  },
  // === 副短剣（片手武器専用・追撃＆会心＆反撃） ===
  {
    id: "offdagger_parry",
    name: "パリングダガー",
    slot: "sub_weapon",
    sub_weapon_type: "offhand_dagger",
    sub_category: "副短剣",
    min_level: 1,
    base_price: 26,
    base_stats: { ATK: 4, SPD: 4, TEC: 3 },
    modifiers: { follow_up_pct: [4, 8], counter_pct: [4, 7] },
    tags: ["sub:offhand_dagger"],
    description: "受け流しと追い討ちを兼ねる左手用の小短剣。"
  },
  {
    id: "offdagger_corsair",
    name: "海賊の左刃",
    slot: "sub_weapon",
    sub_weapon_type: "offhand_dagger",
    sub_category: "副短剣",
    min_level: 10,
    base_price: 76,
    base_stats: { ATK: 10, SPD: 8, LUK: 5 },
    modifiers: { follow_up_pct: [6, 10], crit_rate_pct: [3, 6] },
    tags: ["sub:offhand_dagger"],
    description: "ベルーガの海賊が愛用する波紋刃の副短剣。"
  },
  {
    id: "offdagger_clock",
    name: "歯車仕込みの脇差",
    slot: "sub_weapon",
    sub_weapon_type: "offhand_dagger",
    sub_category: "副短剣",
    min_level: 20,
    base_price: 145,
    base_stats: { ATK: 18, SPD: 12, TEC: 9 },
    modifiers: { follow_up_pct: [8, 13], counter_pct: [6, 11] },
    tags: ["sub:offhand_dagger"],
    description: "柄の歯車が引き抜きを加速させる機工都市製の副短剣。"
  },
  {
    id: "offdagger_sand",
    name: "紅砂の隠し刃",
    slot: "sub_weapon",
    sub_weapon_type: "offhand_dagger",
    sub_category: "副短剣",
    min_level: 32,
    base_price: 225,
    base_stats: { ATK: 28, SPD: 16, TEC: 13 },
    modifiers: { follow_up_pct: [10, 15], crit_rate_pct: [5, 9] },
    tags: ["sub:offhand_dagger"],
    description: "砂漠の暗殺者が袖に忍ばせる鋭利な副短剣。"
  },
  {
    id: "offdagger_ice",
    name: "氷牙のマインゴーシュ",
    slot: "sub_weapon",
    sub_weapon_type: "offhand_dagger",
    sub_category: "副短剣",
    min_level: 44,
    base_price: 315,
    base_stats: { ATK: 38, SPD: 20, DEF: 12 },
    modifiers: { follow_up_pct: [12, 18], counter_pct: [9, 14] },
    tags: ["sub:offhand_dagger"],
    description: "堅固な鍔と氷晶の刃を併せ持つ護身・反撃用の副短剣。"
  },
  {
    id: "offdagger_astral",
    name: "星影の双翼刃",
    slot: "sub_weapon",
    sub_weapon_type: "offhand_dagger",
    sub_category: "副短剣",
    min_level: 54,
    base_price: 410,
    base_stats: { ATK: 48, SPD: 26, TEC: 20 },
    modifiers: { follow_up_pct: [14, 22], crit_rate_pct: [6, 11], counter_pct: [10, 16] },
    tags: ["sub:offhand_dagger"],
    description: "星の残光のように連撃を叩き込む最高峰の副短剣。"
  },
  // === 矢筒（弓専用・会心ダメ＆追撃＆属性） ===
  {
    id: "quiver_leather",
    name: "狩人の革矢筒",
    slot: "sub_weapon",
    sub_weapon_type: "quiver",
    sub_category: "矢筒",
    min_level: 2,
    base_price: 28,
    base_stats: { ATK: 5, TEC: 5, SPD: 3 },
    modifiers: { crit_dmg_pct: [6, 12] },
    tags: ["sub:quiver"],
    description: "取り出しやすい配置で矢を収めた弓手用の矢筒。"
  },
  {
    id: "quiver_wind",
    name: "潮風の羽矢筒",
    slot: "sub_weapon",
    sub_weapon_type: "quiver",
    sub_category: "矢筒",
    min_level: 11,
    base_price: 82,
    base_stats: { ATK: 11, TEC: 9, SPD: 7 },
    modifiers: { crit_dmg_pct: [10, 16], follow_up_pct: [4, 8] },
    tags: ["sub:quiver"],
    description: "風切り羽の矢が詰まった連射向きの矢筒。"
  },
  {
    id: "quiver_brass",
    name: "精密照準矢筒",
    slot: "sub_weapon",
    sub_weapon_type: "quiver",
    sub_category: "矢筒",
    min_level: 22,
    base_price: 155,
    base_stats: { ATK: 19, TEC: 14, SPD: 10 },
    modifiers: { crit_dmg_pct: [14, 22], crit_rate_pct: [4, 7] },
    tags: ["sub:quiver"],
    description: "矢尻の重心を統一した機工仕立ての矢筒。"
  },
  {
    id: "quiver_sun",
    name: "灼陽の紅矢筒",
    slot: "sub_weapon",
    sub_weapon_type: "quiver",
    sub_category: "矢筒",
    min_level: 34,
    base_price: 240,
    base_stats: { ATK: 30, TEC: 18, SPD: 13 },
    modifiers: { crit_dmg_pct: [18, 28], fire_dmg_pct: [8, 14] },
    tags: ["sub:quiver"],
    description: "炎熱の矢尻を備えた砂漠の狙撃手向け矢筒。"
  },
  {
    id: "quiver_frost",
    name: "氷晶の鋭矢筒",
    slot: "sub_weapon",
    sub_weapon_type: "quiver",
    sub_category: "矢筒",
    min_level: 45,
    base_price: 330,
    base_stats: { ATK: 40, TEC: 23, SPD: 16 },
    modifiers: { crit_dmg_pct: [22, 34], ice_dmg_pct: [10, 16], follow_up_pct: [7, 12] },
    tags: ["sub:quiver"],
    description: "凍てつく穂先が急所を穿つノルンヘイムの矢筒。"
  },
  {
    id: "quiver_astral",
    name: "星環の天羽矢筒",
    slot: "sub_weapon",
    sub_weapon_type: "quiver",
    sub_category: "矢筒",
    min_level: 55,
    base_price: 425,
    base_stats: { ATK: 50, TEC: 28, SPD: 22 },
    modifiers: { crit_dmg_pct: [26, 40], crit_rate_pct: [7, 12], follow_up_pct: [10, 16] },
    tags: ["sub:quiver"],
    description: "星光の矢が尽きずに宿る至高の矢筒。"
  },
  // === 弾倉（魔導銃専用・防御貫通＆ボス特効＆連携） ===
  {
    id: "mag_brass",
    name: "真鍮の試作弾倉",
    slot: "sub_weapon",
    sub_weapon_type: "magazine",
    sub_category: "弾倉",
    min_level: 3,
    base_price: 32,
    base_stats: { ATK: 5, MATK: 4, TEC: 4 },
    modifiers: { def_pen_pct: [5, 9] },
    tags: ["sub:magazine"],
    description: "魔力弾を素早く給弾する真鍮製の魔導銃用弾倉。"
  },
  {
    id: "mag_steam",
    name: "高圧蒸気弾倉",
    slot: "sub_weapon",
    sub_weapon_type: "magazine",
    sub_category: "弾倉",
    min_level: 14,
    base_price: 105,
    base_stats: { ATK: 13, MATK: 10, TEC: 9 },
    modifiers: { def_pen_pct: [8, 14], boss_dmg_pct: [6, 11] },
    tags: ["sub:magazine"],
    description: "圧縮蒸気で初速を高める重装甲貫通向けの弾倉。"
  },
  {
    id: "mag_arc",
    name: "電磁加速弾倉",
    slot: "sub_weapon",
    sub_weapon_type: "magazine",
    sub_category: "弾倉",
    min_level: 26,
    base_price: 195,
    base_stats: { ATK: 23, MATK: 18, TEC: 14 },
    modifiers: { def_pen_pct: [11, 18], reaction_dmg_pct: [8, 14] },
    tags: ["sub:magazine"],
    description: "帯電コイルで魔力弾を加速する機工弾倉。"
  },
  {
    id: "mag_obsidian",
    name: "黒曜の徹甲弾倉",
    slot: "sub_weapon",
    sub_weapon_type: "magazine",
    sub_category: "弾倉",
    min_level: 40,
    base_price: 295,
    base_stats: { ATK: 36, MATK: 26, TEC: 19 },
    modifiers: { def_pen_pct: [14, 22], boss_dmg_pct: [10, 18] },
    tags: ["sub:magazine"],
    description: "強固な装甲さえ撃ち抜く黒曜弾を収めた大型弾倉。"
  },
  {
    id: "mag_astral",
    name: "星辰エネルギー弾倉",
    slot: "sub_weapon",
    sub_weapon_type: "magazine",
    sub_category: "弾倉",
    min_level: 54,
    base_price: 420,
    base_stats: { ATK: 48, MATK: 38, TEC: 24 },
    modifiers: { def_pen_pct: [18, 28], boss_dmg_pct: [14, 22], reaction_dmg_pct: [12, 20] },
    tags: ["sub:magazine"],
    description: "星辰結晶を魔力源とする究極の魔導銃弾倉。"
  },

  // === 頭（head） ===
  {
    id: "head_leather_cap",
    name: "旅人の革帽",
    slot: "head",
    sub_category: "帽子",
    min_level: 1,
    base_price: 18,
    base_stats: { DEF: 3, HP: 10, SPD: 2 },
    tags: [],
    description: "日差しと風から頭を守る軽装の革帽子。"
  },
  {
    id: "head_knight_helm",
    name: "騎士団の鉄兜",
    slot: "head",
    sub_category: "兜",
    min_level: 6,
    base_price: 46,
    base_stats: { DEF: 7, HP: 24, MDEF: 3 },
    tags: [],
    description: "アルカディア騎士団が用いる視界の良い鉄兜。"
  },
  {
    id: "head_steam_goggles",
    name: "蒸気技師のゴーグル",
    slot: "head",
    sub_category: "帽子",
    min_level: 18,
    base_price: 115,
    base_stats: { DEF: 10, TEC: 10, SPD: 6 },
    modifiers: { crit_rate_pct: 5 },
    tags: [],
    description: "照準補助レンズを内蔵したギアヘイム特製のゴーグル。"
  },
  {
    id: "head_desert_turban",
    name: "砂塵の金糸ターバン",
    slot: "head",
    sub_category: "帽子",
    min_level: 28,
    base_price: 185,
    base_stats: { MDEF: 16, MP: 20, SPD: 10, MATK: 8 },
    modifiers: { status_resist_pct: [12, 20] },
    tags: [],
    description: "熱砂と呪詛を防ぐ金糸織りの豪奢なターバン。"
  },
  {
    id: "head_dragon_helm",
    name: "蒼氷竜の兜",
    slot: "head",
    sub_category: "兜",
    min_level: 40,
    base_price: 290,
    base_stats: { DEF: 26, MDEF: 16, HP: 65, ATK: 10 },
    tags: [],
    description: "氷竜の角をあしらった勇壮な重兜。"
  },
  {
    id: "head_astral_circlet",
    name: "星環の宝冠",
    slot: "head",
    sub_category: "兜",
    min_level: 52,
    base_price: 450,
    base_stats: { DEF: 32, MDEF: 32, MATK: 22, MP: 35, LUK: 18 },
    modifiers: { rarity_up_pct: 10 },
    tags: [],
    description: "星辰の輝きを宿し、あらゆる魔導と幸運を引き寄せる宝冠。"
  },

  // === 胴（body） ===
  {
    id: "armor_traveler",
    name: "旅人の革鎧",
    slot: "body",
    sub_category: "軽鎧",
    min_level: 1,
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
    min_level: 4,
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
    min_level: 1,
    base_price: 24,
    base_stats: { MP: 12, MATK: 4, MDEF: 6 },
    tags: [],
    description: "魔力を保護し魔法攻撃を補助する布製の法衣。"
  },
  {
    id: "armor_beluga_scale",
    name: "深海獣の鱗鎧",
    slot: "body",
    sub_category: "重鎧",
    min_level: 8,
    base_price: 82,
    base_stats: { HP: 46, DEF: 15, MDEF: 8 },
    tags: [],
    description: "深海の巨獣の蒼鱗を継ぎ合わせた、水と雷に強い重厚な鎧。"
  },
  {
    id: "armor_steam_plate",
    name: "歯車機甲鎧",
    slot: "body",
    sub_category: "重鎧",
    min_level: 18,
    base_price: 140,
    base_stats: { HP: 78, DEF: 24, ATK: 6 },
    tags: [],
    description: "ギアヘイムの精密装甲板で組まれた機甲兵仕様のプレート。"
  },
  {
    id: "robe_solar_silk",
    name: "太陽絹の法衣",
    slot: "body",
    sub_category: "ローブ",
    min_level: 28,
    base_price: 210,
    base_stats: { HP: 65, MP: 32, MATK: 20, MDEF: 24 },
    modifiers: { fire_dmg_pct: 12, holy_dmg_pct: 12 },
    tags: [],
    description: "ザハールの陽光を織り込んだ、魔導士向けの最高級絹ローブ。"
  },
  {
    id: "armor_glacial_dragon",
    name: "氷竜鱗の重鎧",
    slot: "body",
    sub_category: "重鎧",
    min_level: 40,
    base_price: 340,
    base_stats: { HP: 145, DEF: 42, MDEF: 24 },
    modifiers: { hp_pct: 10 },
    tags: [],
    description: "ノルンヘイムの古竜鱗を惜しみなく使った絶対防御の鎧。"
  },
  {
    id: "armor_astral_vestment",
    name: "星辰の聖衣",
    slot: "body",
    sub_category: "ローブ",
    min_level: 52,
    base_price: 490,
    base_stats: { HP: 160, MP: 48, DEF: 44, MDEF: 44, MATK: 26 },
    modifiers: { atk_pct: 10, matk_pct: 10 },
    tags: [],
    description: "空中遺跡に伝わる星辰の加護を宿した至高の礼装。"
  },

  // === 腕（arms） ===
  {
    id: "arms_leather_band",
    name: "革のリストバンド",
    slot: "arms",
    sub_category: "腕輪",
    min_level: 1,
    base_price: 16,
    base_stats: { ATK: 2, TEC: 3, SPD: 2 },
    tags: [],
    description: "手首を保護し武器の取り回しを安定させる革製腕輪。"
  },
  {
    id: "arms_iron_gauntlet",
    name: "騎士の鉄篭手",
    slot: "arms",
    sub_category: "篭手",
    min_level: 6,
    base_price: 42,
    base_stats: { DEF: 6, ATK: 5, HP: 14 },
    tags: [],
    description: "前衛の拳と腕をしっかり守る硬質な鉄篭手。"
  },
  {
    id: "arms_gear_gauntlet",
    name: "精密歯車の篭手",
    slot: "arms",
    sub_category: "篭手",
    min_level: 18,
    base_price: 118,
    base_stats: { ATK: 12, DEF: 11, TEC: 9 },
    modifiers: { follow_up_pct: 8 },
    tags: [],
    description: "歯車アシストで腕力と追撃のキレを高める機工篭手。"
  },
  {
    id: "arms_sun_bangle",
    name: "太陽の黄金腕輪",
    slot: "arms",
    sub_category: "腕輪",
    min_level: 28,
    base_price: 190,
    base_stats: { MATK: 16, TEC: 12, MP: 16 },
    modifiers: { crit_dmg_pct: 15 },
    tags: [],
    description: "魔導の増幅と精密操作を助けるザハールの黄金腕輪。"
  },
  {
    id: "arms_dragon_claw",
    name: "竜鱗の豪篭手",
    slot: "arms",
    sub_category: "篭手",
    min_level: 40,
    base_price: 300,
    base_stats: { ATK: 26, DEF: 22, HP: 40, TEC: 12 },
    tags: [],
    description: "竜の鉤爪のように鋭く重い一撃を繰り出せる篭手。"
  },

  // === 脚（legs） ===
  {
    id: "legs_traveler_boots",
    name: "旅人の革靴",
    slot: "legs",
    sub_category: "靴",
    min_level: 1,
    base_price: 16,
    base_stats: { SPD: 4, DEF: 2 },
    tags: [],
    description: "長距離の行軍でも疲れにくい丈夫なブーツ。"
  },
  {
    id: "legs_knight_greaves",
    name: "騎士の鉄具足",
    slot: "legs",
    sub_category: "具足",
    min_level: 6,
    base_price: 44,
    base_stats: { DEF: 6, HP: 18, SPD: 3 },
    tags: [],
    description: "踏ん張りを効かせ安定した立ち回りを支える鉄具足。"
  },
  {
    id: "legs_steam_boosters",
    name: "蒸気ブースター靴",
    slot: "legs",
    sub_category: "靴",
    min_level: 18,
    base_price: 122,
    base_stats: { SPD: 14, DEF: 9, ATK: 6 },
    modifiers: { spd_pct: 8 },
    tags: [],
    description: "着地と同時に蒸気を噴射し加速する機工ブーツ。"
  },
  {
    id: "legs_desert_sandals",
    name: "砂渡りの疾風靴",
    slot: "legs",
    sub_category: "靴",
    min_level: 28,
    base_price: 188,
    base_stats: { SPD: 18, TEC: 10, MDEF: 12 },
    tags: [],
    description: "深い砂漠でも沈まず駆け抜けられる軽量靴。"
  },
  {
    id: "legs_dragon_greaves",
    name: "氷結竜の具足",
    slot: "legs",
    sub_category: "具足",
    min_level: 40,
    base_price: 300,
    base_stats: { DEF: 24, SPD: 16, HP: 55 },
    tags: [],
    description: "凍った地面でも滑らず踏み込める蒼氷竜の具足。"
  },

  // === 装飾品（accessory_a / accessory_b） ===
  {
    id: "ring_copper",
    name: "銅の指輪",
    slot: "accessory_a",
    sub_category: "指輪",
    min_level: 1,
    base_price: 25,
    base_stats: { ATK: 3, MATK: 3, TEC: 2, LUK: 2 },
    tags: [],
    description: "魔導の刻印が淡く施された汎用アクセサリー。"
  },
  {
    id: "ring_gear_clock",
    name: "精密歯車の指輪",
    slot: "accessory_a",
    sub_category: "指輪",
    min_level: 18,
    base_price: 110,
    base_stats: { ATK: 10, MATK: 10, TEC: 10 },
    modifiers: { crit_rate_pct: 6 },
    tags: [],
    description: "微細な歯車が休まず噛み合い集中力を研ぎ澄ます指輪。"
  },
  {
    id: "ring_astral_star",
    name: "星辰の指輪",
    slot: "accessory_a",
    sub_category: "指輪",
    min_level: 45,
    base_price: 340,
    base_stats: { ATK: 24, MATK: 24, SPD: 14, TEC: 14, LUK: 16 },
    modifiers: { crit_rate_pct: 8, follow_up_pct: 10 },
    tags: [],
    description: "天空遺跡の星石を嵌め込んだ万能の秘宝指輪。"
  },
  {
    id: "amulet_breeze",
    name: "緑風のアミュレット",
    slot: "accessory_b",
    sub_category: "護符",
    min_level: 1,
    base_price: 36,
    base_stats: { SPD: 4, HP: 12, MDEF: 3, LUK: 4 },
    tags: [],
    description: "街道のそよ風を封じたお守り。"
  },
  {
    id: "amulet_sun_amber",
    name: "太陽琥珀の護符",
    slot: "accessory_b",
    sub_category: "護符",
    min_level: 28,
    base_price: 180,
    base_stats: { HP: 50, MP: 22, MDEF: 14, LUK: 12 },
    modifiers: { drop_rate_pct: 10 },
    tags: [],
    description: "熱砂の中で輝く太陽琥珀を彫り込んだ守護と幸運の護符。"
  },
  {
    id: "amulet_eternal_ice",
    name: "万年氷のロケット",
    slot: "accessory_b",
    sub_category: "護符",
    min_level: 42,
    base_price: 320,
    base_stats: { HP: 75, MP: 30, DEF: 18, MDEF: 22, LUK: 16 },
    modifiers: { ice_dmg_pct: 15, rarity_up_pct: 12 },
    tags: [],
    description: "決して溶けない万年氷を封じ込めた気高い護符。"
  },

  // === ご当地クラフト専用装備（全6エリア×2種） ===
  {
    id: "sword_arcadia_vow",
    name: "王都騎士の誓剣",
    slot: "main_weapon",
    weapon_type: "sword",
    sub_category: "剣",
    min_level: 4,
    base_price: 75,
    craft_only: true,
    base_stats: { ATK: 14, DEF: 4, HP: 18 },
    modifiers: { counter_pct: [8, 14], exp_gain_pct: [8, 14] },
    tags: ["weapon:sword"],
    description: "王都の鍛冶師が古の騎士誓約を刻んで鍛えるご当地長剣。"
  },
  {
    id: "armor_arcadia_cloak",
    name: "緑風の旅マント",
    slot: "body",
    sub_category: "軽鎧",
    min_level: 6,
    base_price: 85,
    craft_only: true,
    base_stats: { HP: 26, DEF: 8, SPD: 6 },
    modifiers: { init_ct_pct: [12, 20], wind_dmg_pct: [10, 16] },
    tags: [],
    description: "草原の風を纏い初動の速さを引き出すアルカディア特製の旅装。"
  },
  {
    id: "sword_beluga_corsair",
    name: "海賊王の連撃曲刀",
    slot: "main_weapon",
    weapon_type: "sword",
    sub_category: "剣",
    min_level: 12,
    base_price: 135,
    craft_only: true,
    base_stats: { ATK: 23, SPD: 8, LUK: 6 },
    modifiers: { follow_up_pct: [10, 16], gold_gain_pct: [12, 20] },
    tags: ["weapon:sword"],
    description: "港都ベルーガの船大工と鍛冶師が共作した追撃と略奪の曲刀。"
  },
  {
    id: "amulet_beluga_pearl",
    name: "真珠の航海護符",
    slot: "accessory_b",
    sub_category: "護符",
    min_level: 14,
    base_price: 145,
    craft_only: true,
    base_stats: { HP: 28, MDEF: 10, LUK: 10 },
    modifiers: { drop_rate_pct: [8, 14], rarity_up_pct: [10, 18] },
    tags: [],
    description: "ベルーガの真珠を贅沢に編み込んだ幸運とトレハンの護符。"
  },
  {
    id: "spear_gear_piledriver",
    name: "蒸気駆動パイルバンカー",
    slot: "main_weapon",
    weapon_type: "spear",
    sub_category: "槍",
    min_level: 20,
    base_price: 195,
    craft_only: true,
    base_stats: { ATK: 47, DEF: 10, TEC: 12 },
    modifiers: { def_pen_pct: [12, 20], boss_dmg_pct: [10, 16] },
    tags: ["weapon:spear"],
    description: "高圧蒸気で杭を打ち込み硬い装甲と巨体を貫く機工都市の名槍。"
  },
  {
    id: "head_gear_monocle",
    name: "魔導回路の精密眼鏡",
    slot: "head",
    sub_category: "帽子",
    min_level: 22,
    base_price: 205,
    craft_only: true,
    base_stats: { MATK: 16, MP: 22, TEC: 12 },
    modifiers: { mp_cost_cut_pct: [10, 18], reaction_dmg_pct: [12, 20] },
    tags: [],
    description: "術式の余剰魔力を回収し連携威力を増幅するギアヘイム特製眼鏡。"
  },
  {
    id: "sword_zahar_vampire",
    name: "砂漠王の吸血曲刀",
    element: "fire",
    slot: "main_weapon",
    weapon_type: "sword",
    sub_category: "剣",
    min_level: 30,
    base_price: 285,
    craft_only: true,
    base_stats: { ATK: 44, MATK: 16, SPD: 12 },
    modifiers: { lifesteal_pct: [6, 11], lifesteal_cap_pct: [4, 7], fire_dmg_pct: [14, 22] },
    tags: ["weapon:sword"],
    description: "太陽琥珀を刃に流し込み、斬った相手の生気を吸い上げる秘宝曲刀。"
  },
  {
    id: "ring_zahar_caravan",
    name: "黄金商隊の指輪",
    slot: "accessory_a",
    sub_category: "指輪",
    min_level: 32,
    base_price: 295,
    craft_only: true,
    base_stats: { TEC: 12, LUK: 16, SPD: 8 },
    modifiers: { gold_gain_pct: [14, 24], exp_gain_pct: [12, 20] },
    tags: [],
    description: "砂漠を行く大商隊の知恵と富を引き寄せるザハール特製の黄金指輪。"
  },
  {
    id: "shield_norn_aegis",
    name: "古氷竜の鉄壁大盾",
    slot: "sub_weapon",
    sub_weapon_type: "shield",
    sub_category: "盾",
    min_level: 40,
    base_price: 360,
    craft_only: true,
    base_stats: { DEF: 38, MDEF: 26, HP: 115 },
    modifiers: { dmg_cut_pct: [8, 14], hp_regen_pct: [3, 6] },
    tags: ["weapon:shield"],
    description: "古氷竜の厚い鱗と万年氷を鍛え上げた鉄壁の守護大盾。"
  },
  {
    id: "spear_norn_valkyrie",
    name: "白銀戦乙女の氷槍",
    element: "ice",
    slot: "main_weapon",
    weapon_type: "spear",
    sub_category: "槍",
    min_level: 42,
    base_price: 390,
    craft_only: true,
    base_stats: { ATK: 84, MATK: 34, SPD: 22 },
    modifiers: { ice_dmg_pct: [16, 24], boss_dmg_pct: [14, 22] },
    tags: ["weapon:spear"],
    description: "霊峰の氷晶から削り出された、強敵討伐用の白銀戦槍。"
  },
  {
    id: "grimoire_aeterna_orb",
    name: "星辰の賢者宝珠",
    slot: "sub_weapon",
    sub_weapon_type: "grimoire",
    sub_category: "魔導書",
    min_level: 52,
    base_price: 540,
    craft_only: true,
    base_stats: { MATK: 42, MP: 40, MDEF: 22, TEC: 16 },
    modifiers: { mp_regen_flat: [2, 4], mp_cost_cut_pct: [12, 20], reaction_dmg_pct: [14, 24] },
    tags: ["sub:grimoire"],
    description: "星辰結晶を核に据え、魔力循環と元素連携を極限まで高める聖遺物。"
  },
  {
    id: "armor_aeterna_robe",
    name: "天界の星環装束",
    slot: "body",
    sub_category: "ローブ",
    min_level: 54,
    base_price: 580,
    craft_only: true,
    base_stats: { HP: 175, MP: 55, DEF: 48, MDEF: 50, LUK: 20 },
    modifiers: { dmg_cut_pct: [8, 14], status_resist_pct: [16, 26], rarity_up_pct: [14, 22] },
    tags: [],
    description: "星辰と竜鱗の加護が織り込まれ、あらゆる災厄を退ける天界の装束。"
  },
  // === 敵固有レアドロップ専用装備（全53種 / drop_only: true） ===
  {
    id: "uniq_slime_jelly_ring",
    name: "スライムジェリーリング",
    slot: "accessory_a",
    sub_category: "指輪",
    min_level: 1,
    base_price: 45,
    drop_only: true,
    unique_drop: true,
    base_stats: { HP: 14, DEF: 2, MDEF: 2 },
    modifiers: { hp_regen_pct: [2, 4], status_resist_pct: [8, 14] },
    tags: [],
    description: "グリーンスライムが稀に落とす弾力ある指輪。じわじわと体力を再生する。"
  },
  {
    id: "uniq_wind_slime_hat",
    name: "そよ風のスライム帽",
    slot: "head",
    sub_category: "帽子",
    min_level: 2,
    base_price: 52,
    drop_only: true,
    unique_drop: true,
    base_stats: { MP: 10, SPD: 4, MDEF: 3 },
    modifiers: { wind_dmg_pct: [8, 14], mp_cost_cut_pct: [4, 8] },
    tags: [],
    description: "ウィンドスライムが抱えていた軽やかな風帽子。風魔法の消費を抑える。"
  },
  {
    id: "uniq_goblin_bandit_dagger",
    name: "街道ゴブリンの盗賊短剣",
    slot: "main_weapon",
    weapon_type: "dagger",
    sub_category: "短剣",
    min_level: 3,
    base_price: 65,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 9, SPD: 5, LUK: 4 },
    modifiers: { gold_gain_pct: [8, 14], drop_rate_pct: [5, 9] },
    grant_skill_id: "skill_eq_bandit_mug",
    tags: ["weapon:dagger"],
    description: "街道ゴブリンの頭領が隠し持っていた業物。戦利品集めに向く。"
  },
  {
    id: "uniq_wolf_gale_boots",
    name: "草原狼の疾風ブーツ",
    slot: "legs",
    sub_category: "靴",
    min_level: 4,
    base_price: 78,
    drop_only: true,
    unique_drop: true,
    base_stats: { SPD: 7, DEF: 4, TEC: 3 },
    modifiers: { init_ct_pct: [12, 20], follow_up_pct: [4, 8] },
    tags: [],
    description: "草原狼の毛皮を編み込んだ俊足靴。戦闘開始直後の先制を取りやすい。"
  },
  {
    id: "uniq_golem_stone_shield",
    name: "古代石像の堅守盾",
    slot: "sub_weapon",
    sub_weapon_type: "shield",
    sub_category: "盾",
    min_level: 5,
    base_price: 92,
    drop_only: true,
    unique_drop: true,
    base_stats: { DEF: 11, HP: 28, MDEF: 4 },
    modifiers: { dmg_cut_pct: [5, 9], counter_pct: [8, 14], thorns_pct: [10, 16] },
    grant_skill_id: "skill_eq_stone_bash",
    tags: ["weapon:shield"],
    description: "古代遺跡の石像兵から削り出された重盾。受けた一撃を反撃と棘装甲で返す。"
  },
  {
    id: "uniq_skeleton_blade",
    name: "古礼拝堂の骸骨剣",
    slot: "main_weapon",
    weapon_type: "sword",
    sub_category: "剣",
    min_level: 6,
    base_price: 105,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 14, TEC: 4, SPD: 3 },
    modifiers: { crit_rate_pct: [5, 9], lifesteal_pct: [3, 6], lifesteal_cap_pct: [3, 5] },
    grant_skill_id: "skill_eq_soul_drain_slash",
    tags: ["weapon:sword"],
    description: "地下礼拝堂の剣士が握り続けていた古剣。敵の生気をわずかに吸い取る。"
  },
  {
    id: "uniq_warden_holy_sword",
    name: "守護騎士の聖誓剣",
    element: "holy",
    slot: "main_weapon",
    weapon_type: "sword",
    sub_category: "剣",
    min_level: 7,
    base_price: 135,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 18, DEF: 5, HP: 24 },
    modifiers: { counter_pct: [10, 16], boss_dmg_pct: [10, 16] },
    grant_skill_id: "skill_eq_sacred_vow_blade",
    tags: ["weapon:sword"],
    description: "礼拝堂を護り続けた守護騎士の誇りが宿る騎士剣。強敵戦で真価を発揮する。"
  },
  {
    id: "uniq_bardo_iron_armor",
    name: "機甲隊長バルドの鉄鎧",
    slot: "body",
    sub_category: "重鎧",
    min_level: 8,
    base_price: 155,
    drop_only: true,
    unique_drop: true,
    base_stats: { HP: 45, DEF: 16, MDEF: 8 },
    modifiers: { dmg_cut_pct: [6, 10], hp_regen_pct: [2, 4], cover_pct: [10, 16] },
    tags: [],
    description: "国境関所を守る機甲隊長バルドが愛用した分厚い特製重鎧。仲間をかばって受け止める。"
  },
  {
    id: "uniq_crab_coral_gauntlet",
    name: "珊瑚甲羅の剛腕篭手",
    slot: "arms",
    sub_category: "篭手",
    min_level: 9,
    base_price: 145,
    drop_only: true,
    unique_drop: true,
    base_stats: { DEF: 12, ATK: 7, HP: 30 },
    modifiers: { counter_pct: [10, 16], water_dmg_pct: [8, 14] },
    tags: [],
    description: "ベルーガ珊瑚の硬殻を加工した剛腕篭手。水撃とカウンターに優れる。"
  },
  {
    id: "uniq_jelly_storm_wand",
    name: "雷雲クラゲの放電ワンド",
    element: "thunder",
    slot: "main_weapon",
    weapon_type: "wand",
    sub_category: "ワンド",
    min_level: 10,
    base_price: 165,
    drop_only: true,
    unique_drop: true,
    base_stats: { MATK: 20, MP: 18, SPD: 6 },
    modifiers: { thunder_dmg_pct: [12, 18], status_chance_pct: [6, 12] },
    grant_skill_id: "skill_eq_jelly_arc_pulse",
    tags: ["weapon:wand"],
    description: "雷雲クラゲの蓄電器官を封じた細杖。感電など状態異常を誘発しやすい。"
  },
  {
    id: "uniq_sahuagin_trident",
    name: "深海兵の三叉槍",
    element: "water",
    slot: "main_weapon",
    weapon_type: "spear",
    sub_category: "槍",
    min_level: 12,
    base_price: 195,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 34, SPD: 10, TEC: 9 },
    modifiers: { water_dmg_pct: [12, 18], follow_up_pct: [7, 13] },
    grant_skill_id: "skill_eq_abyss_trident",
    tags: ["weapon:spear"],
    description: "深海槍兵サハギンが振るう水波の三叉槍。連続突きの追撃が出やすい。"
  },
  {
    id: "uniq_kraken_abyss_staff",
    name: "深海王の蒼淵杖",
    element: "water",
    slot: "main_weapon",
    weapon_type: "staff",
    sub_category: "杖",
    min_level: 15,
    base_price: 235,
    drop_only: true,
    unique_drop: true,
    base_stats: { MATK: 42, MP: 40, MDEF: 15 },
    modifiers: { water_dmg_pct: [16, 24], reaction_dmg_pct: [12, 20] },
    grant_skill_id: "skill_eq_kraken_maelstrom_staff",
    tags: ["weapon:staff"],
    description: "深海王クラーケンの秘宝杖。水流魔術と属性連携の威力を大きく高める。"
  },
  {
    id: "uniq_sea_dragon_amulet",
    name: "蒼海竜の潮鳴り護符",
    slot: "accessory_b",
    sub_category: "護符",
    min_level: 16,
    base_price: 255,
    drop_only: true,
    unique_drop: true,
    base_stats: { HP: 52, MP: 24, SPD: 8, LUK: 8 },
    modifiers: { init_ct_pct: [14, 24], rarity_up_pct: [10, 18] },
    tags: [],
    description: "海竜の逆鱗を封じた蒼い護符。初動を早め希少装備を引き寄せる。"
  },
  {
    id: "uniq_admiral_coat",
    name: "海門提督の蒸気礼服",
    slot: "body",
    sub_category: "軽鎧",
    min_level: 17,
    base_price: 265,
    drop_only: true,
    unique_drop: true,
    base_stats: { HP: 72, DEF: 18, MDEF: 16, SPD: 8 },
    modifiers: { gold_gain_pct: [12, 20], exp_gain_pct: [10, 16] },
    tags: [],
    description: "海門提督ヴァルガスの装飾礼服。冒険の実入りを底上げする。"
  },
  {
    id: "uniq_hound_gear_greaves",
    name: "歯車猟犬の駆動具足",
    slot: "legs",
    sub_category: "具足",
    min_level: 19,
    base_price: 245,
    drop_only: true,
    unique_drop: true,
    base_stats: { SPD: 12, DEF: 14, ATK: 8 },
    modifiers: { init_ct_pct: [14, 22], follow_up_pct: [6, 12] },
    tags: [],
    description: "精密歯車のバネが脚力を補助する機工具足。"
  },
  {
    id: "uniq_steam_piston_gloves",
    name: "高圧蒸気ガントレット",
    slot: "arms",
    sub_category: "篭手",
    min_level: 22,
    base_price: 275,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 16, DEF: 18, HP: 55 },
    modifiers: { def_pen_pct: [8, 15], fire_dmg_pct: [10, 16] },
    tags: [],
    description: "蒸気ピストンが打撃を押し込み、硬い装甲を貫く重装篭手。"
  },
  {
    id: "uniq_drone_arc_gun",
    name: "高圧ドローンの電磁魔導銃",
    element: "thunder",
    slot: "main_weapon",
    weapon_type: "gun",
    sub_category: "魔導銃",
    min_level: 24,
    base_price: 300,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 34, MATK: 22, TEC: 12 },
    modifiers: { thunder_dmg_pct: [14, 22], status_chance_pct: [8, 14] },
    grant_skill_id: "skill_eq_arc_railshot",
    tags: ["weapon:gun"],
    description: "ドローンの高圧放電コイルを組み込んだ電磁魔導銃。"
  },
  {
    id: "uniq_orgel_clock_gun",
    name: "女王オルゴールの奏鳴銃",
    slot: "main_weapon",
    weapon_type: "gun",
    sub_category: "魔導銃",
    min_level: 26,
    base_price: 345,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 40, MATK: 28, SPD: 14 },
    modifiers: { init_ct_pct: [16, 26], reaction_dmg_pct: [14, 22] },
    grant_skill_id: "skill_eq_orgel_symphony",
    tags: ["weapon:gun"],
    description: "自動人形女王の楽章を弾丸に乗せる特別製の魔導銃。"
  },
  {
    id: "uniq_chronos_pocketwatch",
    name: "時の番人の懐中時計",
    slot: "accessory_a",
    sub_category: "護符",
    min_level: 27,
    base_price: 360,
    drop_only: true,
    unique_drop: true,
    base_stats: { SPD: 16, TEC: 14, MP: 24 },
    modifiers: { init_ct_pct: [18, 28], mp_cost_cut_pct: [10, 16] },
    grant_skill_id: "skill_eq_chrono_accel",
    tags: [],
    description: "クロノスから回収された時空歯車内蔵の懐中時計。"
  },
  {
    id: "uniq_scorpion_venom_dagger",
    name: "紅蠍の毒針ダガー",
    slot: "main_weapon",
    weapon_type: "dagger",
    sub_category: "短剣",
    min_level: 30,
    base_price: 355,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 42, SPD: 16, TEC: 16 },
    modifiers: { status_chance_pct: [10, 18], reaction_dmg_pct: [12, 20] },
    grant_skill_id: "skill_eq_venom_twin_fang",
    tags: ["weapon:dagger"],
    description: "毒蠍の尾針を磨いた紅色の短剣。状態異常と連携の起点に強い。"
  },
  {
    id: "uniq_djinn_mirage_grimoire",
    name: "蜃気楼精霊の幻書",
    slot: "sub_weapon",
    sub_weapon_type: "grimoire",
    sub_category: "魔導書",
    min_level: 33,
    base_price: 375,
    drop_only: true,
    unique_drop: true,
    base_stats: { MATK: 34, MP: 34, MDEF: 16 },
    modifiers: { mp_cost_cut_pct: [10, 16], fire_dmg_pct: [12, 20] },
    grant_skill_id: "skill_eq_mirage_flare_book",
    tags: ["sub:grimoire"],
    description: "陽炎の魔導文字が記された砂漠精霊の秘本。"
  },
  {
    id: "uniq_jackal_obsidian_axe",
    name: "黒曜砂狼の断骨斧",
    element: "dark",
    slot: "main_weapon",
    weapon_type: "axe",
    sub_category: "斧",
    min_level: 36,
    base_price: 410,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 56, HP: 70, TEC: 12 },
    modifiers: { def_pen_pct: [12, 20], lifesteal_pct: [5, 9], lifesteal_cap_pct: [4, 7] },
    grant_skill_id: "skill_eq_obsidian_cleave",
    tags: ["weapon:axe"],
    description: "黒曜石の刃を持つ砂狼由来の戦斧。敵の防御を砕き生気を奪う。"
  },
  {
    id: "uniq_pharaoh_sun_crown",
    name: "太陽王の黄金冠",
    slot: "head",
    sub_category: "兜",
    min_level: 38,
    base_price: 460,
    drop_only: true,
    unique_drop: true,
    base_stats: { HP: 95, DEF: 28, MDEF: 28, LUK: 20 },
    modifiers: { gold_gain_pct: [18, 28], rarity_up_pct: [16, 26] },
    tags: [],
    description: "黄金墓所の守護霊が授ける王冠。財宝と幸運を呼び込む。"
  },
  {
    id: "uniq_valkyrie_ice_tiara",
    name: "氷乙女の星冠",
    slot: "head",
    sub_category: "帽子",
    min_level: 46,
    base_price: 495,
    drop_only: true,
    unique_drop: true,
    base_stats: { MATK: 28, MDEF: 34, MP: 42 },
    modifiers: { ice_dmg_pct: [14, 24], mp_cost_cut_pct: [10, 18] },
    tags: [],
    description: "氷晶の戦乙女が戴いていた澄んだ氷冠。氷魔法を効率化・強化する。"
  },
  {
    id: "uniq_frost_dragon_mail",
    name: "古蒼氷竜の大鎧",
    slot: "body",
    sub_category: "重鎧",
    min_level: 52,
    base_price: 575,
    drop_only: true,
    unique_drop: true,
    base_stats: { HP: 185, DEF: 56, MDEF: 44 },
    modifiers: { dmg_cut_pct: [10, 16], status_resist_pct: [18, 28], hp_regen_pct: [3, 6] },
    tags: [],
    description: "ニヴルヘイムの凍鱗で仕立てた重厚な神域の鎧。"
  },
  {
    id: "uniq_seraph_star_robe",
    name: "熾天使の星羽衣",
    slot: "body",
    sub_category: "ローブ",
    min_level: 58,
    base_price: 620,
    drop_only: true,
    unique_drop: true,
    base_stats: { HP: 170, MP: 68, DEF: 42, MDEF: 58 },
    modifiers: { heal_power_pct: [16, 26], mp_regen_flat: [2, 4] },
    tags: [],
    description: "星屑の熾天使が纏っていた聖衣。回復術と魔力再生に優れる。"
  },
  {
    id: "uniq_sovereign_genesis_blade",
    name: "星環の創世大剣",
    element: "holy",
    slot: "main_weapon",
    weapon_type: "greatsword",
    sub_category: "大剣",
    min_level: 68,
    base_price: 780,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 136, MATK: 72, HP: 195, SPD: 24 },
    modifiers: { def_pen_pct: [16, 24], reaction_dmg_pct: [18, 28], boss_dmg_pct: [16, 24] },
    grant_skill_id: "skill_eq_genesis_slash",
    tags: ["weapon:greatsword"],
    description: "古神エテルナが振るった創世の大剣。あらゆる強敵を両断する。"
  },
  {
    id: "uniq_metal_slime_helm",
    name: "白銀メタルの兜",
    slot: "head",
    sub_category: "兜",
    min_level: 1,
    base_price: 220,
    drop_only: true,
    unique_drop: true,
    base_stats: { DEF: 18, MDEF: 18, HP: 30 },
    modifiers: { dmg_cut_pct: [8, 14], status_resist_pct: [20, 32], exp_gain_pct: [12, 20] },
    tags: [],
    description: "はぐれメタルスライムの硬質な体液から鍛えられた白銀兜。"
  },
  {
    id: "uniq_golden_goblin_pouch",
    name: "黄金ゴブリンの財宝袋",
    slot: "accessory_b",
    sub_category: "護符",
    min_level: 1,
    base_price: 240,
    drop_only: true,
    unique_drop: true,
    base_stats: { LUK: 18, SPD: 6 },
    modifiers: { gold_gain_pct: [20, 32], drop_rate_pct: [10, 16], rarity_up_pct: [14, 24] },
    tags: [],
    description: "はぐれ黄金ゴブリンが肌身離さず持っていた幸運の宝袋。"
  },
  // === 新規追加・通常敵24体用 固有レアドロップ装備 ===
  // アルカディア
  {
    id: "uniq_rabbit_horn_bow",
    name: "角兎の速射弓",
    slot: "main_weapon",
    weapon_type: "bow",
    sub_category: "弓",
    min_level: 2,
    base_price: 55,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 8, SPD: 4, TEC: 4 },
    modifiers: { follow_up_pct: [4, 8], crit_rate_pct: [3, 6] },
    tags: ["weapon:bow"],
    description: "ホーンラビットの鋭い角をしならせて作った軽快な短弓。"
  },
  {
    id: "uniq_boar_tusk_axe",
    name: "大猪の牙戦斧",
    slot: "main_weapon",
    weapon_type: "axe",
    sub_category: "斧",
    min_level: 3,
    base_price: 68,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 12, HP: 18 },
    modifiers: { def_pen_pct: [5, 9], crit_dmg_pct: [6, 12] },
    tags: ["weapon:axe"],
    description: "突進猪の太い牙を刃に据えた豪快な戦斧。"
  },
  {
    id: "uniq_wisp_lantern_orb",
    name: "青火精の魔導書",
    slot: "sub_weapon",
    sub_weapon_type: "grimoire",
    sub_category: "魔導書",
    min_level: 5,
    base_price: 88,
    drop_only: true,
    unique_drop: true,
    base_stats: { MATK: 8, MP: 14, MDEF: 4 },
    modifiers: { fire_dmg_pct: [8, 14], mp_cost_cut_pct: [4, 8] },
    tags: ["sub:grimoire"],
    description: "遺跡のウィスプの青い鬼火を封じた小さな魔導書。"
  },
  {
    id: "uniq_wraith_prayer_mace",
    name: "亡霊司祭の鎮魂槌",
    element: "holy",
    slot: "main_weapon",
    weapon_type: "mace",
    sub_category: "メイス",
    min_level: 6,
    base_price: 108,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 11, MATK: 11, MDEF: 5 },
    modifiers: { heal_power_pct: [10, 16], status_resist_pct: [10, 16] },
    tags: ["weapon:mace"],
    description: "地下礼拝堂の亡霊司祭が抱えていた古い祈祷槌。"
  },
  // ベルーガ
  {
    id: "uniq_pirate_cutlass",
    name: "海賊隊員の曲刀",
    slot: "main_weapon",
    weapon_type: "sword",
    sub_category: "剣",
    min_level: 10,
    base_price: 165,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 20, SPD: 7, LUK: 5 },
    modifiers: { gold_gain_pct: [10, 18], follow_up_pct: [5, 10] },
    tags: ["weapon:sword"],
    description: "潮風街道を荒らす海賊隊員が愛用する業物の曲刀。"
  },
  {
    id: "uniq_coral_greatsword",
    name: "岩礁巨人の珊瑚大剣",
    element: "water",
    slot: "main_weapon",
    weapon_type: "greatsword",
    sub_category: "大剣",
    min_level: 12,
    base_price: 188,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 39, DEF: 10, HP: 54 },
    modifiers: { water_dmg_pct: [10, 16], def_pen_pct: [6, 12] },
    tags: ["weapon:greatsword"],
    description: "堅い深海珊瑚を削り出して鍛えられた重量級の大剣。"
  },
  {
    id: "uniq_sailor_tricorne",
    name: "亡霊水夫の三角帽",
    slot: "head",
    sub_category: "帽子",
    min_level: 14,
    base_price: 205,
    drop_only: true,
    unique_drop: true,
    base_stats: { MDEF: 10, SPD: 8, LUK: 8 },
    modifiers: { drop_rate_pct: [6, 10], status_resist_pct: [12, 20] },
    tags: [],
    description: "沈没船を彷徨う水夫が残した塩風染みの三角帽。"
  },
  {
    id: "uniq_siren_pearl_earring",
    name: "セイレーンの真珠耳飾",
    slot: "accessory_b",
    sub_category: "耳飾り",
    min_level: 15,
    base_price: 225,
    drop_only: true,
    unique_drop: true,
    base_stats: { MATK: 12, MP: 22, MDEF: 8 },
    modifiers: { water_dmg_pct: [10, 18], heal_power_pct: [10, 16] },
    tags: [],
    description: "海竜洞の歌姫が宿した蒼い真珠の耳飾り。"
  },
  // ギアヘイム
  {
    id: "uniq_brass_buckler",
    name: "真鍮騎士の歯車盾",
    slot: "sub_weapon",
    sub_weapon_type: "shield",
    sub_category: "盾",
    min_level: 20,
    base_price: 265,
    drop_only: true,
    unique_drop: true,
    base_stats: { DEF: 22, HP: 58, MDEF: 12 },
    modifiers: { dmg_cut_pct: [6, 11], counter_pct: [10, 16] },
    tags: ["weapon:shield"],
    description: "歯車が噛み合い衝撃を受け流す真鍮騎士の盾。"
  },
  {
    id: "uniq_boiler_iron_axe",
    name: "ボイラー兵の蒸気戦斧",
    element: "fire",
    slot: "main_weapon",
    weapon_type: "axe",
    sub_category: "斧",
    min_level: 22,
    base_price: 290,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 38, HP: 48, DEF: 8 },
    modifiers: { fire_dmg_pct: [12, 20], def_pen_pct: [8, 14] },
    tags: ["weapon:axe"],
    description: "高圧蒸気を噴き出して切断力を高める機工戦斧。"
  },
  {
    id: "uniq_clockbat_wing_bow",
    name: "歯車翼の連射弓",
    element: "wind",
    slot: "main_weapon",
    weapon_type: "bow",
    sub_category: "弓",
    min_level: 25,
    base_price: 325,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 36, SPD: 14, TEC: 12 },
    modifiers: { wind_dmg_pct: [12, 20], follow_up_pct: [8, 14] },
    tags: ["weapon:bow"],
    description: "時計塔の歯車コウモリの翼膜を再利用した高速弓。"
  },
  {
    id: "uniq_turret_targeting_visor",
    name: "魔導砲台の照準眼鏡",
    slot: "head",
    sub_category: "兜",
    min_level: 25,
    base_price: 335,
    drop_only: true,
    unique_drop: true,
    base_stats: { DEF: 16, TEC: 14, ATK: 10 },
    modifiers: { crit_rate_pct: [6, 11], boss_dmg_pct: [10, 16] },
    tags: [],
    description: "廃棄工場の砲台に組み込まれていた精密照準スコープ。"
  },
  // ザハール
  {
    id: "uniq_bandit_sand_bow",
    name: "紅砂盗賊の曲弓",
    element: "earth",
    slot: "main_weapon",
    weapon_type: "bow",
    sub_category: "弓",
    min_level: 31,
    base_price: 360,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 48, SPD: 16, LUK: 12 },
    modifiers: { earth_dmg_pct: [12, 20], gold_gain_pct: [12, 20] },
    grant_skill_id: "skill_eq_sand_volley",
    tags: ["weapon:bow"],
    description: "砂丘の略奪者が扱うしなやかな複合曲弓。"
  },
  {
    id: "uniq_worm_carapace_mail",
    name: "流砂ワームの外殻鎧",
    slot: "body",
    sub_category: "重鎧",
    min_level: 34,
    base_price: 390,
    drop_only: true,
    unique_drop: true,
    base_stats: { HP: 115, DEF: 38, MDEF: 20 },
    modifiers: { dmg_cut_pct: [8, 13], status_resist_pct: [14, 24] },
    tags: [],
    description: "砂を穿つ大ワームの硬質な甲殻で編んだ重鎧。"
  },
  {
    id: "uniq_mummy_ankh_staff",
    name: "黄金ミイラの聖呪杖",
    element: "dark",
    slot: "main_weapon",
    weapon_type: "staff",
    sub_category: "杖",
    min_level: 37,
    base_price: 425,
    drop_only: true,
    unique_drop: true,
    base_stats: { MATK: 80, MP: 58, MDEF: 24 },
    modifiers: { dark_dmg_pct: [12, 20], status_chance_pct: [10, 16] },
    tags: ["weapon:staff"],
    description: "黄金墓所のミイラ呪術師が握っていた秘宝の杖。"
  },
  {
    id: "uniq_sentinel_obsidian_spear",
    name: "黒曜守護像の冥槍",
    element: "dark",
    slot: "main_weapon",
    weapon_type: "spear",
    sub_category: "槍",
    min_level: 38,
    base_price: 440,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 84, DEF: 22, SPD: 19 },
    modifiers: { def_pen_pct: [12, 18], reaction_dmg_pct: [12, 20] },
    tags: ["weapon:spear"],
    description: "黒曜石の呪宝庫を守る守護像の長槍。装甲を鋭く貫く。"
  },
  // ノルンヘイム
  {
    id: "uniq_yeti_frost_gauntlet",
    name: "剛腕イエティの氷毛篭手",
    slot: "arms",
    sub_category: "篭手",
    min_level: 43,
    base_price: 475,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 24, HP: 90, DEF: 28 },
    modifiers: { ice_dmg_pct: [12, 20], counter_pct: [10, 18] },
    tags: [],
    description: "極寒を耐え抜くイエティの剛毛を縫い込んだ戦篭手。"
  },
  {
    id: "uniq_frostmage_icicle_wand",
    name: "霜魔導師の氷晶ワンド",
    element: "ice",
    slot: "main_weapon",
    weapon_type: "wand",
    sub_category: "ワンド",
    min_level: 46,
    base_price: 505,
    drop_only: true,
    unique_drop: true,
    base_stats: { MATK: 68, MP: 48, SPD: 14 },
    modifiers: { ice_dmg_pct: [16, 24], mp_cost_cut_pct: [10, 16] },
    grant_skill_id: "skill_eq_frozen_nova_wand",
    tags: ["weapon:wand"],
    description: "溶けぬ万年氷を削り出して作られた高純度の魔杖。"
  },
  {
    id: "uniq_einherjar_greaves",
    name: "蒼氷英霊の戦靴",
    slot: "legs",
    sub_category: "具足",
    min_level: 49,
    base_price: 540,
    drop_only: true,
    unique_drop: true,
    base_stats: { DEF: 28, MDEF: 24, SPD: 22 },
    modifiers: { init_ct_pct: [16, 26], follow_up_pct: [8, 15] },
    tags: [],
    description: "凍土の英霊殿に祀られる蒼氷騎士の軽量具足。"
  },
  {
    id: "uniq_blizzard_crystal_ring",
    name: "吹雪精霊の凍星指輪",
    slot: "accessory_a",
    sub_category: "指輪",
    min_level: 51,
    base_price: 565,
    drop_only: true,
    unique_drop: true,
    base_stats: { MATK: 26, MDEF: 22, MP: 36 },
    modifiers: { ice_dmg_pct: [14, 22], mp_regen_flat: [2, 3] },
    tags: [],
    description: "氷窟に吹き荒れる吹雪の魔力を宿した澄んだ指輪。"
  },
  // エテルナ
  {
    id: "uniq_astral_aegis_shield",
    name: "星界機兵の聖光盾",
    slot: "sub_weapon",
    sub_weapon_type: "shield",
    sub_category: "盾",
    min_level: 60,
    base_price: 650,
    drop_only: true,
    unique_drop: true,
    base_stats: { DEF: 54, MDEF: 46, HP: 145 },
    modifiers: { dmg_cut_pct: [10, 16], holy_dmg_pct: [12, 20], cover_pct: [14, 22], thorns_pct: [12, 18] },
    grant_skill_id: "skill_eq_aegis_radiance",
    tags: ["weapon:shield"],
    description: "星辰回廊を守るガーディアンが掲げた光の重盾。味方をかばい、聖光の棘で報復する。"
  },
  {
    id: "uniq_observer_astrolabe",
    name: "時空観測者の星盤",
    slot: "accessory_b",
    sub_category: "護符",
    min_level: 62,
    base_price: 680,
    drop_only: true,
    unique_drop: true,
    base_stats: { SPD: 26, TEC: 24, LUK: 22 },
    modifiers: { init_ct_pct: [18, 28], rarity_up_pct: [14, 22] },
    grant_skill_id: "skill_eq_observer_foresight",
    tags: [],
    description: "星々の巡りを観測し好機を引き寄せる古代の星盤。"
  },
  {
    id: "uniq_void_tome_grimoire",
    name: "虚空精霊の禁呪魔導書",
    slot: "sub_weapon",
    sub_weapon_type: "grimoire",
    sub_category: "魔導書",
    min_level: 65,
    base_price: 720,
    drop_only: true,
    unique_drop: true,
    base_stats: { MATK: 58, MP: 64, MDEF: 34 },
    modifiers: { dark_dmg_pct: [16, 26], reaction_dmg_pct: [14, 24] },
    grant_skill_id: "skill_eq_void_catastrophe",
    tags: ["sub:grimoire"],
    description: "虚空の星見台で浮かび続けていた禁じられた魔導書。"
  },
  {
    id: "uniq_stardrake_halberd",
    name: "星屑竜兵の星辰戟",
    element: "holy",
    slot: "main_weapon",
    weapon_type: "spear",
    sub_category: "槍",
    min_level: 68,
    base_price: 760,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 130, MATK: 58, SPD: 30 },
    modifiers: { def_pen_pct: [14, 22], crit_dmg_pct: [16, 26] },
    grant_skill_id: "skill_eq_stardrake_thrust",
    tags: ["weapon:spear"],
    description: "星環の玉座を守護する竜兵が携える星辰の長戟。"
  },
  // === 秘境エンドボス3体専用ユニーク装備（各3種・計9種） ===
  {
    id: "uniq_leviathan_abyss_spear",
    name: "深淵海竜の蒼穹矛",
    element: "water",
    slot: "main_weapon",
    weapon_type: "spear",
    sub_category: "槍",
    min_level: 80,
    base_price: 1200,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 158, MATK: 84, HP: 240, SPD: 32 },
    modifiers: { water_dmg_pct: [18, 28], boss_dmg_pct: [12, 20], def_pen_pct: [12, 20] },
    grant_skill_id: "skill_eq_leviathan_surge",
    tags: ["weapon:spear"],
    description: "深淵海竜リヴァイアサンが守護していた伝説の水矛。全体浸水奥義『深淵リヴァイアサン』を宿す。"
  },
  {
    id: "uniq_mirage_emperor_bow",
    name: "ベヒーモスの日蝕大弓",
    element: "fire",
    slot: "main_weapon",
    weapon_type: "bow",
    sub_category: "弓",
    min_level: 90,
    base_price: 1500,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 182, SPD: 40, TEC: 36, LUK: 28 },
    modifiers: { fire_dmg_pct: [20, 30], crit_rate_pct: [10, 16], crit_dmg_pct: [18, 28] },
    grant_skill_id: "skill_eq_solar_eclipse_arrows",
    tags: ["weapon:bow"],
    description: "砂塵巨獣ベヒーモスの魔力が宿る灼熱の大弓。『日蝕の黄金矢雨』を解き放つ。"
  },
  {
    id: "uniq_origin_astral_grimoire",
    name: "原初星竜の創世書",
    slot: "sub_weapon",
    sub_weapon_type: "grimoire",
    sub_category: "魔導書",
    min_level: 105,
    base_price: 2000,
    drop_only: true,
    unique_drop: true,
    base_stats: { MATK: 138, MP: 145, MDEF: 82, SPD: 36, LUK: 38 },
    modifiers: { holy_dmg_pct: [22, 34], reaction_dmg_pct: [20, 30], mp_cost_cut_pct: [12, 20], rarity_up_pct: [18, 28] },
    grant_skill_id: "skill_eq_origin_singularity",
    tags: ["sub:grimoire"],
    description: "原初星竜バハムートの叡智が刻まれた創世の禁書。究極奥義『原初星環・創世光』を使用可能にする。"
  },
  {
    id: "uniq_leviathan_scale_mail",
    name: "海竜王の蒼鱗鎧",
    slot: "body",
    sub_category: "重鎧",
    min_level: 80,
    base_price: 1250,
    drop_only: true,
    unique_drop: true,
    base_stats: { HP: 360, DEF: 112, MDEF: 108, SPD: 16 },
    modifiers: { dmg_cut_pct: [10, 16], status_resist_pct: [18, 28], hp_regen_pct: [4, 7], heal_power_pct: [14, 24] },
    grant_skill_id: "skill_eq_leviathan_aegis",
    tags: ["armor:heavy"],
    description: "深淵海竜リヴァイアサンの蒼鱗で編まれた伝説鎧。全体大回復『深海癒しの潮』を宿す。"
  },
  {
    id: "uniq_leviathan_abyss_pearl",
    name: "深淵の海竜宝珠",
    slot: "accessory_a",
    sub_category: "装飾品",
    min_level: 80,
    base_price: 1180,
    drop_only: true,
    unique_drop: true,
    base_stats: { MATK: 76, MP: 85, SPD: 26, LUK: 30 },
    modifiers: { water_dmg_pct: [16, 26], thunder_dmg_pct: [16, 26], mp_regen_flat: [2, 4], mp_cost_cut_pct: [10, 18], drop_rate_pct: [10, 18] },
    tags: [],
    description: "深淵海竜リヴァイアサンの体内で結晶化した極上の蒼宝珠。魔力循環と水・雷の威力を極める。"
  },
  {
    id: "uniq_behemoth_titan_blade",
    name: "巨獣王の覇砕大剣",
    slot: "main_weapon",
    weapon_type: "greatsword",
    sub_category: "大剣",
    min_level: 90,
    base_price: 1580,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 215, HP: 320, DEF: 48, TEC: 24 },
    modifiers: { def_pen_pct: [16, 26], crit_dmg_pct: [20, 32], lifesteal_pct: [6, 12], lifesteal_cap_pct: [6, 12], boss_dmg_pct: [14, 24] },
    grant_skill_id: "skill_eq_behemoth_meteor",
    tags: ["weapon:greatsword"],
    description: "砂塵巨獣ベヒーモスの角と剛骨から鍛えた無属性大剣。超重撃『巨獣メテオインパクト』を宿す。"
  },
  {
    id: "uniq_behemoth_war_gauntlet",
    name: "ベヒーモスの剛腕篭手",
    slot: "arms",
    sub_category: "篭手",
    min_level: 90,
    base_price: 1460,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 68, DEF: 74, HP: 220, TEC: 26 },
    modifiers: { atk_pct: [10, 18], follow_up_pct: [10, 18], counter_pct: [14, 24], crit_rate_pct: [6, 12] },
    tags: [],
    description: "砂塵巨獣ベヒーモスの覇気を封じた重篭手。反撃と追撃の猛攻を叩き込む前衛最終装備。"
  },
  {
    id: "uniq_bahamut_astral_sword",
    name: "星竜王の天翔聖剣",
    element: "holy",
    slot: "main_weapon",
    weapon_type: "sword",
    sub_category: "剣",
    min_level: 105,
    base_price: 2100,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 196, MATK: 145, SPD: 42, TEC: 38 },
    modifiers: { holy_dmg_pct: [20, 32], crit_rate_pct: [10, 16], follow_up_pct: [12, 20], def_pen_pct: [16, 26] },
    grant_skill_id: "skill_eq_bahamut_megaflare",
    tags: ["weapon:sword"],
    description: "原初星竜バハムートの星翼を象った片手聖剣。『原初星竜の創世書』と同時装備可能。奥義『星竜メガフレア・ブレイド』を宿す。"
  },
  {
    id: "uniq_bahamut_star_crown",
    name: "バハムートの星環宝冠",
    slot: "accessory_b",
    sub_category: "装飾品",
    min_level: 105,
    base_price: 2050,
    drop_only: true,
    unique_drop: true,
    base_stats: { HP: 280, MP: 120, ATK: 62, MATK: 62, DEF: 56, MDEF: 56, SPD: 34, TEC: 30, LUK: 42 },
    modifiers: { init_ct_pct: [20, 35], reaction_dmg_pct: [18, 28], dmg_cut_pct: [8, 14], rarity_up_pct: [20, 32] },
    tags: [],
    description: "原初星竜バハムートの戴く星環の王冠。全能力・開幕CT・連携火力・レア度UPを極限まで高める至高の装飾品。"
  },
  // === 秘境覚醒深度（深度1 / 3 / 5）限定ドロップ固有装備 9種 ===
  {
    id: "uniq_leviathan_abyss_tome",
    name: "海竜王の深淵魔導書",
    slot: "sub_weapon",
    sub_weapon_type: "grimoire",
    sub_category: "魔導書",
    min_level: 92,
    base_price: 1650,
    drop_only: true,
    unique_drop: true,
    base_stats: { MATK: 128, MP: 125, MDEF: 72, SPD: 30 },
    modifiers: { water_dmg_pct: [20, 30], ice_dmg_pct: [18, 28], status_chance_pct: [10, 18], mp_cost_cut_pct: [10, 16] },
    tags: ["sub:grimoire"],
    description: "【リヴァイアサン・深度1〜】深海の魔力を封じ込めた蒼い禁書。水・氷属性と異常付与率を極限強化。"
  },
  {
    id: "uniq_leviathan_tidal_helm",
    name: "深海竜の蒼穹冠",
    slot: "head",
    sub_category: "兜",
    min_level: 116,
    base_price: 2200,
    drop_only: true,
    unique_drop: true,
    base_stats: { HP: 420, DEF: 118, MDEF: 128, MATK: 68, SPD: 26 },
    modifiers: { dmg_cut_pct: [10, 16], heal_power_pct: [18, 28], status_resist_pct: [22, 34] },
    grant_skill_id: "skill_eq_leviathan_deluge",
    tags: ["armor:heavy"],
    description: "【リヴァイアサン・深度3〜】深淵の潮が宿る伝説の冠。攻癒一体奥義『アビス・デリュージ』を宿す。"
  },
  {
    id: "uniq_leviathan_ocean_crest",
    name: "海竜覚醒の紋章",
    slot: "crest",
    rarity: "legendary",
    sub_category: "紋章",
    min_level: 140,
    base_price: 3200,
    drop_only: true,
    unique_drop: true,
    base_stats: { HP: 380, MP: 140, MATK: 96, MDEF: 88, SPD: 40 },
    modifiers: { water_dmg_pct: [24, 36], ice_dmg_pct: [24, 36], reaction_dmg_pct: [18, 28], mp_regen_flat: [3, 5] },
    grant_skill_id: "skill_eq_leviathan_abyss_roar",
    tags: [],
    description: "【リヴァイアサン・深度5〜】覚醒した海竜の蒼核紋章。極大奥義『深淵海竜の蒼咆哮』を解放する。"
  },
  {
    id: "uniq_behemoth_magma_axe",
    name: "砂塵巨獣の熔岩戦斧",
    element: "fire",
    slot: "main_weapon",
    weapon_type: "axe",
    sub_category: "斧",
    min_level: 102,
    base_price: 1950,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 248, HP: 360, DEF: 62, TEC: 26 },
    modifiers: { fire_dmg_pct: [22, 34], def_pen_pct: [16, 26], lifesteal_pct: [8, 14], lifesteal_cap_pct: [8, 14], boss_dmg_pct: [16, 24] },
    tags: ["weapon:axe"],
    description: "【ベヒーモス・深度1〜】熔岩の角を鍛え上げた重戦斧。高吸血・防御貫通・火属性を兼備。"
  },
  {
    id: "uniq_behemoth_titan_greaves",
    name: "巨獣王の覇道具足",
    slot: "legs",
    sub_category: "具足",
    min_level: 126,
    base_price: 2500,
    drop_only: true,
    unique_drop: true,
    base_stats: { HP: 480, DEF: 146, ATK: 78, MDEF: 92 },
    modifiers: { dmg_cut_pct: [12, 18], counter_pct: [16, 26], crit_dmg_pct: [20, 32] },
    grant_skill_id: "skill_eq_behemoth_quake",
    tags: ["armor:heavy"],
    description: "【ベヒーモス・深度3〜】大地を踏み砕く巨獣の重具足。DEF参照奥義『タイタン・カタストロフ』を宿す。"
  },
  {
    id: "uniq_behemoth_earth_crest",
    name: "巨獣覚醒の紋章",
    slot: "crest",
    rarity: "legendary",
    sub_category: "紋章",
    min_level: 150,
    base_price: 3600,
    drop_only: true,
    unique_drop: true,
    base_stats: { HP: 520, ATK: 118, DEF: 96, SPD: 28, TEC: 38 },
    modifiers: { atk_pct: [14, 22], def_pen_pct: [18, 28], crit_dmg_pct: [26, 40], lifesteal_pct: [8, 14], lifesteal_cap_pct: [10, 16] },
    grant_skill_id: "skill_eq_behemoth_apocalypse",
    tags: [],
    description: "【ベヒーモス・深度5〜】覚醒した巨獣の覇核紋章。背水超奥義『砂塵巨獣の覇滅撃』を解放する。"
  },
  {
    id: "uniq_bahamut_astral_staff",
    name: "原初星竜の星辰長杖",
    element: "holy",
    slot: "main_weapon",
    weapon_type: "staff",
    sub_category: "長杖",
    min_level: 117,
    base_price: 2550,
    drop_only: true,
    unique_drop: true,
    base_stats: { MATK: 286, MP: 190, MDEF: 92, SPD: 42 },
    modifiers: { holy_dmg_pct: [24, 38], reaction_dmg_pct: [22, 34], mp_cost_cut_pct: [14, 22], crit_dmg_pct: [18, 28] },
    tags: ["weapon:staff"],
    description: "【バハムート・深度1〜】星環の光を束ねた完全両手の至高長杖。圧倒的魔力と連携火力を発揮。"
  },
  {
    id: "uniq_bahamut_genesis_plate",
    name: "創世星竜の神翼鎧",
    slot: "body",
    sub_category: "重鎧",
    min_level: 141,
    base_price: 3300,
    drop_only: true,
    unique_drop: true,
    base_stats: { HP: 640, MP: 160, DEF: 164, MDEF: 164, ATK: 60, MATK: 60 },
    modifiers: { dmg_cut_pct: [14, 22], status_resist_pct: [26, 40], hp_regen_pct: [6, 10], boss_dmg_pct: [18, 28] },
    grant_skill_id: "skill_eq_bahamut_teraflare",
    tags: ["armor:heavy"],
    description: "【バハムート・深度3〜】星竜の神翼から編まれた神話鎧。攻癒奥義『星竜テラフレア』を宿す。"
  },
  {
    id: "uniq_bahamut_origin_crest",
    name: "原初星竜の創世紋",
    slot: "crest",
    rarity: "legendary",
    sub_category: "紋章",
    min_level: 165,
    base_price: 4500,
    drop_only: true,
    unique_drop: true,
    base_stats: { HP: 460, MP: 200, ATK: 105, MATK: 125, DEF: 88, MDEF: 88, SPD: 46, TEC: 44, LUK: 52 },
    modifiers: { holy_dmg_pct: [28, 42], reaction_dmg_pct: [24, 36], init_ct_pct: [25, 40], rarity_up_pct: [26, 40] },
    grant_skill_id: "skill_eq_bahamut_exaflare",
    tags: [],
    description: "【バハムート・深度5〜】全秘境の頂点で輝く創世紋章。究極奥義『原初創世・エグザフレア』を解放する。"
  },
  // === ボス専用お供 固有ドロップ装備 10種（副短剣・矢筒・弾倉・メイス・ワンド・腕・脚の偏り補完） ===
  {
    id: "uniq_escort_corsair_offdagger",
    name: "海門親衛の波紋脇差",
    element: "water",
    slot: "sub_weapon",
    sub_weapon_type: "offhand_dagger",
    sub_category: "副短剣",
    min_level: 16,
    base_price: 220,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 20, SPD: 14, TEC: 11 },
    modifiers: { follow_up_pct: [8, 14], counter_pct: [6, 11], water_dmg_pct: [10, 16] },
    tags: ["sub:offhand_dagger"],
    description: "海門関所の親衛双刃士が佩いた波紋刃の脇差。連撃と受け流し反撃に優れる。"
  },
  {
    id: "uniq_escort_gear_magazine",
    name: "過給電磁コア弾倉",
    slot: "sub_weapon",
    sub_weapon_type: "magazine",
    sub_category: "弾倉",
    min_level: 27,
    base_price: 360,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 30, MATK: 26, TEC: 18 },
    modifiers: { def_pen_pct: [12, 20], thunder_dmg_pct: [12, 18], reaction_dmg_pct: [10, 16] },
    tags: ["sub:magazine"],
    description: "機工修復ドローンの高圧蓄電核を転用した弾倉。装甲貫通と雷連携威力を底上げする。"
  },
  {
    id: "uniq_escort_iron_mace",
    name: "蒸気鉄鎚メイス",
    element: "none",
    slot: "main_weapon",
    weapon_type: "mace",
    sub_category: "メイス",
    min_level: 28,
    base_price: 390,
    drop_only: true,
    unique_drop: true,
    base_stats: { HP: 95, ATK: 42, DEF: 28, MATK: 34 },
    modifiers: { cover_pct: [10, 16], heal_power_pct: [10, 16] },
    tags: ["weapon:mace"],
    description: "鉄門の蒸気盾兵が振るう無属性の重鉄鎚。守護かばうと回復力を両立する。"
  },
  {
    id: "uniq_escort_mirage_quiver",
    name: "陽炎の紅砂矢筒",
    slot: "sub_weapon",
    sub_weapon_type: "quiver",
    sub_category: "矢筒",
    min_level: 38,
    base_price: 540,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 42, TEC: 24, SPD: 16 },
    modifiers: { crit_dmg_pct: [18, 28], fire_dmg_pct: [12, 18], status_chance_pct: [8, 14], follow_up_pct: [7, 12] },
    tags: ["sub:quiver"],
    description: "蜃気楼の砂弓親衛が背負う熱砂の矢筒。灼熱の急所追撃と状態異常付与を助ける。"
  },
  {
    id: "uniq_escort_obsidian_wand",
    name: "黒曜呪祷の魔導ワンド",
    element: "dark",
    slot: "main_weapon",
    weapon_type: "wand",
    sub_category: "ワンド",
    min_level: 39,
    base_price: 560,
    drop_only: true,
    unique_drop: true,
    base_stats: { MP: 55, MATK: 68, MDEF: 24, SPD: 18 },
    modifiers: { dark_dmg_pct: [14, 22], status_chance_pct: [10, 16], mp_cost_cut_pct: [8, 14] },
    tags: ["weapon:wand"],
    description: "黒曜の呪祷師が操る片手魔導ワンド。MP負荷を抑えつつ闇呪と異常付与を高める。"
  },
  {
    id: "uniq_escort_valkyrie_gauntlets",
    name: "氷結盾乙女の戦籠手",
    slot: "arms",
    sub_category: "籠手",
    min_level: 52,
    base_price: 780,
    drop_only: true,
    unique_drop: true,
    base_stats: { HP: 125, ATK: 26, DEF: 48, MDEF: 34 },
    modifiers: { cover_pct: [10, 16], thorns_pct: [12, 18], counter_pct: [8, 14] },
    tags: ["armor:heavy"],
    description: "凍土の盾乙女が装備する堅牢な重籠手。かばう・棘反射・反撃の守護三拍子を備える。"
  },
  {
    id: "uniq_escort_frost_quiver",
    name: "蒼氷親衛の氷晶矢筒",
    slot: "sub_weapon",
    sub_weapon_type: "quiver",
    sub_category: "矢筒",
    min_level: 52,
    base_price: 820,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 56, TEC: 32, SPD: 22 },
    modifiers: { crit_rate_pct: [6, 10], crit_dmg_pct: [24, 36], ice_dmg_pct: [14, 22], follow_up_pct: [8, 14] },
    tags: ["sub:quiver"],
    description: "氷結晶の矢羽が冴え渡る親衛の矢筒。氷属性の会心追撃を極限まで研ぎ澄ます。"
  },
  {
    id: "uniq_escort_astral_boots",
    name: "熾天使の星翼脚甲",
    slot: "legs",
    sub_category: "脚甲",
    min_level: 68,
    base_price: 1120,
    drop_only: true,
    unique_drop: true,
    base_stats: { HP: 140, DEF: 40, MDEF: 46, SPD: 36, TEC: 24 },
    modifiers: { init_ct_pct: [14, 22], heal_power_pct: [12, 20], mp_regen_flat: [3, 5] },
    tags: ["armor:light"],
    description: "星環の熾天使従者が纏う光翼の脚甲。迅速な立ち上がりと安定した魔力循環をもたらす。"
  },
  {
    id: "uniq_escort_astral_magazine",
    name: "星辰過給の聖光弾倉",
    slot: "sub_weapon",
    sub_weapon_type: "magazine",
    sub_category: "弾倉",
    min_level: 68,
    base_price: 1180,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 64, MATK: 52, TEC: 32 },
    modifiers: { def_pen_pct: [18, 26], boss_dmg_pct: [14, 22], holy_dmg_pct: [16, 24], crit_dmg_pct: [18, 28] },
    tags: ["sub:magazine"],
    description: "星光を圧縮給弾する究極の魔導銃用弾倉。重装甲ボスを貫く聖属性火力を引き出す。"
  },
  {
    id: "uniq_escort_void_offdagger",
    name: "虚空双影の暗殺副短剣",
    element: "dark",
    slot: "sub_weapon",
    sub_weapon_type: "offhand_dagger",
    sub_category: "副短剣",
    min_level: 68,
    base_price: 1200,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 66, SPD: 36, TEC: 30 },
    modifiers: { follow_up_pct: [14, 22], chain_counter_pct: [14, 22], crit_rate_pct: [6, 11], lifesteal_pct: [5, 8] },
    tags: ["sub:offhand_dagger"],
    description: "虚空の双影刺客が振るった闇の副短剣。追撃・連続反撃・吸血を併せ持つ暗殺刃。"
  },
  // === 3帯（序盤・中盤・終盤）×全21カテゴリ補完＆未設定敵解消 固有ドロップ装備 15種 ===
  {
    id: "uniq_baldo_magazine",
    name: "バルド機甲の雷装弾倉",
    slot: "sub_weapon",
    sub_weapon_type: "magazine",
    sub_category: "弾倉",
    min_level: 8,
    base_price: 120,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 11, MATK: 9, TEC: 8 },
    modifiers: { def_pen_pct: [8, 13], thunder_dmg_pct: [8, 14] },
    tags: ["sub:magazine"],
    description: "機甲隊長バルドの主砲機構から転用された序盤向け弾倉。貫通と雷火力を底上げする。"
  },
  {
    id: "uniq_pirate_wind_quiver",
    name: "海賊団の潮風矢筒",
    slot: "sub_weapon",
    sub_weapon_type: "quiver",
    sub_category: "矢筒",
    min_level: 10,
    base_price: 145,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 13, TEC: 9, SPD: 8 },
    modifiers: { crit_dmg_pct: [12, 20], wind_dmg_pct: [8, 14], follow_up_pct: [5, 9] },
    tags: ["sub:quiver"],
    description: "潮風を纏う海賊特製の矢筒。序盤の弓ビルドを会心ダメと追撃で後押しする。"
  },
  {
    id: "uniq_steam_admiral_gun",
    name: "提督ヴァルガスの蒸気艦砲銃",
    element: "fire",
    slot: "main_weapon",
    weapon_type: "gun",
    sub_category: "魔導銃",
    min_level: 17,
    base_price: 290,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 34, MATK: 26, TEC: 16 },
    modifiers: { fire_dmg_pct: [12, 18], def_pen_pct: [10, 16], boss_dmg_pct: [8, 14] },
    tags: ["weapon:gun"],
    description: "海門提督の艦砲を携帯サイズに縮めた炎属性の魔導銃。装甲とボス相手に高火力。"
  },
  {
    id: "uniq_chrono_greaves",
    name: "クロノスの時空歯車脚甲",
    slot: "legs",
    sub_category: "脚甲",
    min_level: 27,
    base_price: 380,
    drop_only: true,
    unique_drop: true,
    base_stats: { HP: 80, DEF: 24, SPD: 22 },
    modifiers: { init_ct_pct: [12, 20], follow_up_pct: [8, 13] },
    tags: ["armor:light"],
    description: "時計塔番人の歯車を組み込んだ脚甲。開幕の立ち上がりと手数を大きく伸ばす。"
  },
  {
    id: "uniq_rail_colossus_shield",
    name: "鉄路巨兵の重機関盾",
    slot: "sub_weapon",
    sub_weapon_type: "shield",
    sub_category: "盾",
    min_level: 28,
    base_price: 410,
    drop_only: true,
    unique_drop: true,
    base_stats: { HP: 130, DEF: 42, MDEF: 28 },
    modifiers: { cover_pct: [12, 18], dmg_cut_pct: [6, 10], thorns_pct: [10, 16] },
    tags: ["weapon:shield"],
    description: "鉄路巨兵の前面装甲から鍛えられた重盾。かばう・被ダメ軽減・棘反射の三拍子が揃う。"
  },
  {
    id: "uniq_desert_mirage_charm",
    name: "流砂甲殻の陽炎護符",
    slot: "accessory_b",
    sub_category: "装飾品",
    min_level: 34,
    base_price: 470,
    drop_only: true,
    unique_drop: true,
    base_stats: { HP: 85, MDEF: 22, LUK: 24 },
    modifiers: { status_resist_pct: [12, 20], mp_regen_flat: [2, 4], drop_rate_pct: [6, 10], rarity_up_pct: [10, 16] },
    tags: [],
    description: "砂中ワームの殻から作られた陽炎の護符。耐久・MP循環・トレハン補正をバランスよく強化。"
  },
  {
    id: "uniq_mirage_ifrit_greatsword",
    name: "幻砂魔神の紅蓮大剣",
    element: "fire",
    slot: "main_weapon",
    weapon_type: "greatsword",
    sub_category: "大剣",
    min_level: 36,
    base_price: 560,
    drop_only: true,
    unique_drop: true,
    base_stats: { HP: 110, ATK: 92 },
    modifiers: { fire_dmg_pct: [16, 24], crit_dmg_pct: [18, 28], boss_dmg_pct: [10, 16] },
    tags: ["weapon:greatsword"],
    description: "紅蓮の陽炎を宿した完全両手の大剣。重厚な一撃と炎の会心火力でボスを粉砕する。"
  },
  {
    id: "uniq_anubis_offdagger",
    name: "呪王アヌビスの冥界副短剣",
    element: "dark",
    slot: "sub_weapon",
    sub_weapon_type: "offhand_dagger",
    sub_category: "副短剣",
    min_level: 39,
    base_price: 590,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 42, SPD: 24, TEC: 20 },
    modifiers: { follow_up_pct: [10, 16], counter_pct: [8, 14], lifesteal_pct: [4, 7], status_chance_pct: [8, 12] },
    tags: ["sub:offhand_dagger"],
    description: "呪王の審判を刻んだ漆黒の副短剣。追撃・反撃に加えて吸血と異常付与を備える。"
  },
  {
    id: "uniq_sand_emperor_sword",
    name: "砂塵将軍カシムの黄金曲刀",
    element: "earth",
    slot: "main_weapon",
    weapon_type: "sword",
    sub_category: "剣",
    min_level: 40,
    base_price: 620,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 76, SPD: 22, TEC: 18 },
    modifiers: { earth_dmg_pct: [14, 22], def_pen_pct: [10, 16], crit_rate_pct: [5, 9], chain_counter_pct: [10, 16] },
    tags: ["weapon:sword"],
    description: "ザハール最強の将軍が振るった黄金の片手曲刀。貫通・会心・連続反撃を兼ね備える。"
  },
  {
    id: "uniq_frost_wolf_dagger",
    name: "銀狼フェンリルの氷牙短剣",
    element: "ice",
    slot: "main_weapon",
    weapon_type: "dagger",
    sub_category: "短剣",
    min_level: 44,
    base_price: 690,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 72, SPD: 30, TEC: 22 },
    modifiers: { ice_dmg_pct: [14, 22], crit_rate_pct: [6, 10], follow_up_pct: [10, 16] },
    tags: ["weapon:dagger"],
    description: "吹雪を駆ける銀狼の牙を研ぎ上げた短剣。高速の会心連撃と氷属性追撃で敵を翻弄する。"
  },
  {
    id: "uniq_glacier_wyvern_mace",
    name: "氷河飛竜の白銀戦槌",
    element: "ice",
    slot: "main_weapon",
    weapon_type: "mace",
    sub_category: "メイス",
    min_level: 49,
    base_price: 780,
    drop_only: true,
    unique_drop: true,
    base_stats: { HP: 145, ATK: 68, DEF: 42, MATK: 62 },
    modifiers: { heal_power_pct: [14, 22], cover_pct: [10, 16], status_resist_pct: [14, 22] },
    tags: ["weapon:mace"],
    description: "飛竜の凍骨から鋳造された守護者の戦槌。前線維持と回復力を終盤水準で支える。"
  },
  {
    id: "uniq_brunhilde_sword",
    name: "戦乙女長ブリュンヒルデの氷刃剣",
    element: "ice",
    slot: "main_weapon",
    weapon_type: "sword",
    sub_category: "剣",
    min_level: 50,
    base_price: 880,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 94, MATK: 64, SPD: 26 },
    modifiers: { ice_dmg_pct: [18, 28], crit_dmg_pct: [20, 32], chain_counter_pct: [12, 20] },
    tags: ["weapon:sword"],
    description: "英霊殿の戦乙女長が振るう蒼氷の片手剣。魔法剣士から騎士まで輝く氷刃の一振り。"
  },
  {
    id: "uniq_sky_gatekeeper_gun",
    name: "天穹氷機神の星凍魔導銃",
    element: "ice",
    slot: "main_weapon",
    weapon_type: "gun",
    sub_category: "魔導銃",
    min_level: 55,
    base_price: 980,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 102, MATK: 86, TEC: 32 },
    modifiers: { ice_dmg_pct: [18, 26], def_pen_pct: [14, 22], boss_dmg_pct: [12, 20], init_ct_pct: [10, 16] },
    tags: ["weapon:gun"],
    description: "転移門の氷機神が宿した星凍の魔導銃。開幕の速射から高防御ボスまで鋭く撃ち抜く。"
  },
  {
    id: "uniq_void_construct_gun",
    name: "虚空古代兵器の星穿魔導銃",
    element: "dark",
    slot: "main_weapon",
    weapon_type: "gun",
    sub_category: "魔導銃",
    min_level: 64,
    base_price: 1180,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 118, MATK: 102, TEC: 36 },
    modifiers: { dark_dmg_pct: [20, 30], def_pen_pct: [16, 24], reaction_dmg_pct: [14, 22], follow_up_pct: [10, 16] },
    tags: ["weapon:gun"],
    description: "星辰炉を守る古代兵器から回収された闇の魔導銃。連携威力と追撃火力が極めて高い。"
  },
  {
    id: "uniq_void_dragon_dagger",
    name: "虚空竜の星喰らい短剣",
    element: "dark",
    slot: "main_weapon",
    weapon_type: "dagger",
    sub_category: "短剣",
    min_level: 66,
    base_price: 1260,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 106, SPD: 42, TEC: 34 },
    modifiers: { dark_dmg_pct: [20, 30], crit_rate_pct: [7, 12], crit_dmg_pct: [22, 34], lifesteal_pct: [6, 10], lifesteal_cap_pct: [6, 10] },
    tags: ["weapon:dagger"],
    description: "虚空竜の星鱗を刃にした漆黒の短剣。会心吸血と上限突破で終盤の暗殺・連撃ビルドを完成させる。"
  },
  // === バベルの塔限定ドロップ／マイルストーン固有装備 4種 ===
  {
    id: "uniq_babel_spire_sword",
    name: "バベルの天衝剣",
    element: "holy",
    slot: "main_weapon",
    weapon_type: "sword",
    sub_category: "剣",
    min_level: 100,
    base_price: 2200,
    drop_only: true,
    unique_drop: true,
    base_stats: { ATK: 232, MATK: 128, SPD: 42, TEC: 38 },
    modifiers: { holy_dmg_pct: [22, 34], crit_dmg_pct: [20, 32], def_pen_pct: [16, 26], boss_dmg_pct: [16, 26] },
    grant_skill_id: "skill_eq_babel_spire_slash",
    tags: ["weapon:sword"],
    description: "【バベルの塔 10F〜】天を突く聖塔の試練を乗り越えた者に授けられる聖剣。『天塔一閃・バベルブレイク』を宿す。"
  },
  {
    id: "uniq_babel_star_robe",
    name: "バベルの星導衣",
    slot: "body",
    sub_category: "ローブ",
    min_level: 120,
    base_price: 2800,
    drop_only: true,
    unique_drop: true,
    base_stats: { HP: 540, MP: 210, DEF: 124, MDEF: 162, MATK: 86, SPD: 36 },
    modifiers: { heal_power_pct: [22, 34], mp_cost_cut_pct: [14, 22], dmg_cut_pct: [12, 18], status_resist_pct: [24, 36] },
    grant_skill_id: "skill_eq_babel_star_barrier",
    tags: ["armor:light"],
    description: "【バベルの塔 20F〜】星々の加護が織り込まれた白衣。全体大回復奥義『星塔の聖域光』を宿す。"
  },
  {
    id: "uniq_babel_infinity_orb",
    name: "バベルの無限宝珠",
    slot: "accessory_a",
    sub_category: "装飾品",
    min_level: 140,
    base_price: 3600,
    drop_only: true,
    unique_drop: true,
    base_stats: { HP: 360, MP: 160, ATK: 78, MATK: 78, DEF: 68, MDEF: 68, SPD: 42, TEC: 40, LUK: 50 },
    modifiers: { init_ct_pct: [22, 36], reaction_dmg_pct: [20, 32], drop_rate_pct: [14, 22], rarity_up_pct: [22, 34] },
    tags: [],
    description: "【バベルの塔 30F〜】無限の階層が凝縮された光の宝珠。全能力・開幕CT・トレハン力を極限へ押し上げる。"
  },
  {
    id: "uniq_babel_zenith_crest",
    name: "バベル天頂の紋章",
    slot: "crest",
    rarity: "legendary",
    sub_category: "紋章",
    min_level: 170,
    base_price: 5200,
    drop_only: true,
    unique_drop: true,
    base_stats: { HP: 540, MP: 220, ATK: 120, MATK: 138, DEF: 100, MDEF: 100, SPD: 50, TEC: 48, LUK: 58 },
    modifiers: { holy_dmg_pct: [30, 44], reaction_dmg_pct: [26, 38], boss_dmg_pct: [22, 34], rarity_up_pct: [28, 42] },
    grant_skill_id: "skill_eq_babel_zenith_nova",
    tags: [],
    description: "【バベルの塔 50F〜】雲海を越えた天頂の証。究極攻癒奥義『バベル天頂・創世ノヴァ』を解放する。"
  },
  // === 手動ダンジョン限定素材クラフト専用装備 ===
  {
    id: "craft_dg_silver_blade",
    name: "白銀の試練剣",
    slot: "main_weapon",
    weapon_type: "sword",
    sub_category: "剣",
    min_level: 10,
    base_price: 240,
    craft_only: true,
    base_stats: { ATK: 26, TEC: 8, SPD: 4 },
    modifiers: { crit_rate_pct: [4, 7], def_pen_pct: [6, 10] },
    grant_skill_id: "skill_eq_silver_trial_cut",
    tags: ["weapon:sword"],
    description: "古王国の白銀鉱を鍛え上げた無属性の試練剣。純粋な斬れ味と防御貫通が光る。"
  },
  {
    id: "craft_dg_coral_ring",
    name: "紅珊瑚の深海指輪",
    slot: "accessory_a",
    sub_category: "装飾品",
    min_level: 18,
    base_price: 320,
    craft_only: true,
    base_stats: { MATK: 14, LUK: 12, SPD: 6 },
    modifiers: { drop_rate_pct: [5, 9], rarity_up_pct: [16, 26], water_dmg_pct: [8, 14] },
    tags: [],
    description: "深海竜の紅珊瑚を削り出した宝探し向けの指輪。水属性の加護も宿る。"
  },
  {
    id: "craft_dg_ice_armor",
    name: "蒼氷核の戦乙女鎧",
    slot: "body",
    sub_category: "鎧",
    min_level: 44,
    base_price: 560,
    craft_only: true,
    base_stats: { HP: 145, DEF: 48, MDEF: 38 },
    modifiers: { dmg_cut_pct: [6, 10], status_resist_pct: [12, 20], hp_regen_pct: [3, 5] },
    tags: [],
    description: "永凍の蒼氷核を織り込んだ堅牢な重鎧。あらゆる状態異常と猛攻を退ける。"
  },

  // === キャラバン特別航路・第2段階：固有ドロップ装備 33種（R2:11 / R3:11 / R4:11） ===
  // --- R2 黄金交易ルート（11種） ---
  {
    id: "uniq_route_r2_bandit_dagger",
    name: "砂盗頭の金貨短剣",
    slot: "main_weapon",
    weapon_type: "dagger",
    handedness: "one_hand",
    sub_category: "短剣",
    min_level: 35,
    base_price: 420,
    drop_only: true,
    is_unique_drop: true,
    base_stats: { ATK: 58, SPD: 20, LUK: 18 },
    modifiers: { gold_gain_pct: [10, 16], crit_pct: [6, 10], follow_up_pct: [8, 14] },
    tags: ["weapon:dagger"],
    description: "黄金街道の強盗頭が愛用していた短剣。奪取の豪運と連撃性が光る。"
  },
  {
    id: "uniq_route_r2_mimic_chest_shield",
    name: "暴走宝櫃の大盾",
    slot: "sub_weapon",
    sub_weapon_type: "shield",
    sub_category: "盾",
    min_level: 35,
    base_price: 440,
    drop_only: true,
    is_unique_drop: true,
    base_stats: { HP: 95, DEF: 46, MDEF: 28 },
    modifiers: { thorns_pct: [14, 22], drop_rate_pct: [6, 10], cover_pct: [10, 16] },
    tags: ["sub:shield"],
    description: "牙を剥く宝箱を盾に仕立てた変則装備。味方をかばい棘で喰らい返す。"
  },
  {
    id: "uniq_route_r2_hound_boots",
    name: "金鱗砂狼の疾風靴",
    slot: "legs",
    sub_category: "靴",
    min_level: 36,
    base_price: 430,
    drop_only: true,
    is_unique_drop: true,
    base_stats: { DEF: 22, SPD: 28, LUK: 14 },
    modifiers: { eva_pct: [7, 12], init_ct_pct: [10, 16] },
    tags: [],
    description: "金色の鱗を持つ砂狼の革靴。開幕から一気に先手を取れる。"
  },
  {
    id: "uniq_route_r2_alch_grimoire",
    name: "廃遺跡の黄金魔導書",
    slot: "sub_weapon",
    sub_weapon_type: "grimoire",
    sub_category: "魔導書",
    min_level: 37,
    base_price: 460,
    drop_only: true,
    is_unique_drop: true,
    base_stats: { MP: 42, MATK: 44, TEC: 16 },
    modifiers: { reaction_dmg_pct: [10, 16], status_chance_pct: [8, 12] },
    unique_effect: {
      id: "route_r2_grimoire_amp",
      description: "装備中クレスト増幅+15%（紋章術師シナジー）",
      uniqueEffects: { crestPowerBonusPct: 15 }
    },
    tags: ["sub:grimoire"],
    description: "錬金傀儡が抱えていた古書。装備クレストの力を引き出す。"
  },
  {
    id: "uniq_route_r2_beetle_ring",
    name: "黄金スカラベの財宝環",
    slot: "accessory_a",
    sub_category: "装飾品",
    min_level: 35,
    base_price: 620,
    drop_only: true,
    is_unique_drop: true,
    base_stats: { LUK: 28, SPD: 14, TEC: 14 },
    modifiers: { gold_gain_pct: [14, 22], drop_rate_pct: [8, 12], rarity_up_pct: [16, 26] },
    tags: [],
    description: "黄金スカラベ王の甲殻を嵌めた指輪。トレハン効率を大幅に引き上げる。"
  },
  {
    id: "uniq_route_r2_guard_helm",
    name: "黄金近衛の重兜",
    slot: "head",
    sub_category: "兜",
    min_level: 38,
    base_price: 540,
    drop_only: true,
    is_unique_drop: true,
    base_stats: { HP: 88, DEF: 38, MDEF: 24 },
    modifiers: { cover_pct: [12, 18], dmg_cut_pct: [5, 9] },
    unique_effect: {
      id: "route_r2_cover_mit",
      description: "かばう時の軽減率+8%",
      uniqueEffects: { coverMitigationBonusPct: 8 }
    },
    tags: [],
    description: "王の側近が被っていた重兜。肩代わり時の守りをさらに固める。"
  },
  {
    id: "uniq_route_r2_eld_greatsword",
    name: "騎兵王の黄金大剣",
    slot: "main_weapon",
    weapon_type: "greatsword",
    handedness: "two_hand",
    sub_category: "大剣",
    min_level: 38,
    base_price: 780,
    drop_only: true,
    is_unique_drop: true,
    base_stats: { ATK: 118, DEF: 22, HP: 65 },
    modifiers: { boss_dmg_pct: [10, 16], counter_pct: [10, 16] },
    unique_effect: {
      id: "route_r2_eld_counter",
      description: "反撃ダメージ+18%",
      uniqueEffects: { counterPowerBonusPct: 18 }
    },
    tags: ["weapon:greatsword"],
    description: "黄金騎兵王エルドラドスの愛剣。重厚な受け返しで敵を断つ。"
  },
  {
    id: "uniq_route_r2_eld_armor",
    name: "黄金騎兵王の覇鎧",
    slot: "body",
    sub_category: "鎧",
    min_level: 38,
    base_price: 820,
    drop_only: true,
    is_unique_drop: true,
    base_stats: { HP: 165, DEF: 54, MDEF: 34 },
    modifiers: { dmg_cut_pct: [7, 11], gold_gain_pct: [12, 18], thorns_pct: [10, 16] },
    tags: [],
    description: "眩い黄金装甲。財宝の輝きで敵の刃すら鈍らせる。"
  },
  {
    id: "uniq_route_r2_eld_gun",
    name: "隊商王の黄金機関銃",
    slot: "main_weapon",
    weapon_type: "gun",
    handedness: "two_hand_gun",
    sub_category: "魔導銃",
    min_level: 44,
    base_price: 920,
    drop_only: true,
    is_unique_drop: true,
    base_stats: { ATK: 94, TEC: 24, LUK: 26 },
    modifiers: { crit_pct: [8, 14], drop_rate_pct: [7, 11] },
    grant_skill_id: "skill_eq_gold_caravan_volley",
    tags: ["weapon:gun"],
    description: "【深度1解放】隊商王と好相性。交易術連動の全体2連『黄金隊商・総力斉射』を宿す。"
  },
  {
    id: "uniq_route_r2_eld_sword",
    name: "王権裁きの聖金剣",
    slot: "main_weapon",
    weapon_type: "sword",
    handedness: "one_hand",
    sub_category: "剣",
    min_level: 52,
    base_price: 1180,
    drop_only: true,
    is_unique_drop: true,
    base_stats: { ATK: 112, SPD: 18, LUK: 24 },
    modifiers: { def_pen_pct: [10, 16], crit_dmg_pct: [14, 22] },
    grant_skill_id: "skill_eq_eldorados_judgment",
    tags: ["weapon:sword"],
    description: "【深度3解放】固有奥義『王権の黄金断罪』を宿す黄金の王剣。"
  },
  {
    id: "uniq_route_r2_eld_charm",
    name: "エルドラドスの王璽",
    slot: "accessory_b",
    sub_category: "装飾品",
    min_level: 60,
    base_price: 1550,
    drop_only: true,
    is_unique_drop: true,
    base_stats: { HP: 110, ATK: 26, DEF: 26, LUK: 34 },
    modifiers: { gold_gain_pct: [18, 28], rarity_up_pct: [22, 34] },
    unique_effect: {
      id: "route_r2_eld_seal",
      description: "物理援護追撃+20%＆援護回数+1＆不屈1回",
      uniqueEffects: { assistPhysicalScalePct: 20, assistExtraHits: 1, gutsOnce: 1 }
    },
    grant_skill_id: "skill_eq_eldorados_aegis_call",
    tags: [],
    description: "【深度5解放】王権の象徴。不屈と援護強化に加え『黄金騎士団の号令』を宿す。"
  },

  // --- R3 雷嵐蒸気ルート（11種） ---
  {
    id: "uniq_route_r3_auto_gauntlet",
    name: "雷嵐機甲の駆動籠手",
    slot: "arms",
    sub_category: "籠手",
    min_level: 60,
    base_price: 780,
    drop_only: true,
    is_unique_drop: true,
    base_stats: { ATK: 26, DEF: 34, SPD: 18 },
    modifiers: { follow_up_pct: [10, 16], counter_pct: [8, 14] },
    unique_effect: {
      id: "route_r3_crescendo_glove",
      description: "連撃漸増+4%/段（攻撃ごとに威力上昇）",
      uniqueEffects: { crescendoDmgPct: 4 }
    },
    tags: [],
    description: "雷嵐の機甲兵の駆動腕部。攻撃を重ねるほど出力が高まる。"
  },
  {
    id: "uniq_route_r3_wyrm_whip_axe",
    name: "高圧蒸気の双刃斧",
    slot: "main_weapon",
    weapon_type: "axe",
    handedness: "one_hand",
    sub_category: "斧",
    min_level: 61,
    base_price: 820,
    drop_only: true,
    is_unique_drop: true,
    element: "fire",
    base_stats: { ATK: 118, DEF: 18, HP: 55 },
    modifiers: { lifesteal_pct: [6, 10], lifesteal_cap_pct: [6, 10], fire_dmg_pct: [10, 16] },
    tags: ["weapon:axe", "element:fire"],
    description: "蒸気ワームの熱鱗を刃にした炎属性斧。吸血回復の上限も押し上げる。"
  },
  {
    id: "uniq_route_r3_valk_spear",
    name: "雷翼騎の閃電槍",
    slot: "main_weapon",
    weapon_type: "spear",
    handedness: "two_hand",
    sub_category: "槍",
    min_level: 62,
    base_price: 880,
    drop_only: true,
    is_unique_drop: true,
    element: "thunder",
    base_stats: { ATK: 146, SPD: 26, TEC: 20 },
    modifiers: { thunder_dmg_pct: [12, 18], crit_pct: [8, 14], def_pen_pct: [8, 14] },
    unique_effect: {
      id: "route_r3_valk_ct",
      description: "会心時に自身のCT加速",
      uniqueEffects: { onCritCtBonus: 12 }
    },
    tags: ["weapon:spear", "element:thunder"],
    description: "峡谷を駆ける雷翼騎の長槍。鋭い雷撃と会心加速を備える。"
  },
  {
    id: "uniq_route_r3_slag_mace",
    name: "溶鉄巨像の鍛造鎚",
    slot: "main_weapon",
    weapon_type: "mace",
    handedness: "one_hand",
    sub_category: "メイス",
    min_level: 63,
    base_price: 860,
    drop_only: true,
    is_unique_drop: true,
    element: "fire",
    base_stats: { ATK: 112, DEF: 32, MATK: 48 },
    modifiers: { thorns_pct: [14, 20], fire_dmg_pct: [10, 16] },
    unique_effect: {
      id: "route_r3_slag_def",
      description: "攻撃時にDEFの18%を火力加算",
      uniqueEffects: { defToAtkPct: 18 }
    },
    tags: ["weapon:mace", "element:fire"],
    description: "鍛冶聖と好相性の重鎚。堅固な防御力そのものが破壊力となる。"
  },
  {
    id: "uniq_route_r3_plasma_wand",
    name: "賢者スライムの電漿杖",
    slot: "main_weapon",
    weapon_type: "wand",
    handedness: "one_hand",
    sub_category: "ワンド",
    min_level: 60,
    base_price: 960,
    drop_only: true,
    is_unique_drop: true,
    element: "thunder",
    base_stats: { MP: 55, MATK: 116, TEC: 24 },
    modifiers: { reaction_dmg_pct: [12, 18], mp_regen_flat: [3, 5] },
    unique_effect: {
      id: "route_r3_plasma_amp",
      description: "装備中クレスト増幅+20%＆連携起爆時CT+10",
      uniqueEffects: { crestPowerBonusPct: 20, onReactionCtBonus: 10 }
    },
    tags: ["weapon:wand", "element:thunder"],
    description: "紋章術師に最適な希少ワンド。クレスト増幅と連携回転率を高める。"
  },
  {
    id: "uniq_route_r3_drone_mag",
    name: "整備ドローンの蓄圧弾倉",
    slot: "sub_weapon",
    sub_weapon_type: "magazine",
    sub_category: "弾倉",
    min_level: 64,
    base_price: 920,
    drop_only: true,
    is_unique_drop: true,
    base_stats: { ATK: 34, DEF: 28, SPD: 22 },
    modifiers: { heal_power_pct: [12, 18], follow_up_pct: [10, 16] },
    unique_effect: {
      id: "route_r3_drone_assist",
      description: "回復時対象CT+8＆異常1件追加浄化",
      uniqueEffects: { healTargetCtBonus: 8, healCleanseCount: 1 }
    },
    tags: ["sub:magazine"],
    description: "整備ドローンの補助弾倉。攻撃と回復支援を同時に底上げする。"
  },
  {
    id: "uniq_route_r3_vulcan_body",
    name: "超蒸気巨神の炉心鎧",
    slot: "body",
    sub_category: "鎧",
    min_level: 64,
    base_price: 1240,
    drop_only: true,
    is_unique_drop: true,
    base_stats: { HP: 240, DEF: 74, MDEF: 52 },
    modifiers: { dmg_cut_pct: [8, 12], thorns_pct: [18, 26], counter_pct: [10, 16] },
    tags: [],
    description: "バルカン・ギアの超耐熱装甲。受けた打撃を灼熱の棘で焼き返す。"
  },
  {
    id: "uniq_route_r3_vulcan_shield",
    name: "バルカン蒸気防壁盾",
    slot: "sub_weapon",
    sub_weapon_type: "shield",
    sub_category: "盾",
    min_level: 64,
    base_price: 1200,
    drop_only: true,
    is_unique_drop: true,
    base_stats: { HP: 155, DEF: 68, MDEF: 46 },
    modifiers: { cover_pct: [16, 24], chain_counter_pct: [18, 28] },
    unique_effect: {
      id: "route_r3_vulcan_cover",
      description: "かばう時の軽減率+10%＆反撃ダメ+16%",
      uniqueEffects: { coverMitigationBonusPct: 10, counterPowerBonusPct: 16 }
    },
    tags: ["sub:shield"],
    description: "巨大な圧力弁を備えた守護盾。連続反撃の要塞ビルドが組める。"
  },
  {
    id: "uniq_route_r3_vulcan_axe",
    name: "溶鉄炉心・断層戦斧",
    slot: "main_weapon",
    weapon_type: "axe",
    handedness: "one_hand",
    sub_category: "斧",
    min_level: 72,
    base_price: 1450,
    drop_only: true,
    is_unique_drop: true,
    element: "fire",
    base_stats: { ATK: 148, DEF: 28, HP: 80 },
    modifiers: { def_pen_pct: [12, 18], boss_dmg_pct: [12, 18] },
    grant_skill_id: "skill_eq_vulcan_molten_crush",
    tags: ["weapon:axe", "element:fire"],
    description: "【深度1解放】防御45%無視の2連灼熱技『炉心破砕撃』を宿す超戦斧。"
  },
  {
    id: "uniq_route_r3_vulcan_cannon",
    name: "超蒸気プラズマ重砲",
    slot: "main_weapon",
    weapon_type: "gun",
    handedness: "two_hand_gun",
    sub_category: "魔導銃",
    min_level: 80,
    base_price: 1820,
    drop_only: true,
    is_unique_drop: true,
    element: "fire",
    base_stats: { ATK: 156, DEF: 38, TEC: 32 },
    modifiers: { fire_dmg_pct: [12, 18], thunder_dmg_pct: [12, 18] },
    grant_skill_id: "skill_eq_vulcan_plasma_forge",
    tags: ["weapon:gun", "element:fire"],
    description: "【深度3解放】DEF加算の全体火雷奥義『超蒸気プラズマ砲』を放つ重砲。"
  },
  {
    id: "uniq_route_r3_vulcan_core",
    name: "バルカン永久蒸気核",
    slot: "accessory_a",
    sub_category: "装飾品",
    min_level: 88,
    base_price: 2300,
    drop_only: true,
    is_unique_drop: true,
    base_stats: { HP: 160, DEF: 42, MDEF: 36, ATK: 34 },
    modifiers: { dmg_cut_pct: [6, 10], hp_regen_pct: [4, 6], mp_regen_flat: [4, 6] },
    unique_effect: {
      id: "route_r3_vulcan_guts",
      description: "DEF22%火力加算＆連携時PT全体HP6%回復＆不屈1回",
      uniqueEffects: { defToAtkPct: 22, onReactionPartyHealPct: 6, gutsOnce: 1 }
    },
    tags: [],
    description: "【深度5解放】巨神の永久機関。耐久・再生・火力変換を1枠に凝縮。"
  },

  // --- R4 星屑雲海ルート（11種） ---
  {
    id: "uniq_route_r4_whale_helm",
    name: "大空鯨の星雲冠",
    slot: "head",
    sub_category: "兜",
    min_level: 88,
    base_price: 1650,
    drop_only: true,
    is_unique_drop: true,
    base_stats: { HP: 145, MP: 58, DEF: 44, MDEF: 58 },
    modifiers: { status_resist_pct: [14, 22], mp_regen_flat: [4, 6] },
    unique_effect: {
      id: "route_r4_whale_bell",
      description: "連携起爆時に味方全員のMP+3回復",
      uniqueEffects: { onReactionPartyMpFlat: 3 }
    },
    tags: [],
    description: "雲海を泳ぐ大空鯨の角を削った冠。味方全体のMP回転を支える。"
  },
  {
    id: "uniq_route_r4_corsair_offdagger",
    name: "星海海賊の幻影副刃",
    slot: "sub_weapon",
    sub_weapon_type: "offhand_dagger",
    sub_category: "副短剣",
    min_level: 90,
    base_price: 1750,
    drop_only: true,
    is_unique_drop: true,
    element: "dark",
    base_stats: { ATK: 52, SPD: 34, LUK: 30 },
    modifiers: { follow_up_pct: [14, 22], crit_pct: [10, 16] },
    unique_effect: {
      id: "route_r4_corsair_assist",
      description: "物理援護追撃+25%＆援護回数+1",
      uniqueEffects: { assistPhysicalScalePct: 25, assistExtraHits: 1 }
    },
    tags: ["sub:offhand_dagger", "element:dark"],
    description: "幻影海賊が握っていた副短剣。圧倒的な追撃手数を生む。"
  },
  {
    id: "uniq_route_r4_archon_quiver",
    name: "星霊騎士の流星矢筒",
    slot: "sub_weapon",
    sub_weapon_type: "quiver",
    sub_category: "矢筒",
    min_level: 92,
    base_price: 1850,
    drop_only: true,
    is_unique_drop: true,
    base_stats: { ATK: 48, TEC: 36, SPD: 30 },
    modifiers: { crit_dmg_pct: [18, 28], def_pen_pct: [10, 16] },
    unique_effect: {
      id: "route_r4_archon_status",
      description: "対象の状態異常1種ごとに与ダメ+8%",
      uniqueEffects: { perStatusDmgPct: 8 }
    },
    tags: ["sub:quiver"],
    description: "流星の如き矢を無限に収める矢筒。異常特効スナイパー向け。"
  },
  {
    id: "uniq_route_r4_serpent_boots",
    name: "星雲大蛇の天翔脚",
    slot: "legs",
    sub_category: "靴",
    min_level: 94,
    base_price: 1920,
    drop_only: true,
    is_unique_drop: true,
    base_stats: { DEF: 38, MDEF: 44, SPD: 46 },
    modifiers: { eva_pct: [10, 16], init_ct_pct: [18, 28] },
    unique_effect: {
      id: "route_r4_serpent_crescendo",
      description: "連撃漸増+6%/段",
      uniqueEffects: { crescendoDmgPct: 6 }
    },
    tags: [],
    description: "星雲を纏う脚装備。神速の先手と連撃漸増を同時に得る。"
  },
  {
    id: "uniq_route_r4_phoenix_staff",
    name: "星屑不死鳥の再生杖",
    slot: "main_weapon",
    weapon_type: "staff",
    handedness: "two_hand",
    sub_category: "長杖",
    min_level: 90,
    base_price: 2200,
    drop_only: true,
    is_unique_drop: true,
    element: "holy",
    base_stats: { MP: 85, MATK: 185, MDEF: 48 },
    modifiers: { heal_power_pct: [22, 32], hp_regen_pct: [5, 8] },
    unique_effect: {
      id: "route_r4_phoenix_guts",
      description: "不屈1回＆回復時異常+1浄化＆PT全体HP+6%連携回復",
      uniqueEffects: { gutsOnce: 1, healCleanseCount: 1, onReactionPartyHealPct: 6 }
    },
    tags: ["weapon:staff", "element:holy"],
    description: "不死鳥の羽根を束ねた長杖。倒れぬ回復役の究極装備。"
  },
  {
    id: "uniq_route_r4_seraph_grimoire",
    name: "熾天使兵の星紋書",
    slot: "sub_weapon",
    sub_weapon_type: "grimoire",
    sub_category: "魔導書",
    min_level: 95,
    base_price: 2150,
    drop_only: true,
    is_unique_drop: true,
    base_stats: { MP: 75, MATK: 92, TEC: 34 },
    modifiers: { reaction_dmg_pct: [16, 24], mp_cost_cut_pct: [10, 16] },
    unique_effect: {
      id: "route_r4_seraph_amp",
      description: "装備中クレスト増幅+30%＆魔法援護追撃+25%",
      uniqueEffects: { crestPowerBonusPct: 30, assistMagicScalePct: 25 }
    },
    tags: ["sub:grimoire"],
    description: "紋章術師・万象の紋章王に最高の相性を誇る至高の魔導書。"
  },
  {
    id: "uniq_route_r4_uranus_wand",
    name: "天蓋星神の星律杖",
    slot: "main_weapon",
    weapon_type: "wand",
    handedness: "one_hand",
    sub_category: "ワンド",
    min_level: 96,
    base_price: 2600,
    drop_only: true,
    is_unique_drop: true,
    element: "holy",
    base_stats: { MP: 80, MATK: 178, TEC: 42 },
    modifiers: { reaction_dmg_pct: [18, 28], crit_pct: [10, 16] },
    unique_effect: {
      id: "route_r4_uranus_amp",
      description: "装備中クレスト増幅+35%＆連携起爆時CT+15",
      uniqueEffects: { crestPowerBonusPct: 35, onReactionCtBonus: 15 }
    },
    tags: ["weapon:wand", "element:holy"],
    description: "天蓋星神ウラノスの星律を刻んだワンド。紋章の真価を解放する。"
  },
  {
    id: "uniq_route_r4_uranus_robe",
    name: "星天司る創世の聖衣",
    slot: "body",
    sub_category: "ローブ",
    min_level: 96,
    base_price: 2550,
    drop_only: true,
    is_unique_drop: true,
    base_stats: { HP: 245, MP: 95, DEF: 62, MDEF: 92 },
    modifiers: { dmg_cut_pct: [10, 14], status_resist_pct: [18, 26], mp_regen_flat: [5, 8] },
    tags: [],
    description: "星辰の織物で仕立てた神衣。魔導と耐久を極限まで両立する。"
  },
  {
    id: "uniq_route_r4_uranus_mace",
    name: "星天救済の聖神鎚",
    slot: "main_weapon",
    weapon_type: "mace",
    handedness: "one_hand",
    sub_category: "メイス",
    min_level: 102,
    base_price: 2950,
    drop_only: true,
    is_unique_drop: true,
    element: "holy",
    base_stats: { ATK: 152, MATK: 138, MDEF: 46 },
    modifiers: { heal_power_pct: [24, 34], boss_dmg_pct: [14, 22] },
    grant_skill_id: "skill_eq_uranus_sky_sanctuary",
    tags: ["weapon:mace", "element:holy"],
    description: "【深度1解放】全体大回復＆全浄化＆CT加速『星天の救済光』を宿す聖鎚。"
  },
  {
    id: "uniq_route_r4_uranus_prism",
    name: "万象星天の魔導宝珠",
    slot: "accessory_b",
    sub_category: "装飾品",
    min_level: 108,
    base_price: 3400,
    drop_only: true,
    is_unique_drop: true,
    base_stats: { MATK: 68, TEC: 44, SPD: 34, LUK: 38 },
    modifiers: { status_chance_pct: [16, 24], reaction_dmg_pct: [20, 30] },
    grant_skill_id: "skill_eq_uranus_prism_cataclysm",
    tags: [],
    description: "【深度3解放】三重元素異常＆特効の固有奥義『万象星天破』を宿す宝珠。"
  },
  {
    id: "uniq_route_r4_uranus_sword",
    name: "ウラノス・アストラルブレード",
    slot: "main_weapon",
    weapon_type: "sword",
    handedness: "one_hand",
    sub_category: "剣",
    min_level: 116,
    base_price: 4200,
    drop_only: true,
    is_unique_drop: true,
    element: "holy",
    base_stats: { ATK: 215, MATK: 175, SPD: 38, LUK: 38 },
    modifiers: { def_pen_pct: [14, 22], crit_dmg_pct: [22, 34] },
    unique_effect: {
      id: "route_r4_uranus_blade",
      description: "連撃漸増+7%/段＆魔法援護+30%＆不屈1回",
      uniqueEffects: { crescendoDmgPct: 7, assistMagicScalePct: 30, gutsOnce: 1 }
    },
    grant_skill_id: "skill_eq_uranus_heaven_nova",
    tags: ["weapon:sword", "element:holy"],
    description: "【深度5解放】星神の最終神剣。固有奥義『天蓋創世ノヴァ』を宿す。"
  },

  // === キャラバン特別航路・専用クラフト装備 12種（手薄な12カテゴリを完全補完） ===
  // --- R2 航路製作（4種：メイス / ワンド / 副短剣 / 矢筒） ---
  {
    id: "craft_route_r2_mace",
    name: "黄金隊商の商鎚",
    slot: "main_weapon",
    weapon_type: "mace",
    handedness: "one_hand",
    sub_category: "メイス",
    min_level: 36,
    base_price: 680,
    craft_only: true,
    base_stats: { ATK: 76, MATK: 42, DEF: 20, LUK: 18 },
    modifiers: { gold_gain_pct: [12, 18], heal_power_pct: [10, 16] },
    tags: ["weapon:mace"],
    description: "航路製作：黄金塊と特産香辛料で鍛えた商鎚。回復力と金運を併せ持つ。"
  },
  {
    id: "craft_route_r2_wand",
    name: "鑑定師の琥珀杖",
    slot: "main_weapon",
    weapon_type: "wand",
    handedness: "one_hand",
    sub_category: "ワンド",
    min_level: 36,
    base_price: 700,
    craft_only: true,
    base_stats: { MP: 38, MATK: 78, TEC: 20, LUK: 16 },
    modifiers: { rarity_up_pct: [18, 28], crit_pct: [6, 10] },
    unique_effect: {
      id: "craft_r2_wand_amp",
      description: "装備中クレスト増幅+18%",
      uniqueEffects: { crestPowerBonusPct: 18 }
    },
    tags: ["weapon:wand"],
    description: "航路製作：紋章術師入門に最適な琥珀ワンド。クレストの能力を高める。"
  },
  {
    id: "craft_route_r2_offdagger",
    name: "砂塵の二連小太刀",
    slot: "sub_weapon",
    sub_weapon_type: "offhand_dagger",
    sub_category: "副短剣",
    min_level: 36,
    base_price: 660,
    craft_only: true,
    base_stats: { ATK: 32, SPD: 22, TEC: 14 },
    modifiers: { follow_up_pct: [10, 16], crit_pct: [6, 10] },
    unique_effect: {
      id: "craft_r2_off_assist",
      description: "物理援護追撃+16%",
      uniqueEffects: { assistPhysicalScalePct: 16 }
    },
    tags: ["sub:offhand_dagger"],
    description: "航路製作：軽快な連撃と援護追撃を伸ばす砂塵の副短剣。"
  },
  {
    id: "craft_route_r2_quiver",
    name: "疾風の交易矢筒",
    slot: "sub_weapon",
    sub_weapon_type: "quiver",
    sub_category: "矢筒",
    min_level: 36,
    base_price: 660,
    craft_only: true,
    base_stats: { ATK: 28, SPD: 20, LUK: 18 },
    modifiers: { drop_rate_pct: [7, 11], crit_dmg_pct: [12, 18] },
    tags: ["sub:quiver"],
    description: "航路製作：弓手・遺跡探検家の周回を支える特注矢筒。"
  },

  // --- R3 航路製作（4種：長杖 / 弾倉 / 斧 / 盾） ---
  {
    id: "craft_route_r3_staff",
    name: "雷嵐の大星杖",
    slot: "main_weapon",
    weapon_type: "staff",
    handedness: "two_hand",
    sub_category: "長杖",
    min_level: 62,
    base_price: 1280,
    craft_only: true,
    element: "thunder",
    base_stats: { MP: 65, MATK: 148, TEC: 28 },
    modifiers: { reaction_dmg_pct: [16, 24], status_chance_pct: [12, 18] },
    unique_effect: {
      id: "craft_r3_staff_status",
      description: "状態異常1種ごとに与ダメ+6%",
      uniqueEffects: { perStatusDmgPct: 6 }
    },
    tags: ["weapon:staff", "element:thunder"],
    description: "航路製作：超蒸気核と万年氷で組んだ雷嵐長杖。連携・異常特効に優れる。"
  },
  {
    id: "craft_route_r3_magazine",
    name: "高圧蒸気ドラム弾倉",
    slot: "sub_weapon",
    sub_weapon_type: "magazine",
    sub_category: "弾倉",
    min_level: 62,
    base_price: 1240,
    craft_only: true,
    base_stats: { ATK: 42, DEF: 24, TEC: 26 },
    modifiers: { def_pen_pct: [10, 16], follow_up_pct: [10, 16] },
    unique_effect: {
      id: "craft_r3_mag_crescendo",
      description: "連撃漸増+5%/段",
      uniqueEffects: { crescendoDmgPct: 5 }
    },
    tags: ["sub:magazine"],
    description: "航路製作：連射するほど火力が増す高圧蒸気式ドラム弾倉。"
  },
  {
    id: "craft_route_r3_axe",
    name: "溶鉄炉の重戦斧",
    slot: "main_weapon",
    weapon_type: "axe",
    handedness: "one_hand",
    sub_category: "斧",
    min_level: 62,
    base_price: 1320,
    craft_only: true,
    element: "fire",
    base_stats: { ATK: 134, HP: 75, DEF: 22 },
    modifiers: { lifesteal_pct: [8, 12], lifesteal_cap_pct: [8, 14], def_pen_pct: [10, 16] },
    tags: ["weapon:axe", "element:fire"],
    description: "航路製作：吸血回復上限を大きく突破する灼熱の重戦斧。"
  },
  {
    id: "craft_route_r3_shield",
    name: "蒸気要塞の大盾",
    slot: "sub_weapon",
    sub_weapon_type: "shield",
    sub_category: "盾",
    min_level: 62,
    base_price: 1300,
    craft_only: true,
    base_stats: { HP: 145, DEF: 62, MDEF: 42 },
    modifiers: { cover_pct: [16, 24], thorns_pct: [16, 24], dmg_cut_pct: [6, 10] },
    tags: ["sub:shield"],
    description: "航路製作：鍛冶聖・機神向けの鉄壁蒸気盾。かばう・棘・軽減が揃う。"
  },

  // --- R4 航路製作（4種：弓 / 短剣 / 大剣 / 槍） ---
  {
    id: "craft_route_r4_bow",
    name: "星屑雲海の天弓",
    slot: "main_weapon",
    weapon_type: "bow",
    handedness: "two_hand_bow",
    sub_category: "弓",
    min_level: 92,
    base_price: 2650,
    craft_only: true,
    base_stats: { ATK: 182, SPD: 36, TEC: 38, LUK: 28 },
    modifiers: { crit_pct: [12, 18], crit_dmg_pct: [20, 30] },
    unique_effect: {
      id: "craft_r4_bow_assist",
      description: "物理援護追撃+22%＆援護回数+1",
      uniqueEffects: { assistPhysicalScalePct: 22, assistExtraHits: 1 }
    },
    tags: ["weapon:bow"],
    description: "航路製作：雲海の星砂で張り上げた天弓。手数と会心火力が高次元。"
  },
  {
    id: "craft_route_r4_dagger",
    name: "星界影踏みの双刃",
    slot: "main_weapon",
    weapon_type: "dagger",
    handedness: "one_hand",
    sub_category: "短剣",
    min_level: 92,
    base_price: 2600,
    craft_only: true,
    element: "dark",
    base_stats: { ATK: 158, SPD: 46, TEC: 34 },
    modifiers: { chain_counter_pct: [20, 30], counter_pct: [12, 18] },
    unique_effect: {
      id: "craft_r4_dagger_status",
      description: "状態異常1種ごとに与ダメ+9%",
      uniqueEffects: { perStatusDmgPct: 9 }
    },
    tags: ["weapon:dagger", "element:dark"],
    description: "航路製作：異常数特効と連続反撃を兼ね備えた暗殺双刃。"
  },
  {
    id: "craft_route_r4_greatsword",
    name: "天蓋断ちの星大剣",
    slot: "main_weapon",
    weapon_type: "greatsword",
    handedness: "two_hand",
    sub_category: "大剣",
    min_level: 92,
    base_price: 2850,
    craft_only: true,
    base_stats: { ATK: 238, DEF: 42, HP: 140 },
    modifiers: { boss_dmg_pct: [16, 24], def_pen_pct: [12, 18] },
    unique_effect: {
      id: "craft_r4_gs_guts",
      description: "DEF20%火力加算＆不屈1回",
      uniqueEffects: { defToAtkPct: 20, gutsOnce: 1 }
    },
    tags: ["weapon:greatsword"],
    description: "航路製作：不屈と防御火力変換を備えた天空断罪の大剣。"
  },
  {
    id: "craft_route_r4_spear",
    name: "蒼穹星竜の飛空槍",
    slot: "main_weapon",
    weapon_type: "spear",
    handedness: "two_hand",
    sub_category: "槍",
    min_level: 92,
    base_price: 2800,
    craft_only: true,
    element: "thunder",
    base_stats: { ATK: 215, MATK: 125, SPD: 34, TEC: 32 },
    modifiers: { thunder_dmg_pct: [14, 22], crit_pct: [10, 16] },
    unique_effect: {
      id: "craft_r4_spear_ct",
      description: "会心時に自身のCT加速+14",
      uniqueEffects: { onCritCtBonus: 14 }
    },
    grant_skill_id: "skill_eq_route_craft_prism",
    tags: ["weapon:spear", "element:thunder"],
    description: "航路製作：固有技『星紋共鳴撃』を宿す物魔両対応の飛空槍。"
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
    base_stats: { HP: 35, ATK: 10, DEF: 8, LUK: 12 },
    modifiers: { crit_rate_pct: [6, 10], follow_up_pct: [8, 13], rarity_up_pct: [12, 18], counter_pct: [10, 16] },
    grant_skill_id: "skill_eq_ancient_oath",
    unique_effect: {
      id: "ancient_knight_vow",
      description: "会心・追撃・反撃とレア度UPを高め、固有奥義『古騎士の誓剣』を付与"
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
  },
  {
    id: "crest_beluga_storm",
    name: "嵐海の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "legendary",
    region_origin: "beluga",
    base_price: 240,
    base_stats: { HP: 45, ATK: 16, MATK: 16, SPD: 12, LUK: 16 },
    modifiers: { water_dmg_pct: 18, thunder_dmg_pct: 18, drop_rate_pct: 12 },
    grant_skill_id: "skill_pirate_barrage",
    unique_effect: {
      id: "beluga_storm_blessing",
      description: "水・雷属性+18%、ドロップ率+12%、水技『海賊乱射』付与"
    }
  },
  {
    id: "crest_gear_core",
    name: "歯車機関の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "epic",
    region_origin: "gearheim",
    base_price: 260,
    base_stats: { ATK: 20, DEF: 14, TEC: 16 },
    modifiers: { crit_rate_pct: [8, 12], crit_dmg_pct: [16, 24], def_pen_pct: [8, 14] },
    grant_skill_id: "skill_armor_piercer",
    unique_effect: {
      id: "gear_core_blessing",
      description: "会心と防御貫通を高め、貫通重撃『徹甲弾』を付与"
    }
  },
  {
    id: "crest_thunder_emperor",
    name: "雷帝の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "legendary",
    region_origin: "gearheim",
    base_price: 340,
    base_stats: { ATK: 26, MATK: 26, SPD: 16 },
    modifiers: { thunder_dmg_pct: [20, 28], follow_up_pct: [10, 15], reaction_dmg_pct: [12, 20] },
    grant_skill_id: "skill_thunder_overload",
    unique_effect: {
      id: "thunder_emperor_blessing",
      description: "雷属性と追撃・連携威力を強化し、全体雷魔法『雷帝降臨』を付与"
    }
  },
  {
    id: "crest_sun_king",
    name: "太陽王の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "legendary",
    region_origin: "zahar",
    base_price: 420,
    base_stats: { HP: 80, MATK: 34, MDEF: 22 },
    modifiers: { fire_dmg_pct: [20, 28], holy_dmg_pct: [16, 24], on_kill_heal_pct: [6, 10], hp_regen_pct: [3, 6] },
    grant_skill_id: "skill_solar_flare",
    unique_effect: {
      id: "sun_king_blessing",
      description: "火・聖強化とHP再生・討伐時回復を与え、全体奥義『太陽王の業火』を付与"
    }
  },
  {
    id: "crest_frost_dragon",
    name: "蒼氷竜の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "legendary",
    region_origin: "nornheim",
    base_price: 520,
    base_stats: { HP: 110, ATK: 34, DEF: 30, MATK: 30 },
    modifiers: { ice_dmg_pct: 28, crit_dmg_pct: 25 },
    grant_skill_id: "skill_frost_breath",
    unique_effect: {
      id: "frost_dragon_blessing",
      description: "氷属性与ダメ+28%・会心ダメ+25%、全体凍結奥義『蒼氷竜の息吹』付与"
    }
  },
  {
    id: "crest_astral_ring",
    name: "星環の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "legendary",
    region_origin: "aeterna",
    base_price: 750,
    base_stats: { HP: 140, MP: 60, ATK: 44, MATK: 44, SPD: 24, TEC: 24, LUK: 30 },
    modifiers: { holy_dmg_pct: [24, 34], rarity_up_pct: [20, 28], drop_rate_pct: [12, 18], follow_up_pct: [12, 18], mp_regen_flat: [2, 4] },
    grant_skill_id: "skill_astral_nova",
    unique_effect: {
      id: "astral_ring_blessing",
      description: "全能力とMP再生・トレハン性能を大幅に高め、奥義『星環ノヴァ』を付与"
    }
  },
  {
    id: "crest_sea_dragon",
    name: "蒼海竜の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "legendary",
    region_origin: "beluga",
    base_price: 270,
    base_stats: { HP: 55, ATK: 18, MATK: 18, SPD: 10 },
    modifiers: { water_dmg_pct: 22, hp_pct: 8 },
    grant_skill_id: "skill_eq_sea_dragon_roar",
    unique_effect: {
      id: "sea_dragon_blessing",
      description: "水属性与ダメ+22%・最大HP+8%、全体浸水技『蒼海竜の咆哮』付与"
    }
  },
  {
    id: "crest_mirage_flame",
    name: "陽炎の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "epic",
    region_origin: "zahar",
    base_price: 360,
    base_stats: { MATK: 26, SPD: 18, TEC: 16 },
    modifiers: { fire_dmg_pct: 20, crit_rate_pct: 8 },
    grant_skill_id: "skill_meteor_flare",
    unique_effect: {
      id: "mirage_flame_blessing",
      description: "火属性与ダメ+20%・会心率+8%、全体隕石『メテオフレア』付与"
    }
  },
  {
    id: "crest_cursed_king",
    name: "呪王の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "legendary",
    region_origin: "zahar",
    base_price: 440,
    base_stats: { ATK: 24, MATK: 32, TEC: 20 },
    modifiers: { dark_dmg_pct: 25, crit_rate_pct: 10 },
    grant_skill_id: "skill_abyss_bind",
    unique_effect: {
      id: "cursed_king_blessing",
      description: "闇属性与ダメ+25%・会心率+10%、防御低下呪術『影縫い縛り』付与"
    }
  },
  {
    id: "crest_ice_valkyrie",
    name: "氷戦乙女の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "epic",
    region_origin: "nornheim",
    base_price: 470,
    base_stats: { ATK: 30, DEF: 24, SPD: 18 },
    modifiers: { ice_dmg_pct: 22, follow_up_pct: 10 },
    grant_skill_id: "skill_sacred_lance",
    unique_effect: {
      id: "ice_valkyrie_blessing",
      description: "氷属性与ダメ+22%・追撃+10%、複合槍技『聖槍閃』付与"
    }
  },
  {
    id: "crest_void_star",
    name: "虚空星の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "legendary",
    region_origin: "aeterna",
    base_price: 700,
    base_stats: { HP: 110, ATK: 38, MATK: 42, TEC: 24, LUK: 22 },
    modifiers: { dark_dmg_pct: [22, 32], follow_up_pct: [12, 18], rarity_up_pct: [16, 24], lifesteal_pct: [5, 9], lifesteal_cap_pct: [5, 8] },
    grant_skill_id: "skill_dark_curse",
    unique_effect: {
      id: "void_star_blessing",
      description: "闇属性・追撃・吸血・レア度UPを高め、呪詛『深淵の呪詛』を付与"
    }
  },
  {
    id: "craft_dg_sand_crest",
    name: "黄金砂晶の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "epic",
    region_origin: "zahar",
    craft_only: true,
    base_price: 420,
    base_stats: { ATK: 16, TEC: 12, LUK: 16 },
    modifiers: { gold_gain_pct: 20, rarity_up_pct: 24, def_pen_pct: 10 },
    grant_skill_id: "skill_eq_golden_sandstorm",
    unique_effect: {
      id: "gold_sand_crest_blessing",
      description: "獲得G+20%・レア度UP+24%・防御貫通+10%、全体技『黄金砂塵嵐』付与"
    }
  },
  {
    id: "crest_concert_star",
    name: "連撃協奏の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "legendary",
    region_origin: "aeterna",
    base_price: 740,
    base_stats: { ATK: 26, MATK: 26, SPD: 22, TEC: 24 },
    modifiers: { follow_up_pct: [12, 20], assist_extra_hits: 1 },
    unique_effect: {
      id: "concert_star_assist",
      description: "物理・属性攻撃への援護追撃（自身の追撃率×40%）を解放し、援護追撃回数を+1回",
      uniqueEffects: { assistPhysicalScalePct: 40, assistMagicScalePct: 40 }
    }
  },
  {
    id: "crest_dual_aegis",
    name: "双反守護の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "legendary",
    region_origin: "nornheim",
    base_price: 740,
    base_stats: { HP: 130, DEF: 34, MDEF: 28, ATK: 18 },
    modifiers: { counter_pct: [14, 24], chain_counter_pct: [25, 40] },
    unique_effect: {
      id: "dual_aegis_counter",
      description: "味方被弾時の援護反撃（自身の反撃率×40%）を解放し、連続反撃ビルドを大幅強化",
      uniqueEffects: { assistCounterScalePct: 40 }
    }
  },
  {
    id: "crest_thorn_bastion",
    name: "棘壁守護の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "legendary",
    region_origin: "gearheim",
    base_price: 740,
    base_stats: { HP: 140, DEF: 38, MDEF: 28 },
    modifiers: { cover_pct: [18, 28], thorns_pct: [16, 26], dmg_cut_pct: [6, 10] },
    unique_effect: {
      id: "thorn_bastion_guard",
      description: "かばう時の追加軽減+10%・棘反射と守護ビルドを極める鉄壁紋章",
      uniqueEffects: { coverMitigationBonusPct: 10 }
    }
  },
  // === 魔導クレスト練成炉：融合限定レジェンダリー紋章（全8種） ===
  {
    id: "crest_fusion_crimson_frost",
    name: "紅氷双極の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "legendary",
    region_origin: "zahar",
    fusion_only: true,
    base_price: 1200,
    base_stats: { HP: 115, MATK: 48, SPD: 22, TEC: 28 },
    modifiers: { fire_dmg_pct: [22, 32], ice_dmg_pct: [22, 32], reaction_dmg_pct: [22, 34], mp_cost_cut_pct: [10, 16] },
    grant_skill_id: "skill_crest_crimson_frost",
    unique_effect: {
      id: "fusion_crimson_frost",
      description: "属性援護追撃(追撃率×45%)・連携時CT+12・固有奥義『紅氷双極ノヴァ』付与",
      uniqueEffects: { assistMagicScalePct: 45, onReactionCtBonus: 12 }
    }
  },
  {
    id: "crest_fusion_tempest_storm",
    name: "雷嵐鳴動の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "legendary",
    region_origin: "gearheim",
    fusion_only: true,
    base_price: 1200,
    base_stats: { ATK: 34, MATK: 34, SPD: 34, TEC: 28 },
    modifiers: { thunder_dmg_pct: [20, 30], wind_dmg_pct: [20, 30], init_ct_pct: [25, 40], follow_up_pct: [14, 22] },
    grant_skill_id: "skill_crest_tempest_storm",
    unique_effect: {
      id: "fusion_tempest_storm",
      description: "会心時CT+12加速・固有奥義『雷嵐星穿連撃』付与",
      uniqueEffects: { onCritCtBonus: 12 }
    }
  },
  {
    id: "crest_fusion_star_concert",
    name: "星環攻防の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "legendary",
    region_origin: "aeterna",
    fusion_only: true,
    base_price: 1300,
    base_stats: { HP: 135, ATK: 34, DEF: 32, SPD: 24, TEC: 26 },
    modifiers: { follow_up_pct: [14, 22], counter_pct: [16, 24], chain_counter_pct: [20, 34], assist_extra_hits: 1 },
    unique_effect: {
      id: "fusion_star_concert",
      description: "物理援護追撃(×45%)＆援護反撃(×45%)を同時解放し、援護追撃回数+1回",
      uniqueEffects: { assistPhysicalScalePct: 45, assistCounterScalePct: 45 }
    }
  },
  {
    id: "crest_fusion_iron_bastion",
    name: "絶対要塞の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "legendary",
    region_origin: "nornheim",
    fusion_only: true,
    base_price: 1300,
    base_stats: { HP: 185, DEF: 48, MDEF: 40 },
    modifiers: { cover_pct: [20, 30], thorns_pct: [20, 30], dmg_cut_pct: [10, 15], status_resist_pct: [16, 26] },
    unique_effect: {
      id: "fusion_iron_bastion",
      description: "かばう軽減+15%・不屈(1戦1回HP25%以上からHP1生存)を付与",
      uniqueEffects: { coverMitigationBonusPct: 15, gutsOnce: 1 }
    }
  },
  {
    id: "crest_fusion_blood_eclipse",
    name: "紅月蝕の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "legendary",
    region_origin: "zahar",
    fusion_only: true,
    base_price: 1300,
    base_stats: { HP: 120, ATK: 44, MATK: 38, TEC: 22 },
    modifiers: { lifesteal_pct: [10, 15], lifesteal_cap_pct: [10, 16], dark_dmg_pct: [20, 30], boss_dmg_pct: [16, 24] },
    grant_skill_id: "skill_crest_blood_eclipse",
    unique_effect: {
      id: "fusion_blood_eclipse",
      description: "低HP時与ダメ+24%・吸血上限大幅突破・固有奥義『紅月蝕・血染めの円環』付与",
      uniqueEffects: { lowHpAtkBonusPct: 24 }
    }
  },
  {
    id: "crest_fusion_golden_caravan",
    name: "黄金キャラバンの紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "legendary",
    region_origin: "beluga",
    fusion_only: true,
    base_price: 1250,
    base_stats: { HP: 100, SPD: 24, TEC: 24, LUK: 46 },
    modifiers: { drop_rate_pct: [18, 28], rarity_up_pct: [26, 40], exp_gain_pct: [20, 32], gold_gain_pct: [20, 32] },
    unique_effect: {
      id: "fusion_golden_caravan",
      description: "PT全員の獲得EXP+8%・トレハン＆育成効率を極限まで引き上げる至宝紋章",
      uniqueEffects: { partyExpBonusPct: 8 }
    }
  },
  {
    id: "crest_fusion_abyss_sage",
    name: "深淵聖賢の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "legendary",
    region_origin: "arcadia",
    fusion_only: true,
    base_price: 1250,
    base_stats: { HP: 120, MP: 65, MATK: 42, MDEF: 42 },
    modifiers: { heal_power_pct: [24, 36], mp_regen_flat: [4, 7], mp_cost_cut_pct: [14, 22], holy_dmg_pct: [18, 28] },
    unique_effect: {
      id: "fusion_abyss_sage",
      description: "回復対象CT+14＆異常1件浄化・圧倒的な魔力循環をもたらす聖賢紋章",
      uniqueEffects: { healTargetCtBonus: 14, healCleanseCount: 1 }
    }
  },
  {
    id: "crest_fusion_eternal_genesis",
    name: "星環創世の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "legendary",
    region_origin: "aeterna",
    fusion_only: true,
    base_price: 1500,
    base_stats: { HP: 150, ATK: 42, DEF: 34, MATK: 42, MDEF: 34, SPD: 28, TEC: 30, LUK: 28 },
    modifiers: { crit_rate_pct: [10, 16], crit_dmg_pct: [24, 38], def_pen_pct: [14, 22], boss_dmg_pct: [18, 28] },
    unique_effect: {
      id: "fusion_eternal_genesis",
      description: "敵の異常1種ごとに与ダメ+14%・会心時防御貫通+16%・全能の創世紋章",
      uniqueEffects: { perStatusDmgPct: 14, critDefPenPct: 16 }
    }
  },
  // === 特殊ギミック付与・変則ビルド紋章 6種（ステ控えめ・戦闘ギミック特化） ===
  {
    id: "crest_gimmick_prism_lens",
    name: "万華鏡プリズムの紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "epic",
    region_origin: "gearheim",
    base_price: 520,
    base_stats: { MATK: 14, TEC: 16, SPD: 12 },
    modifiers: { reaction_dmg_pct: [8, 14] },
    unique_effect: {
      id: "gimmick_prism_lens",
      description: "【ギミック】通常攻撃・無属性技が敵の弱点属性へ自動変化する",
      uniqueEffects: { weaknessAdapt: 1 }
    }
  },
  {
    id: "crest_gimmick_aegis_pulse",
    name: "星壁パルス結界の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "epic",
    region_origin: "nornheim",
    base_price: 540,
    base_stats: { HP: 75, DEF: 18, MDEF: 18 },
    modifiers: { dmg_cut_pct: [4, 7] },
    unique_effect: {
      id: "gimmick_aegis_pulse",
      description: "【ギミック】3行動ごとに味方全員へ最大HP12%の吸収障壁を展開",
      uniqueEffects: { pulseShieldEvery: 3, pulseShieldPct: 12 }
    }
  },
  {
    id: "crest_gimmick_mirror_ward",
    name: "鏡面呪返しの紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "epic",
    region_origin: "zahar",
    base_price: 540,
    base_stats: { MDEF: 20, SPD: 14, TEC: 14 },
    modifiers: { status_resist_pct: [16, 26] },
    unique_effect: {
      id: "gimmick_mirror_ward",
      description: "【ギミック】敵の状態異常を弾いた瞬間、即時反撃＆自身のCT+15加速",
      uniqueEffects: { statusResistCounter: 1 }
    }
  },
  {
    id: "crest_fusion_crescendo",
    name: "連撃漸増の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "legendary",
    region_origin: "aeterna",
    fusion_only: true,
    base_price: 1350,
    base_stats: { ATK: 24, MATK: 24, SPD: 22 },
    modifiers: { follow_up_pct: [10, 16] },
    unique_effect: {
      id: "fusion_crescendo",
      description: "【ギミック】攻撃・追撃・反撃のたびに漸増スタック+1（最大5段：与ダメ最大+40%）",
      uniqueEffects: { crescendoDmgPct: 8, crescendoMaxStacks: 5 }
    }
  },
  {
    id: "crest_fusion_resonance_bell",
    name: "共鳴鐘楼の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "legendary",
    region_origin: "beluga",
    fusion_only: true,
    base_price: 1300,
    base_stats: { HP: 90, MP: 45, SPD: 20, TEC: 20 },
    modifiers: { reaction_dmg_pct: [16, 24], init_ct_pct: [15, 25] },
    unique_effect: {
      id: "fusion_resonance_bell",
      description: "【ギミック】味方の属性・異常連携起爆時に味方全員のHP10%＆MP+4回復",
      uniqueEffects: { onReactionPartyHealPct: 10, onReactionPartyMpFlat: 4 }
    }
  },
  {
    id: "crest_fusion_chrono_hourglass",
    name: "逆転砂時計の紋章",
    slot: "crest",
    sub_category: "紋章",
    rarity: "legendary",
    region_origin: "aeterna",
    fusion_only: true,
    base_price: 1400,
    base_stats: { HP: 95, DEF: 22, MDEF: 22, SPD: 24 },
    modifiers: { mp_cost_cut_pct: [10, 16] },
    unique_effect: {
      id: "fusion_chrono_hourglass",
      description: "【ギミック】会心時に固有技CT-1短縮＆HP35%以下で1戦1回『全浄化＋最大HP22%障壁』",
      uniqueEffects: { cdAccelerateOnCrit: 1, lowHpAutoBarrierPct: 22 }
    }
  },
  // === キャラバン特別航路・第2段階：新ギミック紋章 4種 ===
  {
    id: "crest_route_gold_caravan",
    name: "黄金隊商の星紋",
    slot: "crest",
    sub_category: "紋章",
    rarity: "legendary",
    region_origin: "zahar",
    craft_only: true,
    base_price: 1200,
    base_stats: { HP: 80, ATK: 26, SPD: 18, LUK: 32 },
    modifiers: { gold_gain_pct: [16, 24], drop_rate_pct: [8, 12], rarity_up_pct: [16, 24] },
    grant_skill_id: "skill_crest_route_gold",
    unique_effect: {
      id: "route_gold_crest_fx",
      description: "物理援護追撃+18%＆固有技『黄金隊商の凱歌』",
      uniqueEffects: { assistPhysicalScalePct: 18 }
    }
  },
  {
    id: "crest_route_steam_bastion",
    name: "蒸気要塞の炉心紋",
    slot: "crest",
    sub_category: "紋章",
    rarity: "legendary",
    region_origin: "nornheim",
    craft_only: true,
    base_price: 1450,
    base_stats: { HP: 140, DEF: 38, MDEF: 28, ATK: 24 },
    modifiers: { cover_pct: [14, 22], thorns_pct: [16, 24], dmg_cut_pct: [6, 10] },
    grant_skill_id: "skill_crest_route_steam",
    unique_effect: {
      id: "route_steam_crest_fx",
      description: "かばう軽減+8%＆固有技『蒸気要塞キャノン』",
      uniqueEffects: { coverMitigationBonusPct: 8 }
    }
  },
  {
    id: "crest_route_sky_sovereign",
    name: "天蓋星神の覇紋",
    slot: "crest",
    sub_category: "紋章",
    rarity: "legendary",
    region_origin: "aeterna",
    craft_only: true,
    base_price: 1900,
    base_stats: { HP: 130, MP: 55, ATK: 34, MATK: 42, DEF: 28, MDEF: 34, SPD: 26, TEC: 28, LUK: 28 },
    modifiers: { reaction_dmg_pct: [14, 22], crit_dmg_pct: [14, 22] },
    grant_skill_id: "skill_crest_route_sky",
    unique_effect: {
      id: "route_sky_crest_fx",
      description: "連携時PT全体HP5%回復＆固有奥義『星神アストラル・レイ』",
      uniqueEffects: { onReactionPartyHealPct: 5 }
    }
  },
  {
    id: "crest_route_star_compass",
    name: "星海航路の羅針紋",
    slot: "crest",
    sub_category: "紋章",
    rarity: "legendary",
    region_origin: "aeterna",
    fusion_only: true,
    base_price: 1750,
    base_stats: { HP: 110, SPD: 30, TEC: 26, LUK: 34 },
    modifiers: { follow_up_pct: [14, 20], init_ct_pct: [14, 22], mp_regen_flat: [4, 6] },
    unique_effect: {
      id: "fusion_route_star_compass",
      description: "【ギミック】援護追撃回数+1＆連撃漸増+5%/段＆開幕CT加速",
      uniqueEffects: { assistExtraHits: 1, crescendoDmgPct: 5 }
    }
  }
];

export const AFFIXES = [
  {
    id: "prefix_blazing",
    type: "prefix",
    name: "業火の",
    grant_element: "fire",
    weight_by_region: { zahar: 2.5, gearheim: 1.5, default: 1.0 },
    flat_stats: { ATK: [2, 6] },
    modifiers: { fire_dmg_pct: [12, 24] }
  },
  {
    id: "prefix_gale",
    type: "prefix",
    name: "疾風の",
    grant_element: "wind",
    weight_by_region: { arcadia: 1.8, aeterna: 1.8, default: 1.0 },
    flat_stats: { SPD: [3, 8], TEC: [2, 5] },
    modifiers: { wind_dmg_pct: [10, 18] }
  },
  {
    id: "prefix_heavy",
    type: "prefix",
    name: "重厚な",
    weight_by_region: { arcadia: 1.6, nornheim: 2.0, default: 1.0 },
    flat_stats: { HP: [14, 34], DEF: [3, 8] },
    modifiers: {}
  },
  {
    id: "prefix_sage",
    type: "prefix",
    name: "賢者の",
    weight_by_region: { aeterna: 1.8, default: 1.0 },
    flat_stats: { MATK: [3, 9], MP: [6, 14] },
    modifiers: { matk_pct: [5, 12] }
  },
  {
    id: "prefix_sharp",
    type: "prefix",
    name: "鋭利な",
    weight_by_region: { arcadia: 1.8, default: 1.0 },
    flat_stats: { ATK: [3, 8], TEC: [2, 5] },
    modifiers: { crit_rate_pct: [3, 7] }
  },
  {
    id: "prefix_thunder",
    type: "prefix",
    name: "雷鳴の",
    grant_element: "thunder",
    weight_by_region: { beluga: 1.8, gearheim: 1.8, default: 1.0 },
    flat_stats: { MATK: [2, 6], SPD: [2, 5] },
    modifiers: { thunder_dmg_pct: [12, 22] }
  },
  {
    id: "prefix_steam",
    type: "prefix",
    name: "蒸気の",
    weight_by_region: { gearheim: 2.4, beluga: 1.3, default: 1.0 },
    flat_stats: { ATK: [4, 9], DEF: [2, 6] },
    modifiers: { atk_pct: [5, 12] }
  },
  {
    id: "prefix_earth",
    type: "prefix",
    name: "大地の",
    grant_element: "earth",
    weight_by_region: { zahar: 2.2, default: 1.0 },
    flat_stats: { DEF: [4, 9], HP: [15, 32] },
    modifiers: { earth_dmg_pct: [12, 22] }
  },
  {
    id: "prefix_glacial",
    type: "prefix",
    name: "氷結の",
    grant_element: "ice",
    weight_by_region: { nornheim: 2.5, default: 1.0 },
    flat_stats: { MATK: [4, 9], MDEF: [3, 8] },
    modifiers: { ice_dmg_pct: [12, 24] }
  },
  {
    id: "prefix_holy",
    type: "prefix",
    name: "聖光の",
    grant_element: "holy",
    weight_by_region: { aeterna: 2.4, zahar: 1.5, default: 1.0 },
    flat_stats: { MATK: [4, 9], MDEF: [4, 9] },
    modifiers: { holy_dmg_pct: [12, 22] }
  },
  {
    id: "prefix_abyss",
    type: "prefix",
    name: "深淵の",
    grant_element: "dark",
    weight_by_region: { beluga: 1.6, zahar: 1.6, default: 1.0 },
    flat_stats: { MATK: [4, 8], TEC: [3, 7] },
    modifiers: { dark_dmg_pct: [12, 22] }
  },
  {
    id: "prefix_ocean",
    type: "prefix",
    name: "蒼海の",
    grant_element: "water",
    weight_by_region: { beluga: 2.4, nornheim: 1.3, default: 1.0 },
    flat_stats: { MATK: [2, 6], MDEF: [2, 6] },
    modifiers: { water_dmg_pct: [12, 22] }
  },
  {
    id: "suffix_plunderer",
    type: "suffix",
    name: "の略奪者",
    weight_by_region: { beluga: 2.0, default: 1.0 },
    flat_stats: { LUK: [3, 8] },
    modifiers: { drop_rate_pct: [6, 14], on_kill_heal_pct: [3, 6] }
  },
  {
    id: "suffix_combo",
    type: "suffix",
    name: "の連撃手",
    weight_by_region: { beluga: 1.8, default: 1.0 },
    flat_stats: { SPD: [2, 6] },
    modifiers: { follow_up_pct: [10, 18] }
  },
  {
    id: "suffix_guardian",
    type: "suffix",
    name: "の守護者",
    weight_by_region: { arcadia: 1.7, nornheim: 1.7, default: 1.0 },
    flat_stats: { DEF: [3, 8], MDEF: [3, 7] },
    modifiers: { hp_pct: [5, 12] }
  },
  {
    id: "suffix_artisan",
    type: "suffix",
    name: "の技巧師",
    weight_by_region: { gearheim: 1.6, default: 1.0 },
    flat_stats: { TEC: [3, 9] },
    modifiers: { crit_dmg_pct: [10, 22] }
  },
  {
    id: "suffix_circuit",
    type: "suffix",
    name: "の魔導回路",
    weight_by_region: { gearheim: 2.2, default: 1.0 },
    flat_stats: { MP: [5, 12], MATK: [3, 7] },
    modifiers: { matk_pct: [5, 10] }
  },
  {
    id: "suffix_seeker",
    type: "suffix",
    name: "の探求者",
    weight_by_region: { arcadia: 1.5, aeterna: 1.8, default: 1.0 },
    flat_stats: { HP: [10, 20], LUK: [3, 7] },
    modifiers: { drop_rate_pct: [4, 10], rarity_up_pct: [5, 12], crit_rate_pct: [2, 5] }
  },
  {
    id: "suffix_gunner",
    type: "suffix",
    name: "の砲手",
    weight_by_region: { gearheim: 2.0, beluga: 1.4, default: 1.0 },
    flat_stats: { ATK: [4, 8], TEC: [3, 7] },
    modifiers: { atk_pct: [5, 10], crit_rate_pct: [3, 6] }
  },
  {
    id: "suffix_dragonslayer",
    type: "suffix",
    name: "の竜殺し",
    weight_by_region: { nornheim: 2.4, aeterna: 1.6, default: 1.0 },
    flat_stats: { ATK: [5, 10], HP: [16, 32] },
    modifiers: { crit_dmg_pct: [12, 24] }
  },
  {
    id: "suffix_astrologer",
    type: "suffix",
    name: "の星詠み",
    weight_by_region: { aeterna: 2.4, zahar: 1.5, default: 1.0 },
    flat_stats: { MATK: [5, 10], SPD: [3, 7], LUK: [4, 9] },
    modifiers: { rarity_up_pct: [8, 15], spd_pct: [5, 10] }
  },
  {
    id: "prefix_vampire",
    type: "prefix",
    name: "吸血の",
    weight_by_region: { zahar: 1.7, beluga: 1.5, default: 1.0 },
    flat_stats: { ATK: [2, 6] },
    modifiers: { lifesteal_pct: [4, 9], lifesteal_cap_pct: [3, 6] }
  },
  {
    id: "prefix_ironwall",
    type: "prefix",
    name: "鉄壁の",
    weight_by_region: { arcadia: 1.6, nornheim: 2.0, default: 1.0 },
    flat_stats: { DEF: [3, 8] },
    modifiers: { dmg_cut_pct: [4, 9] }
  },
  {
    id: "prefix_vanguard",
    type: "prefix",
    name: "先制の",
    weight_by_region: { arcadia: 1.6, aeterna: 1.8, default: 1.0 },
    flat_stats: { SPD: [3, 7] },
    modifiers: { init_ct_pct: [12, 28] }
  },
  {
    id: "prefix_regen",
    type: "prefix",
    name: "再生の",
    weight_by_region: { beluga: 1.6, nornheim: 1.7, default: 1.0 },
    flat_stats: { HP: [10, 26] },
    modifiers: { hp_regen_pct: [2, 5] }
  },
  {
    id: "prefix_piercing",
    type: "prefix",
    name: "破甲の",
    weight_by_region: { gearheim: 2.0, nornheim: 1.6, default: 1.0 },
    flat_stats: { ATK: [3, 7] },
    modifiers: { def_pen_pct: [6, 14] }
  },
  {
    id: "prefix_resonance",
    type: "prefix",
    name: "共鳴の",
    weight_by_region: { beluga: 1.7, aeterna: 1.8, default: 1.0 },
    flat_stats: { MATK: [3, 7], TEC: [2, 5] },
    modifiers: { reaction_dmg_pct: [10, 22] }
  },
  {
    id: "prefix_blessed",
    type: "prefix",
    name: "祝福の",
    weight_by_region: { arcadia: 1.5, aeterna: 1.9, default: 1.0 },
    flat_stats: { MDEF: [3, 8] },
    modifiers: { heal_power_pct: [10, 22] }
  },
  {
    id: "prefix_conqueror",
    type: "prefix",
    name: "覇王の",
    weight_by_region: { zahar: 1.8, aeterna: 2.0, default: 1.0 },
    flat_stats: { ATK: [4, 9], MATK: [4, 9] },
    modifiers: { boss_dmg_pct: [10, 22] }
  },
  {
    id: "suffix_counter",
    type: "suffix",
    name: "の反撃者",
    weight_by_region: { arcadia: 1.5, nornheim: 1.8, default: 1.0 },
    flat_stats: { DEF: [2, 6] },
    modifiers: { counter_pct: [8, 18] }
  },
  {
    id: "suffix_archmage",
    type: "suffix",
    name: "の賢者印",
    weight_by_region: { gearheim: 1.7, aeterna: 2.0, default: 1.0 },
    flat_stats: { MP: [6, 14] },
    modifiers: { mp_cost_cut_pct: [8, 18], mp_regen_flat: [1, 3] }
  },
  {
    id: "suffix_golden",
    type: "suffix",
    name: "の黄金手",
    weight_by_region: { beluga: 1.8, zahar: 2.2, default: 1.0 },
    flat_stats: { LUK: [3, 8] },
    modifiers: { gold_gain_pct: [10, 22], drop_rate_pct: [4, 9] }
  },
  {
    id: "suffix_scholar",
    type: "suffix",
    name: "の学徒",
    weight_by_region: { arcadia: 1.7, gearheim: 1.5, default: 1.0 },
    flat_stats: { TEC: [2, 6] },
    modifiers: { exp_gain_pct: [10, 22] }
  },
  {
    id: "suffix_steadfast",
    type: "suffix",
    name: "の不動心",
    weight_by_region: { zahar: 1.6, nornheim: 1.9, default: 1.0 },
    flat_stats: { MDEF: [3, 8] },
    modifiers: { status_resist_pct: [12, 26], dmg_cut_pct: [3, 6] }
  },
  {
    id: "suffix_giant_slayer",
    type: "suffix",
    name: "の巨神殺し",
    weight_by_region: { nornheim: 2.0, aeterna: 1.9, default: 1.0 },
    flat_stats: { ATK: [3, 8] },
    modifiers: { boss_dmg_pct: [10, 20], def_pen_pct: [5, 11] }
  },
  {
    id: "suffix_bloodthirst",
    type: "suffix",
    name: "の渇血",
    weight_by_region: { zahar: 1.9, beluga: 1.6, aeterna: 1.7, default: 1.0 },
    flat_stats: { HP: [12, 28] },
    modifiers: { lifesteal_pct: [3, 6], lifesteal_cap_pct: [4, 8] }
  },
  {
    id: "suffix_twin_star",
    type: "suffix",
    name: "の連星",
    weight_by_region: { beluga: 1.6, aeterna: 2.0, default: 1.0 },
    flat_stats: { SPD: [3, 7] },
    modifiers: { follow_up_pct: [6, 12], assist_extra_hits: 1 }
  },
  {
    id: "suffix_dual_counter",
    type: "suffix",
    name: "の双反",
    weight_by_region: { gearheim: 1.6, nornheim: 2.0, default: 1.0 },
    flat_stats: { DEF: [3, 7] },
    modifiers: { counter_pct: [6, 12], chain_counter_pct: [18, 32] }
  },
  {
    id: "prefix_thornmail",
    type: "prefix",
    name: "棘鎧の",
    weight_by_region: { gearheim: 1.8, nornheim: 1.9, default: 1.0 },
    flat_stats: { DEF: [4, 9] },
    modifiers: { thorns_pct: [10, 18], dmg_cut_pct: [2, 5] }
  },
  {
    id: "suffix_guardian_shield",
    type: "suffix",
    name: "の守護者",
    weight_by_region: { arcadia: 1.7, nornheim: 1.9, default: 1.0 },
    flat_stats: { HP: [16, 36], DEF: [3, 7] },
    modifiers: { cover_pct: [10, 18], dmg_cut_pct: [3, 6] }
  }
];

export const MATERIALS = [
  {
    id: "mat_slime_gel",
    name: "スライムゼリー",
    base_price: 12,
    origin_region: "arcadia",
    is_specialty: false,
    description: "練成やポーション調合の基礎素材となる弾力ある魔素の塊。"
  },
  {
    id: "mat_wind_feather",
    name: "風精の欠片",
    base_price: 22,
    origin_region: "arcadia",
    is_specialty: false,
    description: "風の魔力を帯びた微細な結晶。軽装や魔導具の素材になる。"
  },
  {
    id: "mat_ancient_shard",
    name: "古代遺跡の魔導片",
    base_price: 38,
    origin_region: "arcadia",
    is_specialty: true,
    description: "アルカディア各地の遺跡から流れ出た古い魔導の欠片。"
  },
  {
    id: "mat_beluga_scale",
    name: "深海獣の蒼鱗",
    base_price: 42,
    origin_region: "beluga",
    is_specialty: false,
    description: "ベルーガ近海に生息する深海モンスターの硬質な鱗。"
  },
  {
    id: "mat_beluga_pearl",
    name: "ベルーガの真珠",
    base_price: 68,
    origin_region: "beluga",
    is_specialty: true,
    description: "群島連合ベルーガの特産品。遠方の国で高値で取引される美しい真珠。"
  },
  {
    id: "mat_precision_gear",
    name: "精密歯車",
    base_price: 85,
    origin_region: "gearheim",
    is_specialty: true,
    description: "機工都市ギアヘイムの工房で作られる精巧な真鍮製の歯車。"
  },
  {
    id: "mat_steam_core",
    name: "高圧蒸気コア",
    base_price: 78,
    origin_region: "gearheim",
    is_specialty: false,
    description: "魔導機関を駆動させる熱と雷のエネルギー結晶。"
  },
  {
    id: "mat_desert_spice",
    name: "ザハールの黄金香辛料",
    base_price: 115,
    origin_region: "zahar",
    is_specialty: true,
    description: "砂塵の皇国ザハールのオアシスで取引される希少な特産香辛料。"
  },
  {
    id: "mat_sun_amber",
    name: "太陽琥珀",
    base_price: 105,
    origin_region: "zahar",
    is_specialty: false,
    description: "砂漠の奥地で採掘される、燃えるような輝きを放つ琥珀。"
  },
  {
    id: "mat_eternal_ice",
    name: "万年氷の結晶",
    base_price: 145,
    origin_region: "nornheim",
    is_specialty: true,
    description: "氷結領ノルンヘイムの霊峰でしか採れない決して溶けない氷晶。"
  },
  {
    id: "mat_dragon_scale",
    name: "古氷竜の鱗",
    base_price: 138,
    origin_region: "nornheim",
    is_specialty: false,
    description: "氷結領に棲む古竜から剥ぎ取られた、魔法さえ弾く堅牢な鱗。"
  },
  {
    id: "mat_astral_crystal",
    name: "星辰結晶",
    base_price: 195,
    origin_region: "aeterna",
    is_specialty: true,
    description: "空中浮遊遺跡エテルナに漂う、世界の根源魔力を宿した最高位結晶。"
  },
  // === 手動ダンジョン限定レア採取素材（全6か国） ===
  {
    id: "mat_dg_arcadia_mithril",
    name: "古王国の白銀鉱",
    base_price: 160,
    origin_region: "arcadia",
    is_specialty: false,
    is_dungeon_exclusive: true,
    description: "アルカディアのダンジョン深層でのみ採掘できる高純度の白銀鉱。"
  },
  {
    id: "mat_dg_beluga_coral",
    name: "深海竜の紅珊瑚",
    base_price: 240,
    origin_region: "beluga",
    is_specialty: false,
    is_dungeon_exclusive: true,
    description: "ベルーガの海底迷宮にのみ育つ、濃密な魔力を湛えた紅珊瑚。"
  },
  {
    id: "mat_dg_gearheim_alloy",
    name: "秘伝オリハルコン歯車",
    base_price: 340,
    origin_region: "gearheim",
    is_specialty: false,
    is_dungeon_exclusive: true,
    description: "ギアヘイムの地下施設跡でのみ発掘される伝説級の合金歯車。"
  },
  {
    id: "mat_dg_zahar_gold_sand",
    name: "太陽王の黄金砂晶",
    base_price: 460,
    origin_region: "zahar",
    is_specialty: false,
    is_dungeon_exclusive: true,
    description: "ザハールの古代墳墓の奥底で結晶化する希少な黄金砂。"
  },
  {
    id: "mat_dg_nornheim_heart",
    name: "永凍の蒼氷核",
    base_price: 580,
    origin_region: "nornheim",
    is_specialty: false,
    is_dungeon_exclusive: true,
    description: "ノルンヘイムの氷窟深部でのみ採れる、魔力を秘めた蒼い氷核。"
  },
  {
    id: "mat_dg_aeterna_ether",
    name: "星環の原初エーテル",
    base_price: 750,
    origin_region: "aeterna",
    is_specialty: false,
    is_dungeon_exclusive: true,
    description: "エテルナの最奥遺跡にのみ凝縮する、極めて希少な星界の原初素材。"
  },
  {
    id: "mat_protect_stone",
    name: "星護の保護石",
    base_price: 500,
    origin_region: "aeterna",
    is_specialty: false,
    is_protect_item: true,
    description: "オーバーチューン（+11以降）失敗時の装備破損を防ぐ希少な星結晶（失敗時のみ1個消費）。"
  },
  // === キャラバン特別航路専用素材（3種） ===
  {
    id: "mat_route_gold_ingot",
    name: "古代隊商の黄金塊",
    base_price: 180,
    origin_region: "zahar",
    is_specialty: false,
    is_caravan_exclusive: true,
    description: "黄金交易ルートでのみ産出する純度の高い黄金塊。航路装備の製作に用いる。"
  },
  {
    id: "mat_route_steam_core",
    name: "超蒸気オリハルコン核",
    base_price: 380,
    origin_region: "nornheim",
    is_specialty: false,
    is_caravan_exclusive: true,
    description: "雷嵐・大穴ルートで回収できる高出力の蒸気合金核。航路装備の製作に用いる。"
  },
  {
    id: "mat_route_astral_dust",
    name: "星海雲の原初星砂",
    base_price: 680,
    origin_region: "aeterna",
    is_specialty: false,
    is_caravan_exclusive: true,
    description: "飛空艇専用・星屑雲海に漂う希少な星砂。最高位航路装備や羅針紋の製作に用いる。"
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
 * 属性武器で無属性スキル・通常攻撃を行った際の低確率（5%）状態異常付与テーブル
 * 魔法職の役割を損なわないよう控えめな確率に設定
 */
export const WEAPON_ELEMENT_STATUS = {
  fire: { id: "burn", chance: 0.05, duration: 2 },
  water: { id: "wet", chance: 0.05, duration: 2 },
  thunder: { id: "shock", chance: 0.05, duration: 2 },
  ice: { id: "freeze", chance: 0.05, duration: 2 },
  dark: { id: "poison", chance: 0.05, duration: 2 },
  earth: { id: "slow", chance: 0.05, duration: 2 }
};

/**
 * メイン武器インスタンスの実効付与属性を返す（ベース固有属性 → 接頭辞属性 → 保存済みelement → "none"）
 * @param {object|null|undefined} item
 * @returns {string}
 */
export function getEquipmentElement(item) {
  if (!item || item.slot !== "main_weapon") return "none";
  const baseDef = item.baseId ? getItemById(item.baseId) : null;
  if (baseDef?.element && baseDef.element !== "none") {
    return baseDef.element;
  }
  const prefixDef = item.prefixId ? getAffixById(item.prefixId) : null;
  if (prefixDef?.grant_element && prefixDef.grant_element !== "none") {
    return prefixDef.grant_element;
  }
  if (item.element && item.element !== "none") {
    return item.element;
  }
  return "none";
}

/**
 * 無属性のメイン武器かどうかを判定する
 * @param {object|null|undefined} item
 * @returns {boolean}
 */
export function isNonElementalMainWeapon(item) {
  return Boolean(item && item.slot === "main_weapon" && getEquipmentElement(item) === "none");
}

/**
 * メイン武器の片手／両手区分を返す（旧セーブ装備は baseId 経由で補完）
 * @param {object|null|undefined} item
 * @returns {"one_hand"|"two_hand"|"two_hand_bow"|"two_hand_gun"|null}
 */
export function getWeaponHandedness(item) {
  if (!item || item.slot !== "main_weapon") return null;
  const baseDef = item.baseId ? getItemById(item.baseId) : null;
  const wType = item.weapon_type || baseDef?.weapon_type;
  return WEAPON_HANDEDNESS_BY_TYPE[wType] || "one_hand";
}

/**
 * 完全両手武器（大剣・槍・長杖）かどうかを判定する
 * @param {object|null|undefined} item
 * @returns {boolean}
 */
export function isPureTwoHandedWeapon(item) {
  return getWeaponHandedness(item) === "two_hand";
}

/**
 * サブ武器のカテゴリ種別を返す（旧セーブ装備は sub_category からもフォールバック）
 * @param {object|null|undefined} item
 * @returns {"shield"|"grimoire"|"offhand_dagger"|"quiver"|"magazine"|null}
 */
export function getSubWeaponType(item) {
  if (!item || item.slot !== "sub_weapon") return null;
  const baseDef = item.baseId ? getItemById(item.baseId) : null;
  const explicit = item.sub_weapon_type || baseDef?.sub_weapon_type;
  if (explicit && SUB_WEAPON_META[explicit]) return explicit;
  const cat = item.sub_category || baseDef?.sub_category;
  if (cat === "盾") return "shield";
  if (cat === "魔導書") return "grimoire";
  if (cat === "副短剣") return "offhand_dagger";
  if (cat === "矢筒") return "quiver";
  if (cat === "弾倉") return "magazine";
  return null;
}

/**
 * メイン武器とサブ武器の組み合わせが装着可能か判定する
 * @param {object|null|undefined} mainWeapon
 * @param {object|null|undefined} subWeapon
 * @returns {boolean}
 */
export function isSubWeaponCompatibleWithMain(mainWeapon, subWeapon) {
  if (!subWeapon) return true;
  const subType = getSubWeaponType(subWeapon);
  if (!subType) return true;
  if (!mainWeapon) {
    return subType === "shield" || subType === "grimoire" || subType === "offhand_dagger";
  }
  const handed = getWeaponHandedness(mainWeapon);
  if (handed === "two_hand") return false;
  if (handed === "two_hand_bow") return subType === "quiver";
  if (handed === "two_hand_gun") return subType === "magazine";
  return subType === "shield" || subType === "grimoire" || subType === "offhand_dagger";
}

/**
 * メイン武器の片手／両手バッジラベルを返す
 * @param {object|null|undefined} item
 * @returns {string}
 */
export function getWeaponHandBadgeLabel(item) {
  const handed = getWeaponHandedness(item);
  if (handed === "two_hand") return "両手";
  if (handed === "two_hand_bow") return "両手(矢筒可)";
  if (handed === "two_hand_gun") return "両手(弾倉可)";
  if (handed === "one_hand") return "片手";
  return "";
}

/**
 * サブ武器の装備条件ラベルを返す
 * @param {object|null|undefined} item
 * @returns {string}
 */
export function getSubWeaponRestrictionLabel(item) {
  const subType = getSubWeaponType(item);
  return subType ? SUB_WEAPON_META[subType]?.equipRuleLabel || "" : "";
}

/**
 * アフィックスIDから定義を取得する
 * @param {string} affixId
 * @returns {object|undefined}
 */
export function getAffixById(affixId) {
  return AFFIXES.find((affix) => affix.id === affixId);
}
