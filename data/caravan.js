/**
 * キャラバン拠点強化（旅団ランク4段階・全7設備・特別航路6スポット）マスターデータ
 */

export const CARAVAN_FACILITY_NORMAL_MAX_LEVEL = 10;
export const CARAVAN_FACILITY_MAX_LEVEL = 25;
export const CARAVAN_FACILITY_LIMIT_BREAK_MILESTONES = [11, 15, 20, 25];

export const CARAVAN_RANKS = [
  {
    rank: 1,
    name: "木造の幌馬車",
    icon: "🐴",
    activeSlots: 1,
    maxFacilityLevel: 3,
    description: "アルカディアから旅立った素朴な幌馬車。1つの設備を稼働できる。",
    unlockSummary: "初期状態（稼働スロット1枠 / 設備上限 Lv.3）",
    requirements: null
  },
  {
    rank: 2,
    name: "鉄装の旅団馬車",
    icon: "🚐",
    activeSlots: 2,
    maxFacilityLevel: 5,
    description: "ベルーガの造船技術で補強された旅団馬車。荒れた古街道へも踏み込める。",
    unlockSummary:
      "稼働スロット 1→2枠 / 設備上限 Lv.5 / 特別航路①『黄金交易の古街道』『忘れられた隊商の遺跡』解放",
    requirements: {
      requiredRegionId: "beluga",
      requiredRegionLabel: "ベルーガ到達",
      townRankCount: { minRank: 3, count: 2 },
      gold: 6000,
      materials: [
        { id: "mat_ancient_shard", count: 8 },
        { id: "mat_beluga_pearl", count: 8 },
        { id: "mat_beluga_scale", count: 16 }
      ]
    }
  },
  {
    rank: 3,
    name: "魔導蒸気キャラバン",
    icon: "🚂",
    activeSlots: 3,
    maxFacilityLevel: 7,
    description: "ギアヘイムの機関とザハールの宝玉で駆動する移動要塞。峡谷や大穴へ踏破可能。",
    unlockSummary:
      "稼働スロット 2→3枠 / 設備上限 Lv.7 / 特別航路②『雷嵐の境界峡谷』『蒸気巨神の眠る大穴』解放",
    requirements: {
      requiredRegionId: "zahar",
      requiredRegionLabel: "ザハール到達",
      townRankCount: { minRank: 5, count: 4 },
      gold: 32000,
      materials: [
        { id: "mat_precision_gear", count: 16 },
        { id: "mat_desert_spice", count: 16 },
        { id: "mat_steam_core", count: 28 },
        { id: "mat_sun_amber", count: 24 }
      ]
    }
  },
  {
    rank: 4,
    name: "星環の飛空艇",
    icon: "🛸",
    activeSlots: 4,
    maxFacilityLevel: CARAVAN_FACILITY_MAX_LEVEL,
    description: "エテルナの星辰魔導を宿した伝説の飛空艇。雲海と天空神殿への航路が開かれる。",
    unlockSummary:
      "稼働スロット 3→4枠 / 設備上限 Lv.25（限界突破解放） / 特別航路③『星屑の雲海航路』『天蓋の浮遊神殿』解放",
    requirements: {
      requiredClearedSpotId: "aeterna_throne",
      requiredClearedSpotLabel: "エテルナ『星環の玉座』踏破",
      townRankCount: { minRank: 7, count: 3 },
      gold: 150000,
      materials: [
        { id: "mat_eternal_ice", count: 24 },
        { id: "mat_astral_crystal", count: 28 },
        { id: "mat_dragon_scale", count: 36 },
        { id: "mat_dg_aeterna_ether", count: 5 }
      ]
    }
  }
];

export const CARAVAN_FACILITIES = [
  {
    id: "kitchen",
    name: "野営キッチン",
    shortName: "キッチン",
    icon: "🍳",
    description: "温かい食事で経験値効率と連戦中の回復力を高める。",
    passiveSummary: "EXP +0.25% / Lv",
    activeSummary: "EXP +0.75% / 連戦回復 +0.5% / Lv",
    passivePerLv: { expGainPct: 0.25 },
    activePerLv: { expGainPct: 0.75, postBattleHealPct: 0.5 },
    materialProfile: "food"
  },
  {
    id: "library",
    name: "移動書庫",
    shortName: "書庫",
    icon: "📚",
    description: "戦術書と古文書を集め、ジョブ・スキル・熟練度の成長を促す。",
    passiveSummary: "ジョブEXP +0.25% / Lv",
    activeSummary: "ジョブEXP・スキルEXP・熟練度EXP +0.75% / Lv",
    passivePerLv: { jobExpPct: 0.25 },
    activePerLv: { jobExpPct: 0.75, skillExpBonusPct: 0.75, masteryExpBonusPct: 0.75 },
    materialProfile: "lore"
  },
  {
    id: "treasury",
    name: "秘宝鑑定室",
    shortName: "鑑定室",
    icon: "💎",
    description: "獲物の価値を見極め、獲得ゴールドと装備トレハン効率を底上げする。",
    passiveSummary: "獲得G +0.4% / Lv",
    activeSummary: "ドロップ +0.5% / レア度 +1% / 獲得G +0.75% / Lv",
    passivePerLv: { goldGainPct: 0.4 },
    activePerLv: { dropRatePct: 0.5, rarityUpPct: 1.0, goldGainPct: 0.75 },
    materialProfile: "treasure"
  },
  {
    id: "mobile_forge",
    name: "移動鍛冶炉",
    shortName: "鍛冶炉",
    icon: "⚒️",
    description: "車載の魔導炉で工房費用を抑え、オーバーチューンや練成の質を高める。",
    passiveSummary: "工房・練成費用 -0.25% / Lv",
    activeSummary: "OT破損軽減 +0.25% / 練成OP2枠 +0.5% / レア素材 +0.5% / Lv",
    passivePerLv: { smithDiscountPct: 0.25 },
    activePerLv: { overtuneBreakCutPct: 0.25, crestDoubleOpPct: 0.5, rareMaterialPct: 0.5 },
    materialProfile: "craft"
  },
  {
    id: "expedition_hq",
    name: "遠征指令所",
    shortName: "指令所",
    icon: "🧭",
    description: "隠し発見率や控えメンバーの遠征効率、迷宮準備を整える。",
    passiveSummary: "隠し発見・連鎖継続 +0.2% / Lv",
    activeSummary: "遠征短縮 -0.75% / 遠征報酬 +1% / Lv（Lv.10で迷宮薬+1、Lv.20で+2、Lv.25で+3）",
    passivePerLv: { hiddenSpotRatePct: 0.2, chainContinuePct: 0.2 },
    activePerLv: { expeditionTimeCutPct: 0.75, expeditionRewardPct: 1.0 },
    dungeonPotionMilestones: [
      { level: 10, bonus: 1 },
      { level: 20, bonus: 2 },
      { level: 25, bonus: 3 }
    ],
    materialProfile: "scout"
  },
  {
    id: "chrono_engine",
    name: "時空歯車機関",
    shortName: "歯車機関",
    icon: "⚡",
    description: "探索のテンポを短縮し、稼働時は戦闘開幕のCTも引き上げる。",
    passiveSummary: "行動間隔 -5ms / Lv",
    activeSummary: "行動間隔 -12.5ms / 開幕CT +0.75 / Lv",
    passivePerLv: { tickReductionMs: 5 },
    activePerLv: { tickReductionMs: 12.5, initCtPct: 0.75 },
    materialProfile: "engine"
  },
  {
    id: "guard_hull",
    name: "旅団護衛陣",
    shortName: "護衛陣",
    icon: "🛡️",
    description: "車体装甲と結界でパーティ全体の耐久力と立て直しを支える。",
    passiveSummary: "異常耐性 +0.25% / Lv",
    activeSummary: "被ダメ軽減 +0.4% / 回復力 +0.6% / 敗戦EXP +1% / Lv",
    passivePerLv: { statusResistPct: 0.25 },
    activePerLv: { dmgCutPct: 0.4, healPowerPct: 0.6, defeatExpPct: 1.0 },
    materialProfile: "guard"
  }
];

const FACILITY_GOLD_COSTS = {
  1: 600,
  2: 1500,
  3: 3200,
  4: 7000,
  5: 15000,
  6: 30000,
  7: 55000,
  8: 95000,
  9: 145000,
  10: 200000,
  11: 280000,
  12: 360000,
  13: 460000,
  14: 580000,
  15: 720000,
  16: 880000,
  17: 1060000,
  18: 1260000,
  19: 1500000,
  20: 1800000,
  21: 2100000,
  22: 2450000,
  23: 2900000,
  24: 3400000,
  25: 4000000
};

const FACILITY_ENEMY_MAT_COUNTS = {
  1: 12,
  2: 18,
  3: 24,
  4: 34,
  5: 42,
  6: 52,
  7: 64,
  8: 78,
  9: 94,
  10: 110,
  11: 140,
  12: 180,
  13: 220,
  14: 260,
  15: 320,
  16: 380,
  17: 440,
  18: 500,
  19: 560,
  20: 640,
  21: 720,
  22: 800,
  23: 890,
  24: 980,
  25: 1100
};

const FACILITY_SPECIALTY_MAT_COUNTS = {
  1: 6,
  2: 10,
  3: 10,
  4: 18,
  5: 20,
  6: 22,
  7: 32,
  8: 28,
  9: 42,
  10: 55,
  11: 80,
  12: 105,
  13: 130,
  14: 160,
  15: 195,
  16: 230,
  17: 265,
  18: 300,
  19: 340,
  20: 390,
  21: 440,
  22: 490,
  23: 545,
  24: 600,
  25: 680
};

const FACILITY_ROUTE_MAT_COUNTS = {
  11: 40,
  12: 55,
  13: 75,
  14: 95,
  15: 120,
  16: 150,
  17: 180,
  18: 215,
  19: 250,
  20: 300,
  21: 360,
  22: 420,
  23: 490,
  24: 560,
  25: 650
};

const FACILITY_DG_MILESTONE_COUNTS = {
  11: 2,
  15: 4,
  20: 6,
  25: 10
};

/**
 * 設備の次レベル強化に必要なコスト（超ロングラン仕様：Lv.1〜10通常帯 / Lv.11〜25限界突破帯）を返す
 * @param {string} facilityId
 * @param {number} nextLevel
 * @returns {{ gold: number, materials: Array<{ id: string, count: number }>, isLimitBreak: boolean, isMilestone: boolean }}
 */
export function getFacilityUpgradeCost(facilityId, nextLevel) {
  const lv = Math.max(1, Math.min(CARAVAN_FACILITY_MAX_LEVEL, Math.floor(Number(nextLevel) || 1)));
  const def = getCaravanFacilityById(facilityId);
  const gold = FACILITY_GOLD_COSTS[lv] || 4000000;
  const profile = def?.materialProfile || "food";

  // 段階に応じた特産品（Lv.11以降は自動周回で溜まる各国特産品を再度要求）
  let specialtyId = "mat_ancient_shard";
  if (lv <= 2) {
    specialtyId = "mat_ancient_shard";
  } else if (lv <= 4) {
    specialtyId = "mat_beluga_pearl";
  } else if (lv === 5) {
    specialtyId = "mat_precision_gear";
  } else if (lv <= 7) {
    specialtyId = "mat_desert_spice";
  } else if (lv <= 9) {
    specialtyId = "mat_eternal_ice";
  } else if (lv === 10) {
    specialtyId = "mat_astral_crystal";
  } else if (lv <= 14) {
    specialtyId = ["food", "treasure", "scout"].includes(profile)
      ? "mat_desert_spice"
      : "mat_precision_gear";
  } else if (lv <= 19) {
    specialtyId = "mat_eternal_ice";
  } else {
    specialtyId = "mat_astral_crystal";
  }
  const specialtyCount = FACILITY_SPECIALTY_MAT_COUNTS[lv] || 680;

  // 設備プロファイル別の通常敵素材（Lvに応じて上位地域へ推移し、終盤は各国の素材を分散要求）
  const enemyMatByTier = {
    food: ["mat_slime_gel", "mat_beluga_scale", "mat_sun_amber", "mat_dragon_scale", "mat_sun_amber"],
    lore: ["mat_wind_feather", "mat_beluga_scale", "mat_steam_core", "mat_dragon_scale", "mat_steam_core"],
    treasure: ["mat_wind_feather", "mat_beluga_scale", "mat_sun_amber", "mat_dragon_scale", "mat_dragon_scale"],
    craft: ["mat_slime_gel", "mat_steam_core", "mat_sun_amber", "mat_dragon_scale", "mat_steam_core"],
    scout: ["mat_wind_feather", "mat_beluga_scale", "mat_sun_amber", "mat_dragon_scale", "mat_beluga_scale"],
    engine: ["mat_slime_gel", "mat_steam_core", "mat_steam_core", "mat_dragon_scale", "mat_steam_core"],
    guard: ["mat_slime_gel", "mat_beluga_scale", "mat_steam_core", "mat_dragon_scale", "mat_dragon_scale"]
  };
  const tierIdx = lv <= 2 ? 0 : lv <= 4 ? 1 : lv <= 7 ? 2 : lv <= 14 ? 3 : 4;
  const enemyMatPool = enemyMatByTier[profile] || enemyMatByTier.food;
  const enemyMatId = enemyMatPool[tierIdx];
  const enemyMatCount = FACILITY_ENEMY_MAT_COUNTS[lv] || 1100;

  const matMap = new Map();
  const addMat = (id, count) => {
    if (!id || count <= 0) return;
    matMap.set(id, (matMap.get(id) || 0) + count);
  };

  addMat(enemyMatId, enemyMatCount);
  addMat(specialtyId, specialtyCount);

  // 限界突破帯（Lv.11〜25）は毎レベル特別航路素材（自動周回産）を要求
  const isLimitBreak = lv > CARAVAN_FACILITY_NORMAL_MAX_LEVEL;
  if (isLimitBreak) {
    const routeMatId =
      lv <= 14
        ? "mat_route_gold_ingot"
        : lv <= 19
          ? "mat_route_steam_core"
          : "mat_route_astral_dust";
    addMat(routeMatId, FACILITY_ROUTE_MAT_COUNTS[lv] || 650);
  }

  // 節目レベル（Lv.11/15/20/25）のみ手動ダンジョン限定の迷宮素材を少量要求
  const dgCount = FACILITY_DG_MILESTONE_COUNTS[lv] || 0;
  if (dgCount > 0) {
    const dgMatByProfile = {
      food: ["mat_dg_arcadia_mithril", "mat_dg_zahar_gold_sand", "mat_dg_nornheim_heart", "mat_dg_aeterna_ether"],
      lore: ["mat_dg_beluga_coral", "mat_dg_gearheim_alloy", "mat_dg_nornheim_heart", "mat_dg_aeterna_ether"],
      treasure: ["mat_dg_beluga_coral", "mat_dg_zahar_gold_sand", "mat_dg_nornheim_heart", "mat_dg_aeterna_ether"],
      craft: ["mat_dg_gearheim_alloy", "mat_dg_zahar_gold_sand", "mat_dg_nornheim_heart", "mat_dg_aeterna_ether"],
      scout: ["mat_dg_arcadia_mithril", "mat_dg_beluga_coral", "mat_dg_zahar_gold_sand", "mat_dg_aeterna_ether"],
      engine: ["mat_dg_gearheim_alloy", "mat_dg_zahar_gold_sand", "mat_dg_nornheim_heart", "mat_dg_aeterna_ether"],
      guard: ["mat_dg_arcadia_mithril", "mat_dg_gearheim_alloy", "mat_dg_nornheim_heart", "mat_dg_aeterna_ether"]
    };
    const milestoneIdx = CARAVAN_FACILITY_LIMIT_BREAK_MILESTONES.indexOf(lv);
    const dgPool = dgMatByProfile[profile] || dgMatByProfile.food;
    const dgMatId = dgPool[milestoneIdx] || "mat_dg_aeterna_ether";
    addMat(dgMatId, dgCount);
  }

  const materials = Array.from(matMap.entries()).map(([id, count]) => ({ id, count }));
  return {
    gold,
    materials,
    isLimitBreak,
    isMilestone: CARAVAN_FACILITY_LIMIT_BREAK_MILESTONES.includes(lv)
  };
}

/**
 * キャラバン特別航路（全6スポット：自動周回3＋手動ダンジョン3）
 * 第1段階は既存強敵ベース＋targetLevelスケーリング＋特化報酬倍率
 */
export const CARAVAN_SPECIAL_SPOTS = [
  {
    id: "caravan_r2_gold_road",
    name: "黄金交易の古街道",
    type: "field",
    is_caravan_route: true,
    supports_depth: true,
    required_caravan_rank: 2,
    loot_region_id: "zahar",
    unlocked_by_default: false,
    recommended_lv: 35,
    rarity_bonus_pct: 90,
    route_tag: "G・黄金素材",
    reward_bonuses: { goldMult: 1.45, rareMaterialPct: 18 },
    description:
      "鉄装の旅団馬車で開ける交易特化ルート。獲得G×1.45・レア素材+18%・深度0〜5対応（推奨Lv.35）。",
    enemy_pool: [
      { enemy_id: "route_gold_bandit", weight: 28 },
      { enemy_id: "route_caravan_mimic", weight: 24 },
      { enemy_id: "route_gilded_hound", weight: 26 },
      { enemy_id: "route_dune_alchemist", weight: 22 }
    ],
    rare_enemy_ids: ["rare_route_gold_beetle"],
    rare_enemy_chance: 0.08
  },
  {
    id: "caravan_r2_ruin_dungeon",
    name: "忘れられた隊商の遺跡",
    type: "hidden_dungeon",
    is_caravan_route: true,
    supports_depth: true,
    required_caravan_rank: 2,
    loot_region_id: "zahar",
    unlocked_by_default: false,
    steps: 5,
    recommended_lv: 38,
    rarity_bonus_pct: 140,
    route_tag: "G・黄金ボス",
    reward_bonuses: { goldMult: 1.5, rareMaterialPct: 20 },
    description:
      "黄金騎兵王エルドラドスが君臨する遺跡。獲得G×1.50・深度0〜5対応（全5層・推奨Lv.38）。",
    enemy_pool: [
      { enemy_id: "route_gold_bandit", weight: 25 },
      { enemy_id: "route_caravan_mimic", weight: 25 },
      { enemy_id: "route_gilded_hound", weight: 25 },
      { enemy_id: "route_dune_alchemist", weight: 25 }
    ],
    boss_id: "boss_route_eldorados",
    boss_escorts: ["escort_eldorados_guard"],
    first_clear_reward: {
      crest_id: "crest_route_gold_caravan",
      gold: 6000,
      message: "初踏破ボーナス！ギミック紋章『黄金隊商の星紋』と 6,000 G を獲得した！"
    }
  },
  {
    id: "caravan_r3_storm_canyon",
    name: "雷嵐の境界峡谷",
    type: "field",
    is_caravan_route: true,
    supports_depth: true,
    required_caravan_rank: 3,
    loot_region_id: "nornheim",
    unlocked_by_default: false,
    recommended_lv: 60,
    rarity_bonus_pct: 170,
    route_tag: "EXP・蒸気素材",
    reward_bonuses: { expMult: 1.35, jobExpMult: 1.25, masteryExpExtra: 1 },
    description:
      "魔導蒸気キャラバンで踏破できる育成特化ルート。EXP×1.35・ジョブEXP×1.25・深度0〜5対応（推奨Lv.60）。",
    enemy_pool: [
      { enemy_id: "route_storm_automaton", weight: 28 },
      { enemy_id: "route_steam_wyrm", weight: 25 },
      { enemy_id: "route_thunder_valkyrie", weight: 25 },
      { enemy_id: "route_slag_colossus", weight: 22 }
    ],
    rare_enemy_ids: ["rare_route_plasma_slime"],
    rare_enemy_chance: 0.08
  },
  {
    id: "caravan_r3_steam_abyss",
    name: "蒸気巨神の眠る大穴",
    type: "hidden_dungeon",
    is_caravan_route: true,
    supports_depth: true,
    required_caravan_rank: 3,
    loot_region_id: "nornheim",
    unlocked_by_default: false,
    steps: 6,
    recommended_lv: 64,
    rarity_bonus_pct: 230,
    route_tag: "EXP・蒸気ボス",
    reward_bonuses: { expMult: 1.4, jobExpMult: 1.3 },
    description:
      "超蒸気巨神バルカン・ギアが眠る大縦穴。EXP×1.40・深度0〜5対応（全6層・推奨Lv.64）。",
    enemy_pool: [
      { enemy_id: "route_storm_automaton", weight: 25 },
      { enemy_id: "route_steam_wyrm", weight: 25 },
      { enemy_id: "route_thunder_valkyrie", weight: 25 },
      { enemy_id: "route_slag_colossus", weight: 25 }
    ],
    boss_id: "boss_route_vulcan_gear",
    boss_escorts: ["escort_vulcan_drone"],
    first_clear_reward: {
      crest_id: "crest_route_steam_bastion",
      gold: 16000,
      message: "初踏破ボーナス！ギミック紋章『蒸気要塞の炉心紋』と 16,000 G を獲得した！"
    }
  },
  {
    id: "caravan_r4_star_sea",
    name: "星屑の雲海航路",
    type: "field",
    is_caravan_route: true,
    supports_depth: true,
    required_caravan_rank: 4,
    loot_region_id: "aeterna",
    unlocked_by_default: false,
    recommended_lv: 88,
    rarity_bonus_pct: 320,
    route_tag: "レア・星砂素材",
    reward_bonuses: { dropRatePct: 18, rarityUpPct: 120, goldMult: 1.25 },
    description:
      "星環の飛空艇だけが渡れる雲海。ドロップ+18%・レア度+120%・深度0〜5対応（推奨Lv.88）。",
    enemy_pool: [
      { enemy_id: "route_cloud_leviathan", weight: 26 },
      { enemy_id: "route_astral_corsair", weight: 26 },
      { enemy_id: "route_sky_archon", weight: 24 },
      { enemy_id: "route_nebula_serpent", weight: 24 }
    ],
    rare_enemy_ids: ["rare_route_star_phoenix"],
    rare_enemy_chance: 0.1
  },
  {
    id: "caravan_r4_sky_sanctuary",
    name: "天蓋の浮遊神殿",
    type: "hidden_dungeon",
    is_caravan_route: true,
    supports_depth: true,
    required_caravan_rank: 4,
    loot_region_id: "aeterna",
    unlocked_by_default: false,
    steps: 7,
    recommended_lv: 96,
    rarity_bonus_pct: 380,
    route_tag: "飛空艇エンドボス",
    reward_bonuses: { dropRatePct: 25, rarityUpPct: 160, expMult: 1.3 },
    description:
      "天蓋星神ウラノスが君臨する超強敵神殿。ドロップ+25%・深度0〜5対応（全7層・推奨Lv.96）。",
    enemy_pool: [
      { enemy_id: "route_cloud_leviathan", weight: 25 },
      { enemy_id: "route_astral_corsair", weight: 25 },
      { enemy_id: "route_sky_archon", weight: 25 },
      { enemy_id: "route_nebula_serpent", weight: 25 }
    ],
    boss_id: "boss_route_uranus",
    boss_escorts: ["escort_uranus_seraph"],
    first_clear_reward: {
      crest_id: "crest_route_sky_sovereign",
      gold: 45000,
      message: "飛空艇制覇！ギミック紋章『天蓋星神の覇紋』と 45,000 G を獲得した！"
    }
  }
];

export const CARAVAN_ROUTE_REGION = {
  id: "caravan_routes",
  name: "キャラバン特別航路",
  town_name: "旅団特別航路",
  is_caravan_region: true,
  description:
    "旅団ランク（馬車の進化）に応じて開かれる特殊ルート。高倍率の特化周回や強敵ダンジョンが待ち受ける。",
  spots: CARAVAN_SPECIAL_SPOTS
};

/**
 * 旅団ランク定義を取得する
 * @param {number} rank
 * @returns {object}
 */
export function getCaravanRankDef(rank) {
  const r = Math.max(1, Math.min(CARAVAN_RANKS.length, Math.floor(Number(rank) || 1)));
  return CARAVAN_RANKS.find((d) => d.rank === r) || CARAVAN_RANKS[0];
}

/**
 * キャラバン設備定義をIDから取得する
 * @param {string} facilityId
 * @returns {object|undefined}
 */
export function getCaravanFacilityById(facilityId) {
  return CARAVAN_FACILITIES.find((f) => f.id === facilityId);
}

/**
 * キャラバン特別航路スポット定義をIDから取得する
 * @param {string} spotId
 * @returns {object|undefined}
 */
export function getCaravanSpotById(spotId) {
  return CARAVAN_SPECIAL_SPOTS.find((s) => s.id === spotId);
}
