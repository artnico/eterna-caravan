/**
 * 行動タグ連動熟練度（マスタリー：全60種）のマスターデータ
 * 戦闘26種・上位複合25種・冒険生活9種（ランク上限なし・基本1熟練度1ステータス原則）
 * 冒険生活9種と冒険系上位複合3種はキャラバン共有（shared: true）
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
  smith_discount_pct: { label: "鍛冶費用", unit: "%", sign: "-" },
  overtune_break_cut_pct: { label: "OT破損率", unit: "%", sign: "-" },
  chain_continue_pct: { label: "連鎖継続率", unit: "%", sign: "+" },
  dungeon_potion_bonus: { label: "初期ポーション", unit: "個", sign: "+" },
  defeat_exp_pct: { label: "敗戦EXP", unit: "%", sign: "+" },
  low_hp_dmg_cut_pct: { label: "瀕死被ダメ軽減", unit: "%", sign: "-" },
  crit_rate_pct: { label: "会心率", unit: "%", sign: "+" },
  crit_dmg_pct: { label: "会心ダメ", unit: "%", sign: "+" },
  follow_up_pct: { label: "追撃率", unit: "%", sign: "+" },
  def_pen_pct: { label: "防御貫通", unit: "%", sign: "+" },
  counter_pct: { label: "反撃率", unit: "%", sign: "+" },
  boss_dmg_pct: { label: "ボス特効", unit: "%", sign: "+" },
  gold_gain_pct: { label: "獲得G", unit: "%", sign: "+" },
  fire_dmg_pct: { label: "火与ダメ", unit: "%", sign: "+" },
  thunder_dmg_pct: { label: "雷与ダメ", unit: "%", sign: "+" },
  wind_dmg_pct: { label: "風与ダメ", unit: "%", sign: "+" },
  water_dmg_pct: { label: "水与ダメ", unit: "%", sign: "+" },
  ice_dmg_pct: { label: "氷与ダメ", unit: "%", sign: "+" },
  earth_dmg_pct: { label: "土与ダメ", unit: "%", sign: "+" },
  holy_dmg_pct: { label: "聖与ダメ", unit: "%", sign: "+" },
  dark_dmg_pct: { label: "闇与ダメ", unit: "%", sign: "+" },
  chain_counter_pct: { label: "連続反撃", unit: "%", sign: "+" },
  cover_pct: { label: "かばう率", unit: "%", sign: "+" },
  thorns_pct: { label: "棘反射", unit: "%", sign: "+" },
  lifesteal_pct: { label: "吸血", unit: "%", sign: "+" },
  lifesteal_cap_pct: { label: "吸血上限", unit: "%", sign: "+" },
  crest_fusion_rate_pct: { label: "融合限定率", unit: "%", sign: "+" },
  crest_double_op_pct: { label: "練成OP2枠", unit: "%", sign: "+" },
  expedition_time_cut_pct: { label: "遠征短縮", unit: "%", sign: "-" },
  expedition_reward_pct: { label: "遠征報酬", unit: "%", sign: "+" }
};

/**
 * 共有熟練度からキャラ個人modsに重複加算せず、パーティ全体で1回だけ合算するパッシブキー集合
 */
export const SHARED_PARTY_PASSIVE_KEYS = new Set([
  "drop_rate_pct",
  "rarity_up_pct",
  "rare_material_rate",
  "gold_gain_pct"
]);

/**
 * 熟練度IDまたは定義オブジェクトがキャラバン共有熟練度か判定する
 * @param {string|object|null|undefined} masteryOrId
 * @returns {boolean}
 */
export function isSharedMastery(masteryOrId) {
  const def = typeof masteryOrId === "string" ? getMasteryById(masteryOrId) : masteryOrId;
  return Boolean(def?.shared);
}

/**
 * 共有／個人の別を意識せず熟練度の現在エントリ（{ rank, exp }）を取得する
 * @param {object|null|undefined} state
 * @param {object|null|undefined} character
 * @param {string|object|null|undefined} masteryOrId
 * @returns {{ rank: number, exp: number } | null}
 */
export function getMasteryEntry(state, character, masteryOrId) {
  const def = typeof masteryOrId === "string" ? getMasteryById(masteryOrId) : masteryOrId;
  if (!def) return null;
  if (def.shared) {
    return state?.sharedMasteries?.[def.id] || null;
  }
  return character?.masteries?.[def.id] || null;
}

/**
 * 共有／個人の別を意識せず熟練度の現在ランクを取得する
 * @param {object|null|undefined} state
 * @param {object|null|undefined} character
 * @param {string|object|null|undefined} masteryOrId
 * @returns {number}
 */
export function getMasteryRank(state, character, masteryOrId) {
  return getMasteryEntry(state, character, masteryOrId)?.rank || 0;
}

/**
 * キャラバン共有熟練度（shared: true）のみから指定パッシブの合計値を返す
 * @param {object|null|undefined} state
 * @param {string} passiveKey
 * @param {number} [totalCap=Infinity]
 * @returns {number}
 */
export function getSharedMasteryPassiveTotal(state, passiveKey, totalCap = Infinity) {
  if (!state?.sharedMasteries) return 0;
  let total = 0;
  for (const masteryDef of MASTERIES) {
    if (!masteryDef.shared) continue;
    if (!masteryDef.passive_bonus_per_rank?.[passiveKey]) continue;
    const rank = state.sharedMasteries?.[masteryDef.id]?.rank || 0;
    if (rank <= 0) continue;
    total += computeMasteryPassiveValue(masteryDef, passiveKey, rank);
  }
  const clamped = Math.min(totalCap, total);
  return Math.round(clamped * 10) / 10;
}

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

/**
 * パーティ内で指定パッシブを持つ全熟練度（最大ランク基準）の合計値を返す
 * @param {object|null} state
 * @param {string} passiveKey
 * @param {number} [totalCap=Infinity]
 * @returns {number}
 */
export function getPartyMasteryPassiveTotal(state, passiveKey, totalCap = Infinity) {
  const party = state?.party || [];
  let total = 0;
  for (const masteryDef of MASTERIES) {
    if (!masteryDef.passive_bonus_per_rank?.[passiveKey]) continue;
    const maxRank = masteryDef.shared
      ? state?.sharedMasteries?.[masteryDef.id]?.rank || 0
      : party.length > 0
        ? Math.max(0, ...party.map((c) => c.masteries?.[masteryDef.id]?.rank || 0))
        : 0;
    if (maxRank <= 0) continue;
    total += computeMasteryPassiveValue(masteryDef, passiveKey, maxRank);
  }
  const clamped = Math.min(totalCap, total);
  return Math.round(clamped * 10) / 10;
}

export const MASTERIES = [
  // === 戦闘：26種（基本1熟練度＝1ステータス原則・新ギミック系は控えめパッシブ特化） ===
  {
    id: "swordsmanship",
    name: "剣術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: [],
    trigger_tags_any: ["weapon:sword", "weapon:greatsword"],
    stat_per_rank: { ATK: 1 },
    description: "剣や大剣での攻撃や斬撃技で成長。物理攻撃力を少しずつ永続強化する。"
  },
  {
    id: "axe_arts",
    name: "斧術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: ["weapon:axe"],
    trigger_tags_any: [],
    stat_per_rank: { HP: 4 },
    description: "斧を振るう攻撃で成長。最大HPを少しずつ永続強化する。"
  },
  {
    id: "shield_arts",
    name: "盾術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: [],
    trigger_tags_any: ["weapon:shield", "action:cover", "action:thorns"],
    stat_per_rank: { DEF: 1 },
    passive_bonus_per_rank: { cover_pct: 0.2 },
    passive_caps: { cover_pct: 4 },
    description: "盾を装備した行動や盾技、かばう、棘反射で成長。物理防御力とかばう率（上限4%）を高める。"
  },
  {
    id: "dagger_arts",
    name: "短剣術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: ["weapon:dagger"],
    trigger_tags_any: [],
    stat_per_rank: { SPD: 1 },
    description: "短剣での攻撃で成長。行動速度を少しずつ永続強化する。"
  },
  {
    id: "martial_arts",
    name: "体術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: [],
    trigger_tags_any: ["action:martial", "action:counter"],
    stat_per_rank: { TEC: 1 },
    description: "素手攻撃や回避技、反撃などの体捌きで成長。器用を少しずつ永続強化する。"
  },
  {
    id: "spear_arts",
    name: "槍術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: ["weapon:spear"],
    trigger_tags_any: [],
    stat_per_rank: { ATK: 1 },
    description: "槍を装備した攻撃や突撃技で成長。物理攻撃力を少しずつ永続強化する。"
  },
  {
    id: "bow_arts",
    name: "弓術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: ["weapon:bow"],
    trigger_tags_any: [],
    stat_per_rank: { TEC: 1 },
    description: "弓での射撃行動で成長。器用を少しずつ永続強化する。"
  },
  {
    id: "ranged_gun_arts",
    name: "魔導銃術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: ["weapon:gun"],
    trigger_tags_any: [],
    stat_per_rank: { ATK: 1 },
    description: "魔導銃による射撃行動で成長。物理攻撃力を少しずつ永続強化する。"
  },
  {
    id: "staff_wand_arts",
    name: "魔導具術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: [],
    trigger_tags_any: ["weapon:staff", "weapon:wand", "weapon:mace"],
    stat_per_rank: { MP: 2 },
    passive_bonus_per_rank: { mp_cost_cut_pct: 1, heal_power_pct: 1.5, init_ct_pct: 1 },
    passive_caps: { mp_cost_cut_pct: 20, heal_power_pct: 35, init_ct_pct: 20 },
    description: "杖やワンド、メイスを装備した行動で成長。最大MPを伸ばしつつ、MP消費軽減と回復力、開幕CTを高める。"
  },
  {
    id: "fire_magic",
    name: "火炎魔法",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: ["element:fire"],
    trigger_tags_any: [],
    stat_per_rank: { MATK: 1 },
    description: "火属性スキルや属性武器での攻撃で成長。魔法攻撃力を少しずつ永続強化する。"
  },
  {
    id: "thunder_magic",
    name: "雷鳴魔法",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: ["element:thunder"],
    trigger_tags_any: [],
    stat_per_rank: { SPD: 1 },
    description: "雷属性スキルや属性武器での攻撃で成長。行動速度を少しずつ永続強化する。"
  },
  {
    id: "water_ice_magic",
    name: "氷水魔法",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: [],
    trigger_tags_any: ["element:water", "element:ice"],
    stat_per_rank: { MDEF: 1 },
    description: "水や氷属性スキルで成長。魔法防御力を少しずつ永続強化する。"
  },
  {
    id: "wind_magic",
    name: "疾風魔法",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: ["element:wind"],
    trigger_tags_any: [],
    stat_per_rank: { SPD: 1 },
    description: "風属性スキルで成長。行動速度を少しずつ永続強化する。"
  },
  {
    id: "earth_magic",
    name: "大地魔法",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: ["element:earth"],
    trigger_tags_any: [],
    stat_per_rank: { DEF: 1 },
    description: "土属性スキルで成長。物理防御力を少しずつ永続強化する。"
  },
  {
    id: "holy_healing",
    name: "神聖魔法",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: [],
    trigger_tags_any: ["element:holy", "action:heal"],
    stat_per_rank: { MP: 2 },
    description: "聖属性スキルや回復行動で成長。最大MPを少しずつ永続強化する。"
  },
  {
    id: "dark_curse",
    name: "暗黒魔法",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: [],
    trigger_tags_any: ["element:dark", "action:curse"],
    stat_per_rank: { MATK: 1 },
    description: "闇属性スキルや呪詛行動で成長。魔法攻撃力を少しずつ永続強化する。"
  },
  {
    id: "guard_evasion_arts",
    name: "見切り術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: [],
    trigger_tags_any: [
      "action:support",
      "action:guard",
      "action:damaged",
      "action:counter",
      "action:chain_counter",
      "action:assist_counter"
    ],
    stat_per_rank: { DEF: 1 },
    passive_bonus_per_rank: { dmg_cut_pct: 0.6, status_resist_pct: 1.5, defend_mp_flat: 0.4 },
    passive_caps: { dmg_cut_pct: 15, status_resist_pct: 30, defend_mp_flat: 8 },
    description: "防御や支援スキル、被弾、反撃・連続反撃・援護反撃で成長。物理防御力を伸ばしつつ、被ダメ軽減と異常耐性、防御MP回復を高める。"
  },
  {
    id: "tactics_combo_arts",
    name: "戦術学",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: [],
    trigger_tags_any: ["action:reaction", "action:break"],
    stat_per_rank: {},
    passive_bonus_per_rank: { reaction_dmg_pct: 1.5, status_chance_pct: 0.8 },
    passive_caps: { reaction_dmg_pct: 35, status_chance_pct: 18 },
    description: "属性や状態異常の連携起爆やボス大技ブレイクで成長。連携倍率と状態異常付与率を底上げする。"
  },
  {
    id: "two_hand_arts",
    name: "両手武器術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: ["style:two_hand"],
    trigger_tags_any: [],
    stat_per_rank: { ATK: 1 },
    passive_bonus_per_rank: { crit_dmg_pct: 0.8, def_pen_pct: 0.4 },
    passive_caps: { crit_dmg_pct: 16, def_pen_pct: 8 },
    description: "大剣や槍、長杖などの完全両手武器での行動で成長。物理攻撃力と会心ダメージ、防御貫通を高める。"
  },
  {
    id: "grimoire_arts",
    name: "魔導書術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: ["sub:grimoire"],
    trigger_tags_any: [],
    stat_per_rank: { MATK: 1 },
    passive_bonus_per_rank: { mp_cost_cut_pct: 0.6, status_chance_pct: 0.6 },
    passive_caps: { mp_cost_cut_pct: 12, status_chance_pct: 12 },
    description: "サブに魔導書を装備した行動で成長。魔法攻撃力とMP消費軽減、状態異常付与率を高める。"
  },
  {
    id: "offhand_dagger_arts",
    name: "副短剣術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: ["sub:offhand_dagger"],
    trigger_tags_any: [],
    stat_per_rank: { SPD: 1 },
    passive_bonus_per_rank: { follow_up_pct: 0.5, counter_pct: 0.5 },
    passive_caps: { follow_up_pct: 12, counter_pct: 10 },
    description: "サブに副短剣を装備した行動で成長。行動速度と追撃発生率、反撃率を高める。"
  },
  {
    id: "quiver_arts",
    name: "矢筒術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: ["sub:quiver"],
    trigger_tags_any: [],
    stat_per_rank: { TEC: 1 },
    passive_bonus_per_rank: { crit_rate_pct: 0.4, crit_dmg_pct: 0.8 },
    passive_caps: { crit_rate_pct: 10, crit_dmg_pct: 16 },
    description: "弓とともに矢筒を装備した行動で成長。器用と会心率、会心ダメージを高める。"
  },
  {
    id: "magazine_arts",
    name: "弾倉術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: ["sub:magazine"],
    trigger_tags_any: [],
    stat_per_rank: { MATK: 1 },
    passive_bonus_per_rank: { def_pen_pct: 0.5, boss_dmg_pct: 0.6 },
    passive_caps: { def_pen_pct: 12, boss_dmg_pct: 15 },
    description: "魔導銃とともに弾倉を装備した行動で成長。魔法攻撃力と防御貫通、ボス特効を高める。"
  },
  {
    id: "follow_combo_arts",
    name: "連撃術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: [],
    trigger_tags_any: ["action:follow_up", "action:assist_follow"],
    stat_per_rank: {},
    passive_bonus_per_rank: { follow_up_pct: 0.4 },
    passive_caps: { follow_up_pct: 8 },
    description: "自己追撃や援護追撃の発動で成長。追撃発生率を少しずつ高める（上限8%）。"
  },
  {
    id: "guardian_aegis_arts",
    name: "守護術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: [],
    trigger_tags_any: ["action:cover", "action:thorns"],
    stat_per_rank: {},
    passive_bonus_per_rank: { cover_pct: 0.3, thorns_pct: 0.3 },
    passive_caps: { cover_pct: 6, thorns_pct: 6 },
    description: "味方をかばう、または棘反射の発動で成長。かばう率と棘反射を少しずつ高める（各上限6%）。"
  },
  {
    id: "blood_drain_arts",
    name: "吸命術",
    category: "combat",
    unlock_conditions: null,
    trigger_tags_all: [],
    trigger_tags_any: ["action:lifesteal"],
    stat_per_rank: {},
    passive_bonus_per_rank: { lifesteal_pct: 0.2, lifesteal_cap_pct: 0.3 },
    passive_caps: { lifesteal_pct: 4, lifesteal_cap_pct: 6 },
    description: "吸血によるHP吸収の発動で成長。吸血率（上限4%）と吸血上限（上限6%）を少しずつ高める。"
  },

  // === 上位複合：25種（自動派生・上限付きパッシブ特化・必要EXP1.4倍） ===
  {
    id: "magic_swordsmanship",
    name: "魔法剣術",
    category: "hybrid",
    exp_curve_mult: 1.4,
    unlock_conditions: { masteries: { swordsmanship: 5, fire_magic: 5 } },
    trigger_tags_all: [],
    trigger_tags_any: ["action:spellblade", "weapon:sword", "element:fire"],
    stat_per_rank: {},
    passive_bonus_per_rank: { fire_dmg_pct: 1.2, crit_rate_pct: 0.5 },
    passive_caps: { fire_dmg_pct: 24, crit_rate_pct: 10 },
    description: "剣術と火炎魔法がRank5で解放。火属性与ダメと会心率を高める複合剣術。"
  },
  {
    id: "frost_swordsmanship",
    name: "氷結剣術",
    category: "hybrid",
    exp_curve_mult: 1.4,
    unlock_conditions: { masteries: { swordsmanship: 6, water_ice_magic: 6 } },
    trigger_tags_all: [],
    trigger_tags_any: ["weapon:sword", "element:ice", "element:water"],
    stat_per_rank: {},
    passive_bonus_per_rank: { ice_dmg_pct: 1.2, crit_dmg_pct: 1.5 },
    passive_caps: { ice_dmg_pct: 24, crit_dmg_pct: 30 },
    description: "剣術と氷水魔法がRank6で解放。氷属性与ダメと会心ダメージを高める。"
  },
  {
    id: "crimson_axe_arts",
    name: "紅蓮剛斧術",
    category: "hybrid",
    exp_curve_mult: 1.4,
    unlock_conditions: { masteries: { axe_arts: 6, fire_magic: 6 } },
    trigger_tags_all: [],
    trigger_tags_any: ["weapon:axe", "element:fire"],
    stat_per_rank: {},
    passive_bonus_per_rank: { fire_dmg_pct: 1.2, boss_dmg_pct: 1.2 },
    passive_caps: { fire_dmg_pct: 24, boss_dmg_pct: 24 },
    description: "斧術と火炎魔法がRank6で解放。火属性与ダメとボス特効を高める豪快な斧技。"
  },
  {
    id: "earth_shatter_axe",
    name: "大地砕斧術",
    category: "hybrid",
    exp_curve_mult: 1.4,
    unlock_conditions: { masteries: { axe_arts: 6, earth_magic: 6 } },
    trigger_tags_all: [],
    trigger_tags_any: ["weapon:axe", "element:earth"],
    stat_per_rank: {},
    passive_bonus_per_rank: { earth_dmg_pct: 1.2, def_pen_pct: 0.8 },
    passive_caps: { earth_dmg_pct: 24, def_pen_pct: 16 },
    description: "斧術と大地魔法がRank6で解放。土属性与ダメと防御貫通を高める破砕斧術。"
  },
  {
    id: "thunder_spear_arts",
    name: "雷光槍術",
    category: "hybrid",
    exp_curve_mult: 1.4,
    unlock_conditions: { masteries: { spear_arts: 6, thunder_magic: 6 } },
    trigger_tags_all: [],
    trigger_tags_any: ["weapon:spear", "element:thunder"],
    stat_per_rank: {},
    passive_bonus_per_rank: { thunder_dmg_pct: 1.2, def_pen_pct: 0.8 },
    passive_caps: { thunder_dmg_pct: 24, def_pen_pct: 16 },
    description: "槍術と雷鳴魔法がRank6で解放。雷属性与ダメと防御貫通を高める貫通槍術。"
  },
  {
    id: "sky_dragon_spear",
    name: "蒼穹竜槍術",
    category: "hybrid",
    exp_curve_mult: 1.4,
    unlock_conditions: { masteries: { spear_arts: 6, wind_magic: 6 } },
    trigger_tags_all: [],
    trigger_tags_any: ["weapon:spear", "element:wind"],
    stat_per_rank: {},
    passive_bonus_per_rank: { wind_dmg_pct: 1.2, init_ct_pct: 1.2 },
    passive_caps: { wind_dmg_pct: 24, init_ct_pct: 24 },
    description: "槍術と疾風魔法がRank6で解放。風属性与ダメと開幕CT加速を高める天空の槍技。"
  },
  {
    id: "gale_bow_arts",
    name: "疾風弓術",
    category: "hybrid",
    exp_curve_mult: 1.4,
    unlock_conditions: { masteries: { bow_arts: 6, wind_magic: 6 } },
    trigger_tags_all: [],
    trigger_tags_any: ["weapon:bow", "element:wind"],
    stat_per_rank: {},
    passive_bonus_per_rank: { wind_dmg_pct: 1.2, follow_up_pct: 0.8 },
    passive_caps: { wind_dmg_pct: 24, follow_up_pct: 16 },
    description: "弓術と疾風魔法がRank6で解放。風属性与ダメと追撃率を高める速射弓術。"
  },
  {
    id: "ice_bow_arts",
    name: "氷晶弓術",
    category: "hybrid",
    exp_curve_mult: 1.4,
    unlock_conditions: { masteries: { bow_arts: 6, water_ice_magic: 6 } },
    trigger_tags_all: [],
    trigger_tags_any: ["weapon:bow", "element:ice", "element:water"],
    stat_per_rank: {},
    passive_bonus_per_rank: { ice_dmg_pct: 1.2, status_chance_pct: 0.8 },
    passive_caps: { ice_dmg_pct: 24, status_chance_pct: 16 },
    description: "弓術と氷水魔法がRank6で解放。氷属性与ダメと状態異常付与率を高める。"
  },
  {
    id: "railgun_thunder_arts",
    name: "電磁砲術",
    category: "hybrid",
    exp_curve_mult: 1.4,
    unlock_conditions: { masteries: { ranged_gun_arts: 6, thunder_magic: 6 } },
    trigger_tags_all: [],
    trigger_tags_any: ["weapon:gun", "element:thunder"],
    stat_per_rank: {},
    passive_bonus_per_rank: { thunder_dmg_pct: 1.2, def_pen_pct: 0.8, boss_dmg_pct: 1.0 },
    passive_caps: { thunder_dmg_pct: 24, def_pen_pct: 16, boss_dmg_pct: 20 },
    description: "魔導銃術と雷鳴魔法がRank6で解放。雷与ダメと防御貫通、ボス特効を高める砲術。"
  },
  {
    id: "flare_gun_arts",
    name: "焼夷砲術",
    category: "hybrid",
    exp_curve_mult: 1.4,
    unlock_conditions: { masteries: { ranged_gun_arts: 6, fire_magic: 6 } },
    trigger_tags_all: [],
    trigger_tags_any: ["weapon:gun", "element:fire"],
    stat_per_rank: {},
    passive_bonus_per_rank: { fire_dmg_pct: 1.2, reaction_dmg_pct: 1.2 },
    passive_caps: { fire_dmg_pct: 24, reaction_dmg_pct: 24 },
    description: "魔導銃術と火炎魔法がRank6で解放。火属性与ダメと連携倍率を高める。"
  },
  {
    id: "shadow_dagger_arts",
    name: "暗殺毒刃術",
    category: "hybrid",
    exp_curve_mult: 1.4,
    unlock_conditions: { masteries: { dagger_arts: 6, dark_curse: 6 } },
    trigger_tags_all: [],
    trigger_tags_any: ["weapon:dagger", "element:dark"],
    stat_per_rank: {},
    passive_bonus_per_rank: { dark_dmg_pct: 1.2, status_chance_pct: 0.8, crit_dmg_pct: 1.2 },
    passive_caps: { dark_dmg_pct: 24, status_chance_pct: 16, crit_dmg_pct: 24 },
    description: "短剣術と暗黒魔法がRank6で解放。闇与ダメと異常付与率、会心ダメージを高める。"
  },
  {
    id: "wind_dagger_arts",
    name: "風刃短剣術",
    category: "hybrid",
    exp_curve_mult: 1.4,
    unlock_conditions: { masteries: { dagger_arts: 6, wind_magic: 6 } },
    trigger_tags_all: [],
    trigger_tags_any: ["weapon:dagger", "element:wind"],
    stat_per_rank: {},
    passive_bonus_per_rank: { wind_dmg_pct: 1.2, follow_up_pct: 0.8 },
    passive_caps: { wind_dmg_pct: 24, follow_up_pct: 16 },
    description: "短剣術と疾風魔法がRank6で解放。風属性与ダメと追撃率を高める。"
  },
  {
    id: "paladin_holy_arts",
    name: "聖騎士道",
    category: "hybrid",
    exp_curve_mult: 1.4,
    unlock_conditions: { masteries: { shield_arts: 6, holy_healing: 6 } },
    trigger_tags_all: [],
    trigger_tags_any: ["weapon:shield", "element:holy", "action:heal", "action:cover", "action:thorns"],
    stat_per_rank: {},
    passive_bonus_per_rank: { dmg_cut_pct: 0.5, heal_power_pct: 1.2, counter_pct: 0.8 },
    passive_caps: { dmg_cut_pct: 10, heal_power_pct: 24, counter_pct: 16 },
    description: "盾術と神聖魔法がRank6で解放。盾・聖属性・回復・かばう・棘反射で成長し、被ダメ軽減と回復力、反撃率を高める守護の道。"
  },
  {
    id: "astral_staff_arts",
    name: "星光杖術",
    category: "hybrid",
    exp_curve_mult: 1.4,
    unlock_conditions: { masteries: { staff_wand_arts: 6, holy_healing: 6 } },
    trigger_tags_all: [],
    trigger_tags_any: ["weapon:staff", "weapon:wand", "weapon:mace", "element:holy"],
    stat_per_rank: {},
    passive_bonus_per_rank: { holy_dmg_pct: 1.2, heal_power_pct: 1.2 },
    passive_caps: { holy_dmg_pct: 24, heal_power_pct: 24 },
    description: "魔導具術と神聖魔法がRank6で解放。聖属性与ダメと回復効果を高める。"
  },
  {
    id: "abyss_staff_arts",
    name: "深淵呪杖術",
    category: "hybrid",
    exp_curve_mult: 1.4,
    unlock_conditions: { masteries: { staff_wand_arts: 6, dark_curse: 6 } },
    trigger_tags_all: [],
    trigger_tags_any: ["weapon:staff", "weapon:wand", "weapon:mace", "element:dark"],
    stat_per_rank: {},
    passive_bonus_per_rank: { dark_dmg_pct: 1.2, status_chance_pct: 0.8 },
    passive_caps: { dark_dmg_pct: 24, status_chance_pct: 16 },
    description: "魔導具術と暗黒魔法がRank6で解放。闇属性与ダメと状態異常付与率を高める。"
  },
  {
    id: "magma_burst_arts",
    name: "熔岩術",
    category: "hybrid",
    exp_curve_mult: 1.4,
    unlock_conditions: { masteries: { fire_magic: 7, earth_magic: 7 } },
    trigger_tags_all: [],
    trigger_tags_any: ["element:fire", "element:earth"],
    stat_per_rank: {},
    passive_bonus_per_rank: { fire_dmg_pct: 1.0, earth_dmg_pct: 1.0, def_pen_pct: 0.6 },
    passive_caps: { fire_dmg_pct: 20, earth_dmg_pct: 20, def_pen_pct: 12 },
    description: "火炎魔法と大地魔法がRank7で解放。火と土の与ダメと防御貫通を高める。"
  },
  {
    id: "storm_thunder_arts",
    name: "嵐雷術",
    category: "hybrid",
    exp_curve_mult: 1.4,
    unlock_conditions: { masteries: { wind_magic: 7, thunder_magic: 7 } },
    trigger_tags_all: [],
    trigger_tags_any: ["element:wind", "element:thunder"],
    stat_per_rank: {},
    passive_bonus_per_rank: { wind_dmg_pct: 1.0, thunder_dmg_pct: 1.0, init_ct_pct: 1.2 },
    passive_caps: { wind_dmg_pct: 20, thunder_dmg_pct: 20, init_ct_pct: 24 },
    description: "疾風魔法と雷鳴魔法がRank7で解放。風と雷の与ダメと開幕CT加速を高める。"
  },
  {
    id: "heavy_artillery_arts",
    name: "重装砲撃術",
    category: "hybrid",
    exp_curve_mult: 1.4,
    unlock_conditions: { masteries: { shield_arts: 6, ranged_gun_arts: 6 } },
    trigger_tags_all: [],
    trigger_tags_any: ["weapon:gun", "weapon:shield"],
    stat_per_rank: {},
    passive_bonus_per_rank: { dmg_cut_pct: 0.5, def_pen_pct: 0.8, boss_dmg_pct: 1.0 },
    passive_caps: { dmg_cut_pct: 10, def_pen_pct: 16, boss_dmg_pct: 20 },
    description: "盾術と魔導銃術がRank6で解放。被ダメ軽減と防御貫通、ボス特効を高める攻防一体の砲撃術。"
  },
  {
    id: "sword_master_arts",
    name: "剣聖極意",
    category: "hybrid",
    exp_curve_mult: 1.4,
    unlock_conditions: { masteries: { swordsmanship: 10 } },
    trigger_tags_all: [],
    trigger_tags_any: ["weapon:sword", "weapon:greatsword"],
    stat_per_rank: {},
    passive_bonus_per_rank: { crit_rate_pct: 0.6, crit_dmg_pct: 1.5, def_pen_pct: 0.6 },
    passive_caps: { crit_rate_pct: 12, crit_dmg_pct: 30, def_pen_pct: 12 },
    description: "剣術がRank10で解放。会心率と会心ダメージ、防御貫通を高める剣の極み。"
  },
  {
    id: "flash_martial_arts",
    name: "神速体術",
    category: "hybrid",
    exp_curve_mult: 1.4,
    unlock_conditions: { masteries: { martial_arts: 8, dagger_arts: 6 } },
    trigger_tags_all: [],
    trigger_tags_any: [
      "action:martial",
      "weapon:dagger",
      "action:counter",
      "action:chain_counter",
      "action:assist_counter",
      "action:follow_up",
      "action:assist_follow"
    ],
    stat_per_rank: {},
    passive_bonus_per_rank: { follow_up_pct: 0.8, init_ct_pct: 1.2, counter_pct: 0.8, chain_counter_pct: 0.3 },
    passive_caps: { follow_up_pct: 16, init_ct_pct: 24, counter_pct: 16, chain_counter_pct: 6 },
    description: "体術がRank8と短剣術がRank6で解放。追撃・連続反撃・援護反撃でも成長し、追撃率・開幕CT・反撃率・連続反撃率を高める。"
  },
  {
    id: "dual_counter_arts",
    name: "双反極意",
    category: "hybrid",
    exp_curve_mult: 1.4,
    unlock_conditions: { masteries: { guard_evasion_arts: 6, martial_arts: 6 } },
    trigger_tags_all: [],
    trigger_tags_any: ["action:counter", "action:chain_counter", "action:assist_counter"],
    stat_per_rank: {},
    passive_bonus_per_rank: { chain_counter_pct: 0.4, counter_pct: 0.4 },
    passive_caps: { chain_counter_pct: 8, counter_pct: 8 },
    description: "見切り術と体術がRank6で解放。反撃・連続反撃・援護反撃で成長し、連続反撃率と反撃率を高める（各上限8%）。"
  },
  {
    id: "archmage_arts",
    name: "大魔導極意",
    category: "hybrid",
    exp_curve_mult: 1.4,
    unlock_conditions: {
      masteries: { fire_magic: 8, thunder_magic: 8, water_ice_magic: 8 }
    },
    trigger_tags_all: [],
    trigger_tags_any: ["action:magic"],
    stat_per_rank: {},
    passive_bonus_per_rank: { reaction_dmg_pct: 1.2, mp_cost_cut_pct: 0.8, crit_dmg_pct: 1.2 },
    passive_caps: { reaction_dmg_pct: 24, mp_cost_cut_pct: 16, crit_dmg_pct: 24 },
    description: "火炎と雷鳴と氷水魔法がRank8で解放。連携倍率とMP軽減、会心ダメージを高める。"
  },
  {
    id: "treasure_expedition_arts",
    name: "秘宝探索学",
    category: "hybrid",
    shared: true,
    exp_curve_mult: 1.4,
    unlock_conditions: { masteries: { gathering_excavation: 7, appraisal_treasure: 7 } },
    trigger_tags_all: [],
    trigger_tags_any: ["adventure:gather", "adventure:appraise", "adventure:explore"],
    stat_per_rank: {},
    passive_bonus_per_rank: { drop_rate_pct: 0.6, rarity_up_pct: 1.5, chain_continue_pct: 0.3 },
    passive_caps: { drop_rate_pct: 12, rarity_up_pct: 30, chain_continue_pct: 6 },
    description: "【共有】採集学と鑑定学がRank7で解放。ドロップ率とレア度UP、連鎖継続率を高める。"
  },
  {
    id: "master_craft_arts",
    name: "大工房秘伝",
    category: "hybrid",
    shared: true,
    exp_curve_mult: 1.4,
    unlock_conditions: { masteries: { smithing_alchemy: 7, trade_negotiation: 7 } },
    trigger_tags_all: [],
    trigger_tags_any: ["adventure:smith", "adventure:craft", "adventure:trade"],
    stat_per_rank: {},
    passive_bonus_per_rank: { smith_discount_pct: 0.6, overtune_break_cut_pct: 0.3, gold_gain_pct: 1.5 },
    passive_caps: { smith_discount_pct: 12, overtune_break_cut_pct: 6, gold_gain_pct: 30 },
    description: "【共有】鍛冶学と交易術がRank7で解放。工房・練成炉費用割引とOT破損軽減、獲得Gを高める。"
  },
  {
    id: "crest_alchemy_arts",
    name: "紋章練成学",
    category: "hybrid",
    shared: true,
    exp_curve_mult: 1.4,
    unlock_conditions: { masteries: { smithing_alchemy: 5, appraisal_treasure: 5 } },
    trigger_tags_all: [],
    trigger_tags_any: ["adventure:crest_alchemy"],
    stat_per_rank: {},
    passive_bonus_per_rank: { crest_double_op_pct: 0.6, crest_fusion_rate_pct: 0.15 },
    passive_caps: { crest_double_op_pct: 12, crest_fusion_rate_pct: 3 },
    description: "【共有】鍛冶学と鑑定学がRank5で解放。魔導クレスト練成炉の使用で成長し、OP2枠率と融合限定排出率を高める。"
  },

  // === 冒険生活：9種（すべてキャラバン共有） ===
  {
    id: "gathering_excavation",
    name: "採集学",
    category: "adventure",
    shared: true,
    unlock_conditions: null,
    trigger_tags_all: ["adventure:gather"],
    trigger_tags_any: [],
    stat_per_rank: { TEC: 1 },
    passive_bonus_per_rank: { rare_material_rate: 1, hidden_spot_rate: 0.5 },
    description: "【共有】探索や素材入手で成長。全員の器用とレア素材率、隠し狩場の発見率を底上げする。"
  },
  {
    id: "appraisal_treasure",
    name: "鑑定学",
    category: "adventure",
    shared: true,
    unlock_conditions: null,
    trigger_tags_all: ["adventure:appraise"],
    trigger_tags_any: [],
    stat_per_rank: { LUK: 1 },
    passive_bonus_per_rank: { drop_rate_pct: 0.5, rarity_up_pct: 2 },
    description: "【共有】マジック以上の装備獲得や売却で成長。全員の運とドロップ率、レア度UP、練成炉補正を底上げする。"
  },
  {
    id: "lockpick_trap",
    name: "開錠術",
    category: "adventure",
    shared: true,
    unlock_conditions: null,
    trigger_tags_all: ["adventure:lockpick"],
    trigger_tags_any: [],
    stat_per_rank: { SPD: 1 },
    passive_bonus_per_rank: { drop_rate_pct: 0.5 },
    description: "【共有】ダンジョンの宝箱解除などで成長。全員の行動速度とドロップ率を底上げする。"
  },
  {
    id: "alchemy_potion",
    name: "調合学",
    category: "adventure",
    shared: true,
    unlock_conditions: null,
    trigger_tags_all: ["adventure:potion"],
    trigger_tags_any: [],
    stat_per_rank: { HP: 3 },
    description: "【共有】ポーションや錬金回復スキルの使用で成長。全員の最大HPを底上げする。"
  },
  {
    id: "trade_negotiation",
    name: "交易術",
    category: "adventure",
    shared: true,
    unlock_conditions: null,
    trigger_tags_all: ["adventure:trade"],
    trigger_tags_any: [],
    stat_per_rank: { LUK: 1 },
    passive_bonus_per_rank: { rare_material_rate: 0.5, expedition_reward_pct: 1.0 },
    passive_caps: { expedition_reward_pct: 20 },
    description: "【共有】装備売却やギルド依頼達成で成長。全員の運とレア素材率、遠征報酬（上限+20%）を底上げする。"
  },
  {
    id: "smithing_alchemy",
    name: "鍛冶学",
    category: "adventure",
    shared: true,
    unlock_conditions: null,
    trigger_tags_all: [],
    trigger_tags_any: ["adventure:smith", "adventure:craft"],
    stat_per_rank: {},
    passive_bonus_per_rank: { smith_discount_pct: 1.0, overtune_break_cut_pct: 0.5 },
    passive_caps: { smith_discount_pct: 25, overtune_break_cut_pct: 15 },
    description: "【共有】装備強化やOT、リフォージ、欠片刻印、クラフト、紋章練成で成長。工房・練成炉費用割引とOT破損率軽減を得る。"
  },
  {
    id: "expedition_lore",
    name: "踏破学",
    category: "adventure",
    shared: true,
    unlock_conditions: null,
    trigger_tags_all: [],
    trigger_tags_any: ["adventure:explore", "adventure:dungeon"],
    stat_per_rank: {},
    passive_bonus_per_rank: {
      hidden_spot_rate: 0.4,
      chain_continue_pct: 0.3,
      dungeon_potion_bonus: 0.25,
      expedition_time_cut_pct: 0.8
    },
    passive_caps: {
      hidden_spot_rate: 10,
      chain_continue_pct: 6,
      dungeon_potion_bonus: 3,
      expedition_time_cut_pct: 15
    },
    description: "【共有】道中探索やダンジョン踏破で成長。隠し発見率・連鎖継続率・初期ポーション数・遠征短縮（上限-15%）を底上げする。"
  },
  {
    id: "indomitable_spirit",
    name: "逆境学",
    category: "adventure",
    shared: true,
    unlock_conditions: null,
    trigger_tags_all: [],
    trigger_tags_any: ["action:defeat", "action:trap_hit", "action:low_hp"],
    stat_per_rank: {},
    passive_bonus_per_rank: { defeat_exp_pct: 4, low_hp_dmg_cut_pct: 1.0 },
    passive_caps: { defeat_exp_pct: 80, low_hp_dmg_cut_pct: 20 },
    description: "【共有】敗北や罠被弾、瀕死時の行動で成長。敗戦EXPと瀕死時の被ダメージ軽減率を高める。"
  },
  {
    id: "trial_conquest_lore",
    name: "試練踏破学",
    category: "adventure",
    shared: true,
    unlock_conditions: null,
    trigger_tags_all: [],
    trigger_tags_any: ["adventure:babel", "adventure:secret_depth"],
    stat_per_rank: {},
    passive_bonus_per_rank: { boss_dmg_pct: 0.5, def_pen_pct: 0.3, rarity_up_pct: 0.8 },
    passive_caps: { boss_dmg_pct: 10, def_pen_pct: 6, rarity_up_pct: 16 },
    description: "【共有】バベルの塔の踏破や覚醒深度秘境の勝利で成長。全員のボス特効・防御貫通・レア度UPを高める。"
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
