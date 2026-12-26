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

  // === 装備固有スキル拡充（クレスト・敵固有ドロップ・ダンジョン製作・秘境ボス専用） ===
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

  // 秘境エンドボス3体専用奥義（6種）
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
  },
  {
    id: "skill_eq_leviathan_aegis",
    name: "深海癒しの潮",
    type: "active",
    target: "all_allies",
    is_heal: true,
    mp_cost: 14,
    heal_rate: 1.25,
    hp_pct_heal: 0.3,
    stat_type: "MATK",
    element: "water",
    tags: ["element:water", "action:heal"],
    apply_status: null,
    description: "清らかな深海の潮で味方全員のHPを大きく回復する（最大HPの30%＋魔力大補正）。"
  },
  {
    id: "skill_eq_behemoth_meteor",
    name: "巨獣メテオインパクト",
    type: "active",
    target: "single",
    mp_cost: 17,
    power_rate: 2.35,
    def_ignore_rate: 0.4,
    stat_type: "ATK",
    element: "none",
    tags: ["weapon:greatsword", "weapon:two_hand", "action:melee", "trigger:heavy_impact"],
    apply_status: { id: "armor_break", chance: 0.7, duration: 3 },
    description: "防御40%無視の無属性超重撃を叩き込み、高確率で『防御低下』を与える。重撃連携の起爆可。"
  },
  {
    id: "skill_eq_bahamut_megaflare",
    name: "星竜メガフレア・ブレイド",
    type: "active",
    target: "single",
    mp_cost: 18,
    power_rate: 0.88,
    hits: 3,
    def_ignore_rate: 0.35,
    crit_bonus_pct: 25,
    self_ct_bonus: 25,
    stat_type: "ATK",
    hybrid_matk_rate: 0.4,
    element: "holy",
    tags: ["weapon:sword", "element:holy", "action:melee"],
    apply_status: null,
    description: "魔力複合・防御35%無視・会心+25%の聖光3連斬を放ち、行動後CTを+25加速する。"
  },

  // === ネームド4人の強化エピソード固有スキル（4種） ===
  {
    id: "skill_innate_allen_unity",
    name: "キャラバン・ユニティ",
    type: "active",
    target: "all",
    mp_cost: 14,
    power_rate: 1.45,
    def_ignore_rate: 0.2,
    party_ct_bonus: 15,
    stat_type: "ATK",
    element: "none",
    tags: ["weapon:sword", "action:melee", "trigger:heavy_impact"],
    apply_status: null,
    description: "旅団の号令とともに敵全体へ重撃起爆の連斬を放ち、生存中の味方全員のCTを+15加速する。"
  },
  {
    id: "skill_innate_lyra_tempest",
    name: "テンペスト・レゾナンス",
    type: "active",
    target: "all",
    mp_cost: 15,
    power_rate: 1.38,
    stat_type: "MATK",
    element: "thunder",
    tags: ["element:thunder", "element:water", "action:magic"],
    apply_status: { id: "shock", chance: 0.75, duration: 3 },
    extra_apply_status: { id: "wet", chance: 0.65, duration: 3 },
    description: "雷と水嵐を重ねた魔導嵐で敵全体を襲い、『感電』と『浸水』を高確率で同時付与する。"
  },
  {
    id: "skill_innate_gald_sanctuary",
    name: "サンクチュアリ・グレース",
    type: "active",
    target: "all_allies",
    is_heal: true,
    cleanse_status_count: 2,
    mp_cost: 15,
    heal_rate: 1.35,
    hp_pct_heal: 0.32,
    stat_type: "MATK",
    element: "holy",
    tags: ["element:holy", "action:heal"],
    apply_status: null,
    description: "聖域の祈りで味方全体のHPを大きく回復し、全員の状態異常を最大2つ浄化する。"
  },
  {
    id: "skill_innate_celes_railburst",
    name: "ゼロ距離・貫通レールバースト",
    type: "active",
    target: "single",
    mp_cost: 15,
    power_rate: 1.05,
    hits: 2,
    def_ignore_rate: 0.5,
    crit_bonus_pct: 30,
    stat_type: "ATK",
    element: "thunder",
    tags: ["weapon:gun", "weapon:bow", "element:thunder", "action:ranged"],
    apply_status: { id: "armor_break", chance: 0.75, duration: 3 },
    description: "防御50%無視・会心率+30%の超精密2連射撃を叩き込み、高確率で『防御低下』を与える。"
  },

  // === 既存 Tier 2（10職）段階習得スキル（Lv.4 / Lv.7パッシブ / Lv.10奥義） ===
  // 聖騎士 (paladin)
  {
    id: "skill_pal_holy_cross",
    name: "ホーリークロス",
    type: "active",
    mp_cost: 11,
    power_rate: 1.48,
    hybrid_matk_rate: 0.35,
    stat_type: "ATK",
    element: "holy",
    tags: ["weapon:sword", "element:holy", "action:melee", "trigger:heavy_impact"],
    apply_status: { id: "armor_break", chance: 0.45, duration: 2 },
    description: "聖なる十字斬りで敵を砕き、確率で『防御低下』を与える。重撃連携の起爆可。"
  },
  {
    id: "passive_pal_fortress",
    name: "不落の城壁",
    type: "passive",
    stat_pct_bonus: { DEF: 0.12, MDEF: 0.10 },
    modifiers: { dmg_cut_pct: 8, status_resist_pct: 12 },
    tags: [],
    description: "パッシブ：DEF+12%、MDEF+10%、被ダメ軽減+8%、状態異常耐性+12%。"
  },
  {
    id: "skill_pal_judgment_aegis",
    name: "聖盾の審判",
    type: "active",
    target: "all",
    mp_cost: 16,
    power_rate: 1.55,
    hybrid_matk_rate: 0.45,
    def_ignore_rate: 0.25,
    stat_type: "ATK",
    element: "holy",
    tags: ["weapon:sword", "weapon:shield", "element:holy", "action:melee", "trigger:heavy_impact"],
    apply_status: { id: "stun", chance: 0.35, duration: 1 },
    description: "防御25%無視の聖光衝撃で敵全体を裁き、確率で『スタン』させる奥義。"
  },

  // 狂戦士 (berserker)
  {
    id: "skill_ber_blood_cleave",
    name: "血染めの剛斬",
    type: "active",
    mp_cost: 10,
    power_rate: 1.62,
    lifesteal_pct: 25,
    stat_type: "ATK",
    element: "none",
    tags: ["weapon:axe", "action:melee", "trigger:heavy_impact"],
    apply_status: null,
    description: "狂乱の剛撃で敵を切り裂き、与ダメージの25%をHPとして吸収する。"
  },
  {
    id: "passive_ber_fury",
    name: "狂戦士の闘気",
    type: "passive",
    stat_pct_bonus: { ATK: 0.14 },
    modifiers: { crit_dmg_pct: 18, lifesteal_pct: 5 },
    tags: [],
    description: "パッシブ：ATK+14%、会心ダメージ+18%、吸血+5%。"
  },
  {
    id: "skill_ber_cataclysm_axe",
    name: "天地両断",
    type: "active",
    target: "all",
    mp_cost: 17,
    power_rate: 1.78,
    def_ignore_rate: 0.35,
    stat_type: "ATK",
    element: "earth",
    tags: ["weapon:axe", "element:earth", "action:melee", "trigger:heavy_impact"],
    apply_status: { id: "armor_break", chance: 0.65, duration: 3 },
    description: "防御35%無視の大地割りで敵全体を粉砕し、『防御低下』を与える奥義。"
  },

  // 暗殺者 (assassin)
  {
    id: "skill_asn_venom_burst",
    name: "猛毒の急所突き",
    type: "active",
    mp_cost: 10,
    power_rate: 0.78,
    hits: 2,
    stat_type: "ATK",
    element: "dark",
    tags: ["weapon:dagger", "element:dark", "action:melee", "trigger:assassin"],
    apply_status: { id: "poison", chance: 0.78, duration: 3 },
    description: "暗殺2連撃で高確率の『毒』を植え付け、急所連撃を起爆する。"
  },
  {
    id: "passive_asn_lethal",
    name: "致命の刃",
    type: "passive",
    stat_pct_bonus: { SPD: 0.08 },
    modifiers: { crit_rate_pct: 12, crit_dmg_pct: 22 },
    tags: [],
    description: "パッシブ：SPD+8%、会心率+12%、会心ダメージ+22%。"
  },
  {
    id: "skill_asn_phantom_dance",
    name: "幻影滅殺舞",
    type: "active",
    mp_cost: 15,
    power_rate: 0.62,
    hits: 4,
    crit_bonus_pct: 30,
    self_ct_bonus: 25,
    stat_type: "ATK",
    element: "dark",
    tags: ["weapon:dagger", "element:dark", "action:melee", "trigger:assassin"],
    apply_status: null,
    description: "会心率+30%の4連斬を叩き込み、行動後CTを+25加速する暗殺奥義。"
  },

  // 狩人 (hunter)
  {
    id: "skill_hnt_gale_volley",
    name: "疾風の連矢",
    type: "active",
    target: "all",
    mp_cost: 11,
    power_rate: 0.72,
    hits: 2,
    stat_type: "ATK",
    element: "wind",
    tags: ["weapon:bow", "element:wind", "action:ranged"],
    apply_status: { id: "slow", chance: 0.45, duration: 2 },
    description: "風の矢を敵全体へ2連射し、確率で『鈍足』を与える。"
  },
  {
    id: "passive_hnt_marksman",
    name: "神射の極意",
    type: "passive",
    stat_pct_bonus: { TEC: 0.12 },
    modifiers: { crit_rate_pct: 10, follow_up_pct: 10, def_pen_pct: 8 },
    tags: [],
    description: "パッシブ：TEC+12%、会心率+10%、追撃発生率+10%、防御貫通+8%。"
  },
  {
    id: "skill_hnt_starfall_arrow",
    name: "星落の必殺矢",
    type: "active",
    mp_cost: 15,
    power_rate: 1.92,
    def_ignore_rate: 0.35,
    guaranteed_crit: true,
    stat_type: "ATK",
    element: "wind",
    tags: ["weapon:bow", "element:wind", "action:ranged"],
    apply_status: null,
    description: "防御35%無視・確定会心で急所を射抜く狩人の極限狙撃奥義。"
  },

  // 大魔導士 (archmage)
  {
    id: "skill_arc_tri_flare",
    name: "トライフレア",
    type: "active",
    mp_cost: 13,
    power_rate: 0.66,
    hits: 3,
    stat_type: "MATK",
    element: "fire",
    tags: ["weapon:staff", "element:fire", "action:magic"],
    apply_status: { id: "burn", chance: 0.6, duration: 3 },
    description: "紅蓮の魔弾3連射で敵を焼き、高確率で『炎上』を与える。"
  },
  {
    id: "passive_arc_overload",
    name: "魔力過負荷",
    type: "passive",
    stat_pct_bonus: { MATK: 0.14 },
    modifiers: { fire_dmg_pct: 12, thunder_dmg_pct: 12, reaction_dmg_pct: 10 },
    tags: [],
    description: "パッシブ：MATK+14%、火/雷属性与ダメ+12%、連携ダメージ+10%。"
  },
  {
    id: "skill_arc_supernova",
    name: "スーパーノヴァ",
    type: "active",
    target: "all",
    mp_cost: 20,
    power_rate: 2.02,
    def_ignore_rate: 0.3,
    stat_type: "MATK",
    element: "fire",
    tags: ["weapon:staff", "element:fire", "action:magic"],
    apply_status: { id: "burn", chance: 0.7, duration: 3 },
    description: "魔防30%無視の超新星爆発で敵全体を焼き尽くす大魔導奥義。"
  },

  // 呪術師 (warlock)
  {
    id: "skill_wlk_miasma_wave",
    name: "瘴気波動",
    type: "active",
    target: "all",
    mp_cost: 12,
    power_rate: 1.32,
    stat_type: "MATK",
    element: "dark",
    tags: ["weapon:wand", "element:dark", "action:magic"],
    apply_status: { id: "poison", chance: 0.72, duration: 3 },
    description: "敵全体に呪われた瘴気を浴びせ、高確率で『毒』を与える。"
  },
  {
    id: "passive_wlk_hex_master",
    name: "深淵の呪識",
    type: "passive",
    stat_pct_bonus: { TEC: 0.10 },
    modifiers: { status_chance_pct: 16, dark_dmg_pct: 14, reaction_dmg_pct: 12 },
    tags: [],
    description: "パッシブ：TEC+10%、異常付与率+16%、闇属性与ダメ+14%、連携ダメージ+12%。"
  },
  {
    id: "skill_wlk_soul_eclipse",
    name: "魂蝕の日蝕",
    type: "active",
    target: "all",
    mp_cost: 17,
    power_rate: 1.72,
    def_ignore_rate: 0.3,
    lifesteal_pct: 25,
    stat_type: "MATK",
    element: "dark",
    tags: ["weapon:wand", "element:dark", "action:magic"],
    apply_status: { id: "armor_break", chance: 0.65, duration: 3 },
    description: "魔防30%無視・吸血25%の闇波動で敵全体を蝕み、『防御低下』を与える奥義。"
  },

  // 司祭 (priest)
  {
    id: "skill_pri_sanctuary_ray",
    name: "聖域の閃光",
    type: "active",
    target: "all",
    mp_cost: 13,
    power_rate: 1.48,
    stat_type: "MATK",
    element: "holy",
    tags: ["weapon:staff", "element:holy", "action:magic"],
    apply_status: null,
    description: "清らかな聖光の柱で敵全体を貫く司祭の範囲攻撃。"
  },
  {
    id: "passive_pri_blessing",
    name: "神聖なる恩寵",
    type: "passive",
    stat_pct_bonus: { MDEF: 0.12 },
    modifiers: { heal_power_pct: 22, mp_regen_flat: 3, status_resist_pct: 12 },
    tags: [],
    description: "パッシブ：MDEF+12%、回復効力+22%、毎ターンMP+3、異常耐性+12%。"
  },
  {
    id: "skill_pri_miracle_hymn",
    name: "奇跡の聖歌",
    type: "active",
    target: "all_allies",
    is_heal: true,
    mp_cost: 17,
    heal_rate: 1.65,
    hp_pct_heal: 0.32,
    mp_recover: 8,
    self_ct_bonus: 25,
    stat_type: "MATK",
    element: "holy",
    tags: ["weapon:staff", "element:holy", "action:heal"],
    apply_status: null,
    description: "味方全体のHPを大幅に癒やし、自身のMP+8・行動後CT+25を得る大奇跡。"
  },

  // 戦巫女 (battle_maiden)
  {
    id: "skill_bmd_celestial_thrust",
    name: "天穿ちの聖槍",
    type: "active",
    mp_cost: 12,
    power_rate: 0.88,
    hits: 2,
    hybrid_matk_rate: 0.3,
    stat_type: "ATK",
    element: "holy",
    tags: ["weapon:spear", "element:holy", "action:melee"],
    apply_status: null,
    description: "魔力を宿した聖槍で鋭い2連突きを繰り出す。"
  },
  {
    id: "passive_bmd_war_prayer",
    name: "戦巫女の加護",
    type: "passive",
    stat_pct_bonus: { ATK: 0.08, MATK: 0.08 },
    modifiers: { heal_power_pct: 14, holy_dmg_pct: 12, hp_regen_pct: 3 },
    tags: [],
    description: "パッシブ：ATK/MATK+8%、回復効力+14%、聖属性+12%、毎ターンHP再生+3%。"
  },
  {
    id: "skill_bmd_valkyrie_hymn",
    name: "戦乙女の祝詞",
    type: "active",
    target: "all",
    mp_cost: 16,
    power_rate: 1.65,
    hybrid_matk_rate: 0.45,
    lifesteal_pct: 22,
    stat_type: "ATK",
    element: "holy",
    tags: ["weapon:spear", "element:holy", "action:melee"],
    apply_status: { id: "armor_break", chance: 0.5, duration: 2 },
    description: "聖なる槍風で敵全体を薙ぎ払い、吸血22%と『防御低下』をもたらす奥義。"
  },

  // 魔導砲手 (magi_gunner)
  {
    id: "skill_mgn_cluster_shell",
    name: "クラスター砲撃",
    type: "active",
    target: "all",
    mp_cost: 13,
    power_rate: 0.8,
    hits: 2,
    stat_type: "ATK",
    element: "fire",
    tags: ["weapon:gun", "element:fire", "action:ranged"],
    apply_status: { id: "burn", chance: 0.55, duration: 2 },
    description: "拡散焼夷弾で敵全体を2回爆撃し、確率で『炎上』を与える。"
  },
  {
    id: "passive_mgn_overcharge",
    name: "高圧チャージ機構",
    type: "passive",
    stat_pct_bonus: { ATK: 0.10 },
    modifiers: { def_pen_pct: 14, thunder_dmg_pct: 12, fire_dmg_pct: 10 },
    tags: [],
    description: "パッシブ：ATK+10%、防御貫通+14%、雷属性+12%、火属性+10%。"
  },
  {
    id: "skill_mgn_omega_cannon",
    name: "オメガ粒子砲",
    type: "active",
    target: "all",
    mp_cost: 18,
    power_rate: 1.88,
    def_ignore_rate: 0.4,
    stat_type: "ATK",
    element: "thunder",
    tags: ["weapon:gun", "element:thunder", "action:ranged", "trigger:heavy_impact"],
    apply_status: { id: "shock", chance: 0.65, duration: 3 },
    description: "防御40%無視の超出力砲撃で敵全体を撃ち抜く重火器奥義。"
  },

  // 錬金術師 (alchemist)
  {
    id: "skill_alc_acid_flask",
    name: "溶解フラスコ",
    type: "active",
    target: "all",
    mp_cost: 11,
    power_rate: 1.35,
    stat_type: "MATK",
    element: "water",
    tags: ["weapon:gun", "element:water", "action:magic"],
    apply_status: { id: "armor_break", chance: 0.72, duration: 3 },
    description: "強酸の錬金薬を投擲し、敵全体に高確率で『防御低下』を与える。"
  },
  {
    id: "passive_alc_catalyst",
    name: "賢者の触媒",
    type: "passive",
    stat_pct_bonus: { LUK: 0.12 },
    modifiers: { status_chance_pct: 14, drop_rate_pct: 10, rare_material_rate: 10 },
    tags: [],
    description: "パッシブ：LUK+12%、異常付与+14%、ドロップ率+10%、レア素材率+10%。"
  },
  {
    id: "skill_alc_philosopher_brew",
    name: "黄金の霊薬",
    type: "active",
    target: "all_allies",
    is_heal: true,
    mp_cost: 15,
    heal_rate: 1.4,
    hp_pct_heal: 0.28,
    mp_recover: 10,
    self_ct_bonus: 30,
    stat_type: "MATK",
    element: "water",
    tags: ["element:water", "action:heal"],
    apply_status: null,
    description: "味方全体のHPを回復し、自身のMP+10・行動後CT+30を得る秘薬。"
  },

  // === 既存 Tier 3（6職）段階習得スキル（Lv.4 / Lv.7パッシブ / Lv.10奥義） ===
  // 魔剣士 (magic_swordsman)
  {
    id: "skill_msw_elemental_drive",
    name: "エレメンタルドライブ",
    type: "active",
    mp_cost: 13,
    power_rate: 1.62,
    hybrid_matk_rate: 0.55,
    stat_type: "ATK",
    element: "thunder",
    tags: ["weapon:sword", "element:thunder", "action:melee", "action:magic", "trigger:heavy_impact"],
    apply_status: { id: "shock", chance: 0.6, duration: 3 },
    description: "剣技と雷魔導を高次元で融合させた一撃。『感電』と重撃連携を狙う。"
  },
  {
    id: "passive_msw_runic_edge",
    name: "ルーンブレード",
    type: "passive",
    stat_pct_bonus: { ATK: 0.12, MATK: 0.12 },
    modifiers: { reaction_dmg_pct: 18, def_pen_pct: 10 },
    tags: [],
    description: "パッシブ：ATK/MATK+12%、連携ダメージ+18%、防御貫通+10%。"
  },
  {
    id: "skill_msw_astral_saber",
    name: "星辰魔剣・閃滅",
    type: "active",
    target: "all",
    mp_cost: 18,
    power_rate: 1.85,
    hybrid_matk_rate: 0.65,
    def_ignore_rate: 0.35,
    stat_type: "ATK",
    element: "holy",
    tags: ["weapon:sword", "element:holy", "action:melee", "action:magic", "trigger:heavy_impact"],
    apply_status: null,
    description: "物理・魔力複合の防御35%無視奥義で敵全体を両断する。"
  },

  // 海賊 (pirate)
  {
    id: "skill_pir_storm_cutlass",
    name: "嵐海の乱斬",
    type: "active",
    mp_cost: 12,
    power_rate: 0.72,
    hits: 3,
    stat_type: "ATK",
    element: "water",
    tags: ["weapon:sword", "element:water", "action:melee"],
    apply_status: { id: "wet", chance: 0.65, duration: 3 },
    description: "波飛沫を纏う3連斬で敵を切り刻み、『浸水』を付与する。"
  },
  {
    id: "passive_pir_plunder_king",
    name: "大海賊の嗅覚",
    type: "passive",
    stat_pct_bonus: { LUK: 0.16, SPD: 0.08 },
    modifiers: { drop_rate_pct: 14, rarity_up_pct: 18, gold_gain_pct: 18 },
    tags: [],
    description: "パッシブ：LUK+16%、SPD+8%、ドロップ+14%、レア度+18%、獲得G+18%。"
  },
  {
    id: "skill_pir_kraken_broadside",
    name: "覇海の一斉舷側砲",
    type: "active",
    target: "all",
    mp_cost: 17,
    power_rate: 0.96,
    hits: 2,
    crit_bonus_pct: 25,
    stat_type: "ATK",
    element: "water",
    tags: ["weapon:gun", "element:water", "action:ranged"],
    apply_status: { id: "wet", chance: 0.7, duration: 3 },
    description: "会心率+25%の水弾2連斉射で敵全体を吹き飛ばし、『浸水』させる奥義。"
  },

  // 竜騎兵 (dragoon)
  {
    id: "skill_drg_tempest_lance",
    name: "烈風竜槍撃",
    type: "active",
    mp_cost: 13,
    power_rate: 1.72,
    def_ignore_rate: 0.3,
    stat_type: "ATK",
    element: "wind",
    tags: ["weapon:spear", "element:wind", "action:melee", "trigger:heavy_impact"],
    apply_status: { id: "armor_break", chance: 0.55, duration: 3 },
    description: "防御30%無視の突風突きで装甲を穿つ竜騎兵の主力槍技。"
  },
  {
    id: "passive_drg_sky_crest",
    name: "蒼穹の竜紋",
    type: "passive",
    stat_pct_bonus: { ATK: 0.14, SPD: 0.10 },
    modifiers: { wind_dmg_pct: 18, boss_dmg_pct: 16, crit_dmg_pct: 15 },
    tags: [],
    description: "パッシブ：ATK+14%、SPD+10%、風属性+18%、ボス特効+16%、会心ダメ+15%。"
  },
  {
    id: "skill_drg_dragon_nova",
    name: "飛竜天衝・墜星",
    type: "active",
    target: "all",
    mp_cost: 18,
    power_rate: 1.92,
    def_ignore_rate: 0.4,
    guaranteed_crit: true,
    stat_type: "ATK",
    element: "wind",
    tags: ["weapon:spear", "element:wind", "action:melee", "trigger:heavy_impact"],
    apply_status: null,
    description: "防御40%無視・確定会心の急降下槍撃で敵全体を粉砕する究極奥義。"
  },

  // 賢者 (sage)
  {
    id: "skill_sag_prism_ray",
    name: "プリズムレイ",
    type: "active",
    target: "all",
    mp_cost: 14,
    power_rate: 1.62,
    def_ignore_rate: 0.25,
    stat_type: "MATK",
    element: "holy",
    tags: ["weapon:staff", "element:holy", "action:magic"],
    apply_status: null,
    description: "魔防25%無視の七色光線で敵全体を貫く賢者の上位魔法。"
  },
  {
    id: "passive_sag_omni_mind",
    name: "万象の叡智",
    type: "passive",
    stat_pct_bonus: { MATK: 0.14, MDEF: 0.12 },
    modifiers: { heal_power_pct: 20, mp_cost_cut_pct: 12, mp_regen_flat: 4 },
    tags: [],
    description: "パッシブ：MATK+14%、MDEF+12%、回復+20%、MP軽減+12%、毎T MP+4。"
  },
  {
    id: "skill_sag_genesis_miracle",
    name: "創世の福音",
    type: "active",
    target: "all_allies",
    is_heal: true,
    mp_cost: 18,
    heal_rate: 1.9,
    hp_pct_heal: 0.4,
    mp_recover: 12,
    self_ct_bonus: 35,
    stat_type: "MATK",
    element: "holy",
    tags: ["weapon:staff", "element:holy", "action:heal"],
    apply_status: null,
    description: "味方全体のHPを極大回復し、自身のMP+12・行動後CT+35を得る賢者奥義。"
  },

  // 影縫い (shadow_binder)
  {
    id: "skill_shb_curse_stitch",
    name: "呪糸縛刃",
    type: "active",
    mp_cost: 12,
    power_rate: 0.85,
    hits: 2,
    stat_type: "ATK",
    element: "dark",
    tags: ["weapon:dagger", "element:dark", "action:melee", "trigger:assassin"],
    apply_status: { id: "slow", chance: 0.72, duration: 3 },
    description: "闇糸を纏う2連斬。高確率で『鈍足』を与え、急所連撃を起爆する。"
  },
  {
    id: "passive_shb_night_veil",
    name: "常夜の帳",
    type: "passive",
    stat_pct_bonus: { SPD: 0.12, TEC: 0.12 },
    modifiers: { status_chance_pct: 18, crit_rate_pct: 12, dark_dmg_pct: 18 },
    tags: [],
    description: "パッシブ：SPD/TEC+12%、異常付与+18%、会心率+12%、闇属性+18%。"
  },
  {
    id: "skill_shb_abyss_execution",
    name: "影縫い・断罪絶",
    type: "active",
    mp_cost: 17,
    power_rate: 0.68,
    hits: 4,
    def_ignore_rate: 0.3,
    crit_bonus_pct: 30,
    stat_type: "ATK",
    element: "dark",
    tags: ["weapon:dagger", "element:dark", "action:melee", "trigger:assassin"],
    apply_status: { id: "poison", chance: 0.75, duration: 3 },
    description: "防御30%無視・会心+30%の4連暗殺奥義。高確率で『毒』も与える。"
  },

  // 重装機神 (aegis_machina)
  {
    id: "skill_aeg_iron_salvo",
    name: "機神・弾幕掃射",
    type: "active",
    target: "all",
    mp_cost: 14,
    power_rate: 0.85,
    hits: 2,
    stat_type: "ATK",
    element: "thunder",
    tags: ["weapon:gun", "element:thunder", "action:ranged", "trigger:heavy_impact"],
    apply_status: { id: "shock", chance: 0.6, duration: 3 },
    description: "重装砲塔から敵全体へ2連電磁掃射し、『感電』＆ブレイクを狙う。"
  },
  {
    id: "passive_aeg_titan_frame",
    name: "巨神装甲機構",
    type: "passive",
    stat_pct_bonus: { HP: 0.16, DEF: 0.16 },
    modifiers: { dmg_cut_pct: 12, counter_pct: 18, status_resist_pct: 15 },
    tags: [],
    description: "パッシブ：HP/DEF+16%、被ダメ軽減+12%、反撃率+18%、異常耐性+15%。"
  },
  {
    id: "skill_aeg_orbital_buster",
    name: "衛星砲イージスゼロ",
    type: "active",
    target: "all",
    mp_cost: 20,
    power_rate: 2.0,
    def_ignore_rate: 0.45,
    stat_type: "ATK",
    element: "holy",
    tags: ["weapon:gun", "element:holy", "action:ranged", "trigger:heavy_impact"],
    apply_status: { id: "armor_break", chance: 0.7, duration: 3 },
    description: "防御45%無視の軌道照射砲で敵全体を焦土と化する重装機神奥義。"
  },

  // === 新規 Tier 2（5職）固有スキル＆段階習得スキル（32種） ===
  // 剣豪 (kengo)
  {
    id: "skill_kengo_iaido",
    name: "抜刀・一閃",
    type: "active",
    mp_cost: 10,
    power_rate: 1.55,
    crit_bonus_pct: 25,
    self_ct_bonus: 20,
    stat_type: "ATK",
    element: "none",
    tags: ["weapon:sword", "action:melee"],
    apply_status: null,
    description: "会心率+25%の居合斬り。行動後CTを+20加速する。"
  },
  {
    id: "skill_kengo_twin_flash",
    name: "燕返し",
    type: "active",
    mp_cost: 11,
    power_rate: 0.85,
    hits: 2,
    stat_type: "ATK",
    element: "wind",
    tags: ["weapon:sword", "element:wind", "action:melee"],
    apply_status: null,
    description: "風を切る神速の2連斬撃。"
  },
  {
    id: "passive_kengo_mind_eye",
    name: "明鏡止水",
    type: "passive",
    stat_pct_bonus: { TEC: 0.10, SPD: 0.08 },
    modifiers: { counter_pct: 16, crit_rate_pct: 10 },
    tags: [],
    description: "パッシブ：TEC+10%、SPD+8%、反撃率+16%、会心率+10%。"
  },
  {
    id: "skill_kengo_counter_slash",
    name: "無刃の残影",
    type: "active",
    mp_cost: 12,
    power_rate: 1.65,
    def_ignore_rate: 0.25,
    stat_type: "ATK",
    element: "none",
    tags: ["weapon:sword", "action:melee", "action:counter", "trigger:heavy_impact"],
    apply_status: { id: "armor_break", chance: 0.45, duration: 2 },
    description: "防御25%無視の剛剣居合。反撃熟練度も鍛えられ、重撃起爆に対応。"
  },
  {
    id: "passive_kengo_blade_heart",
    name: "剣心の極み",
    type: "passive",
    stat_pct_bonus: { ATK: 0.12 },
    modifiers: { crit_dmg_pct: 22, follow_up_pct: 12 },
    tags: [],
    description: "パッシブ：ATK+12%、会心ダメージ+22%、追撃発生率+12%。"
  },
  {
    id: "skill_kengo_moon_sever",
    name: "月影三段斬",
    type: "active",
    mp_cost: 16,
    power_rate: 0.72,
    hits: 3,
    guaranteed_crit: true,
    def_ignore_rate: 0.25,
    stat_type: "ATK",
    element: "none",
    tags: ["weapon:sword", "action:melee"],
    apply_status: null,
    description: "確定会心・防御25%無視の3連抜刀奥義。"
  },

  // 武闘家 (monk) — 全攻撃技に action:martial タグ付与
  {
    id: "skill_monk_flurry",
    name: "百裂拳",
    type: "active",
    mp_cost: 9,
    power_rate: 0.52,
    hits: 3,
    stat_type: "ATK",
    element: "none",
    tags: ["action:martial", "action:melee"],
    apply_status: null,
    description: "息もつかせぬ3連打を叩き込む体術の基本連撃。"
  },
  {
    id: "skill_monk_chakra_heal",
    name: "気功再生",
    type: "active",
    target: "self",
    is_heal: true,
    mp_cost: 8,
    heal_rate: 0.7,
    hp_pct_heal: 0.28,
    mp_recover: 4,
    self_ct_bonus: 25,
    stat_type: "MATK",
    element: "none",
    tags: ["action:martial", "action:heal"],
    apply_status: null,
    description: "気を練って自身のHPを回復し、MP+4・行動後CT+25を得る。"
  },
  {
    id: "skill_monk_impact_palm",
    name: "震脚掌打",
    type: "active",
    mp_cost: 11,
    power_rate: 1.48,
    def_ignore_rate: 0.25,
    stat_type: "ATK",
    element: "earth",
    tags: ["action:martial", "element:earth", "action:melee", "trigger:heavy_impact"],
    apply_status: { id: "armor_break", chance: 0.5, duration: 2 },
    description: "防御25%無視の重い掌打。重撃連携の起爆と『防御低下』に対応。"
  },
  {
    id: "passive_monk_swift_body",
    name: "軽身功",
    type: "passive",
    stat_pct_bonus: { SPD: 0.14 },
    modifiers: { init_ct_pct: 18, follow_up_pct: 12 },
    tags: [],
    description: "パッシブ：SPD+14%、戦闘開始CT+18%、追撃発生率+12%。"
  },
  {
    id: "skill_monk_gale_kick",
    name: "疾風旋風脚",
    type: "active",
    target: "all",
    mp_cost: 12,
    power_rate: 1.32,
    self_ct_bonus: 20,
    stat_type: "ATK",
    element: "wind",
    tags: ["action:martial", "element:wind", "action:melee"],
    apply_status: null,
    description: "敵全体を旋風で蹴り払い、行動後CTを+20加速する。"
  },
  {
    id: "passive_monk_iron_fist",
    name: "金剛体",
    type: "passive",
    stat_pct_bonus: { ATK: 0.10, HP: 0.10 },
    modifiers: { counter_pct: 14, dmg_cut_pct: 6 },
    tags: [],
    description: "パッシブ：ATK/HP+10%、反撃率+14%、被ダメ軽減+6%。"
  },
  {
    id: "skill_monk_dragon_fist",
    name: "昇龍烈波",
    type: "active",
    mp_cost: 16,
    power_rate: 0.68,
    hits: 3,
    def_ignore_rate: 0.3,
    crit_bonus_pct: 25,
    stat_type: "ATK",
    element: "fire",
    tags: ["action:martial", "element:fire", "action:melee", "trigger:heavy_impact"],
    apply_status: { id: "burn", chance: 0.55, duration: 2 },
    description: "炎を纏う防御30%無視・会心+25%の3連昇龍奥義。"
  },

  // 精霊術師 (elementalist)
  {
    id: "skill_ele_aqua_vortex",
    name: "渦流の精霊",
    type: "active",
    target: "all",
    mp_cost: 10,
    power_rate: 1.25,
    stat_type: "MATK",
    element: "water",
    tags: ["weapon:wand", "element:water", "action:magic"],
    apply_status: { id: "wet", chance: 0.65, duration: 3 },
    description: "敵全体を水の精霊力で包み、高確率で『浸水』を付与する。"
  },
  {
    id: "skill_ele_gale_lance",
    name: "翠風の精霊槍",
    type: "active",
    mp_cost: 10,
    power_rate: 1.48,
    stat_type: "MATK",
    element: "wind",
    tags: ["weapon:wand", "element:wind", "action:magic"],
    apply_status: { id: "slow", chance: 0.5, duration: 2 },
    description: "風の刃を貫かせる単体魔法。確率で『鈍足』を与える。"
  },
  {
    id: "skill_ele_quake_spike",
    name: "大地の岩槍",
    type: "active",
    mp_cost: 10,
    power_rate: 1.52,
    def_ignore_rate: 0.15,
    stat_type: "MATK",
    element: "earth",
    tags: ["weapon:wand", "element:earth", "action:magic"],
    apply_status: { id: "armor_break", chance: 0.55, duration: 3 },
    description: "大地から岩槍を突き上げ、確率で『防御低下』を与える。"
  },
  {
    id: "passive_ele_harmony",
    name: "精霊調和",
    type: "passive",
    stat_pct_bonus: { MATK: 0.10 },
    modifiers: { water_dmg_pct: 12, wind_dmg_pct: 12, earth_dmg_pct: 12 },
    tags: [],
    description: "パッシブ：MATK+10%、水/風/土属性与ダメ+12%。"
  },
  {
    id: "skill_ele_frost_prison",
    name: "氷牢の結界",
    type: "active",
    target: "all",
    mp_cost: 13,
    power_rate: 1.38,
    stat_type: "MATK",
    element: "ice",
    tags: ["weapon:wand", "element:ice", "action:magic"],
    apply_status: { id: "freeze", chance: 0.55, duration: 2 },
    description: "敵全体を氷の結界に閉じ込め、高確率で『凍結』させる。"
  },
  {
    id: "passive_ele_spirit_flow",
    name: "元素還流",
    type: "passive",
    stat_pct_bonus: { TEC: 0.10 },
    modifiers: { reaction_dmg_pct: 18, mp_regen_flat: 3, status_chance_pct: 10 },
    tags: [],
    description: "パッシブ：TEC+10%、連携ダメ+18%、毎T MP+3、異常付与+10%。"
  },
  {
    id: "skill_ele_grand_element",
    name: "精霊王の嵐奏",
    type: "active",
    target: "all",
    mp_cost: 17,
    power_rate: 0.94,
    hits: 2,
    def_ignore_rate: 0.25,
    stat_type: "MATK",
    element: "wind",
    tags: ["weapon:wand", "element:wind", "action:magic"],
    apply_status: { id: "slow", chance: 0.65, duration: 3 },
    description: "魔防25%無視の精霊嵐2連撃で敵全体を飲み込む精霊奥義。"
  },

  // 聖律詩人 (holy_bard)
  {
    id: "skill_bard_hymn_heal",
    name: "安らぎの旋律",
    type: "active",
    target: "all_allies",
    is_heal: true,
    mp_cost: 11,
    heal_rate: 0.95,
    hp_pct_heal: 0.18,
    self_ct_bonus: 25,
    stat_type: "MATK",
    element: "holy",
    tags: ["element:holy", "action:heal", "action:combo"],
    apply_status: null,
    description: "味方全体のHPを癒やし、自身の行動後CTを+25加速する聖律歌。"
  },
  {
    id: "skill_bard_tempo_shot",
    name: "響鳴の矢歌",
    type: "active",
    mp_cost: 9,
    power_rate: 1.38,
    self_ct_bonus: 25,
    stat_type: "MATK",
    element: "wind",
    tags: ["element:wind", "action:magic", "action:combo"],
    apply_status: null,
    description: "音の刃で敵を討ち、自身の行動後CTを+25加速する。"
  },
  {
    id: "passive_bard_melody",
    name: "鼓舞の調べ",
    type: "passive",
    stat_pct_bonus: { SPD: 0.10 },
    modifiers: { heal_power_pct: 16, reaction_dmg_pct: 14, exp_gain_pct: 10 },
    tags: [],
    description: "パッシブ：SPD+10%、回復効力+16%、連携ダメ+14%、獲得EXP+10%。"
  },
  {
    id: "skill_bard_resonate_chord",
    name: "共鳴の協奏曲",
    type: "active",
    target: "all",
    mp_cost: 12,
    power_rate: 1.36,
    stat_type: "MATK",
    element: "thunder",
    tags: ["element:thunder", "action:magic", "action:combo"],
    apply_status: { id: "shock", chance: 0.58, duration: 3 },
    description: "雷を帯びた響きで敵全体を揺らし、確率で『感電』を与える。"
  },
  {
    id: "passive_bard_encore",
    name: "尽きぬアンコール",
    type: "passive",
    stat_pct_bonus: { MP: 0.15 },
    modifiers: { mp_cost_cut_pct: 12, mp_regen_flat: 3, init_ct_pct: 15 },
    tags: [],
    description: "パッシブ：MP+15%、MP軽減+12%、毎T MP+3、開幕CT+15%。"
  },
  {
    id: "skill_bard_grand_symphony",
    name: "光輝の交響詩",
    type: "active",
    target: "all_allies",
    is_heal: true,
    mp_cost: 16,
    heal_rate: 1.45,
    hp_pct_heal: 0.3,
    mp_recover: 10,
    self_ct_bonus: 40,
    stat_type: "MATK",
    element: "holy",
    tags: ["element:holy", "action:heal", "action:combo"],
    apply_status: null,
    description: "味方全体を大回復し、自身のMP+10・行動後CT+40を得る極限協奏。"
  },

  // 機関騎士 (clock_knight)
  {
    id: "skill_clk_gear_slash",
    name: "歯車断ち",
    type: "active",
    mp_cost: 10,
    power_rate: 1.48,
    def_ignore_rate: 0.2,
    stat_type: "ATK",
    element: "none",
    tags: ["weapon:sword", "action:melee", "trigger:heavy_impact"],
    apply_status: { id: "armor_break", chance: 0.45, duration: 2 },
    description: "回転歯車刃で防御20%無視の重撃を放つ。"
  },
  {
    id: "skill_clk_steam_shot",
    name: "蒸気機関弾",
    type: "active",
    mp_cost: 10,
    power_rate: 1.45,
    stat_type: "ATK",
    element: "fire",
    tags: ["weapon:gun", "element:fire", "action:ranged"],
    apply_status: { id: "burn", chance: 0.52, duration: 2 },
    description: "高圧蒸気弾を撃ち込み、確率で『炎上』を与える。"
  },
  {
    id: "passive_clk_armor_drive",
    name: "装甲駆動系",
    type: "passive",
    stat_pct_bonus: { DEF: 0.12, ATK: 0.08 },
    modifiers: { dmg_cut_pct: 8, counter_pct: 12 },
    tags: [],
    description: "パッシブ：DEF+12%、ATK+8%、被ダメ軽減+8%、反撃率+12%。"
  },
  {
    id: "skill_clk_overclock_strike",
    name: "過駆動インパクト",
    type: "active",
    mp_cost: 12,
    power_rate: 0.85,
    hits: 2,
    self_ct_bonus: 25,
    stat_type: "ATK",
    element: "thunder",
    tags: ["weapon:gun", "weapon:sword", "element:thunder", "action:melee"],
    apply_status: { id: "shock", chance: 0.5, duration: 2 },
    description: "銃剣一体の2連撃。自身の行動後CTを+25加速する。"
  },
  {
    id: "passive_clk_precision_frame",
    name: "精密機関骨格",
    type: "passive",
    stat_pct_bonus: { TEC: 0.12 },
    modifiers: { def_pen_pct: 14, status_resist_pct: 12 },
    tags: [],
    description: "パッシブ：TEC+12%、防御貫通+14%、状態異常耐性+12%。"
  },
  {
    id: "skill_clk_chrono_barrage",
    name: "クロノス機関連砲",
    type: "active",
    target: "all",
    mp_cost: 16,
    power_rate: 0.88,
    hits: 2,
    def_ignore_rate: 0.3,
    stat_type: "ATK",
    element: "thunder",
    tags: ["weapon:gun", "element:thunder", "action:ranged", "trigger:heavy_impact"],
    apply_status: { id: "shock", chance: 0.6, duration: 3 },
    description: "防御30%無視の2連電磁掃射で敵全体を制圧する機関騎士奥義。"
  },

  // === 新規 Tier 3（6職）固有スキル＆段階習得スキル（36種） ===
  // 剣聖 (blade_saint)
  {
    id: "skill_bst_nine_flash",
    name: "九頭竜閃",
    type: "active",
    mp_cost: 14,
    power_rate: 0.56,
    hits: 4,
    crit_bonus_pct: 25,
    stat_type: "ATK",
    element: "none",
    tags: ["weapon:sword", "action:melee"],
    apply_status: null,
    description: "会心率+25%の神速4連斬撃を叩き込む剣聖の技。"
  },
  {
    id: "passive_bst_transcend",
    name: "剣極の領域",
    type: "passive",
    stat_pct_bonus: { ATK: 0.16, SPD: 0.10 },
    modifiers: { crit_rate_pct: 12, crit_dmg_pct: 22 },
    tags: [],
    description: "パッシブ：ATK+16%、SPD+10%、会心率+12%、会心ダメージ+22%。"
  },
  {
    id: "skill_bst_void_cut",
    name: "無空絶斬",
    type: "active",
    mp_cost: 15,
    power_rate: 1.9,
    def_ignore_rate: 0.4,
    guaranteed_crit: true,
    stat_type: "ATK",
    element: "none",
    tags: ["weapon:sword", "action:melee", "trigger:heavy_impact"],
    apply_status: null,
    description: "防御40%無視・確定会心の究極単体抜刀。"
  },
  {
    id: "passive_bst_zero_stance",
    name: "無心の構え",
    type: "passive",
    stat_pct_bonus: { TEC: 0.14 },
    modifiers: { counter_pct: 22, follow_up_pct: 16 },
    tags: [],
    description: "パッシブ：TEC+14%、反撃率+22%、追撃発生率+16%。"
  },
  {
    id: "skill_bst_heaven_sever",
    name: "天覇絶剣・極",
    type: "active",
    target: "all",
    mp_cost: 19,
    power_rate: 0.98,
    hits: 2,
    def_ignore_rate: 0.35,
    guaranteed_crit: true,
    self_ct_bonus: 25,
    stat_type: "ATK",
    element: "none",
    tags: ["weapon:sword", "action:melee", "trigger:heavy_impact"],
    apply_status: null,
    description: "確定会心・防御35%無視の2連全体絶斬＋行動後CT+25。"
  },

  // 暗黒騎士 (dark_knight)
  {
    id: "skill_dkn_blood_reaver",
    name: "ブラッドリーヴァー",
    type: "active",
    mp_cost: 13,
    power_rate: 1.72,
    lifesteal_pct: 35,
    stat_type: "ATK",
    element: "dark",
    tags: ["weapon:greatsword", "element:dark", "action:melee", "trigger:heavy_impact"],
    apply_status: null,
    description: "漆黒の斬撃で与ダメージの35%をHP吸収するドレイン重撃。"
  },
  {
    id: "skill_dkn_abyss_cleave",
    name: "深淵断罪",
    type: "active",
    target: "all",
    mp_cost: 14,
    power_rate: 1.55,
    stat_type: "ATK",
    element: "dark",
    tags: ["weapon:greatsword", "element:dark", "action:melee"],
    apply_status: { id: "armor_break", chance: 0.65, duration: 3 },
    description: "敵全体を闇の波動で切り払い、『防御低下』を与える。"
  },
  {
    id: "passive_dkn_dark_pact",
    name: "暗黒の契約",
    type: "passive",
    stat_pct_bonus: { ATK: 0.16, HP: 0.10 },
    modifiers: { lifesteal_pct: 8, dark_dmg_pct: 18 },
    tags: [],
    description: "パッシブ：ATK+16%、HP+10%、吸血+8%、闇属性与ダメ+18%。"
  },
  {
    id: "skill_dkn_soul_eater",
    name: "ソウルイーター",
    type: "active",
    mp_cost: 15,
    power_rate: 0.92,
    hits: 2,
    lifesteal_pct: 30,
    def_ignore_rate: 0.25,
    stat_type: "ATK",
    element: "dark",
    tags: ["weapon:greatsword", "element:dark", "action:melee"],
    apply_status: { id: "poison", chance: 0.65, duration: 3 },
    description: "魂を喰らう防御25%無視の吸血2連撃。高確率で『毒』も与える。"
  },
  {
    id: "passive_dkn_undying",
    name: "不滅の黒騎士",
    type: "passive",
    stat_pct_bonus: { DEF: 0.14 },
    modifiers: { hp_regen_pct: 5, dmg_cut_pct: 8, on_kill_heal_pct: 10 },
    tags: [],
    description: "パッシブ：DEF+14%、毎T HP再生+5%、軽減+8%、討伐時回復+10%。"
  },
  {
    id: "skill_dkn_eclipse_doom",
    name: "エクリプス・ドゥーム",
    type: "active",
    target: "all",
    mp_cost: 19,
    power_rate: 1.95,
    def_ignore_rate: 0.35,
    lifesteal_pct: 30,
    stat_type: "ATK",
    element: "dark",
    tags: ["weapon:greatsword", "element:dark", "action:melee", "trigger:heavy_impact"],
    apply_status: { id: "armor_break", chance: 0.7, duration: 3 },
    description: "防御35%無視・吸血30%で敵全体を飲み込む暗黒騎士奥義。"
  },

  // 秘宝狩人 (treasure_hunter)
  {
    id: "skill_trh_fortune_shot",
    name: "フォーチュンショット",
    type: "active",
    mp_cost: 11,
    power_rate: 1.55,
    crit_bonus_pct: 30,
    self_ct_bonus: 25,
    stat_type: "ATK",
    element: "wind",
    tags: ["weapon:bow", "element:wind", "action:ranged"],
    apply_status: null,
    description: "会心率+30%の高速射撃。行動後CTを+25加速する。"
  },
  {
    id: "skill_trh_plunder_volley",
    name: "強欲の乱れ射ち",
    type: "active",
    target: "all",
    mp_cost: 13,
    power_rate: 0.8,
    hits: 2,
    stat_type: "ATK",
    element: "earth",
    tags: ["weapon:bow", "element:earth", "action:ranged"],
    apply_status: { id: "slow", chance: 0.55, duration: 2 },
    description: "敵全体へ砂塵の矢雨を2連射し、確率で『鈍足』を与える。"
  },
  {
    id: "passive_trh_golden_eye",
    name: "黄金の鑑定眼",
    type: "passive",
    stat_pct_bonus: { LUK: 0.22 },
    modifiers: { drop_rate_pct: 18, rarity_up_pct: 24, rare_material_rate: 14 },
    tags: [],
    description: "パッシブ：LUK+22%、ドロップ+18%、レア度+24%、レア素材+14%。"
  },
  {
    id: "skill_trh_trap_snare",
    name: "秘宝の拘束罠",
    type: "active",
    target: "all",
    mp_cost: 13,
    power_rate: 1.4,
    stat_type: "ATK",
    element: "earth",
    tags: ["weapon:bow", "element:earth", "action:ranged"],
    apply_status: { id: "armor_break", chance: 0.72, duration: 3 },
    description: "罠矢で敵全体へ高確率の『防御低下』を与える。"
  },
  {
    id: "passive_trh_jackpot",
    name: "大当たりの幸運",
    type: "passive",
    stat_pct_bonus: { SPD: 0.10 },
    modifiers: { gold_gain_pct: 25, exp_gain_pct: 14, crit_rate_pct: 12 },
    tags: [],
    description: "パッシブ：SPD+10%、獲得G+25%、獲得EXP+14%、会心率+12%。"
  },
  {
    id: "skill_trh_mirage_raid",
    name: "ミラージュハント",
    type: "active",
    target: "all",
    mp_cost: 17,
    power_rate: 0.96,
    hits: 2,
    def_ignore_rate: 0.3,
    crit_bonus_pct: 30,
    stat_type: "ATK",
    element: "wind",
    tags: ["weapon:bow", "weapon:gun", "element:wind", "action:ranged"],
    apply_status: null,
    description: "防御30%無視・会心+30%の2連全体掃射で財宝を奪い取る奥義。"
  },

  // 蒼氷の戦乙女 (ice_valkyrie)
  {
    id: "skill_vlk_glacial_lance",
    name: "グレイシャルランス",
    type: "active",
    mp_cost: 12,
    power_rate: 1.62,
    hybrid_matk_rate: 0.35,
    stat_type: "ATK",
    element: "ice",
    tags: ["weapon:spear", "element:ice", "action:melee"],
    apply_status: { id: "freeze", chance: 0.65, duration: 2 },
    description: "魔力を込めた氷槍で敵を貫き、高確率で『凍結』させる。"
  },
  {
    id: "skill_vlk_frost_aegis",
    name: "氷花の聖癒",
    type: "active",
    target: "all_allies",
    is_heal: true,
    mp_cost: 13,
    heal_rate: 1.25,
    hp_pct_heal: 0.24,
    stat_type: "MATK",
    element: "ice",
    tags: ["element:ice", "action:heal"],
    apply_status: null,
    description: "清冽な氷聖光で味方全体のHPを回復する。"
  },
  {
    id: "passive_vlk_frozen_grace",
    name: "蒼氷の守護",
    type: "passive",
    stat_pct_bonus: { DEF: 0.14, MDEF: 0.14 },
    modifiers: { ice_dmg_pct: 18, dmg_cut_pct: 10 },
    tags: [],
    description: "パッシブ：DEF/MDEF+14%、氷属性与ダメ+18%、被ダメ軽減+10%。"
  },
  {
    id: "skill_vlk_diamond_shatter",
    name: "ダイヤモンドシャッター",
    type: "active",
    mp_cost: 14,
    power_rate: 1.78,
    def_ignore_rate: 0.3,
    stat_type: "ATK",
    element: "ice",
    tags: ["weapon:spear", "element:ice", "action:melee", "trigger:heavy_impact"],
    apply_status: null,
    description: "凍結した敵に『シャッター』を叩き込む防御30%無視の重撃。"
  },
  {
    id: "passive_vlk_valhalla_vow",
    name: "英霊殿の誓い",
    type: "passive",
    stat_pct_bonus: { ATK: 0.10, HP: 0.12 },
    modifiers: { heal_power_pct: 18, status_resist_pct: 15, counter_pct: 14 },
    tags: [],
    description: "パッシブ：ATK+10%、HP+12%、回復+18%、異常耐性+15%、反撃+14%。"
  },
  {
    id: "skill_vlk_aurora_judgment",
    name: "極光・白銀の裁き",
    type: "active",
    target: "all",
    mp_cost: 18,
    power_rate: 1.9,
    hybrid_matk_rate: 0.5,
    def_ignore_rate: 0.35,
    stat_type: "ATK",
    element: "ice",
    tags: ["weapon:spear", "element:ice", "action:melee", "trigger:heavy_impact"],
    apply_status: { id: "freeze", chance: 0.65, duration: 2 },
    description: "防御35%無視の極光槍波で敵全体を凍てつかせる戦乙女奥義。"
  },

  // 星詠み (star_weaver)
  {
    id: "skill_stw_astral_comet",
    name: "アストラルコメット",
    type: "active",
    target: "all",
    mp_cost: 14,
    power_rate: 1.68,
    stat_type: "MATK",
    element: "holy",
    tags: ["sub:grimoire", "element:holy", "action:magic"],
    apply_status: null,
    description: "星辰の彗星群を降り注がせ、敵全体へ大ダメージを与える。"
  },
  {
    id: "skill_stw_starlight_weave",
    name: "星糸の紡ぎ",
    type: "active",
    mp_cost: 12,
    power_rate: 0.72,
    hits: 3,
    stat_type: "MATK",
    element: "thunder",
    tags: ["sub:grimoire", "element:thunder", "action:magic"],
    apply_status: { id: "shock", chance: 0.65, duration: 3 },
    description: "星雷の魔弾を3連射し、高確率で『感電』を与える。"
  },
  {
    id: "passive_stw_celestial_tome",
    name: "星辰書庫の加護",
    type: "passive",
    stat_pct_bonus: { MATK: 0.18 },
    modifiers: { mp_regen_flat: 5, mp_cost_cut_pct: 12 },
    tags: [],
    description: "パッシブ：MATK+18%、毎T MP再生+5、MP消費軽減+12%。"
  },
  {
    id: "skill_stw_constellation_ray",
    name: "十二星座の光芒",
    type: "active",
    target: "all",
    mp_cost: 16,
    power_rate: 1.78,
    def_ignore_rate: 0.35,
    stat_type: "MATK",
    element: "fire",
    tags: ["sub:grimoire", "element:fire", "action:magic"],
    apply_status: { id: "burn", chance: 0.68, duration: 3 },
    description: "魔防35%無視の星炎で敵全体を焼き、『炎上』を与える。"
  },
  {
    id: "passive_stw_infinite_mana",
    name: "無限星環",
    type: "passive",
    stat_pct_bonus: { MP: 0.22 },
    modifiers: { reaction_dmg_pct: 22, holy_dmg_pct: 16, crit_dmg_pct: 15 },
    tags: [],
    description: "パッシブ：MP+22%、連携ダメ+22%、聖属性+16%、会心ダメ+15%。"
  },
  {
    id: "skill_stw_big_bang",
    name: "ビッグバン・ノヴァ",
    type: "active",
    target: "all",
    mp_cost: 22,
    power_rate: 2.15,
    def_ignore_rate: 0.4,
    guaranteed_crit: true,
    stat_type: "MATK",
    element: "holy",
    tags: ["sub:grimoire", "element:holy", "action:magic"],
    apply_status: null,
    description: "魔防40%無視・確定会心の宇宙創生魔法で敵全体を消滅させる。"
  },

  // 拳聖 (fist_saint) — 全攻撃技に action:martial タグ付与
  {
    id: "skill_fst_god_flurry",
    name: "神速連撃掌",
    type: "active",
    mp_cost: 13,
    power_rate: 0.56,
    hits: 4,
    self_ct_bonus: 25,
    stat_type: "ATK",
    element: "none",
    tags: ["action:martial", "action:melee"],
    apply_status: null,
    description: "神速の4連掌打を叩き込み、行動後CTを+25加速する。"
  },
  {
    id: "skill_fst_zen_pulse",
    name: "無我の息吹",
    type: "active",
    target: "self",
    is_heal: true,
    mp_cost: 10,
    heal_rate: 1.0,
    hp_pct_heal: 0.36,
    mp_recover: 10,
    self_ct_bonus: 40,
    stat_type: "MATK",
    element: "holy",
    tags: ["action:martial", "action:heal"],
    apply_status: null,
    description: "自身のHPを大回復し、MP+10・行動後CT+40を得る究極気功。"
  },
  {
    id: "passive_fst_flash_step",
    name: "縮地の歩法",
    type: "passive",
    stat_pct_bonus: { SPD: 0.18 },
    modifiers: { init_ct_pct: 25, follow_up_pct: 18 },
    tags: [],
    description: "パッシブ：SPD+18%、開幕CT+25%、追撃発生率+18%。"
  },
  {
    id: "skill_fst_shockwave_palm",
    name: "破界・発勁",
    type: "active",
    mp_cost: 14,
    power_rate: 1.85,
    def_ignore_rate: 0.45,
    stat_type: "ATK",
    element: "wind",
    tags: ["action:martial", "element:wind", "action:melee", "trigger:heavy_impact"],
    apply_status: { id: "stun", chance: 0.4, duration: 1 },
    description: "防御45%無視の内部破壊掌打。確率で『スタン』＋重撃連携起爆。"
  },
  {
    id: "passive_fst_aura_body",
    name: "闘神の肉体",
    type: "passive",
    stat_pct_bonus: { ATK: 0.14, HP: 0.14 },
    modifiers: { hp_regen_pct: 5, counter_pct: 18 },
    tags: [],
    description: "パッシブ：ATK/HP+14%、毎T HP再生+5%、反撃率+18%。"
  },
  {
    id: "skill_fst_ten_thousand_fists",
    name: "万象轟拳・極",
    type: "active",
    mp_cost: 18,
    power_rate: 0.56,
    hits: 5,
    crit_bonus_pct: 30,
    self_ct_bonus: 30,
    stat_type: "ATK",
    element: "holy",
    tags: ["action:martial", "element:holy", "action:melee", "trigger:heavy_impact"],
    apply_status: null,
    description: "会心率+30%の5連拳撃を放ち、行動後CTを+30加速する拳聖奥義。"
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
