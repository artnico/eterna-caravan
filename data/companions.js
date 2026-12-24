/**
 * 仲間・控え編成・酒場スカウト・遠征（ディスパッチ）・ネームド固有パッシブのマスターデータ
 */

/**
 * パーティ・控え・遠征の上限設定
 */
export const PARTY_LIMITS = {
  maxActiveParty: 4,
  maxReserveParty: 8,
  maxExpeditionTeams: 2,
  maxMembersPerExpedition: 4
};

/**
 * 酒場スカウト＆遠征（ディスパッチ）の解放リージョンID（砂塵の皇国ザハール到達で解放）
 */
export const TAVERN_UNLOCK_REGION_ID = "zahar";

/**
 * ネームド仲間の固有パッシブ定義（主人公＋3名）
 */
export const NAMED_INNATE_PASSIVES = [
  {
    id: "innate_allen_caravan_lead",
    name: "旅団の旗手",
    description: "ATK+5% / 獲得EXP+8% / 連携ダメージ+5%",
    stat_pct_bonus: { ATK: 0.05 },
    modifiers: { exp_gain_pct: 8, reaction_dmg_pct: 5 }
  },
  {
    id: "innate_lyra_thunder_insight",
    name: "雷鳴の閃き",
    description: "MATK+5% / 雷属性与ダメ+10% / 異常付与率+5%",
    stat_pct_bonus: { MATK: 0.05 },
    modifiers: { thunder_dmg_pct: 10, status_chance_pct: 5 }
  },
  {
    id: "innate_gald_gentle_prayer",
    name: "慈愛の祈り",
    description: "MDEF+6% / 回復効力+12% / 状態異常耐性+10%",
    stat_pct_bonus: { MDEF: 0.06 },
    modifiers: { heal_power_pct: 12, status_resist_pct: 10 }
  },
  {
    id: "innate_celes_clockwork_tune",
    name: "精密機構整備",
    description: "TEC+5% / 防御貫通+8% / 追撃発生率+5%",
    stat_pct_bonus: { TEC: 0.05 },
    modifiers: { def_pen_pct: 8, follow_up_pct: 5 }
  }
];

/**
 * オリジナル仲間（キャラメイク）の素質パッシブ定義（全10種）
 */
export const SCOUT_TRAIT_PASSIVES = [
  {
    id: "trait_swift_stride",
    name: "韋駄天の脚",
    description: "SPD+5% / 戦闘開始CT+10%",
    stat_pct_bonus: { SPD: 0.05 },
    modifiers: { init_ct_pct: 10 },
    isTrait: true
  },
  {
    id: "trait_iron_will",
    name: "鉄壁の覚悟",
    description: "HP+5% / 被ダメ軽減+5% / 状態異常耐性+8%",
    stat_pct_bonus: { HP: 0.05 },
    modifiers: { dmg_cut_pct: 5, status_resist_pct: 8 },
    isTrait: true
  },
  {
    id: "trait_fierce_blade",
    name: "猛攻の気迫",
    description: "ATK+5% / 会心ダメ+10%",
    stat_pct_bonus: { ATK: 0.05 },
    modifiers: { crit_dmg_pct: 10 },
    isTrait: true
  },
  {
    id: "trait_arcane_sense",
    name: "魔導の天稟",
    description: "MATK+5% / MP消費軽減+8%",
    stat_pct_bonus: { MATK: 0.05 },
    modifiers: { mp_cost_cut_pct: 8 },
    isTrait: true
  },
  {
    id: "trait_treasure_nose",
    name: "トレハン気質",
    description: "LUK+6% / ドロップ率+6% / レア素材率+5%",
    stat_pct_bonus: { LUK: 0.06 },
    modifiers: { drop_rate_pct: 6, rare_material_rate: 5 },
    isTrait: true
  },
  {
    id: "trait_keen_eye",
    name: "急所見切り",
    description: "TEC+5% / 会心率+4% / 異常付与率+4%",
    stat_pct_bonus: { TEC: 0.05 },
    modifiers: { crit_rate_pct: 4, status_chance_pct: 4 },
    isTrait: true
  },
  {
    id: "trait_combo_heart",
    name: "連携の心得",
    description: "連携ダメージ+10% / 追撃発生率+5%",
    stat_pct_bonus: {},
    modifiers: { reaction_dmg_pct: 10, follow_up_pct: 5 },
    isTrait: true
  },
  {
    id: "trait_vampiric_grit",
    name: "不屈の闘志",
    description: "HP+4% / 吸血+4% / 毎ターンHP再生+3%",
    stat_pct_bonus: { HP: 0.04 },
    modifiers: { lifesteal_pct: 4, hp_regen_pct: 3 },
    isTrait: true
  },
  {
    id: "trait_merchant_soul",
    name: "商人の目利き",
    description: "獲得G+10% / 獲得EXP+6%",
    stat_pct_bonus: {},
    modifiers: { gold_gain_pct: 10, exp_gain_pct: 6 },
    isTrait: true
  },
  {
    id: "trait_boss_hunter",
    name: "巨獣狩り",
    description: "ボス特効+10% / 防御貫通+6%",
    stat_pct_bonus: {},
    modifiers: { boss_dmg_pct: 10, def_pen_pct: 6 },
    isTrait: true
  }
];

/**
 * 酒場スカウトで選択できる基本5職（Tier 1）の初期構成
 */
export const SCOUT_JOB_STARTERS = {
  warrior: {
    jobId: "warrior",
    row: "front",
    aiStrategy: "aggressive",
    baseStats: { HP: 78, MP: 20, ATK: 12, DEF: 10, MATK: 6, MDEF: 6, SPD: 12, TEC: 10, LUK: 10 },
    starterEquipment: {
      main_weapon: "sword_apprentice",
      body: "armor_traveler"
    },
    starterMasteries: {
      swordsmanship: 1
    }
  },
  thief: {
    jobId: "thief",
    row: "front",
    aiStrategy: "combo",
    baseStats: { HP: 70, MP: 24, ATK: 11, DEF: 8, MATK: 8, MDEF: 7, SPD: 16, TEC: 14, LUK: 13 },
    starterEquipment: {
      main_weapon: "dagger_scout",
      body: "armor_traveler"
    },
    starterMasteries: {
      dagger_arts: 1
    }
  },
  mage: {
    jobId: "mage",
    row: "back",
    aiStrategy: "combo",
    baseStats: { HP: 62, MP: 34, ATK: 6, DEF: 7, MATK: 14, MDEF: 12, SPD: 13, TEC: 12, LUK: 10 },
    starterEquipment: {
      main_weapon: "staff_oak",
      body: "robe_apprentice"
    },
    starterMasteries: {
      fire_magic: 1
    }
  },
  cleric: {
    jobId: "cleric",
    row: "back",
    aiStrategy: "heal_priority",
    baseStats: { HP: 74, MP: 34, ATK: 8, DEF: 10, MATK: 13, MDEF: 14, SPD: 12, TEC: 11, LUK: 11 },
    starterEquipment: {
      main_weapon: "mace_prayer",
      body: "robe_apprentice"
    },
    starterMasteries: {
      holy_healing: 1
    }
  },
  engineer: {
    jobId: "engineer",
    row: "back",
    aiStrategy: "combo",
    baseStats: { HP: 72, MP: 26, ATK: 12, DEF: 9, MATK: 10, MDEF: 9, SPD: 14, TEC: 15, LUK: 11 },
    starterEquipment: {
      main_weapon: "gun_apprentice",
      body: "armor_traveler"
    },
    starterMasteries: {
      ranged_gun_arts: 1
    }
  }
};

/**
 * 各国の酒場で勧誘できるオリジナル仲間の出身プロフィール（全6か国）
 */
export const SCOUT_ORIGIN_PROFILES = [
  {
    regionId: "arcadia",
    label: "王都アルカディア出身",
    hireCost: 300,
    description: "剣術と採取の基礎を身につけた堅実な王国出身の冒険者。",
    statBonus: { HP: 4, ATK: 1, DEF: 1 },
    masteries: {
      swordsmanship: 2,
      gathering_excavation: 2
    },
    namePool: [
      "ルカ", "ミア", "テオ", "ノア", "リナ", "カイル",
      "ソラ", "エマ", "レオ", "クレア", "ユナ", "ハル"
    ]
  },
  {
    regionId: "beluga",
    label: "港都ベルーガ出身",
    hireCost: 700,
    description: "航海と交易で鍛えられた短剣使い・水氷魔導の素養を持つ旅人。",
    statBonus: { SPD: 2, LUK: 2 },
    masteries: {
      dagger_arts: 3,
      trade_negotiation: 3,
      water_ice_magic: 2
    },
    namePool: [
      "マリナ", "ジーン", "コーラル", "フィオナ", "ロイ", "ティナ",
      "カイ", "シェル", "アリア", "ベルク", "ルル", "ネロ"
    ]
  },
  {
    regionId: "gearheim",
    label: "機工都市ギアヘイム出身",
    hireCost: 1400,
    description: "蒸気機関と鍛冶に親しみ、魔導銃と雷鳴を扱う技術畑の仲間。",
    statBonus: { TEC: 3, DEF: 1 },
    masteries: {
      ranged_gun_arts: 4,
      smithing_alchemy: 3,
      thunder_magic: 2
    },
    namePool: [
      "クラウス", "ミーナ", "フリッツ", "アネット", "ボルト", "エリカ",
      "オットー", "グレーテ", "ジーク", "ニーナ", "カール", "ロッテ"
    ]
  },
  {
    regionId: "zahar",
    label: "砂塵の皇国ザハール出身",
    hireCost: 2600,
    description: "過酷な砂漠を踏破する炎の術師・弓手の血を引く孤高の旅人。",
    statBonus: { MATK: 2, SPD: 2, TEC: 1 },
    masteries: {
      fire_magic: 4,
      expedition_lore: 4,
      bow_arts: 3
    },
    namePool: [
      "ファリド", "レイラ", "ザイン", "サフィア", "ラミ", "ジャミル",
      "アミナ", "ナディル", "ヤスミン", "タリク", "シラ", "イブラ"
    ]
  },
  {
    regionId: "nornheim",
    label: "氷結領ノルンヘイム出身",
    hireCost: 4200,
    description: "吹雪に耐える不屈の心と重装備・両手武器の扱いに秀でた北国の戦士。",
    statBonus: { HP: 12, DEF: 3, MDEF: 2 },
    masteries: {
      shield_arts: 5,
      two_hand_arts: 4,
      indomitable_spirit: 4
    },
    namePool: [
      "トールン", "アストリッド", "ビョルン", "イングリッド", "シグルン", "エリック",
      "フレイ", "ヒルダ", "ラース", "カーラ", "オラフ", "シグネ"
    ]
  },
  {
    regionId: "aeterna",
    label: "浮島遺跡エテルナ出身",
    hireCost: 6500,
    description: "星辰の知識と鑑定眼、高度な連携戦術を修めた古代末裔の探究者。",
    statBonus: { MATK: 3, MDEF: 3, LUK: 3, TEC: 2 },
    masteries: {
      appraisal_treasure: 5,
      holy_healing: 5,
      tactics_combo_arts: 4
    },
    namePool: [
      "ステラ", "シリウス", "セレーネ", "オリオン", "ルナリア", "ベガ",
      "ライラナ", "カストル", "エリス", "アルタイル", "ノヴァ", "リオラ"
    ]
  }
];

/**
 * 遠征（ディスパッチ）コース定義（メイン戦闘の勝利回数連動）
 */
export const EXPEDITION_COURSES = [
  {
    id: "short",
    name: "偵察遠征",
    requiredBattles: 15,
    rewardMult: 1.0,
    equipChance: 0.28,
    bonusSecondEquipChance: 0,
    minEquipRarity: "common",
    rarityBonusPct: 20,
    rareBonusChance: 0.05,
    protectStoneChance: 0,
    masteryTicks: 3,
    contribGain: 20,
    description: "短時間で素材と経験値を回収する身軽な偵察任務。"
  },
  {
    id: "medium",
    name: "本格遠征",
    requiredBattles: 30,
    rewardMult: 2.2,
    equipChance: 0.6,
    bonusSecondEquipChance: 0,
    minEquipRarity: "magic",
    rarityBonusPct: 60,
    rareBonusChance: 0.14,
    protectStoneChance: 0,
    masteryTicks: 6,
    contribGain: 55,
    description: "装備発掘と熟練度鍛錬をバランスよく狙える標準任務。"
  },
  {
    id: "long",
    name: "長期踏査",
    requiredBattles: 60,
    rewardMult: 4.8,
    equipChance: 1.0,
    bonusSecondEquipChance: 0.35,
    minEquipRarity: "rare",
    rarityBonusPct: 120,
    rareBonusChance: 0.3,
    protectStoneChance: 0.12,
    masteryTicks: 12,
    contribGain: 130,
    description: "高レア装備や銘の欠片・保護石まで狙える大規模踏査任務。"
  }
];

/**
 * ネームド固有パッシブ／オリジナル素質パッシブをIDから取得する
 * @param {string} id
 * @returns {object|undefined}
 */
export function getInnatePassiveById(id) {
  return (
    NAMED_INNATE_PASSIVES.find((p) => p.id === id) ||
    SCOUT_TRAIT_PASSIVES.find((p) => p.id === id)
  );
}

/**
 * オリジナル仲間の素質パッシブをランダムに1種選ぶ
 * @returns {object}
 */
export function pickRandomScoutTrait() {
  return SCOUT_TRAIT_PASSIVES[Math.floor(Math.random() * SCOUT_TRAIT_PASSIVES.length)];
}

/**
 * 出身国プロフィールをリージョンIDから取得する
 * @param {string} regionId
 * @returns {object}
 */
export function getScoutOriginProfile(regionId) {
  return (
    SCOUT_ORIGIN_PROFILES.find((p) => p.regionId === regionId) ||
    SCOUT_ORIGIN_PROFILES[0]
  );
}

/**
 * 遠征コース定義をIDから取得する
 * @param {string} courseId
 * @returns {object}
 */
export function getExpeditionCourseById(courseId) {
  return (
    EXPEDITION_COURSES.find((c) => c.id === courseId) ||
    EXPEDITION_COURSES[0]
  );
}
