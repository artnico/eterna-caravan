/**
 * スキル・行動タグ・状態異常・状態異常リアクション（全9種）のマスターデータ
 */

/**
 * スキル成長・継承の共通定数
 */
export const SKILL_GROWTH_CONFIG = {
  maxLevel: 10,
  inheritedGrowthScale: 0.5, // 継承枠は成長ボーナス50%反映（後から1箇所で変更可能）
  inheritMinJobLevel: 5, // 他職Lv.5以上で習得済みスキルが継承候補に解放
  activePowerPctPerLv: 0.05, // アクティブ威力・回復力 +5%/Lv
  activeStatusPctPerLv: 1.5, // 状態異常付与率 +1.5%/Lv
  passiveScalePerLv: 0.1, // パッシブ効果値 +10%/Lv
  mpReduceLevels: [5, 10] // 本職Lv.5/Lv.10で消費MP-1ずつ（継承はLv.10で-1）
};

export const ELEMENT_LABELS = {
  none: "無",
  fire: "火",
  water: "水",
  wind: "風",
  earth: "土",
  thunder: "雷",
  ice: "氷",
  holy: "聖",
  dark: "闇"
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
    power_rate: 1.20,
    stat_type: "ATK",
    element: "none",
    tags: ["weapon:sword", "action:melee"],
    apply_status: null,
    description: "鋭い斬撃で敵単体に1.20倍の物理ダメージを与える。"
  },
  {
    id: "skill_heavy_cleave",
    name: "烈断撃",
    type: "active",
    mp_cost: 12,
    power_rate: 1.38,
    stat_type: "ATK",
    element: "none",
    tags: ["weapon:sword", "action:melee", "trigger:heavy_impact"],
    apply_status: null,
    description: "1.38倍の重撃。感電中の敵に『超電導ブレイク』、凍結中の敵に『シャッター』が発動！"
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
    power_rate: 1.25,
    stat_type: "MATK",
    element: "fire",
    tags: ["element:fire", "action:magic"],
    apply_status: { id: "burn", chance: 0.48, duration: 2 },
    description: "火球で1.25倍の火属性魔法ダメージ＋炎上付与。浸水/凍結/毒の起爆にも有効。"
  },
  {
    id: "skill_thunder_shot",
    name: "サンダーショット",
    type: "active",
    mp_cost: 8,
    power_rate: 1.18,
    stat_type: "MATK",
    element: "thunder",
    tags: ["element:thunder", "action:magic"],
    apply_status: { id: "shock", chance: 0.65, duration: 3 },
    description: "雷撃で1.18倍の雷属性ダメージ＋高確率で『感電』付与。浸水中の敵に『広域麻痺』が発動！"
  },
  {
    id: "skill_frost_bolt",
    name: "フロストボルト",
    type: "active",
    mp_cost: 7,
    power_rate: 1.18,
    stat_type: "MATK",
    element: "ice",
    tags: ["element:ice", "action:magic"],
    apply_status: { id: "freeze", chance: 0.58, duration: 2 },
    description: "氷弾を放ち1.18倍の氷属性ダメージ＋高確率で『凍結』を付与する。"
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
    apply_status: { id: "wet", chance: 0.62, duration: 3 },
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
    apply_status: { id: "wet", chance: 0.65, duration: 3 },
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
    power_rate: 1.15,
    stat_type: "ATK",
    element: "none",
    tags: ["weapon:dagger", "action:melee", "trigger:assassin"],
    apply_status: null,
    description: "素早い突きで1.15倍の物理ダメージを与える。"
  },
  {
    id: "skill_poison_fang",
    name: "ポイズンファング",
    type: "active",
    mp_cost: 7,
    power_rate: 1.20,
    stat_type: "ATK",
    element: "none",
    tags: ["weapon:dagger", "action:melee"],
    apply_status: { id: "poison", chance: 0.62, duration: 3 },
    description: "毒刃で1.20倍の物理ダメージ＋高確率で『毒』を付与する。"
  },
  {
    id: "skill_gale_edge",
    name: "ゲイルエッジ",
    type: "active",
    mp_cost: 6,
    power_rate: 1.18,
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
    power_rate: 1.22,
    stat_type: "ATK",
    element: "none",
    tags: ["weapon:dagger", "action:melee", "action:martial", "trigger:assassin"],
    apply_status: null,
    description: "弱体・状態異常が2種以上ついた敵に当てると『急所連撃（最大+2連撃）』が発動！"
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
    tags: ["action:support", "action:martial"],
    apply_status: null,
    description: "距離を取りつつ傷を癒やし、HPを回復する。"
  },
  {
    id: "passive_treasure_hunter",
    name: "トレジャーハント",
    type: "passive",
    stat_pct_bonus: { SPD: 0.06, TEC: 0.06, LUK: 0.1 },
    drop_rate_pct: 10,
    tags: [],
    description: "パッシブ：速度・器用+6%、運+10%、装備ドロップ率+10%。"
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
    apply_status: { id: "burn", chance: 0.48, duration: 2 },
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
    apply_status: { id: "freeze", chance: 0.58, duration: 2 },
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
    apply_status: { id: "shock", chance: 0.58, duration: 3 },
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
  },

  // --- 聖職者・司祭・戦巫女・賢者系 ---
  {
    id: "skill_heal",
    name: "ヒール",
    type: "active",
    target: "ally",
    is_heal: true,
    mp_cost: 6,
    heal_rate: 1.3,
    hp_pct_heal: 0.22,
    stat_type: "MATK",
    element: "holy",
    tags: ["element:holy", "action:heal"],
    apply_status: null,
    description: "最も傷ついた味方単体のHPを聖なる光で回復する。"
  },
  {
    id: "skill_group_heal",
    name: "ホーリーヒール",
    type: "active",
    target: "all_allies",
    is_heal: true,
    mp_cost: 12,
    heal_rate: 1.0,
    hp_pct_heal: 0.2,
    stat_type: "MATK",
    element: "holy",
    tags: ["element:holy", "action:heal"],
    apply_status: null,
    description: "パーティ全員のHPを同時に大きく回復する上位治癒術。"
  },
  {
    id: "skill_holy_light",
    name: "ホーリーライト",
    type: "active",
    mp_cost: 7,
    power_rate: 1.22,
    stat_type: "MATK",
    element: "holy",
    tags: ["element:holy", "action:magic"],
    apply_status: null,
    description: "聖光の閃きで敵単体に1.22倍の聖属性ダメージを与える。"
  },
  {
    id: "skill_divine_judgment",
    name: "ディバインレイ",
    type: "active",
    target: "all",
    mp_cost: 14,
    power_rate: 1.45,
    stat_type: "MATK",
    element: "holy",
    tags: ["element:holy", "action:magic"],
    apply_status: null,
    description: "天からの審判の光で敵全体へ1.45倍の聖属性魔法ダメージを与える。"
  },
  {
    id: "skill_sacred_lance",
    name: "聖槍閃",
    type: "active",
    mp_cost: 10,
    power_rate: 1.55,
    stat_type: "ATK",
    hybrid_matk_rate: 0.45,
    element: "holy",
    tags: ["weapon:spear", "element:holy", "action:melee"],
    apply_status: null,
    description: "聖気を纏った槍の一閃。物理と魔法の複合倍率で貫く。"
  },
  {
    id: "passive_holy_grace",
    name: "聖女の祈り",
    type: "passive",
    stat_pct_bonus: { MP: 0.12, MDEF: 0.1 },
    tags: [],
    description: "パッシブ：最大MPを12%、魔法防御力を10%上昇させる。"
  },

  // --- 機工士・魔導砲手・錬金術師・海賊・竜騎兵・重装機神系 ---
  {
    id: "skill_thunder_rifle",
    name: "サンダーライフル",
    type: "active",
    mp_cost: 7,
    power_rate: 1.22,
    stat_type: "ATK",
    element: "thunder",
    tags: ["weapon:gun", "element:thunder", "action:ranged"],
    apply_status: { id: "shock", chance: 0.62, duration: 3 },
    description: "帯電弾を撃ち込み1.22倍の雷属性ダメージ＋高確率で『感電』を付与する。"
  },
  {
    id: "skill_flare_cannon",
    name: "フレイムカノン",
    type: "active",
    mp_cost: 9,
    power_rate: 1.30,
    stat_type: "ATK",
    element: "fire",
    tags: ["weapon:gun", "element:fire", "action:ranged"],
    apply_status: { id: "burn", chance: 0.52, duration: 2 },
    description: "焼夷弾を撃ち出し1.30倍の火属性ダメージ＋『炎上』を付与する。"
  },
  {
    id: "skill_armor_piercer",
    name: "徹甲弾",
    type: "active",
    mp_cost: 10,
    power_rate: 1.32,
    def_ignore_rate: 0.35,
    stat_type: "ATK",
    element: "none",
    tags: ["weapon:gun", "action:ranged", "trigger:heavy_impact"],
    apply_status: { id: "armor_break", chance: 0.55, duration: 3 },
    description: "防御35%無視の重撃弾。『超電導ブレイク』『シャッター』起爆＆防御低下付与。"
  },
  {
    id: "skill_railgun_barrage",
    name: "魔導レールガン",
    type: "active",
    target: "all",
    mp_cost: 15,
    power_rate: 1.5,
    def_ignore_rate: 0.25,
    stat_type: "ATK",
    hybrid_matk_rate: 0.4,
    element: "thunder",
    tags: ["weapon:gun", "element:thunder", "action:ranged"],
    apply_status: null,
    description: "電磁加速砲で敵全体を一掃する1.50倍の雷属性貫通射撃。"
  },
  {
    id: "skill_alch_bomb",
    name: "毒炎フラスコ",
    type: "active",
    mp_cost: 8,
    power_rate: 1.35,
    stat_type: "MATK",
    element: "fire",
    tags: ["weapon:gun", "element:fire", "action:magic"],
    apply_status: { id: "poison", chance: 0.65, duration: 3 },
    description: "錬金爆薬を投擲し、火属性ダメージと同時に『毒』を付与する。"
  },
  {
    id: "skill_alch_elixir",
    name: "錬金エリクサー",
    type: "active",
    target: "all_allies",
    is_heal: true,
    mp_cost: 10,
    heal_rate: 0.85,
    hp_pct_heal: 0.22,
    stat_type: "MATK",
    element: "none",
    tags: ["action:heal", "adventure:potion"],
    apply_status: null,
    description: "特製エリクサーを散布し、味方全員のHPを大きく回復する。"
  },
  {
    id: "skill_pirate_barrage",
    name: "海賊乱射",
    type: "active",
    mp_cost: 10,
    power_rate: 1.45,
    stat_type: "ATK",
    element: "water",
    tags: ["weapon:gun", "element:water", "action:ranged"],
    apply_status: { id: "wet", chance: 0.62, duration: 3 },
    description: "水圧弾を連射し1.45倍の水属性ダメージ＋高確率で『浸水』を付与する。"
  },
  {
    id: "skill_dragon_dive",
    name: "ドラゴンダイブ",
    type: "active",
    mp_cost: 13,
    power_rate: 1.8,
    stat_type: "ATK",
    element: "wind",
    tags: ["weapon:spear", "element:wind", "action:melee", "trigger:heavy_impact"],
    apply_status: null,
    description: "上空からの竜騎士降下強襲。1.80倍の風属性重撃で各種リアクションを起爆！"
  },
  {
    id: "skill_aegis_buster",
    name: "イージスバスター",
    type: "active",
    target: "all",
    mp_cost: 16,
    power_rate: 1.65,
    def_ignore_rate: 0.3,
    stat_type: "ATK",
    element: "thunder",
    tags: ["weapon:gun", "weapon:shield", "element:thunder", "trigger:heavy_impact"],
    apply_status: null,
    description: "盾と魔導砲の同時斉射。敵全体に雷属性＋重撃の複合殲滅砲を放つ。"
  },
  {
    id: "passive_mechanic_eye",
    name: "精密照準",
    type: "passive",
    stat_pct_bonus: { TEC: 0.1, ATK: 0.06 },
    tags: [],
    description: "パッシブ：器用を10%、物理攻撃力を6%上昇させる。"
  },

  // --- 聖騎士・狂戦士・暗殺者・狩人・大魔導士・呪術師・影縫い系 ---
  {
    id: "skill_shield_bash",
    name: "シールドバッシュ",
    type: "active",
    mp_cost: 8,
    power_rate: 1.4,
    stat_type: "ATK",
    element: "none",
    tags: ["weapon:shield", "action:melee", "trigger:heavy_impact"],
    apply_status: { id: "stun", chance: 0.35, duration: 1 },
    description: "盾で強打する重撃技。リアクション起爆に加え、確率で『スタン』させる。"
  },
  {
    id: "skill_holy_aegis",
    name: "聖騎士の守り",
    type: "active",
    target: "all_allies",
    is_heal: true,
    mp_cost: 10,
    heal_rate: 0.7,
    hp_pct_heal: 0.18,
    stat_type: "MATK",
    element: "holy",
    tags: ["weapon:shield", "element:holy", "action:heal"],
    apply_status: null,
    description: "聖騎士の加護で味方全員の傷を癒やす。"
  },
  {
    id: "skill_berserk_cleave",
    name: "狂戦士の剛撃",
    type: "active",
    mp_cost: 12,
    power_rate: 1.95,
    stat_type: "ATK",
    element: "none",
    tags: ["weapon:axe", "action:melee", "trigger:heavy_impact"],
    apply_status: null,
    description: "渾身の力で斧を振り下ろす1.95倍の特大重撃。"
  },
  {
    id: "skill_earthquake_smash",
    name: "大地粉砕",
    type: "active",
    mp_cost: 11,
    power_rate: 1.55,
    stat_type: "ATK",
    element: "earth",
    tags: ["weapon:axe", "element:earth", "action:melee", "trigger:heavy_impact"],
    apply_status: { id: "armor_break", chance: 0.55, duration: 3 },
    description: "大地を砕く土属性の重撃。確率で敵の『防御低下』を付与する。"
  },
  {
    id: "skill_shadow_execute",
    name: "影絶ち",
    type: "active",
    mp_cost: 11,
    power_rate: 1.55,
    stat_type: "ATK",
    element: "dark",
    tags: ["weapon:dagger", "element:dark", "action:melee", "trigger:assassin"],
    apply_status: null,
    description: "闇を纏う暗殺技。状態異常2種以上の敵に『急所連撃』を叩き込む。"
  },
  {
    id: "skill_snipe_arrow",
    name: "疾風狙撃",
    type: "active",
    mp_cost: 8,
    power_rate: 1.5,
    stat_type: "ATK",
    element: "wind",
    tags: ["weapon:bow", "element:wind", "action:ranged"],
    apply_status: null,
    description: "風を切る矢で1.50倍の風属性遠距離ダメージを与える。"
  },
  {
    id: "skill_frost_arrow",
    name: "氷結矢",
    type: "active",
    mp_cost: 9,
    power_rate: 1.4,
    stat_type: "ATK",
    element: "ice",
    tags: ["weapon:bow", "element:ice", "action:ranged"],
    apply_status: { id: "freeze", chance: 0.58, duration: 2 },
    description: "冷気を宿した矢で1.40倍の氷属性ダメージ＋高確率で『凍結』を付与する。"
  },
  {
    id: "skill_meteor_flare",
    name: "メテオフレア",
    type: "active",
    target: "all",
    mp_cost: 16,
    power_rate: 1.65,
    stat_type: "MATK",
    element: "fire",
    tags: ["element:fire", "element:earth", "action:magic"],
    apply_status: { id: "burn", chance: 0.5, duration: 2 },
    description: "灼熱の隕石を降らせ、敵全体に1.65倍の火属性ダメージ＋『炎上』を与える。"
  },
  {
    id: "skill_gravity_crush",
    name: "グラビティクラッシュ",
    type: "active",
    mp_cost: 11,
    power_rate: 1.55,
    stat_type: "MATK",
    element: "earth",
    tags: ["element:earth", "action:magic"],
    apply_status: { id: "slow", chance: 0.58, duration: 2 },
    description: "重力場で敵を押し潰し、1.55倍の土属性ダメージ＋『鈍足』を付与する。"
  },
  {
    id: "skill_dark_curse",
    name: "深淵の呪詛",
    type: "active",
    mp_cost: 9,
    power_rate: 1.35,
    stat_type: "MATK",
    element: "dark",
    tags: ["element:dark", "action:curse", "action:magic"],
    apply_status: { id: "poison", chance: 0.65, duration: 3 },
    description: "呪いの霧で1.35倍の闇属性ダメージ＋高確率で『毒』を付与する。"
  },
  {
    id: "skill_abyss_bind",
    name: "影縫い縛り",
    type: "active",
    mp_cost: 10,
    power_rate: 1.4,
    stat_type: "MATK",
    element: "dark",
    tags: ["element:dark", "action:curse", "action:magic"],
    apply_status: { id: "armor_break", chance: 0.65, duration: 3 },
    description: "影の鎖で動きを縛り、闇属性ダメージ＋高確率で『防御低下』を付与する。"
  },
  {
    id: "skill_shadow_needle",
    name: "影縫い連針",
    type: "active",
    mp_cost: 12,
    power_rate: 1.5,
    stat_type: "ATK",
    hybrid_matk_rate: 0.45,
    element: "dark",
    tags: ["weapon:dagger", "element:dark", "action:curse", "trigger:assassin"],
    apply_status: null,
    description: "物理と闇魔導の複合連撃。弱体化した敵には『急所連撃』が発動する。"
  },

  // --- 追加パッシブ ---
  {
    id: "passive_guardian_vow",
    name: "守護者の誓い",
    type: "passive",
    stat_pct_bonus: { HP: 0.1, DEF: 0.12 },
    tags: [],
    description: "パッシブ：最大HP+10%、物理防御力+12%。"
  },
  {
    id: "passive_bloodlust",
    name: "狂戦士の闘気",
    type: "passive",
    stat_pct_bonus: { ATK: 0.14, HP: 0.06 },
    tags: [],
    description: "パッシブ：物理攻撃力+14%、最大HP+6%。"
  },
  {
    id: "passive_deadly_edge",
    name: "暗殺者の流儀",
    type: "passive",
    stat_pct_bonus: { SPD: 0.1, TEC: 0.12 },
    tags: [],
    description: "パッシブ：行動速度+10%、器用+12%。"
  },
  {
    id: "passive_hawk_eye",
    name: "鷹の目",
    type: "passive",
    stat_pct_bonus: { TEC: 0.12, ATK: 0.08 },
    tags: [],
    description: "パッシブ：器用+12%、物理攻撃力+8%。"
  },
  {
    id: "passive_grand_arcana",
    name: "大魔導の叡智",
    type: "passive",
    stat_pct_bonus: { MATK: 0.14, MP: 0.14 },
    tags: [],
    description: "パッシブ：魔法攻撃力+14%、最大MP+14%。"
  },
  {
    id: "passive_curse_master",
    name: "深淵の契約",
    type: "passive",
    stat_pct_bonus: { MATK: 0.1, TEC: 0.1 },
    tags: [],
    description: "パッシブ：魔法攻撃力+10%、器用+10%。"
  },
  {
    id: "passive_pirate_luck",
    name: "大海賊の豪運",
    type: "passive",
    stat_pct_bonus: { SPD: 0.08, LUK: 0.15 },
    drop_rate_pct: 15,
    tags: [],
    description: "パッシブ：行動速度+8%、運+15%、装備ドロップ率+15%。"
  },
  {
    id: "passive_dragon_soul",
    name: "竜騎士の魂",
    type: "passive",
    stat_pct_bonus: { ATK: 0.12, SPD: 0.1 },
    tags: [],
    description: "パッシブ：物理攻撃力+12%、行動速度+10%。"
  },
  {
    id: "passive_sage_wisdom",
    name: "賢者の真理",
    type: "passive",
    stat_pct_bonus: { MATK: 0.12, MDEF: 0.12, MP: 0.12 },
    tags: [],
    description: "パッシブ：魔法攻撃力・魔法防御力・最大MPを各12%上昇させる。"
  },
  {
    id: "passive_aegis_core",
    name: "重装機神コア",
    type: "passive",
    stat_pct_bonus: { HP: 0.12, DEF: 0.14, ATK: 0.1 },
    tags: [],
    description: "パッシブ：最大HP+12%、物理防御力+14%、物理攻撃力+10%。"
  },

  // --- クレスト固有スキル ---
  {
    id: "skill_thunder_overload",
    name: "雷帝降臨",
    type: "active",
    target: "all",
    mp_cost: 14,
    power_rate: 1.55,
    stat_type: "MATK",
    element: "thunder",
    tags: ["element:thunder", "action:magic"],
    apply_status: { id: "shock", chance: 0.62, duration: 3 },
    description: "敵全体に雷帝の裁きを下し、高確率で『感電』を付与する。"
  },
  {
    id: "skill_solar_flare",
    name: "太陽王の業火",
    type: "active",
    target: "all",
    mp_cost: 14,
    power_rate: 1.6,
    stat_type: "MATK",
    element: "fire",
    tags: ["element:fire", "element:holy", "action:magic"],
    apply_status: { id: "burn", chance: 0.58, duration: 3 },
    description: "聖なる太陽の炎で敵全体を焼き払い、『炎上』を付与する。"
  },
  {
    id: "skill_frost_breath",
    name: "蒼氷竜の息吹",
    type: "active",
    target: "all",
    mp_cost: 14,
    power_rate: 1.6,
    stat_type: "MATK",
    element: "ice",
    tags: ["element:ice", "action:magic"],
    apply_status: { id: "freeze", chance: 0.58, duration: 2 },
    description: "極寒のブレスで敵全体を凍てつかせ、『凍結』を付与する。"
  },
  {
    id: "skill_astral_nova",
    name: "星環ノヴァ",
    type: "active",
    target: "all",
    mp_cost: 16,
    power_rate: 1.85,
    def_ignore_rate: 0.35,
    stat_type: "MATK",
    element: "holy",
    tags: ["element:holy", "element:wind", "action:magic"],
    apply_status: null,
    description: "防御35%無視の星辰光で敵全体を貫く最高位の紋章奥義。"
  },

  // --- 新エリア敵・ボス用スキル ---
  {
    id: "skill_enemy_fire_breath",
    name: "灼熱ブレス",
    type: "active",
    mp_cost: 5,
    power_rate: 1.3,
    stat_type: "MATK",
    element: "fire",
    tags: ["element:fire", "action:magic"],
    apply_status: { id: "burn", chance: 0.4, duration: 2 },
    description: "熱い炎を吐きかけ、確率で『炎上』させる。"
  },
  {
    id: "skill_enemy_ice_shard",
    name: "氷柱連弾",
    type: "active",
    mp_cost: 5,
    power_rate: 1.3,
    stat_type: "MATK",
    element: "ice",
    tags: ["element:ice", "action:magic"],
    apply_status: { id: "freeze", chance: 0.4, duration: 2 },
    description: "鋭い氷塊を飛ばし、確率で『凍結』させる。"
  },
  {
    id: "skill_enemy_sand_storm",
    name: "熱砂嵐",
    type: "active",
    target: "all",
    mp_cost: 6,
    power_rate: 1.1,
    stat_type: "MATK",
    element: "earth",
    tags: ["element:earth", "action:magic"],
    apply_status: { id: "slow", chance: 0.35, duration: 2 },
    description: "パーティ全体に砂嵐を浴びせ、確率で『鈍足』を与える。"
  },
  {
    id: "skill_enemy_dark_bolt",
    name: "闇の呪弾",
    type: "active",
    mp_cost: 5,
    power_rate: 1.35,
    stat_type: "MATK",
    element: "dark",
    tags: ["element:dark", "action:magic"],
    apply_status: { id: "poison", chance: 0.4, duration: 2 },
    description: "闇の魔弾を放ち、確率で『毒』を与える。"
  },
  {
    id: "skill_enemy_poison_fang",
    name: "毒牙連撃",
    type: "active",
    mp_cost: 4,
    power_rate: 1.2,
    stat_type: "ATK",
    element: "none",
    tags: ["action:melee"],
    apply_status: { id: "poison", chance: 0.45, duration: 3 },
    description: "毒を帯びた牙で噛みつき、確率で『毒』を与える。"
  },
  {
    id: "skill_enemy_crush_blow",
    name: "破砕重撃",
    type: "active",
    mp_cost: 6,
    power_rate: 1.35,
    def_ignore_rate: 0.2,
    stat_type: "ATK",
    element: "none",
    tags: ["action:melee", "trigger:heavy_impact"],
    apply_status: { id: "armor_break", chance: 0.4, duration: 2 },
    description: "装甲を砕く重い一撃。感電・凍結中の味方に連携を狙う。"
  },
  {
    id: "skill_enemy_gale_storm",
    name: "烈風斬",
    type: "active",
    target: "all",
    mp_cost: 6,
    power_rate: 1.15,
    stat_type: "ATK",
    element: "wind",
    tags: ["element:wind", "action:melee"],
    apply_status: null,
    description: "パーティ全体を斬り払う風属性の全体攻撃。"
  },
  {
    id: "skill_enemy_flare_burst",
    name: "紅蓮爆炎",
    type: "active",
    mp_cost: 6,
    power_rate: 1.35,
    stat_type: "MATK",
    element: "fire",
    tags: ["element:fire", "action:magic"],
    apply_status: { id: "burn", chance: 0.4, duration: 2 },
    description: "激しい火炎を炸裂させ、確率で『炎上』を与える。"
  },
  {
    id: "skill_enemy_frost_nova",
    name: "氷結波",
    type: "active",
    target: "all",
    mp_cost: 7,
    power_rate: 1.15,
    stat_type: "MATK",
    element: "ice",
    tags: ["element:ice", "action:magic"],
    apply_status: { id: "freeze", chance: 0.32, duration: 2 },
    description: "凍てつく波動でパーティ全体を襲い、確率で『凍結』させる。"
  },
  {
    id: "skill_enemy_thunder_lance",
    name: "雷光槍",
    type: "active",
    mp_cost: 6,
    power_rate: 1.35,
    def_ignore_rate: 0.15,
    stat_type: "ATK",
    element: "thunder",
    tags: ["element:thunder", "action:melee"],
    apply_status: { id: "shock", chance: 0.42, duration: 2 },
    description: "雷を纏う貫通突き。確率で『感電』を与える。"
  },
  {
    id: "skill_enemy_shadow_assault",
    name: "影襲連刃",
    type: "active",
    mp_cost: 6,
    power_rate: 1.25,
    stat_type: "ATK",
    element: "dark",
    tags: ["element:dark", "action:melee", "trigger:assassin"],
    apply_status: null,
    description: "闇に紛れて急所を突く暗殺技。状態異常2種以上の味方に連携発動。"
  },
  {
    id: "skill_enemy_mend",
    name: "再生の祈り",
    type: "active",
    target: "ally",
    is_heal: true,
    mp_cost: 7,
    heal_rate: 0.9,
    hp_pct_heal: 0.12,
    stat_type: "MATK",
    element: "holy",
    tags: ["action:heal"],
    apply_status: null,
    description: "傷ついた仲間のHPを回復する敵の支援術。"
  },
  {
    id: "skill_boss_kraken_maelstrom",
    name: "深海大渦潮",
    type: "active",
    target: "all",
    mp_cost: 0,
    power_rate: 2.25,
    stat_type: "MATK",
    element: "water",
    tags: ["element:water", "action:magic"],
    apply_status: { id: "wet", chance: 0.65, duration: 2 },
    description: "激しい渦潮でパーティ全体を飲み込む大技。"
  },
  {
    id: "skill_boss_iron_overdrive",
    name: "蒸気殲滅斉射",
    type: "active",
    target: "all",
    mp_cost: 0,
    power_rate: 2.35,
    stat_type: "ATK",
    element: "fire",
    tags: ["element:fire", "action:ranged"],
    apply_status: { id: "burn", chance: 0.5, duration: 2 },
    description: "超高圧蒸気砲と重火器を一斉掃射する大技。"
  },
  {
    id: "skill_boss_solar_eclipse",
    name: "日蝕の砂塵衝",
    type: "active",
    target: "all",
    mp_cost: 0,
    power_rate: 2.45,
    stat_type: "MATK",
    element: "fire",
    tags: ["element:fire", "action:magic"],
    apply_status: { id: "armor_break", chance: 0.55, duration: 2 },
    description: "灼熱の太陽光を収束してパーティ全体を焼き払う大技。"
  },
  {
    id: "skill_boss_glacial_cataclysm",
    name: "絶対零度カタクリズム",
    type: "active",
    target: "all",
    mp_cost: 0,
    power_rate: 2.55,
    stat_type: "MATK",
    element: "ice",
    tags: ["element:ice", "action:magic"],
    apply_status: { id: "freeze", chance: 0.6, duration: 2 },
    description: "すべてを凍りつかせる極寒の竜息大技。"
  },
  {
    id: "skill_boss_eternal_collapse",
    name: "星環崩壊",
    type: "active",
    target: "all",
    mp_cost: 0,
    power_rate: 2.75,
    stat_type: "MATK",
    element: "holy",
    tags: ["element:holy", "action:magic"],
    apply_status: { id: "slow", chance: 0.55, duration: 2 },
    description: "星々の軌道を歪めて放つ古神の終極奥義。"
  },

  // --- 基本5職：ジョブLv習得スキル（Lv.4 / Lv.7パッシブ / Lv.10） ---
  // 戦士
  {
    id: "skill_war_whirlwind",
    name: "旋風斬り",
    type: "active",
    target: "all",
    mp_cost: 9,
    power_rate: 1.05,
    stat_type: "ATK",
    element: "wind",
    tags: ["weapon:sword", "action:melee"],
    apply_status: null,
    description: "剣風を巻き起こして敵全体を薙ぎ払う戦士の範囲斬撃。"
  },
  {
    id: "passive_war_counter",
    name: "反撃の構え",
    type: "passive",
    modifiers: { counter_pct: 10, dmg_cut_pct: 4 },
    tags: [],
    description: "パッシブ：反撃率+10%、被ダメージ軽減+4%。"
  },
  {
    id: "skill_war_earth_shatter",
    name: "大地割り",
    type: "active",
    target: "single",
    mp_cost: 15,
    power_rate: 1.75,
    def_ignore_rate: 0.25,
    stat_type: "ATK",
    element: "earth",
    tags: ["weapon:sword", "element:earth", "action:melee", "trigger:heavy_impact"],
    apply_status: { id: "armor_break", chance: 0.55, duration: 3 },
    description: "地面ごと敵の装甲を砕く重撃奥義。高確率で『装甲破壊』を付与し連携起点になる。"
  },
  // 魔術師
  {
    id: "skill_mage_aqua_wave",
    name: "アクアウェーブ",
    type: "active",
    target: "all",
    mp_cost: 11,
    power_rate: 1.05,
    stat_type: "MATK",
    element: "water",
    tags: ["element:water", "action:magic"],
    apply_status: { id: "wet", chance: 0.5, duration: 3 },
    description: "渦巻く水波で敵全体を攻撃し、『湿潤』状態にして感電・凍結連携の下地を作る。"
  },
  {
    id: "passive_mage_mana_flow",
    name: "魔力循環",
    type: "passive",
    modifiers: { mp_cost_cut_pct: 10, reaction_dmg_pct: 10 },
    tags: [],
    description: "パッシブ：スキル消費MP-10%、状態異常リアクション威力+10%。"
  },
  {
    id: "skill_mage_meteor_spark",
    name: "爆雷フレア",
    type: "active",
    target: "all",
    mp_cost: 18,
    power_rate: 1.55,
    stat_type: "MATK",
    element: "fire",
    tags: ["element:fire", "action:magic"],
    apply_status: { id: "burn", chance: 0.55, duration: 3 },
    description: "敵全体に灼熱の爆炎を降り注がせ、『炎上』を付与する魔術師の上位魔法。"
  },
  // 盗賊
  {
    id: "skill_thief_quick_step",
    name: "迅雷エッジ",
    type: "active",
    target: "single",
    mp_cost: 8,
    power_rate: 1.25,
    stat_type: "ATK",
    element: "thunder",
    tags: ["weapon:dagger", "element:thunder", "action:melee", "action:martial"],
    apply_status: { id: "shock", chance: 0.55, duration: 3 },
    description: "電光を纏った刃で素早く斬りつけ、『感電』状態を付与する。"
  },
  {
    id: "passive_thief_follow_up",
    name: "連撃の極意",
    type: "passive",
    modifiers: { follow_up_pct: 12, init_ct_pct: 12 },
    tags: [],
    description: "パッシブ：追撃発生率+12%、開幕CT+12%。"
  },
  {
    id: "skill_thief_shadow_fang",
    name: "影牙の連殺",
    type: "active",
    target: "single",
    mp_cost: 14,
    power_rate: 1.65,
    stat_type: "ATK",
    element: "dark",
    tags: ["weapon:dagger", "element:dark", "action:melee", "trigger:assassin"],
    apply_status: { id: "poison", chance: 0.65, duration: 3 },
    description: "闇の双牙で急所を突き、『毒』付与と『急所連撃』の起爆を兼ねる。"
  },
  // 聖職者
  {
    id: "skill_cleric_group_heal",
    name: "ヒールサークル",
    type: "active",
    target: "all_allies",
    is_heal: true,
    mp_cost: 12,
    heal_rate: 1.05,
    hp_pct_heal: 0.16,
    stat_type: "MATK",
    element: "holy",
    tags: ["element:holy", "action:heal"],
    apply_status: null,
    description: "聖なる光の輪を展開し、味方全員のHPを同時に大きく回復する。"
  },
  {
    id: "passive_cleric_sanctuary",
    name: "聖域の祈り",
    type: "passive",
    modifiers: { heal_power_pct: 14, status_resist_pct: 14 },
    tags: [],
    description: "パッシブ：回復効果+14%、状態異常耐性+14%。"
  },
  {
    id: "skill_cleric_star_judgment",
    name: "星光の審判",
    type: "active",
    target: "all",
    mp_cost: 16,
    power_rate: 1.45,
    stat_type: "MATK",
    element: "holy",
    tags: ["element:holy", "action:magic"],
    apply_status: { id: "armor_break", chance: 0.45, duration: 2 },
    description: "聖光の裁きで敵全体を焼き払い、『装甲破壊』を付与することがある。"
  },
  // 機工士
  {
    id: "skill_eng_frost_shot",
    name: "冷凍徹甲弾",
    type: "active",
    target: "single",
    mp_cost: 9,
    power_rate: 1.25,
    def_ignore_rate: 0.15,
    stat_type: "ATK",
    element: "ice",
    tags: ["weapon:gun", "element:ice", "action:ranged"],
    apply_status: { id: "freeze", chance: 0.55, duration: 2 },
    description: "冷却弾頭で防御を15%貫通し、『凍結』状態を付与する。"
  },
  {
    id: "passive_eng_pierce_sight",
    name: "精密照準",
    type: "passive",
    modifiers: { def_pen_pct: 10, crit_rate_pct: 6 },
    tags: [],
    description: "パッシブ：防御貫通+10%、会心率+6%。"
  },
  {
    id: "skill_eng_rail_barrage",
    name: "電磁斉射",
    type: "active",
    target: "all",
    mp_cost: 16,
    power_rate: 1.45,
    def_ignore_rate: 0.2,
    stat_type: "ATK",
    element: "thunder",
    tags: ["weapon:gun", "element:thunder", "action:ranged", "trigger:heavy_impact"],
    apply_status: { id: "shock", chance: 0.5, duration: 3 },
    description: "敵全体へ高圧電磁弾を一斉掃射し、『感電』付与と『超電導ブレイク』の両方を狙う。"
  },

  // === 装備固有スキル拡充（クレスト・敵固有ドロップ・ダンジョン製作・極秘境ボス専用） ===
  // クレスト新規・差別化（3種）
  {
    id: "skill_eq_ancient_oath",
    name: "古騎士の誓剣",
    type: "active",
    mp_cost: 12,
    power_rate: 1.55,
    def_ignore_rate: 0.25,
    crit_bonus_pct: 25,
    stat_type: "ATK",
    element: "none",
    tags: ["weapon:sword", "action:melee", "trigger:heavy_impact"],
    apply_status: null,
    description: "防御25%無視・会心率+25%の重撃。古騎士の紋章固有奥義。"
  },
  {
    id: "skill_eq_sea_dragon_roar",
    name: "蒼海竜の咆哮",
    type: "active",
    target: "all",
    mp_cost: 13,
    power_rate: 1.48,
    stat_type: "MATK",
    element: "water",
    tags: ["element:water", "action:magic"],
    apply_status: { id: "wet", chance: 0.68, duration: 3 },
    description: "海竜の咆哮で敵全体を飲み込み、高確率で『浸水』を付与する。"
  },
  {
    id: "skill_eq_golden_sandstorm",
    name: "黄金砂塵嵐",
    type: "active",
    target: "all",
    mp_cost: 13,
    power_rate: 1.42,
    def_ignore_rate: 0.2,
    stat_type: "ATK",
    element: "earth",
    tags: ["element:earth", "action:melee"],
    apply_status: { id: "armor_break", chance: 0.55, duration: 3 },
    description: "防御20%無視の黄金の砂嵐で敵全体を薙ぎ払い、『防御低下』を与える。"
  },

  // 序盤〜中盤の敵固有ドロップ（13種）
  {
    id: "skill_eq_bandit_mug",
    name: "強奪連刃",
    type: "active",
    mp_cost: 7,
    power_rate: 0.72,
    hits: 2,
    self_ct_bonus: 25,
    stat_type: "ATK",
    element: "none",
    tags: ["weapon:dagger", "action:melee"],
    apply_status: null,
    description: "素早い2連撃を放ち、自身の行動後CTを+25加速する短剣固有技。"
  },
  {
    id: "skill_eq_stone_bash",
    name: "石像の盾砕き",
    type: "active",
    mp_cost: 8,
    power_rate: 1.4,
    stat_type: "ATK",
    element: "earth",
    tags: ["weapon:shield", "element:earth", "action:melee", "trigger:heavy_impact"],
    apply_status: { id: "armor_break", chance: 0.55, duration: 3 },
    description: "石像の重みで叩きつける重撃。『防御低下』付与とブレイク起爆を狙う。"
  },
  {
    id: "skill_eq_soul_drain_slash",
    name: "冥斬・魂啜り",
    type: "active",
    mp_cost: 9,
    power_rate: 1.38,
    lifesteal_pct: 30,
    stat_type: "ATK",
    element: "dark",
    tags: ["weapon:sword", "element:dark", "action:melee"],
    apply_status: null,
    description: "闇の斬撃で与ダメージの30%を自身のHPとして吸収する。"
  },
  {
    id: "skill_eq_sacred_vow_blade",
    name: "聖誓の断罪剣",
    type: "active",
    mp_cost: 10,
    power_rate: 1.5,
    hybrid_matk_rate: 0.4,
    lifesteal_pct: 20,
    stat_type: "ATK",
    element: "holy",
    tags: ["weapon:sword", "element:holy", "action:melee", "trigger:heavy_impact"],
    apply_status: null,
    description: "魔力複合の聖なる重撃で斬り裂き、与ダメージの20%を吸収する。"
  },
  {
    id: "skill_eq_jelly_arc_pulse",
    name: "放電パルス",
    type: "active",
    target: "all",
    mp_cost: 10,
    power_rate: 1.2,
    stat_type: "MATK",
    element: "thunder",
    tags: ["weapon:wand", "element:thunder", "action:magic"],
    apply_status: { id: "shock", chance: 0.55, duration: 3 },
    description: "敵全体へ電撃の波を放ち、確率で『感電』を付与する。"
  },
  {
    id: "skill_eq_abyss_trident",
    name: "三叉水流突",
    type: "active",
    mp_cost: 10,
    power_rate: 0.58,
    hits: 3,
    stat_type: "ATK",
    element: "water",
    tags: ["weapon:spear", "element:water", "action:melee"],
    apply_status: { id: "wet", chance: 0.52, duration: 3 },
    description: "水の三叉槍で3連突きを繰り出し、確率で『浸水』を付与する。"
  },
  {
    id: "skill_eq_kraken_maelstrom_staff",
    name: "蒼淵渦流",
    type: "active",
    target: "all",
    mp_cost: 13,
    power_rate: 1.45,
    stat_type: "MATK",
    element: "water",
    tags: ["weapon:staff", "element:water", "action:magic"],
    apply_status: { id: "wet", chance: 0.65, duration: 3 },
    description: "深海の渦流で敵全体を襲い、高確率で『浸水』を付与する。"
  },
  {
    id: "skill_eq_arc_railshot",
    name: "電磁レールショット",
    type: "active",
    mp_cost: 11,
    power_rate: 1.55,
    def_ignore_rate: 0.3,
    stat_type: "ATK",
    element: "thunder",
    tags: ["weapon:gun", "element:thunder", "action:ranged"],
    apply_status: { id: "shock", chance: 0.65, duration: 3 },
    description: "防御30%無視の電磁弾を撃ち込み、高確率で『感電』させる。"
  },
  {
    id: "skill_eq_orgel_symphony",
    name: "星律の三連奏",
    type: "active",
    mp_cost: 12,
    power_rate: 0.64,
    hits: 3,
    self_ct_bonus: 25,
    stat_type: "ATK",
    element: "thunder",
    tags: ["weapon:gun", "element:thunder", "action:ranged"],
    apply_status: null,
    description: "奏鳴銃で雷弾の3連奏を放ち、行動後CTを+25加速する。"
  },
  {
    id: "skill_eq_chrono_accel",
    name: "時戻しの針",
    type: "active",
    target: "all_allies",
    is_heal: true,
    mp_cost: 11,
    heal_rate: 0.85,
    hp_pct_heal: 0.14,
    mp_recover: 6,
    self_ct_bonus: 35,
    stat_type: "MATK",
    element: "holy",
    tags: ["action:heal"],
    apply_status: null,
    description: "味方全体のHPを癒やし、自身のMPを6回復＋行動後CTを+35加速する。"
  },
  {
    id: "skill_eq_venom_twin_fang",
    name: "紅蠍の毒連牙",
    type: "active",
    mp_cost: 10,
    power_rate: 0.78,
    hits: 2,
    stat_type: "ATK",
    element: "dark",
    tags: ["weapon:dagger", "action:melee", "trigger:assassin"],
    apply_status: { id: "poison", chance: 0.75, duration: 3 },
    description: "毒を帯びた暗殺2連撃。高確率で『毒』を与え急所連撃を起爆できる。"
  },
  {
    id: "skill_eq_mirage_flare_book",
    name: "陽炎の幻炎陣",
    type: "active",
    target: "all",
    mp_cost: 12,
    power_rate: 1.38,
    stat_type: "MATK",
    element: "fire",
    tags: ["sub:grimoire", "element:fire", "action:magic"],
    apply_status: { id: "burn", chance: 0.65, duration: 3 },
    description: "陽炎の幻術陣で敵全体を焼き、高確率で『炎上』を付与する。"
  },
  {
    id: "skill_eq_sand_volley",
    name: "紅砂の乱れ撃ち",
    type: "active",
    mp_cost: 10,
    power_rate: 0.8,
    hits: 2,
    stat_type: "ATK",
    element: "earth",
    tags: ["weapon:bow", "element:earth", "action:ranged"],
    apply_status: { id: "slow", chance: 0.55, duration: 3 },
    description: "砂礫を纏った2連射を放ち、確率で『鈍足』を付与する。"
  },

  // 終盤の敵固有ドロップ＆ダンジョン製作（8種）
  {
    id: "skill_eq_obsidian_cleave",
    name: "黒曜断骨撃",
    type: "active",
    mp_cost: 12,
    power_rate: 1.72,
    def_ignore_rate: 0.35,
    stat_type: "ATK",
    element: "dark",
    tags: ["weapon:axe", "element:dark", "action:melee", "trigger:heavy_impact"],
    apply_status: { id: "armor_break", chance: 0.65, duration: 3 },
    description: "防御35%無視の漆黒の剛斧撃。『防御低下』付与とブレイク起爆を兼ねる。"
  },
  {
    id: "skill_eq_frozen_nova_wand",
    name: "氷晶結晶波",
    type: "active",
    target: "all",
    mp_cost: 13,
    power_rate: 1.48,
    stat_type: "MATK",
    element: "ice",
    tags: ["weapon:wand", "element:ice", "action:magic"],
    apply_status: { id: "freeze", chance: 0.55, duration: 2 },
    description: "氷晶の衝撃波で敵全体を包み、確率で『凍結』を付与する。"
  },
  {
    id: "skill_eq_aegis_radiance",
    name: "聖光の守護陣",
    type: "active",
    target: "all_allies",
    is_heal: true,
    mp_cost: 13,
    heal_rate: 1.15,
    hp_pct_heal: 0.2,
    stat_type: "MATK",
    element: "holy",
    tags: ["weapon:shield", "element:holy", "action:heal"],
    apply_status: null,
    description: "聖光の盾から祈りの波動を放ち、味方全体のHPを大きく回復する。"
  },
  {
    id: "skill_eq_observer_foresight",
    name: "星辰の導き",
    type: "active",
    mp_cost: 12,
    power_rate: 1.55,
    guaranteed_crit: true,
    self_ct_bonus: 35,
    stat_type: "MATK",
    element: "holy",
    tags: ["element:holy", "action:magic"],
    apply_status: null,
    description: "確定会心の星辰光を放ち、自身の行動後CTを+35加速する。"
  },
  {
    id: "skill_eq_void_catastrophe",
    name: "虚空崩壊呪",
    type: "active",
    target: "all",
    mp_cost: 15,
    power_rate: 1.68,
    def_ignore_rate: 0.3,
    stat_type: "MATK",
    element: "dark",
    tags: ["sub:grimoire", "element:dark", "action:magic"],
    apply_status: { id: "poison", chance: 0.65, duration: 3 },
    description: "魔法防御30%無視の禁呪で敵全体を蝕み、高確率で『毒』を与える。"
  },
  {
    id: "skill_eq_stardrake_thrust",
    name: "星辰穿竜撃",
    type: "active",
    mp_cost: 14,
    power_rate: 1.75,
    def_ignore_rate: 0.35,
    guaranteed_crit: true,
    stat_type: "ATK",
    element: "holy",
    tags: ["weapon:spear", "element:holy", "action:melee"],
    apply_status: null,
    description: "防御35%無視・確定会心で敵を貫く星辰の長槍奥義。"
  },
  {
    id: "skill_eq_genesis_slash",
    name: "創世星断",
    type: "active",
    target: "all",
    mp_cost: 16,
    power_rate: 1.82,
    def_ignore_rate: 0.4,
    guaranteed_crit: true,
    stat_type: "ATK",
    element: "holy",
    tags: ["weapon:greatsword", "element:holy", "action:melee", "trigger:heavy_impact"],
    apply_status: null,
    description: "防御40%無視・確定会心の聖大剣奥義で敵全体を一刀両断する。"
  },
  {
    id: "skill_eq_silver_trial_cut",
    name: "白銀一閃",
    type: "active",
    mp_cost: 10,
    power_rate: 1.55,
    def_ignore_rate: 0.35,
    crit_bonus_pct: 30,
    stat_type: "ATK",
    element: "none",
    tags: ["weapon:sword", "action:melee"],
    apply_status: null,
    description: "防御35%無視・会心率+30%の無属性居合斬り。試練剣の固有技。"
  },

  // 極秘境エンドボス3体専用奥義（3種）
  {
    id: "skill_eq_leviathan_surge",
    name: "深淵リヴァイアサン",
    type: "active",
    target: "all",
    mp_cost: 15,
    power_rate: 1.65,
    hybrid_matk_rate: 0.45,
    def_ignore_rate: 0.25,
    stat_type: "ATK",
    element: "water",
    tags: ["weapon:spear", "element:water", "action:melee"],
    apply_status: { id: "wet", chance: 0.75, duration: 3 },
    description: "魔力複合・防御25%無視の深淵海竜波で敵全体を呑み込み、『浸水』を与える。"
  },
  {
    id: "skill_eq_solar_eclipse_arrows",
    name: "日蝕の黄金矢雨",
    type: "active",
    target: "all",
    mp_cost: 16,
    power_rate: 0.92,
    hits: 2,
    crit_bonus_pct: 30,
    stat_type: "ATK",
    element: "fire",
    tags: ["weapon:bow", "element:fire", "action:ranged"],
    apply_status: { id: "burn", chance: 0.65, duration: 3 },
    description: "会心率+30%の黄金矢の2連掃射で敵全体を焼き、『炎上』を与える。"
  },
  {
    id: "skill_eq_origin_singularity",
    name: "原初星環・創世光",
    type: "active",
    target: "all",
    mp_cost: 18,
    power_rate: 1.95,
    def_ignore_rate: 0.45,
    guaranteed_crit: true,
    lifesteal_pct: 20,
    stat_type: "MATK",
    element: "holy",
    tags: ["sub:grimoire", "element:holy", "action:magic"],
    apply_status: null,
    description: "魔法防御45%無視・確定会心・吸血20%を兼ねる原初創世の究極奥義。"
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
    damage_multiplier: 1.35,
    def_ignore_rate: 0.35,
    cancel_boss_charge: true,
    apply_stun_turns: 1,
    summary: "防御35%無視・威力1.35倍＋スタン＆ボス予兆解除"
  },
  {
    id: "reaction_shatter",
    icon: "❄",
    name: "シャッター（氷砕）",
    combo_label: "凍結 ＋ 重撃（烈断撃）",
    required_status: "freeze",
    trigger_tags_any: ["trigger:heavy_impact"],
    consume_status: true,
    damage_multiplier: 1.3,
    guaranteed_crit: true,
    cancel_boss_charge: true,
    summary: "会心確定・威力1.3倍＋ボス予兆解除"
  },
  {
    id: "reaction_electro_spread",
    icon: "🌊",
    name: "広域麻痺",
    combo_label: "浸水 ＋ 雷属性",
    required_status: "wet",
    trigger_tags_any: ["element:thunder"],
    consume_status: true,
    damage_multiplier: 1.2,
    splash_ratio: 0.4,
    apply_status: { id: "slow", duration: 2 },
    splash_status: { id: "slow", duration: 2 },
    cancel_boss_charge: true,
    summary: "敵全体に雷伝播（40%拡散）＋鈍足＆ボス予兆解除"
  },
  {
    id: "reaction_flame_storm",
    icon: "🔥",
    name: "烈火拡散",
    combo_label: "炎上 ＋ 風属性",
    required_status: "burn",
    trigger_tags_any: ["element:wind"],
    consume_status: true,
    damage_multiplier: 1.25,
    splash_ratio: 0.45,
    splash_status: { id: "burn", duration: 2 },
    summary: "炎を巻き上げ敵全体へ45%拡散＋炎上伝播"
  },
  {
    id: "reaction_vaporize_fire",
    icon: "💨",
    name: "蒸発バースト",
    combo_label: "浸水 ＋ 火属性",
    required_status: "wet",
    trigger_tags_any: ["element:fire"],
    consume_status: true,
    damage_multiplier: 1.35,
    def_ignore_rate: 0.2,
    summary: "水蒸気爆発で防御20%無視・威力1.35倍"
  },
  {
    id: "reaction_vaporize_water",
    icon: "💧",
    name: "蒸気噴出",
    combo_label: "炎上 ＋ 水属性",
    required_status: "burn",
    trigger_tags_any: ["element:water"],
    consume_status: true,
    damage_multiplier: 1.3,
    apply_status: { id: "armor_break", duration: 3 },
    summary: "急冷蒸気で威力1.3倍＋防御低下(3T)"
  },
  {
    id: "reaction_melt_crush",
    icon: "🌋",
    name: "融解クラッシュ",
    combo_label: "凍結 ＋ 火属性",
    required_status: "freeze",
    trigger_tags_any: ["element:fire"],
    consume_status: true,
    damage_multiplier: 1.4,
    apply_status: { id: "armor_break", duration: 3 },
    summary: "急激な温度差で威力1.4倍＋防御低下(3T)"
  },
  {
    id: "reaction_venom_burst",
    icon: "☠",
    name: "猛毒爆破",
    combo_label: "毒 ＋ 火 / 風属性",
    required_status: "poison",
    trigger_tags_any: ["element:fire", "element:wind"],
    consume_status: true,
    damage_multiplier: 1.3,
    splash_ratio: 0.4,
    apply_status: { id: "armor_break", duration: 2 },
    summary: "毒気を起爆し威力1.3倍＋40%周囲拡散＋防御低下"
  },
  {
    id: "reaction_assassin_chain",
    icon: "🗡",
    name: "急所連撃",
    combo_label: "状態異常2種以上 ＋ 暗殺技",
    min_debuff_count: 2,
    trigger_tags_any: ["trigger:assassin"],
    consume_status: false,
    damage_multiplier: 1.1,
    extra_hits_per_debuff: 1,
    extra_hit_power_rate: 0.35,
    max_extra_hits: 2,
    summary: "デバフ数に応じて追加連撃（最大+2回追撃）"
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
