/**
 * キャラバン拠点強化（旅団ランク4段階・全7設備・特別航路6スポット）マスターデータ
 */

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
      gold: 3500,
      materials: [
        { id: "mat_ancient_shard", count: 4 },
        { id: "mat_beluga_pearl", count: 4 },
        { id: "mat_beluga_scale", count: 8 }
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
      gold: 18000,
      materials: [
        { id: "mat_precision_gear", count: 8 },
        { id: "mat_desert_spice", count: 8 },
        { id: "mat_steam_core", count: 14 },
        { id: "mat_sun_amber", count: 12 }
      ]
    }
  },
  {
    rank: 4,
    name: "星環の飛空艇",
    icon: "🛸",
    activeSlots: 4,
    maxFacilityLevel: 10,
    description: "エテルナの星辰魔導を宿した伝説の飛空艇。雲海と天空神殿への航路が開かれる。",
    unlockSummary:
      "稼働スロット 3→4枠 / 設備上限 Lv.10 / 特別航路③『星屑の雲海航路』『天蓋の浮遊神殿』解放",
    requirements: {
      requiredClearedSpotId: "aeterna_throne",
      requiredClearedSpotLabel: "エテルナ『星環の玉座』踏破",
      townRankCount: { minRank: 7, count: 3 },
      gold: 80000,
      materials: [
        { id: "mat_eternal_ice", count: 12 },
        { id: "mat_astral_crystal", count: 14 },
        { id: "mat_dragon_scale", count: 18 },
        { id: "mat_dg_aeterna_ether", count: 3 }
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
    passiveSummary: "EXP +0.5% / Lv",
    activeSummary: "EXP +1.5% / 連戦回復 +1% / Lv",
    passivePerLv: { expGainPct: 0.5 },
    activePerLv: { expGainPct: 1.5, postBattleHealPct: 1.0 },
    materialProfile: "food"
  },
  {
    id: "library",
    name: "移動書庫",
    shortName: "書庫",
    icon: "📚",
    description: "戦術書と古文書を集め、ジョブ・スキル・熟練度の成長を促す。",
    passiveSummary: "ジョブEXP +0.5% / Lv",
    activeSummary: "ジョブEXP・スキルEXP・熟練度EXP +1.5% / Lv",
    passivePerLv: { jobExpPct: 0.5 },
    activePerLv: { jobExpPct: 1.5, skillExpBonusPct: 1.5, masteryExpBonusPct: 1.5 },
    materialProfile: "lore"
  },
  {
    id: "treasury",
    name: "秘宝鑑定室",
    shortName: "鑑定室",
    icon: "💎",
    description: "獲物の価値を見極め、獲得ゴールドと装備トレハン効率を底上げする。",
    passiveSummary: "獲得G +0.8% / Lv",
    activeSummary: "ドロップ +1% / レア度 +2% / 獲得G +1.5% / Lv",
    passivePerLv: { goldGainPct: 0.8 },
    activePerLv: { dropRatePct: 1.0, rarityUpPct: 2.0, goldGainPct: 1.5 },
    materialProfile: "treasure"
  },
  {
    id: "mobile_forge",
    name: "移動鍛冶炉",
    shortName: "鍛冶炉",
    icon: "⚒️",
    description: "車載の魔導炉で工房費用を抑え、オーバーチューンや練成の質を高める。",
    passiveSummary: "工房・練成費用 -0.5% / Lv",
    activeSummary: "OT破損軽減 +0.5% / 練成OP2枠 +1% / レア素材 +1% / Lv",
    passivePerLv: { smithDiscountPct: 0.5 },
    activePerLv: { overtuneBreakCutPct: 0.5, crestDoubleOpPct: 1.0, rareMaterialPct: 1.0 },
    materialProfile: "craft"
  },
  {
    id: "expedition_hq",
    name: "遠征指令所",
    shortName: "指令所",
    icon: "🧭",
    description: "隠し発見率や控えメンバーの遠征効率、迷宮準備を整える。",
    passiveSummary: "隠し発見・連鎖継続 +0.4% / Lv",
    activeSummary: "遠征短縮 -1.5% / 遠征報酬 +2% / Lv（Lv.5で迷宮薬+1、Lv.10で+2）",
    passivePerLv: { hiddenSpotRatePct: 0.4, chainContinuePct: 0.4 },
    activePerLv: { expeditionTimeCutPct: 1.5, expeditionRewardPct: 2.0 },
    dungeonPotionMilestones: [
      { level: 5, bonus: 1 },
      { level: 10, bonus: 2 }
    ],
    materialProfile: "scout"
  },
  {
    id: "chrono_engine",
    name: "時空歯車機関",
    shortName: "歯車機関",
    icon: "⚡",
    description: "探索のテンポを短縮し、稼働時は戦闘開幕のCTも引き上げる。",
    passiveSummary: "行動間隔 -10ms / Lv",
    activeSummary: "行動間隔 -25ms / 開幕CT +1.5 / Lv",
    passivePerLv: { tickReductionMs: 10 },
    activePerLv: { tickReductionMs: 25, initCtPct: 1.5 },
    materialProfile: "engine"
  },
  {
    id: "guard_hull",
    name: "旅団護衛陣",
    shortName: "護衛陣",
    icon: "🛡️",
    description: "車体装甲と結界でパーティ全体の耐久力と立て直しを支える。",
    passiveSummary: "異常耐性 +0.5% / Lv",
    activeSummary: "被ダメ軽減 +0.8% / 回復力 +1.2% / 敗戦EXP +2% / Lv",
    passivePerLv: { statusResistPct: 0.5 },
    activePerLv: { dmgCutPct: 0.8, healPowerPct: 1.2, defeatExpPct: 2.0 },
    materialProfile: "guard"
  }
];

const FACILITY_GOLD_COSTS = {
  1: 300,
  2: 700,
  3: 1400,
  4: 2800,
  5: 5200,
  6: 9500,
  7: 16000,
  8: 28000,
  9: 45000,
  10: 70000
};

/**
 * 設備の次レベル強化に必要なコスト（ゴールド＋敵素材1種＋各国特産品1種）を返す
 * @param {string} facilityId
 * @param {number} nextLevel
 * @returns {{ gold: number, materials: Array<{ id: string, count: number }> }}
 */
export function getFacilityUpgradeCost(facilityId, nextLevel) {
  const lv = Math.max(1, Math.min(10, Math.floor(Number(nextLevel) || 1)));
  const def = getCaravanFacilityById(facilityId);
  const gold = FACILITY_GOLD_COSTS[lv] || 70000;
  const profile = def?.materialProfile || "food";

  // 段階に応じた特産品（Lv1〜2アルカディア / Lv3〜4ベルーガ / Lv5ギアヘイム / Lv6〜7ザハール / Lv8〜9ノルンヘイム / Lv10エテルナ）
  let specialtyId = "mat_ancient_shard";
  let specialtyCount = 2;
  if (lv === 2) {
    specialtyId = "mat_ancient_shard";
    specialtyCount = 3;
  } else if (lv === 3) {
    specialtyId = "mat_beluga_pearl";
    specialtyCount = 2;
  } else if (lv === 4) {
    specialtyId = "mat_beluga_pearl";
    specialtyCount = 4;
  } else if (lv === 5) {
    specialtyId = "mat_precision_gear";
    specialtyCount = 4;
  } else if (lv === 6) {
    specialtyId = "mat_desert_spice";
    specialtyCount = 4;
  } else if (lv === 7) {
    specialtyId = "mat_desert_spice";
    specialtyCount = 6;
  } else if (lv === 8) {
    specialtyId = "mat_eternal_ice";
    specialtyCount = 5;
  } else if (lv === 9) {
    specialtyId = "mat_eternal_ice";
    specialtyCount = 8;
  } else if (lv >= 10) {
    specialtyId = "mat_astral_crystal";
    specialtyCount = 10;
  }

  // 設備プロファイル別の敵素材（lvに応じて上位地域へ推移）
  const enemyMatByTier = {
    food: ["mat_slime_gel", "mat_beluga_scale", "mat_sun_amber", "mat_dragon_scale"],
    lore: ["mat_wind_feather", "mat_beluga_scale", "mat_steam_core", "mat_dragon_scale"],
    treasure: ["mat_wind_feather", "mat_beluga_scale", "mat_sun_amber", "mat_dragon_scale"],
    craft: ["mat_slime_gel", "mat_steam_core", "mat_sun_amber", "mat_dragon_scale"],
    scout: ["mat_wind_feather", "mat_beluga_scale", "mat_sun_amber", "mat_dragon_scale"],
    engine: ["mat_slime_gel", "mat_steam_core", "mat_steam_core", "mat_dragon_scale"],
    guard: ["mat_slime_gel", "mat_beluga_scale", "mat_steam_core", "mat_dragon_scale"]
  };
  const tierIdx = lv <= 2 ? 0 : lv <= 4 ? 1 : lv <= 7 ? 2 : 3;
  const enemyMatPool = enemyMatByTier[profile] || enemyMatByTier.food;
  const enemyMatId = enemyMatPool[tierIdx];
  const enemyMatCount =
    lv <= 2 ? 3 + lv : lv <= 4 ? 4 + (lv - 2) * 2 : lv <= 7 ? 6 + (lv - 4) * 2 : 10 + (lv - 7) * 3;

  const materials = [];
  if (enemyMatId === specialtyId) {
    materials.push({ id: enemyMatId, count: enemyMatCount + specialtyCount });
  } else {
    materials.push({ id: enemyMatId, count: enemyMatCount });
    materials.push({ id: specialtyId, count: specialtyCount });
  }

  return { gold, materials };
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
