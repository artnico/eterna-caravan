/**
 * 鍛冶・魔導工房（通常強化+1〜+10／オーバーチューン+11〜上限なし／リフォージ／欠片刻印）、ご当地クラフト、交易所・ご当地ショップのマスターデータ
 */

export const REGION_ORDER = [
  "arcadia",
  "beluga",
  "gearheim",
  "zahar",
  "nornheim",
  "aeterna"
];

/**
 * 街ランク（地域貢献度：最大Lv.10）の成長＆発展ボーナス設定
 * Lv.1〜5：機能解放・ユニークNPC依頼フェーズ
 * Lv.6〜10：やりこみ用の微量共通ボーナスフェーズ
 * Lv.7（エテルナはLv.8）以上：各国『秘境』の超低確率発見条件を解放
 */
export const TOWN_RANK_CONFIG = {
  maxRank: 10,
  featureUnlockMaxRank: 5,
  bonusStartRank: 6,
  perRankBonusFromLv6: {
    goldGainPct: 3,      // Lv.6〜10: +3%/Lv（最大+15%）
    expGainPct: 2,       // Lv.6〜10: +2%/Lv（最大+10%）
    dropRatePct: 2,      // Lv.6〜10: +2%/Lv（最大+10%）
    rarityUpPct: 5,      // Lv.6〜10: +5%/Lv（最大+25%）
    smithDiscountPct: 2  // Lv.6〜10: -2%/Lv（最大-10%）
  },
  milestoneHints: {
    1: "ギルド・鍛冶・初期クラフト＆ショップ解放",
    2: "中級クラフト＆ショップ・街Lv.2ユニークNPC依頼解放",
    3: "上級クラフト＆ショップ・街Lv.3ユニークNPC依頼解放",
    4: "上位ショップ（銘の欠片袋・特注サブ武器）・街Lv.4ユニークNPC依頼解放",
    5: "街Lv.5達成記念（星護の保護石×1）・Lv.5ショップ＆ユニークNPC依頼解放",
    6: "やりこみ発展ボーナス開始（獲得G/EXP/ドロップ/レア度/工房割引が微量加算）",
    7: "各国『秘境』の超低確率発見条件を解放（エテルナはLv.8）",
    10: "街ランク極致（やりこみ共通ボーナス最大）"
  }
};

/**
 * 街へのゴールド発展投資プラン定義
 */
export const TOWN_INVEST_GOLD_TIERS = [
  { id: "small", label: "小口寄付", goldCost: 2000, contribGain: 25 },
  { id: "medium", label: "中口投資", goldCost: 10000, contribGain: 120 },
  { id: "large", label: "大口出資", goldCost: 50000, contribGain: 600 }
];

/**
 * 街への素材寄付による地域貢献度設定
 */
export const TOWN_DONATE_MATERIAL_CONFIG = {
  normalContrib: 4,
  specialtyContrib: 8,
  dungeonContrib: 35,
  localRegionMult: 1.5
};

/**
 * 街ランク最大（Lv.10）到達後の無限素材寄付マイルストーン設定
 */
export const TOWN_DONATE_OVERFLOW_CONFIG = {
  stepContrib: 1000,
  shardsPerMilestone: 3,
  protectStoneEvery: 3
};

/**
 * 装備強化（+1〜+10 安全強化 / +11〜 上限なしオーバーチューン）のルール設定
 */
export const ENHANCE_CONFIG = {
  safeMaxLevel: 10,
  maxLevel: null, // 上限なし
  safeStatPctPerLevel: 0.06,
  overtuneStatPctPerLevel: 0.1,
  flatBonusPerLevel: {
    HP: 2.0,
    MP: 1.0,
    ATK: 0.6,
    DEF: 0.6,
    MATK: 0.6,
    MDEF: 0.6,
    SPD: 0.35,
    TEC: 0.35,
    LUK: 0.35
  },
  overtuneFlatMult: 1.6,
  rarityCostMult: {
    common: 0.85,
    magic: 1.0,
    rare: 1.3,
    epic: 1.7,
    legendary: 2.2
  },
  overtuneBaseBreakPct: 10,
  overtuneBreakStepPct: 5,
  overtuneMaxBreakPct: 90,
  protectMaterialId: "mat_protect_stone"
};

/**
 * アフィックス欠片刻印（付け替え）のコスト設定
 */
export const SHARD_IMPRINT_CONFIG = {
  requiredShards: 3,
  enhanceLevelPenalty: 3,
  goldByRarity: {
    common: 120,
    magic: 220,
    rare: 400,
    epic: 700,
    legendary: 1200
  }
};

/**
 * リフォージ（OP再抽選・数値再研磨）のコスト設定
 */
export const REFORGE_CONFIG = {
  fullGoldByRarity: {
    common: 50,
    magic: 70,
    rare: 150,
    epic: 300,
    legendary: 550
  },
  polishGoldByRarity: {
    common: 40,
    magic: 80,
    rare: 160,
    epic: 320,
    legendary: 600
  },
  materialCount: 1
};

/**
 * ご当地クラフトレシピ（全6エリア・計19種）
 */
export const CRAFT_RECIPES = [
  // === 1. アルカディア王国 ===
  {
    id: "recipe_arcadia_vow",
    regionId: "arcadia",
    name: "王都騎士の誓剣",
    description: "反撃率と獲得EXP UPを備えた王都クラフト限定の騎士剣（レア以上確定）。",
    requiredTownRank: 1,
    outputType: "equipment",
    baseItemId: "sword_arcadia_vow",
    rarity: "rare",
    goldCost: 140,
    materials: [
      { materialId: "mat_slime_gel", count: 5 },
      { materialId: "mat_ancient_shard", count: 4 }
    ]
  },
  {
    id: "recipe_arcadia_cloak",
    regionId: "arcadia",
    name: "緑風の旅マント",
    description: "開幕CT加速と風属性与ダメUPを宿す軽装マント（レア確定）。",
    requiredTownRank: 2,
    outputType: "equipment",
    baseItemId: "armor_arcadia_cloak",
    rarity: "rare",
    goldCost: 220,
    materials: [
      { materialId: "mat_wind_feather", count: 5 },
      { materialId: "mat_ancient_shard", count: 4 }
    ]
  },
  {
    id: "recipe_arcadia_wind_crest",
    regionId: "arcadia",
    name: "緑風の紋章（練成）",
    description: "風属性スキル『緑風の旋風』を宿すクレストを工房で練成する。",
    requiredTownRank: 3,
    outputType: "equipment",
    baseItemId: "crest_green_wind",
    rarity: "rare",
    goldCost: 420,
    materials: [
      { materialId: "mat_wind_feather", count: 9 },
      { materialId: "mat_ancient_shard", count: 7 }
    ]
  },

  // === 2. 群島連合ベルーガ ===
  {
    id: "recipe_beluga_corsair",
    regionId: "beluga",
    name: "海賊王の連撃曲刀",
    description: "追撃発生率と獲得G UPを備えたベルーガ限定の連撃剣（レア確定）。",
    requiredTownRank: 1,
    outputType: "equipment",
    baseItemId: "sword_beluga_corsair",
    rarity: "rare",
    goldCost: 340,
    materials: [
      { materialId: "mat_beluga_scale", count: 5 },
      { materialId: "mat_beluga_pearl", count: 4 }
    ]
  },
  {
    id: "recipe_beluga_pearl_amulet",
    regionId: "beluga",
    name: "真珠の航海護符",
    description: "ドロップ率とレア度UPを高めるトレハン特化の航海護符（エピック確定）。",
    requiredTownRank: 2,
    outputType: "equipment",
    baseItemId: "amulet_beluga_pearl",
    rarity: "epic",
    goldCost: 560,
    materials: [
      { materialId: "mat_beluga_pearl", count: 7 },
      { materialId: "mat_wind_feather", count: 5 }
    ]
  },
  {
    id: "recipe_beluga_tide_crest",
    regionId: "beluga",
    name: "潮騒の紋章（練成）",
    description: "水技『タイダルサージ』と雷強化・追撃を付与する海洋クレストを練成する。",
    requiredTownRank: 3,
    outputType: "equipment",
    baseItemId: "crest_beluga_tide",
    rarity: "rare",
    goldCost: 680,
    materials: [
      { materialId: "mat_beluga_scale", count: 9 },
      { materialId: "mat_beluga_pearl", count: 7 }
    ]
  },

  // === 3. 機工都市ギアヘイム ===
  {
    id: "recipe_gear_piledriver",
    regionId: "gearheim",
    name: "蒸気駆動パイルバンカー",
    description: "防御貫通とボス特効を併せ持つ機工都市限定の貫通槍（レア確定）。",
    requiredTownRank: 1,
    outputType: "equipment",
    baseItemId: "spear_gear_piledriver",
    rarity: "rare",
    goldCost: 620,
    materials: [
      { materialId: "mat_precision_gear", count: 5 },
      { materialId: "mat_steam_core", count: 4 }
    ]
  },
  {
    id: "recipe_gear_monocle",
    regionId: "gearheim",
    name: "魔導回路の精密眼鏡",
    description: "MP消費軽減と連携ダメ強化を付与する精密頭部装備（エピック確定）。",
    requiredTownRank: 2,
    outputType: "equipment",
    baseItemId: "head_gear_monocle",
    rarity: "epic",
    goldCost: 920,
    materials: [
      { materialId: "mat_precision_gear", count: 7 },
      { materialId: "mat_steam_core", count: 5 }
    ]
  },
  {
    id: "recipe_gear_railgun",
    regionId: "gearheim",
    name: "高圧電磁レールガン（特注）",
    description: "超伝導コイルを組み上げたエピック仕様の最強クラス魔導銃。",
    requiredTownRank: 3,
    outputType: "equipment",
    baseItemId: "gun_railgun",
    rarity: "epic",
    goldCost: 1400,
    materials: [
      { materialId: "mat_precision_gear", count: 9 },
      { materialId: "mat_steam_core", count: 9 }
    ]
  },

  // === 4. 砂塵の皇国ザハール ===
  {
    id: "recipe_zahar_vampire",
    regionId: "zahar",
    name: "砂漠王の吸血曲刀",
    description: "吸血と火属性与ダメUPを宿すザハール限定の紅蓮曲刀（エピック確定）。",
    requiredTownRank: 1,
    outputType: "equipment",
    baseItemId: "sword_zahar_vampire",
    rarity: "epic",
    goldCost: 1100,
    materials: [
      { materialId: "mat_sun_amber", count: 5 },
      { materialId: "mat_desert_spice", count: 4 }
    ]
  },
  {
    id: "recipe_zahar_caravan_ring",
    regionId: "zahar",
    name: "黄金商隊の指輪",
    description: "獲得G UPと獲得EXP UPを同時に伸ばすキャラバン向けの秘宝指輪（エピック確定）。",
    requiredTownRank: 2,
    outputType: "equipment",
    baseItemId: "ring_zahar_caravan",
    rarity: "epic",
    goldCost: 1350,
    materials: [
      { materialId: "mat_desert_spice", count: 7 },
      { materialId: "mat_sun_amber", count: 5 }
    ]
  },
  {
    id: "recipe_zahar_solar_robe",
    regionId: "zahar",
    name: "太陽絹の法衣（特注）",
    description: "火・聖魔導を極限まで高めるザハール名産のレジェンダリー法衣。",
    requiredTownRank: 3,
    outputType: "equipment",
    baseItemId: "robe_solar_silk",
    rarity: "legendary",
    goldCost: 2200,
    materials: [
      { materialId: "mat_sun_amber", count: 9 },
      { materialId: "mat_desert_spice", count: 7 }
    ]
  },

  // === 5. 氷結領ノルンヘイム ===
  {
    id: "recipe_norn_aegis",
    regionId: "nornheim",
    name: "古氷竜の鉄壁大盾",
    description: "被ダメ軽減と行動時HP再生を付与するノルンヘイム限定の守護大盾（エピック確定）。",
    requiredTownRank: 1,
    outputType: "equipment",
    baseItemId: "shield_norn_aegis",
    rarity: "epic",
    goldCost: 1650,
    materials: [
      { materialId: "mat_dragon_scale", count: 7 },
      { materialId: "mat_eternal_ice", count: 4 }
    ]
  },
  {
    id: "recipe_norn_valkyrie",
    regionId: "nornheim",
    name: "白銀戦乙女の氷槍",
    description: "氷属性強化とボス特効を宿す氷結領最高峰の戦槍（エピック確定）。",
    requiredTownRank: 2,
    outputType: "equipment",
    baseItemId: "spear_norn_valkyrie",
    rarity: "epic",
    goldCost: 1950,
    materials: [
      { materialId: "mat_eternal_ice", count: 7 },
      { materialId: "mat_dragon_scale", count: 5 }
    ]
  },
  {
    id: "recipe_norn_valkyrie_crest",
    regionId: "nornheim",
    name: "氷戦乙女の紋章（練成）",
    description: "氷強化・追撃と複合槍技『聖槍閃』を宿す紋章を氷結領の秘術で練成する。",
    requiredTownRank: 3,
    outputType: "equipment",
    baseItemId: "crest_ice_valkyrie",
    rarity: "epic",
    goldCost: 2400,
    materials: [
      { materialId: "mat_eternal_ice", count: 9 },
      { materialId: "mat_dragon_scale", count: 9 }
    ]
  },
  {
    id: "recipe_spd_accelerator",
    regionId: "nornheim",
    name: "韋駄天の星紋時計（秘宝）",
    description: "設定画面のやりこみ機能「SPD連動の戦闘間隔加速」を常時解放する希少秘宝。",
    requiredTownRank: 4,
    outputType: "keyItem",
    keyItem: {
      id: "key_spd_accelerator",
      name: "韋駄天の星紋時計（SPD連動加速解放）"
    },
    goldCost: 2800,
    materials: [
      { materialId: "mat_eternal_ice", count: 5 },
      { materialId: "mat_precision_gear", count: 5 },
      { materialId: "mat_steam_core", count: 4 }
    ]
  },
  {
    id: "recipe_protect_stone",
    regionId: "nornheim",
    name: "星護の保護石（精製）",
    description: "オーバーチューン失敗時の装備破損を1回防ぐ保護結晶を精製する。",
    requiredTownRank: 3,
    outputType: "material",
    materialId: "mat_protect_stone",
    quantity: 1,
    goldCost: 900,
    materials: [
      { materialId: "mat_eternal_ice", count: 4 },
      { materialId: "mat_steam_core", count: 4 }
    ]
  },

  // === 6. 空中浮遊遺跡エテルナ ===
  {
    id: "recipe_aeterna_orb",
    regionId: "aeterna",
    name: "星辰の賢者宝珠",
    description: "行動時MP再生・MP消費軽減・連携ダメ強化を併せ持つ至高の副手宝珠（レジェンダリー確定）。",
    requiredTownRank: 1,
    outputType: "equipment",
    baseItemId: "grimoire_aeterna_orb",
    rarity: "legendary",
    goldCost: 3400,
    materials: [
      { materialId: "mat_astral_crystal", count: 7 },
      { materialId: "mat_sun_amber", count: 5 }
    ]
  },
  {
    id: "recipe_aeterna_robe",
    regionId: "aeterna",
    name: "天界の星環装束",
    description: "被ダメ軽減・状態異常耐性・レア度UPを極める究極の防具（レジェンダリー確定）。",
    requiredTownRank: 2,
    outputType: "equipment",
    baseItemId: "armor_aeterna_robe",
    rarity: "legendary",
    goldCost: 3800,
    materials: [
      { materialId: "mat_astral_crystal", count: 9 },
      { materialId: "mat_dragon_scale", count: 7 }
    ]
  },
  {
    id: "recipe_aeterna_star_sword",
    regionId: "aeterna",
    name: "星屑の聖剣（星鍛）",
    description: "星辰結晶と古竜鱗を用いてレジェンダリー仕様の星屑の聖剣を鍛え上げる。",
    requiredTownRank: 3,
    outputType: "equipment",
    baseItemId: "sword_astral_star",
    rarity: "legendary",
    goldCost: 4200,
    materials: [
      { materialId: "mat_astral_crystal", count: 10 },
      { materialId: "mat_dragon_scale", count: 7 },
      { materialId: "mat_steam_core", count: 5 }
    ]
  },

  // === 手動ダンジョン限定レア素材クラフトレシピ（各国1種・計6種） ===
  {
    id: "recipe_dg_arcadia_blade",
    regionId: "arcadia",
    name: "白銀の試練剣（迷宮鍛造）",
    description: "ダンジョン限定素材『古王国の白銀鉱』から鍛える無属性の試練剣（レア確定・防御貫通＆会心）。",
    requiredTownRank: 2,
    outputType: "equipment",
    baseItemId: "craft_dg_silver_blade",
    rarity: "rare",
    goldCost: 320,
    materials: [
      { materialId: "mat_dg_arcadia_mithril", count: 2 },
      { materialId: "mat_ancient_shard", count: 4 }
    ]
  },
  {
    id: "recipe_dg_beluga_ring",
    regionId: "beluga",
    name: "紅珊瑚の深海指輪（迷宮細工）",
    description: "ダンジョン限定素材『深海竜の紅珊瑚』で作るトレハン特化指輪（レア確定）。",
    requiredTownRank: 2,
    outputType: "equipment",
    baseItemId: "craft_dg_coral_ring",
    rarity: "rare",
    goldCost: 620,
    materials: [
      { materialId: "mat_dg_beluga_coral", count: 2 },
      { materialId: "mat_beluga_pearl", count: 4 }
    ]
  },
  {
    id: "recipe_dg_gearheim_stone",
    regionId: "gearheim",
    name: "星護の保護石（合金精製）",
    description: "ダンジョン限定素材『秘伝オリハルコン歯車』を用いてオーバーチューン保護石を精製する。",
    requiredTownRank: 2,
    outputType: "material",
    materialId: "mat_protect_stone",
    quantity: 1,
    goldCost: 700,
    materials: [
      { materialId: "mat_dg_gearheim_alloy", count: 1 },
      { materialId: "mat_steam_core", count: 4 }
    ]
  },
  {
    id: "recipe_dg_zahar_crest",
    regionId: "zahar",
    name: "黄金砂晶の紋章（迷宮練成）",
    description: "ダンジョン限定素材『太陽王の黄金砂晶』から練成する財宝特化紋章（エピック確定）。",
    requiredTownRank: 2,
    outputType: "equipment",
    baseItemId: "craft_dg_sand_crest",
    rarity: "epic",
    goldCost: 1500,
    materials: [
      { materialId: "mat_dg_zahar_gold_sand", count: 2 },
      { materialId: "mat_sun_amber", count: 4 }
    ]
  },
  {
    id: "recipe_dg_nornheim_armor",
    regionId: "nornheim",
    name: "蒼氷核の戦乙女鎧（迷宮鍛造）",
    description: "ダンジョン限定素材『永凍の蒼氷核』を織り込んだ重鎧（エピック確定・軽減＆再生）。",
    requiredTownRank: 2,
    outputType: "equipment",
    baseItemId: "craft_dg_ice_armor",
    rarity: "epic",
    goldCost: 2200,
    materials: [
      { materialId: "mat_dg_nornheim_heart", count: 2 },
      { materialId: "mat_dragon_scale", count: 4 }
    ]
  },
  {
    id: "recipe_dg_aeterna_stone_pack",
    regionId: "aeterna",
    name: "星護の保護石×2（星環精製）",
    description: "ダンジョン限定素材『星環の原初エーテル』から保護石を2個精製する。",
    requiredTownRank: 2,
    outputType: "material",
    materialId: "mat_protect_stone",
    quantity: 2,
    goldCost: 1800,
    materials: [
      { materialId: "mat_dg_aeterna_ether", count: 1 },
      { materialId: "mat_astral_crystal", count: 4 }
    ]
  },

  // === キャラバン特別航路・専用クラフト 12レシピ（手薄12カテゴリを完全補完） ===
  // --- R2 航路製作（4レシピ） ---
  {
    id: "recipe_route_r2_mace",
    regionId: "caravan_routes",
    requiredCaravanRank: 2,
    name: "黄金隊商の商鎚（航路製作）",
    description: "黄金塊×6＋ザハール香辛料×4＋ベルーガ真珠×4（エピック確定・メイス）。",
    outputType: "equipment",
    baseItemId: "craft_route_r2_mace",
    rarity: "epic",
    goldCost: 1800,
    materials: [
      { materialId: "mat_route_gold_ingot", count: 6 },
      { materialId: "mat_desert_spice", count: 4 },
      { materialId: "mat_beluga_pearl", count: 4 }
    ]
  },
  {
    id: "recipe_route_r2_wand",
    regionId: "caravan_routes",
    requiredCaravanRank: 2,
    name: "鑑定師の琥珀杖（航路製作）",
    description: "黄金塊×6＋太陽琥珀×6＋古代魔導片×6（エピック確定・ワンド／クレスト増幅+18%）。",
    outputType: "equipment",
    baseItemId: "craft_route_r2_wand",
    rarity: "epic",
    goldCost: 1900,
    materials: [
      { materialId: "mat_route_gold_ingot", count: 6 },
      { materialId: "mat_sun_amber", count: 6 },
      { materialId: "mat_ancient_shard", count: 6 }
    ]
  },
  {
    id: "recipe_route_r2_offdagger",
    regionId: "caravan_routes",
    requiredCaravanRank: 2,
    name: "砂塵の二連小太刀（航路製作）",
    description: "黄金塊×5＋精密歯車×4＋深海獣の蒼鱗×6（エピック確定・副短剣／援護追撃）。",
    outputType: "equipment",
    baseItemId: "craft_route_r2_offdagger",
    rarity: "epic",
    goldCost: 1750,
    materials: [
      { materialId: "mat_route_gold_ingot", count: 5 },
      { materialId: "mat_precision_gear", count: 4 },
      { materialId: "mat_beluga_scale", count: 6 }
    ]
  },
  {
    id: "recipe_route_r2_quiver",
    regionId: "caravan_routes",
    requiredCaravanRank: 2,
    name: "疾風の交易矢筒（航路製作）",
    description: "黄金塊×5＋風精の欠片×10＋ベルーガ真珠×4（エピック確定・矢筒／トレハン）。",
    outputType: "equipment",
    baseItemId: "craft_route_r2_quiver",
    rarity: "epic",
    goldCost: 1750,
    materials: [
      { materialId: "mat_route_gold_ingot", count: 5 },
      { materialId: "mat_wind_feather", count: 10 },
      { materialId: "mat_beluga_pearl", count: 4 }
    ]
  },
  // --- R3 航路製作（4レシピ） ---
  {
    id: "recipe_route_r3_staff",
    regionId: "caravan_routes",
    requiredCaravanRank: 3,
    name: "雷嵐の大星杖（航路製作）",
    description: "超蒸気核×6＋万年氷×6＋高圧蒸気コア×8（エピック確定・長杖／異常特効）。",
    outputType: "equipment",
    baseItemId: "craft_route_r3_staff",
    rarity: "epic",
    goldCost: 3400,
    materials: [
      { materialId: "mat_route_steam_core", count: 6 },
      { materialId: "mat_eternal_ice", count: 6 },
      { materialId: "mat_steam_core", count: 8 }
    ]
  },
  {
    id: "recipe_route_r3_magazine",
    regionId: "caravan_routes",
    requiredCaravanRank: 3,
    name: "高圧蒸気ドラム弾倉（航路製作）",
    description: "超蒸気核×6＋精密歯車×8＋太陽琥珀×6（エピック確定・弾倉／連撃漸増）。",
    outputType: "equipment",
    baseItemId: "craft_route_r3_magazine",
    rarity: "epic",
    goldCost: 3200,
    materials: [
      { materialId: "mat_route_steam_core", count: 6 },
      { materialId: "mat_precision_gear", count: 8 },
      { materialId: "mat_sun_amber", count: 6 }
    ]
  },
  {
    id: "recipe_route_r3_axe",
    regionId: "caravan_routes",
    requiredCaravanRank: 3,
    name: "溶鉄炉の重戦斧（航路製作）",
    description: "超蒸気核×7＋古氷竜の鱗×8＋秘伝オリハルコン歯車×1（レジェンダリー確定・斧／吸血上限突破）。",
    outputType: "equipment",
    baseItemId: "craft_route_r3_axe",
    rarity: "legendary",
    goldCost: 4200,
    materials: [
      { materialId: "mat_route_steam_core", count: 7 },
      { materialId: "mat_dragon_scale", count: 8 },
      { materialId: "mat_dg_gearheim_alloy", count: 1 }
    ]
  },
  {
    id: "recipe_route_r3_shield",
    regionId: "caravan_routes",
    requiredCaravanRank: 3,
    name: "蒸気要塞の大盾（航路製作）",
    description: "超蒸気核×7＋古氷竜の鱗×8＋永凍の蒼氷核×1（レジェンダリー確定・盾／かばう＆棘）。",
    outputType: "equipment",
    baseItemId: "craft_route_r3_shield",
    rarity: "legendary",
    goldCost: 4200,
    materials: [
      { materialId: "mat_route_steam_core", count: 7 },
      { materialId: "mat_dragon_scale", count: 8 },
      { materialId: "mat_dg_nornheim_heart", count: 1 }
    ]
  },
  // --- R4 航路製作（4レシピ） ---
  {
    id: "recipe_route_r4_bow",
    regionId: "caravan_routes",
    requiredCaravanRank: 4,
    name: "星屑雲海の天弓（航路製作）",
    description: "原初星砂×8＋星辰結晶×10＋万年氷×8（レジェンダリー確定・弓／援護回数+1）。",
    outputType: "equipment",
    baseItemId: "craft_route_r4_bow",
    rarity: "legendary",
    goldCost: 8500,
    materials: [
      { materialId: "mat_route_astral_dust", count: 8 },
      { materialId: "mat_astral_crystal", count: 10 },
      { materialId: "mat_eternal_ice", count: 8 }
    ]
  },
  {
    id: "recipe_route_r4_dagger",
    regionId: "caravan_routes",
    requiredCaravanRank: 4,
    name: "星界影踏みの双刃（航路製作）",
    description: "原初星砂×8＋星辰結晶×10＋太陽王の黄金砂晶×1（レジェンダリー確定・短剣／異常特効）。",
    outputType: "equipment",
    baseItemId: "craft_route_r4_dagger",
    rarity: "legendary",
    goldCost: 8500,
    materials: [
      { materialId: "mat_route_astral_dust", count: 8 },
      { materialId: "mat_astral_crystal", count: 10 },
      { materialId: "mat_dg_zahar_gold_sand", count: 1 }
    ]
  },
  {
    id: "recipe_route_r4_greatsword",
    regionId: "caravan_routes",
    requiredCaravanRank: 4,
    name: "天蓋断ちの星大剣（航路製作）",
    description: "原初星砂×9＋古氷竜の鱗×12＋星環の原初エーテル×1（レジェンダリー確定・大剣／不屈）。",
    outputType: "equipment",
    baseItemId: "craft_route_r4_greatsword",
    rarity: "legendary",
    goldCost: 9800,
    materials: [
      { materialId: "mat_route_astral_dust", count: 9 },
      { materialId: "mat_dragon_scale", count: 12 },
      { materialId: "mat_dg_aeterna_ether", count: 1 }
    ]
  },
  {
    id: "recipe_route_r4_spear",
    regionId: "caravan_routes",
    requiredCaravanRank: 4,
    name: "蒼穹星竜の飛空槍（航路製作）",
    description: "原初星砂×9＋星辰結晶×12＋星環の原初エーテル×1（レジェンダリー確定・槍／固有技付き）。",
    outputType: "equipment",
    baseItemId: "craft_route_r4_spear",
    rarity: "legendary",
    goldCost: 9800,
    materials: [
      { materialId: "mat_route_astral_dust", count: 9 },
      { materialId: "mat_astral_crystal", count: 12 },
      { materialId: "mat_dg_aeterna_ether", count: 1 }
    ]
  }
];

/**
 * 各国のご当地ショップラインナップ（計24品）
 */
export const TOWN_SHOP_STOCK = [
  // === 1. アルカディア ===
  {
    id: "shop_arcadia_sword",
    regionId: "arcadia",
    name: "騎士団の長剣（仕立て品）",
    description: "序盤の安定攻略に役立つアルカディア騎士団の制式長剣。",
    type: "equipment",
    baseItemId: "sword_knight",
    price: 95,
    requiredTownRank: 1
  },
  {
    id: "shop_arcadia_specialty",
    regionId: "arcadia",
    name: "古代遺跡の魔導片（特産仕入）",
    description: "アルカディア特産品。遠方の国へ運んで売ると利益が出る。",
    type: "material",
    materialId: "mat_ancient_shard",
    quantity: 1,
    price: 48,
    requiredTownRank: 1,
    stockPerCycle: 5
  },
  {
    id: "shop_arcadia_box",
    regionId: "arcadia",
    name: "王都の掘り出し武器袋",
    description: "レア以上のアルカディア圏ランダム装備が1つ手に入る袋。",
    type: "mystery_box",
    enemyLevel: 6,
    minRarity: "rare",
    price: 240,
    requiredTownRank: 2,
    stockPerCycle: 2
  },
  {
    id: "shop_arcadia_shield",
    regionId: "arcadia",
    name: "騎士団の鉄盾（特注）",
    description: "前衛の生存力を高めるアルカディア製の堅牢な鉄盾。",
    type: "equipment",
    baseItemId: "shield_knight",
    price: 130,
    requiredTownRank: 3
  },

  // === 2. ベルーガ ===
  {
    id: "shop_beluga_sword",
    regionId: "beluga",
    name: "ベルーガの避雷針剣（特注）",
    description: "雷属性与ダメ強化を持つ群島連合の銘剣。",
    type: "equipment",
    baseItemId: "sword_lightning_rod",
    price: 210,
    requiredTownRank: 1
  },
  {
    id: "shop_beluga_specialty",
    regionId: "beluga",
    name: "ベルーガの真珠（特産仕入）",
    description: "ベルーガの美しい特産品。内陸や遠方の国で高値がつく。",
    type: "material",
    materialId: "mat_beluga_pearl",
    quantity: 1,
    price: 85,
    requiredTownRank: 1,
    stockPerCycle: 5
  },
  {
    id: "shop_beluga_box",
    regionId: "beluga",
    name: "海商人の秘宝袋",
    description: "レア以上のベルーガ圏ランダム装備（低確率でクレスト）が入手できる。",
    type: "mystery_box",
    enemyLevel: 14,
    minRarity: "rare",
    price: 460,
    requiredTownRank: 2,
    stockPerCycle: 2
  },
  {
    id: "shop_beluga_armor",
    regionId: "beluga",
    name: "深海獣の鱗鎧（特注）",
    description: "高い物理・魔法防御を誇る深海獣の鱗仕立て鎧。",
    type: "equipment",
    baseItemId: "armor_beluga_scale",
    price: 290,
    requiredTownRank: 3
  },

  // === 3. ギアヘイム ===
  {
    id: "shop_gear_rifle",
    regionId: "gearheim",
    name: "ギアヘイム式蒸気銃（整備済）",
    description: "火属性強化と高い器用補正を持つ機工ライフル。",
    type: "equipment",
    baseItemId: "gun_steam_rifle",
    price: 360,
    requiredTownRank: 1
  },
  {
    id: "shop_gear_specialty",
    regionId: "gearheim",
    name: "精密歯車（特産仕入）",
    description: "ギアヘイムの工房で量産される特産部品。他国でも需要が高い。",
    type: "material",
    materialId: "mat_precision_gear",
    quantity: 1,
    price: 106,
    requiredTownRank: 1,
    stockPerCycle: 5
  },
  {
    id: "shop_gear_box",
    regionId: "gearheim",
    name: "機工師の試作パーツ箱",
    description: "レア以上のギアヘイム圏ランダム装備が入手できる試作箱。",
    type: "mystery_box",
    enemyLevel: 23,
    minRarity: "rare",
    price: 740,
    requiredTownRank: 2,
    stockPerCycle: 2
  },
  {
    id: "shop_gear_gauntlet",
    regionId: "gearheim",
    name: "精密歯車の篭手（特注）",
    description: "追撃発生率を底上げする機工篭手。",
    type: "equipment",
    baseItemId: "arms_gear_gauntlet",
    price: 450,
    requiredTownRank: 3
  },

  // === 4. ザハール ===
  {
    id: "shop_zahar_scimitar",
    regionId: "zahar",
    name: "砂塵の曲刀（名工仕立て）",
    description: "土属性強化と高機動を備えたザハール特製の曲刀。",
    type: "equipment",
    baseItemId: "sword_desert_scimitar",
    price: 580,
    requiredTownRank: 1
  },
  {
    id: "shop_zahar_specialty",
    regionId: "zahar",
    name: "ザハールの黄金香辛料（特産仕入）",
    description: "ザハールの花形交易品。遠方の街へ持っていけば大きな利益になる。",
    type: "material",
    materialId: "mat_desert_spice",
    quantity: 1,
    price: 144,
    requiredTownRank: 1,
    stockPerCycle: 5
  },
  {
    id: "shop_zahar_box",
    regionId: "zahar",
    name: "大商隊の黄金匣",
    description: "レア以上のザハール圏ランダム装備が手に入る豪華な交易匣。",
    type: "mystery_box",
    enemyLevel: 33,
    minRarity: "rare",
    price: 1080,
    requiredTownRank: 2,
    stockPerCycle: 2
  },
  {
    id: "shop_zahar_scepter",
    regionId: "zahar",
    name: "太陽王の聖杖鎚（特注）",
    description: "回復効果UPと聖属性強化を備えた黄金の聖鎚。",
    type: "equipment",
    baseItemId: "mace_sun_scepter",
    price: 780,
    requiredTownRank: 3
  },
  {
    id: "shop_zahar_protect",
    regionId: "zahar",
    name: "星護の保護石（希少入荷）",
    description: "オーバーチューン（+11以降）失敗時の装備破損を防ぐ希少結晶。",
    type: "material",
    materialId: "mat_protect_stone",
    quantity: 1,
    price: 1200,
    requiredTownRank: 4,
    stockPerCycle: 1
  },

  // === 5. ノルンヘイム ===
  {
    id: "shop_norn_greatsword",
    regionId: "nornheim",
    name: "蒼氷竜の大剣（銘剣）",
    description: "氷属性強化と圧倒的な攻撃力を誇る大剣。",
    type: "equipment",
    baseItemId: "greatsword_frost_dragon",
    price: 940,
    requiredTownRank: 1
  },
  {
    id: "shop_norn_specialty",
    regionId: "nornheim",
    name: "万年氷の結晶（特産仕入）",
    description: "温暖な国で珍重されるノルンヘイムの特産氷晶。",
    type: "material",
    materialId: "mat_eternal_ice",
    quantity: 1,
    price: 182,
    requiredTownRank: 1,
    stockPerCycle: 5
  },
  {
    id: "shop_norn_box",
    regionId: "nornheim",
    name: "古竜宝庫の氷匣",
    description: "レア以上のノルンヘイム圏ランダム装備が入手できる秘匣。",
    type: "mystery_box",
    enemyLevel: 44,
    minRarity: "rare",
    price: 1500,
    requiredTownRank: 2,
    stockPerCycle: 2
  },
  {
    id: "shop_norn_armor",
    regionId: "nornheim",
    name: "氷竜鱗の重鎧（特注）",
    description: "最大HP％補正と鉄壁の防御力を兼ね備えた最高峰の重鎧。",
    type: "equipment",
    baseItemId: "armor_glacial_dragon",
    price: 1200,
    requiredTownRank: 3
  },

  // === 6. エテルナ ===
  {
    id: "shop_aeterna_ring",
    regionId: "aeterna",
    name: "星辰の指輪（星工品）",
    description: "会心・追撃と全能ステータスを伸ばす空中遺跡の指輪。",
    type: "equipment",
    baseItemId: "ring_astral_star",
    price: 1350,
    requiredTownRank: 1
  },
  {
    id: "shop_aeterna_specialty",
    regionId: "aeterna",
    name: "星辰結晶（特産仕入）",
    description: "エテルナの特産結晶。地上各国では極めて高値で取引される。",
    type: "material",
    materialId: "mat_astral_crystal",
    quantity: 1,
    price: 244,
    requiredTownRank: 1,
    stockPerCycle: 5
  },
  {
    id: "shop_aeterna_box",
    regionId: "aeterna",
    name: "星見の神秘匣",
    description: "エピック以上のエテルナ圏ランダム装備が確定入手できる神秘匣。",
    type: "mystery_box",
    enemyLevel: 60,
    minRarity: "epic",
    price: 2400,
    requiredTownRank: 2,
    stockPerCycle: 2
  },
  {
    id: "shop_aeterna_circlet",
    regionId: "aeterna",
    name: "星環の宝冠（星工品）",
    description: "高い運とレア度UPを備えた伝説級の宝冠。",
    type: "equipment",
    baseItemId: "head_astral_circlet",
    price: 1850,
    requiredTownRank: 3
  },
  {
    id: "shop_aeterna_protect",
    regionId: "aeterna",
    name: "星護の保護石（星辰精製）",
    description: "オーバーチューン（+11以降）失敗時の装備破損を防ぐ希少結晶。",
    type: "material",
    materialId: "mat_protect_stone",
    quantity: 1,
    price: 1100,
    requiredTownRank: 3,
    stockPerCycle: 1
  },

  // === 街ランク Lv.4・Lv.5 解放上位ショップ（全6か国×各2品＝計12品） ===
  {
    id: "shop_arcadia_lv4_sub",
    regionId: "arcadia",
    name: "パリングダガー（特注副刃）",
    description: "片手武器と組み合わせる副短剣。追撃・反撃の感覚を序盤から磨ける。",
    type: "equipment",
    baseItemId: "offdagger_parry",
    price: 260,
    requiredTownRank: 4,
    stockPerCycle: 1
  },
  {
    id: "shop_arcadia_lv5_protect",
    regionId: "arcadia",
    name: "星護の保護石（王都秘蔵）",
    description: "オーバーチューン（+11以降）失敗時の装備破損を防ぐ希少結晶。",
    type: "material",
    materialId: "mat_protect_stone",
    quantity: 1,
    price: 900,
    requiredTownRank: 5,
    stockPerCycle: 1
  },
  {
    id: "shop_beluga_lv4_shards",
    regionId: "beluga",
    name: "銘の欠片袋（海商蔵出）",
    description: "ランダムなアフィックスの欠片を2個詰め合わせた海商人の特売袋。",
    type: "shard_pack",
    shardCount: 2,
    price: 580,
    requiredTownRank: 4,
    stockPerCycle: 1
  },
  {
    id: "shop_beluga_lv5_protect",
    regionId: "beluga",
    name: "星護の保護石（海門秘蔵）",
    description: "オーバーチューン（+11以降）失敗時の装備破損を防ぐ希少結晶。",
    type: "material",
    materialId: "mat_protect_stone",
    quantity: 1,
    price: 1100,
    requiredTownRank: 5,
    stockPerCycle: 1
  },
  {
    id: "shop_gearheim_lv4_sub",
    regionId: "gearheim",
    name: "電磁加速弾倉（特注弾倉）",
    description: "魔導銃専用の高性能弾倉。防御貫通と連携威力を引き上げる。",
    type: "equipment",
    baseItemId: "mag_arc",
    price: 1100,
    requiredTownRank: 4,
    stockPerCycle: 1
  },
  {
    id: "shop_gearheim_lv5_protect",
    regionId: "gearheim",
    name: "星護の保護石（工房秘蔵）",
    description: "オーバーチューン（+11以降）失敗時の装備破損を防ぐ希少結晶。",
    type: "material",
    materialId: "mat_protect_stone",
    quantity: 1,
    price: 1300,
    requiredTownRank: 5,
    stockPerCycle: 1
  },
  {
    id: "shop_zahar_lv4_shards",
    regionId: "zahar",
    name: "銘の欠片袋（皇国蔵出）",
    description: "ランダムなアフィックスの欠片を2個詰め合わせた砂漠隊商の特売袋。",
    type: "shard_pack",
    shardCount: 2,
    price: 1450,
    requiredTownRank: 4,
    stockPerCycle: 1
  },
  {
    id: "shop_zahar_lv5_protect",
    regionId: "zahar",
    name: "星護の保護石（皇国秘蔵）",
    description: "オーバーチューン（+11以降）失敗時の装備破損を防ぐ希少結晶。",
    type: "material",
    materialId: "mat_protect_stone",
    quantity: 1,
    price: 1500,
    requiredTownRank: 5,
    stockPerCycle: 1
  },
  {
    id: "shop_nornheim_lv4_sub",
    regionId: "nornheim",
    name: "氷晶の鋭矢筒（特注矢筒）",
    description: "弓専用の高級矢筒。会心ダメージ・氷属性与ダメ・追撃率を高める。",
    type: "equipment",
    baseItemId: "quiver_frost",
    price: 2400,
    requiredTownRank: 4,
    stockPerCycle: 1
  },
  {
    id: "shop_nornheim_lv5_protect",
    regionId: "nornheim",
    name: "星護の保護石（白銀砦秘蔵）",
    description: "オーバーチューン（+11以降）失敗時の装備破損を防ぐ希少結晶。",
    type: "material",
    materialId: "mat_protect_stone",
    quantity: 1,
    price: 1700,
    requiredTownRank: 5,
    stockPerCycle: 1
  },
  {
    id: "shop_aeterna_lv4_shards",
    regionId: "aeterna",
    name: "銘の欠片袋（星辰蔵出）",
    description: "ランダムなアフィックスの欠片を3個詰め合わせた星見の特売袋。",
    type: "shard_pack",
    shardCount: 3,
    price: 3400,
    requiredTownRank: 4,
    stockPerCycle: 1
  },
  {
    id: "shop_aeterna_lv5_protect",
    regionId: "aeterna",
    name: "星護の保護石（星辰秘蔵）",
    description: "オーバーチューン（+11以降）失敗時の装備破損を防ぐ希少結晶。",
    type: "material",
    materialId: "mat_protect_stone",
    quantity: 1,
    price: 2000,
    requiredTownRank: 5,
    stockPerCycle: 1
  }
];

/**
 * 指定リージョンのクラフトレシピ一覧を返す
 * @param {string} regionId
 * @returns {Array<object>}
 */
export function getCraftRecipesByRegion(regionId) {
  return CRAFT_RECIPES.filter((r) => r.regionId === regionId);
}

/**
 * キャラバン特別航路の専用クラフトレシピ一覧を返す
 * @returns {Array<object>}
 */
export function getCaravanCraftRecipes() {
  return CRAFT_RECIPES.filter((r) => r.regionId === "caravan_routes");
}

/**
 * レシピIDからクラフトレシピを取得する
 * @param {string} recipeId
 * @returns {object|undefined}
 */
export function getCraftRecipeById(recipeId) {
  return CRAFT_RECIPES.find((r) => r.id === recipeId);
}

/**
 * 指定リージョンのご当地ショップ商品一覧を返す
 * @param {string} regionId
 * @returns {Array<object>}
 */
export function getTownShopByRegion(regionId) {
  return TOWN_SHOP_STOCK.filter((item) => item.regionId === regionId);
}

/**
 * 商品IDからご当地ショップ商品を取得する
 * @param {string} shopItemId
 * @returns {object|undefined}
 */
export function getTownShopItemById(shopItemId) {
  return TOWN_SHOP_STOCK.find((item) => item.id === shopItemId);
}

/**
 * 魔導クレスト練成炉（融合ガチャ）の設定
 */
export const CREST_GACHA_CONFIG = {
  goldCostByCrestCount: { 2: 600, 3: 1200 },
  regionBiasMult: 2.5,
  aeternaFusionBonusPct: 2,
  maxFusionPct: 30,
  catalystTiers: {
    normal: {
      label: "通常素材",
      requiredCount: 10,
      fusionBonusPct: 0,
      doubleOpBonusPct: 0,
      guaranteeDoubleOp: false
    },
    specialty: {
      label: "特産品",
      requiredCount: 8,
      fusionBonusPct: 2,
      doubleOpBonusPct: 15,
      guaranteeDoubleOp: false
    },
    dungeon: {
      label: "迷宮限定素材",
      requiredCount: 2,
      fusionBonusPct: 5,
      doubleOpBonusPct: 100,
      guaranteeDoubleOp: true
    }
  }
};

/**
 * 魔導クレスト練成炉：確定融合レシピ（全8種・ランダムOP2枠確定）
 */
export const CREST_FUSION_RECIPES = [
  {
    id: "fusion_crimson_frost",
    name: "紅氷双極の紋章",
    description: "炎上と凍結の双極を宿す融合紋章（錬成OP2枠確定）。",
    requiredCrestIds: ["crest_mirage_flame", "crest_frost_dragon"],
    outputCrestId: "crest_fusion_crimson_frost",
    goldCost: 3000,
    materials: [
      { materialId: "mat_sun_amber", count: 14 },
      { materialId: "mat_eternal_ice", count: 14 }
    ]
  },
  {
    id: "fusion_tempest_storm",
    name: "雷嵐鳴動の紋章",
    description: "雷と風を融合し確定会心4連撃を宿す高速紋章（錬成OP2枠確定）。",
    requiredCrestIds: ["crest_thunder_emperor", "crest_green_wind"],
    outputCrestId: "crest_fusion_tempest_storm",
    goldCost: 2800,
    materials: [
      { materialId: "mat_steam_core", count: 14 },
      { materialId: "mat_wind_feather", count: 16 }
    ]
  },
  {
    id: "fusion_star_concert",
    name: "星環攻防の紋章",
    description: "物理援護追撃と援護反撃を同時に解放する至高の連撃紋章（錬成OP2枠確定）。",
    requiredCrestIds: ["crest_concert_star", "crest_dual_aegis"],
    outputCrestId: "crest_fusion_star_concert",
    goldCost: 3600,
    materials: [
      { materialId: "mat_astral_crystal", count: 14 },
      { materialId: "mat_dragon_scale", count: 14 }
    ]
  },
  {
    id: "fusion_iron_bastion",
    name: "絶対要塞の紋章",
    description: "かばう・棘反射・不屈を併せ持つ絶対防御紋章（錬成OP2枠確定）。",
    requiredCrestIds: ["crest_thorn_bastion", "crest_ancient_knight"],
    outputCrestId: "crest_fusion_iron_bastion",
    goldCost: 3200,
    materials: [
      { materialId: "mat_precision_gear", count: 14 },
      { materialId: "mat_ancient_shard", count: 16 }
    ]
  },
  {
    id: "fusion_blood_eclipse",
    name: "紅月蝕の紋章",
    description: "吸血上限大幅突破・背水与ダメ・全体吸血奥義を宿す闇紋章（錬成OP2枠確定）。",
    requiredCrestIds: ["crest_cursed_king", "crest_void_star"],
    outputCrestId: "crest_fusion_blood_eclipse",
    goldCost: 3500,
    materials: [
      { materialId: "mat_sun_amber", count: 14 },
      { materialId: "mat_astral_crystal", count: 14 }
    ]
  },
  {
    id: "fusion_golden_caravan",
    name: "黄金キャラバンの紋章",
    description: "PT全員EXP+8%と最高峰トレハン補正を宿す財宝紋章（錬成OP2枠確定）。",
    requiredCrestIds: ["crest_beluga_storm", "craft_dg_sand_crest"],
    outputCrestId: "crest_fusion_golden_caravan",
    goldCost: 3200,
    materials: [
      { materialId: "mat_beluga_pearl", count: 14 },
      { materialId: "mat_desert_spice", count: 14 }
    ]
  },
  {
    id: "fusion_abyss_sage",
    name: "深淵聖賢の紋章",
    description: "圧倒的なMP循環と回復対象CT加速＆浄化をもたらす聖賢紋章（錬成OP2枠確定）。",
    requiredCrestIds: ["crest_aqua_drop", "crest_astral_ring"],
    outputCrestId: "crest_fusion_abyss_sage",
    goldCost: 3000,
    materials: [
      { materialId: "mat_beluga_scale", count: 16 },
      { materialId: "mat_astral_crystal", count: 14 }
    ]
  },
  {
    id: "fusion_eternal_genesis",
    name: "星環創世の紋章",
    description: "全ステ＆異常比例特効＆会心貫通を極める全能の創世紋章（錬成OP2枠確定）。",
    requiredCrestIds: ["crest_sea_dragon", "crest_sun_king"],
    outputCrestId: "crest_fusion_eternal_genesis",
    goldCost: 4200,
    materials: [
      { materialId: "mat_dragon_scale", count: 16 },
      { materialId: "mat_astral_crystal", count: 16 }
    ]
  },
  {
    id: "fusion_crescendo",
    name: "連撃漸増の紋章",
    description: "手数を重ねるほど与ダメが跳ね上がる（最大5段+40%）ギミック紋章（錬成OP2枠確定）。",
    requiredCrestIds: ["crest_gear_core", "crest_beluga_storm"],
    outputCrestId: "crest_fusion_crescendo",
    goldCost: 2800,
    materials: [
      { materialId: "mat_precision_gear", count: 14 },
      { materialId: "mat_astral_crystal", count: 10 }
    ]
  },
  {
    id: "fusion_resonance_bell",
    name: "共鳴鐘楼の紋章",
    description: "味方の連携起爆時に全員のHP10%＆MP+4回復を響かせるギミック紋章（錬成OP2枠確定）。",
    requiredCrestIds: ["crest_aqua_drop", "crest_green_wind"],
    outputCrestId: "crest_fusion_resonance_bell",
    goldCost: 2400,
    materials: [
      { materialId: "mat_beluga_pearl", count: 12 },
      { materialId: "mat_eternal_ice", count: 12 }
    ]
  },
  {
    id: "fusion_chrono_hourglass",
    name: "逆転砂時計の紋章",
    description: "会心時に固有技CT短縮＆危機時の全浄化自動障壁を備えた逆転ギミック紋章（錬成OP2枠確定）。",
    requiredCrestIds: ["crest_void_star", "crest_ancient_knight"],
    outputCrestId: "crest_fusion_chrono_hourglass",
    goldCost: 3400,
    materials: [
      { materialId: "mat_steam_core", count: 14 },
      { materialId: "mat_astral_crystal", count: 14 }
    ]
  },
  {
    id: "fusion_route_star_compass",
    name: "星海航路の羅針紋",
    description: "援護追撃回数+1＆連撃漸増+5%/段＆開幕CT加速の特別航路ギミック紋章（錬成OP2枠確定）。",
    requiredCrestIds: ["crest_beluga_storm", "crest_gear_core"],
    outputCrestId: "crest_route_star_compass",
    goldCost: 4800,
    materials: [
      { materialId: "mat_route_gold_ingot", count: 8 },
      { materialId: "mat_route_steam_core", count: 8 },
      { materialId: "mat_route_astral_dust", count: 8 }
    ]
  }
];

/**
 * 融合レシピIDから確定融合レシピを取得する
 * @param {string} recipeId
 * @returns {object|undefined}
 */
export function getCrestFusionRecipeById(recipeId) {
  return CREST_FUSION_RECIPES.find((r) => r.id === recipeId);
}
