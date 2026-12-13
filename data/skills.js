/**
 * スキル・行動タグ・状態異常・状態異常リアクション（全9種）のマスターデータ
 */

export const ELEMENT_LABELS = {
  none: "無",
  fire: "火",
  water: "水",
  wind: "風",
  earth: "土",
  thunder: "雷",
  ice: "氷"
};

export const STATUS_META = {
  shock: {
    id: "shock",
    name: "感電",
    icon: "⚡",
    colorClass: "status-shock",
    description: "雷気を帯びた状態。重撃（烈断撃など）を当てると『超電導ブレイク』が起爆する。"
  },
  stun: {
    id: "stun",
    name: "スタン",
    icon: "💫",
    colorClass: "status-stun",
    description: "行動不能状態。次の行動を1回スキップする。"
  },
  burn: {
    id: "burn",
    name: "炎上",
    icon: "🔥",
    colorClass: "status-burn",
    description: "行動開始時に火属性の継続ダメージを受ける。風・水属性攻撃で連携起爆できる。"
  },
  freeze: {
    id: "freeze",
    name: "凍結",
    icon: "❄",
    colorClass: "status-freeze",
    description: "行動速度が30%低下する。重撃で『シャッター』、火属性で『融解クラッシュ』が起爆する。"
  },
  wet: {
    id: "wet",
    name: "浸水",
    icon: "💧",
    colorClass: "status-wet",
    description: "水浸し状態。雷属性で『広域麻痺』、火属性で『蒸発バースト』が起爆する。"
  },
  poison: {
    id: "poison",
    name: "毒",
    icon: "☠",
    colorClass: "status-poison",
    description: "行動開始時に最大HPの5%継続ダメージを受ける。火・風属性で『猛毒爆破』が起爆する。"
  },
  armor_break: {
    id: "armor_break",
    name: "防御低下",
    icon: "🛡",
    colorClass: "status-armor-break",
    description: "物理・魔法防御力が30%低下した状態。"
  },
  slow: {
    id: "slow",
    name: "鈍足",
    icon: "⏳",
    colorClass: "status-slow",
    description: "行動速度が25%低下した状態。"
  }
};

export const SKILLS = [
  {
    id: "skill_basic_attack",
    name: "通常攻撃",
    type: "active",
    mp_cost: 0,
    power_rate: 1.0,
    stat_type: "ATK",
    element: "none",
    mp_recover: 3,
    tags: ["action:melee"],
    apply_status: null,
    description: "武器で敵を攻撃し、MPをわずかに回復する。"
  },
  {
    id: "skill_slash",
    name: "スラッシュ",
    type: "active",
    mp_cost: 5,
    power_rate: 1.35,
    stat_type: "ATK",
    element: "none",
    tags: ["weapon:sword", "action:melee"],
    apply_status: null,
    description: "鋭い斬撃で敵単体に1.35倍の物理ダメージを与える。"
  },
  {
    id: "skill_heavy_cleave",
    name: "烈断撃",
    type: "active",
    mp_cost: 12,
    power_rate: 1.65,
    stat_type: "ATK",
    element: "none",
    tags: ["weapon:sword", "action:melee", "trigger:heavy_impact"],
    apply_status: null,
    description: "1.65倍の重撃。感電中の敵に『超電導ブレイク』、凍結中の敵に『シャッター』が発動！"
  },
  {
    id: "skill_guard_stance",
    name: "自己応急",
    type: "active",
    target: "self",
    is_heal: true,
    mp_cost: 6,
    heal_rate: 0.8,
    hp_pct_heal: 0.25,
    stat_type: "MATK",
    element: "none",
    tags: ["action:support"],
    apply_status: null,
    description: "呼吸を整えて自身のHPを回復する（最大HPの25%＋魔力補正）。"
  },
  {
    id: "passive_iron_body",
    name: "強靭な肉体",
    type: "passive",
    stat_pct_bonus: { HP: 0.05, DEF: 0.05 },
    tags: [],
    description: "パッシブ：最大HPと物理防御力を5%上昇させる。"
  },
  {
    id: "skill_fireball",
    name: "ファイアボール",
    type: "active",
    mp_cost: 6,
    power_rate: 1.4,
    stat_type: "MATK",
    element: "fire",
    tags: ["element:fire", "action:magic"],
    apply_status: { id: "burn", chance: 0.55, duration: 2 },
    description: "火球で1.40倍の火属性魔法ダメージ＋炎上付与。浸水/凍結/毒の起爆にも有効。"
  },
  {
    id: "skill_thunder_shot",
    name: "サンダーショット",
    type: "active",
    mp_cost: 8,
    power_rate: 1.3,
    stat_type: "MATK",
    element: "thunder",
    tags: ["element:thunder", "action:magic"],
    apply_status: { id: "shock", chance: 0.85, duration: 3 },
    description: "雷撃で1.30倍の雷属性ダメージ＋高確率で『感電』付与。浸水中の敵に『広域麻痺』が発動！"
  },
  {
    id: "skill_frost_bolt",
    name: "フロストボルト",
    type: "active",
    mp_cost: 7,
    power_rate: 1.3,
    stat_type: "MATK",
    element: "ice",
    tags: ["element:ice", "action:magic"],
    apply_status: { id: "freeze", chance: 0.75, duration: 2 },
    description: "氷弾を放ち1.30倍の氷属性ダメージ＋高確率で『凍結』を付与する。"
  },
  {
    id: "skill_aqua_shot",
    name: "アクアショット",
    type: "active",
    mp_cost: 6,
    power_rate: 1.25,
    stat_type: "MATK",
    element: "water",
    tags: ["element:water", "action:magic"],
    apply_status: { id: "wet", chance: 0.80, duration: 3 },
    description: "水弾で1.25倍の水属性ダメージ＋高確率で『浸水』付与。炎上中の敵に『蒸気噴出』が発動！"
  },
  {
    id: "skill_tidal_surge",
    name: "タイダルサージ",
    type: "active",
    mp_cost: 10,
    power_rate: 1.45,
    stat_type: "MATK",
    element: "water",
    tags: ["element:water", "action:magic"],
    apply_status: { id: "wet", chance: 0.85, duration: 3 },
    description: "大波で1.45倍の水属性ダメージ＋『浸水』付与。炎上中の敵に『蒸気噴出』が発動！"
  },
  {
    id: "skill_meditate",
    name: "魔力集中",
    type: "active",
    target: "self",
    is_heal: true,
    mp_cost: 0,
    mp_recover: 12,
    heal_rate: 0.5,
    hp_pct_heal: 0.15,
    stat_type: "MATK",
    element: "none",
    tags: ["action:support"],
    apply_status: null,
    description: "精神を集中してHPとMPを同時に回復する。"
  },
  {
    id: "passive_arcane_mind",
    name: "魔導の心得",
    type: "passive",
    stat_pct_bonus: { MATK: 0.08, MP: 0.10 },
    tags: [],
    description: "パッシブ：魔法攻撃力を8%、最大MPを10%上昇させる。"
  },
  {
    id: "skill_quick_stab",
    name: "クイックスタブ",
    type: "active",
    mp_cost: 4,
    power_rate: 1.25,
    stat_type: "ATK",
    element: "none",
    tags: ["weapon:dagger", "action:melee", "trigger:assassin"],
    apply_status: null,
    description: "素早い突きで1.25倍の物理ダメージを与える。"
  },
  {
    id: "skill_poison_fang",
    name: "ポイズンファング",
    type: "active",
    mp_cost: 7,
    power_rate: 1.35,
    stat_type: "ATK",
    element: "none",
    tags: ["weapon:dagger", "action:melee"],
    apply_status: { id: "poison", chance: 0.80, duration: 3 },
    description: "毒刃で1.35倍の物理ダメージ＋高確率で『毒』を付与する。"
  },
  {
    id: "skill_gale_edge",
    name: "ゲイルエッジ",
    type: "active",
    mp_cost: 6,
    power_rate: 1.3,
    stat_type: "ATK",
    element: "wind",
    tags: ["weapon:dagger", "element:wind", "action:melee"],
    apply_status: null,
    description: "風を纏う短剣技。炎上中の敵に『烈火拡散』、毒状態の敵に『猛毒爆破』を起爆！"
  },
  {
    id: "skill_assassin_rush",
    name: "急所突き",
    type: "active",
    mp_cost: 9,
    power_rate: 1.35,
    stat_type: "ATK",
    element: "none",
    tags: ["weapon:dagger", "action:melee", "trigger:assassin"],
    apply_status: null,
    description: "弱体・状態異常が2種以上ついた敵に当てると『急所連撃（最大+3連撃）』が発動！"
  },
  {
    id: "skill_evasive_step",
    name: "応急ステップ",
    type: "active",
    target: "self",
    is_heal: true,
    mp_cost: 5,
    heal_rate: 0.6,
    hp_pct_heal: 0.22,
    stat_type: "MATK",
    element: "none",
    tags: ["action:support"],
    apply_status: null,
    description: "距離を取りつつ傷を癒やし、HPを回復する。"
  },
  {
    id: "passive_treasure_hunter",
    name: "トレジャーハント",
    type: "passive",
    stat_pct_bonus: { SPD: 0.06, TEC: 0.06 },
    drop_rate_pct: 10,
    tags: [],
    description: "パッシブ：速度・技巧+6%、装備ドロップ率+10%。"
  },
  {
    id: "skill_flame_slash",
    name: "フレイムスラッシュ",
    type: "active",
    mp_cost: 9,
    power_rate: 1.45,
    stat_type: "ATK",
    hybrid_matk_rate: 0.55,
    element: "fire",
    tags: ["weapon:sword", "element:fire", "action:spellblade"],
    apply_status: { id: "burn", chance: 0.55, duration: 2 },
    description: "炎の魔剣技。浸水/凍結/毒の起爆にも対応する火属性複合攻撃。"
  },
  {
    id: "skill_frost_blade",
    name: "フロストブレイド",
    type: "active",
    mp_cost: 9,
    power_rate: 1.45,
    stat_type: "ATK",
    hybrid_matk_rate: 0.55,
    element: "ice",
    tags: ["weapon:sword", "element:ice", "action:spellblade"],
    apply_status: { id: "freeze", chance: 0.75, duration: 2 },
    description: "氷の魔剣技。ATKとMATKの複合倍率で氷属性ダメージ＋『凍結』を付与する。"
  },
  {
    id: "skill_thunder_blade",
    name: "サンダーブレイド",
    type: "active",
    mp_cost: 10,
    power_rate: 1.45,
    stat_type: "ATK",
    hybrid_matk_rate: 0.55,
    element: "thunder",
    tags: ["weapon:sword", "element:thunder", "action:spellblade"],
    apply_status: { id: "shock", chance: 0.75, duration: 3 },
    description: "雷の魔剣技。感電付与に加え、浸水中の敵には『広域麻痺』を起爆する。"
  },
  {
    id: "skill_arcane_burst",
    name: "アルカナバースト",
    type: "active",
    mp_cost: 14,
    power_rate: 1.85,
    stat_type: "MATK",
    element: "fire",
    tags: ["weapon:sword", "element:fire", "action:spellblade"],
    apply_status: null,
    description: "魔力を剣先から解放する1.85倍の火属性奥義。"
  },
  {
    id: "passive_spellblade",
    name: "魔剣の極意",
    type: "passive",
    stat_pct_bonus: { ATK: 0.08, MATK: 0.08 },
    tags: [],
    description: "パッシブ：物理攻撃力と魔法攻撃力をそれぞれ8%上昇させる。"
  },
  {
    id: "skill_wind_crest_gust",
    name: "緑風の旋風",
    type: "active",
    mp_cost: 7,
    power_rate: 1.45,
    stat_type: "MATK",
    element: "wind",
    tags: ["element:wind", "action:magic"],
    apply_status: null,
    description: "紋章の力で風の刃を巻き起こす。炎上中の敵に『烈火拡散』、毒の敵に『猛毒爆破』が発動！"
  },
  {
    id: "skill_defend",
    name: "防御",
    type: "active",
    mp_cost: 0,
    mp_recover: 4,
    is_defend: true,
    element: "none",
    tags: ["action:support"],
    apply_status: null,
    description: "身を守り、次の行動まで被ダメージを50%軽減してMPを4回復する。"
  },
  {
    id: "skill_enemy_tackle",
    name: "体当たり",
    type: "active",
    mp_cost: 0,
    power_rate: 1.0,
    stat_type: "ATK",
    element: "none",
    tags: ["action:melee"],
    apply_status: null,
    description: "敵の素早い体当たり攻撃。"
  },
  {
    id: "skill_enemy_wind_cutter",
    name: "風の刃",
    type: "active",
    mp_cost: 4,
    power_rate: 1.25,
    stat_type: "MATK",
    element: "wind",
    tags: ["element:wind", "action:magic"],
    apply_status: null,
    description: "鋭い風の刃を飛ばして魔法ダメージを与える。"
  },
  {
    id: "skill_enemy_water_jet",
    name: "水流撃",
    type: "active",
    mp_cost: 4,
    power_rate: 1.25,
    stat_type: "MATK",
    element: "water",
    tags: ["element:water", "action:magic"],
    apply_status: { id: "wet", chance: 0.4, duration: 2 },
    description: "高圧の水流を放ち、確率で『浸水』状態にする。"
  },
  {
    id: "skill_enemy_shock_sting",
    name: "痺れ触手",
    type: "active",
    mp_cost: 5,
    power_rate: 1.25,
    stat_type: "MATK",
    element: "thunder",
    tags: ["element:thunder", "action:magic"],
    apply_status: { id: "shock", chance: 0.45, duration: 2 },
    description: "電気を帯びた触手で攻撃し、確率で『感電』を付与する。"
  },
  {
    id: "skill_boss_holy_cleave",
    name: "裁きの大剣撃",
    type: "active",
    target: "all",
    mp_cost: 0,
    power_rate: 2.1,
    stat_type: "ATK",
    element: "none",
    tags: ["action:melee"],
    apply_status: null,
    description: "パーティ全体を斬り払う守護騎士の大技。"
  },
  {
    id: "skill_boss_tempest_cannon",
    name: "機甲轟雷砲",
    type: "active",
    target: "all",
    mp_cost: 0,
    power_rate: 2.25,
    stat_type: "MATK",
    element: "thunder",
    tags: ["element:thunder", "action:magic"],
    apply_status: { id: "shock", chance: 0.5, duration: 2 },
    description: "パーティ全体へ雷撃砲を浴びせる関所ボスの必殺技。"
  }
];

/**
 * 状態異常・元素リアクション定義（全9種：完全データ駆動）
 */
export const REACTIONS = [
  {
    id: "reaction_superconduct_break",
    icon: "⚡",
    name: "超電導ブレイク",
    combo_label: "感電 ＋ 重撃（烈断撃）",
    required_status: "shock",
    trigger_tags_any: ["trigger:heavy_impact"],
    consume_status: true,
    damage_multiplier: 1.6,
    def_ignore_rate: 0.5,
    cancel_boss_charge: true,
    apply_stun_turns: 1,
    summary: "防御50%無視・威力1.6倍＋スタン＆ボス予兆解除"
  },
  {
    id: "reaction_shatter",
    icon: "❄",
    name: "シャッター（氷砕）",
    combo_label: "凍結 ＋ 重撃（烈断撃）",
    required_status: "freeze",
    trigger_tags_any: ["trigger:heavy_impact"],
    consume_status: true,
    damage_multiplier: 1.8,
    guaranteed_crit: true,
    cancel_boss_charge: true,
    summary: "会心確定・威力1.8倍＋ボス予兆解除"
  },
  {
    id: "reaction_electro_spread",
    icon: "🌊",
    name: "広域麻痺",
    combo_label: "浸水 ＋ 雷属性",
    required_status: "wet",
    trigger_tags_any: ["element:thunder"],
    consume_status: true,
    damage_multiplier: 1.4,
    splash_ratio: 0.7,
    apply_status: { id: "slow", duration: 2 },
    splash_status: { id: "slow", duration: 2 },
    cancel_boss_charge: true,
    summary: "敵全体に雷伝播（70%拡散）＋鈍足＆ボス予兆解除"
  },
  {
    id: "reaction_flame_storm",
    icon: "🔥",
    name: "烈火拡散",
    combo_label: "炎上 ＋ 風属性",
    required_status: "burn",
    trigger_tags_any: ["element:wind"],
    consume_status: true,
    damage_multiplier: 1.45,
    splash_ratio: 0.75,
    splash_status: { id: "burn", duration: 2 },
    summary: "炎を巻き上げ敵全体へ75%拡散＋炎上伝播"
  },
  {
    id: "reaction_vaporize_fire",
    icon: "💨",
    name: "蒸発バースト",
    combo_label: "浸水 ＋ 火属性",
    required_status: "wet",
    trigger_tags_any: ["element:fire"],
    consume_status: true,
    damage_multiplier: 1.65,
    def_ignore_rate: 0.3,
    summary: "水蒸気爆発で防御30%無視・威力1.65倍"
  },
  {
    id: "reaction_vaporize_water",
    icon: "💧",
    name: "蒸気噴出",
    combo_label: "炎上 ＋ 水属性",
    required_status: "burn",
    trigger_tags_any: ["element:water"],
    consume_status: true,
    damage_multiplier: 1.55,
    apply_status: { id: "armor_break", duration: 3 },
    summary: "急冷蒸気で威力1.55倍＋防御低下(3T)"
  },
  {
    id: "reaction_melt_crush",
    icon: "🌋",
    name: "融解クラッシュ",
    combo_label: "凍結 ＋ 火属性",
    required_status: "freeze",
    trigger_tags_any: ["element:fire"],
    consume_status: true,
    damage_multiplier: 1.75,
    apply_status: { id: "armor_break", duration: 3 },
    summary: "急激な温度差で威力1.75倍＋防御低下(3T)"
  },
  {
    id: "reaction_venom_burst",
    icon: "☠",
    name: "猛毒爆破",
    combo_label: "毒 ＋ 火 / 風属性",
    required_status: "poison",
    trigger_tags_any: ["element:fire", "element:wind"],
    consume_status: true,
    damage_multiplier: 1.55,
    splash_ratio: 0.55,
    apply_status: { id: "armor_break", duration: 2 },
    summary: "毒気を起爆し威力1.55倍＋55%周囲拡散＋防御低下"
  },
  {
    id: "reaction_assassin_chain",
    icon: "🗡",
    name: "急所連撃",
    combo_label: "状態異常2種以上 ＋ 暗殺技",
    min_debuff_count: 2,
    trigger_tags_any: ["trigger:assassin"],
    consume_status: false,
    damage_multiplier: 1.2,
    extra_hits_per_debuff: 1,
    max_extra_hits: 3,
    summary: "デバフ数に応じて追加連撃（最大+3回追撃）"
  }
];

/**
 * 対象ユニットの状態異常と使用スキルのタグから発動するリアクションを判定する
 * @param {object|null|undefined} target
 * @param {object|null|undefined} skill
 * @returns {object|null}
 */
export function matchReaction(target, skill) {
  if (!target || !skill) return null;
  const targetStatuses = target.statuses || [];
  const skillTags = skill.tags || [];

  for (const reaction of REACTIONS) {
    const triggers = reaction.trigger_tags_any || (reaction.trigger_tag ? [reaction.trigger_tag] : []);
    const tagMatch = triggers.some((tag) => skillTags.includes(tag));
    if (!tagMatch) continue;

    if (reaction.min_debuff_count) {
      if (targetStatuses.length >= reaction.min_debuff_count) {
        return reaction;
      }
      continue;
    }

    if (reaction.required_status) {
      const hasStatus = targetStatuses.some((s) => s.id === reaction.required_status);
      if (hasStatus) {
        return reaction;
      }
    }
  }
  return null;
}

/**
 * スキルIDからスキルデータを取得する
 * @param {string} skillId
 * @returns {object|undefined}
 */
export function getSkillById(skillId) {
  return SKILLS.find((skill) => skill.id === skillId);
}

/**
 * 状態異常IDから表示メタ情報を取得する
 * @param {string} statusId
 * @returns {object|undefined}
 */
export function getStatusMeta(statusId) {
  return STATUS_META[statusId];
}
