/**
 * 無限試練塔『バベルの塔』マスターデータ（純粋データモジュール）
 */

export const BABEL_TOWER_CONFIG = {
  name: "バベルの塔",
  unlockSpotId: "aeterna_throne",
  checkpointInterval: 5,
  baseLevel: 72,
  levelPerFloor: 3,
  normalPools: [
    "starlight_seraph",
    "void_construct",
    "astral_guardian",
    "chrono_observer",
    "void_grimoire",
    "star_drake_lancer",
    "einherjar_knight",
    "blizzard_spirit",
    "glacier_wyvern",
    "obsidian_sentinel",
    "mummy_priest",
    "automaton_turret"
  ],
  midBossRotation: [
    "boss_sunken_kraken",
    "boss_automaton_queen",
    "boss_clockwork_chronos",
    "boss_mirage_ifrit",
    "boss_cursed_anubis",
    "boss_frost_dragon",
    "boss_ice_brunhilde",
    "boss_void_dragon",
    "boss_eternal_sovereign"
  ],
  majorBossRotation: [
    "boss_abyssal_leviathan",
    "boss_mirage_emperor",
    "boss_origin_astral"
  ]
};

/**
 * 初到達マイルストーン報酬（5F / 10F / 15F / 20F / 30F / 50F / 75F / 100F）
 */
export const BABEL_MILESTONES = [
  {
    floor: 5,
    gold: 15000,
    protectStones: 1,
    shardCount: 2,
    label: "15,000 G / 保護石×1 / 欠片×2"
  },
  {
    floor: 10,
    gold: 30000,
    protectStones: 1,
    shardCount: 3,
    uniqueItemId: "uniq_babel_spire_sword",
    uniqueMinRarity: "epic",
    label: "30,000 G / 保護石×1 / 『バベルの天衝剣』"
  },
  {
    floor: 15,
    gold: 45000,
    protectStones: 1,
    shardCount: 3,
    label: "45,000 G / 保護石×1 / 欠片×3"
  },
  {
    floor: 20,
    gold: 65000,
    protectStones: 2,
    shardCount: 4,
    uniqueItemId: "uniq_babel_star_robe",
    uniqueMinRarity: "epic",
    label: "65,000 G / 保護石×2 / 『バベルの星導衣』"
  },
  {
    floor: 30,
    gold: 100000,
    protectStones: 2,
    shardCount: 5,
    uniqueItemId: "uniq_babel_infinity_orb",
    uniqueMinRarity: "legendary",
    label: "100,000 G / 保護石×2 / 『バベルの無限宝珠』"
  },
  {
    floor: 50,
    gold: 200000,
    protectStones: 3,
    shardCount: 8,
    uniqueItemId: "uniq_babel_zenith_crest",
    uniqueMinRarity: "legendary",
    label: "200,000 G / 保護石×3 / 『バベル天頂の紋章』"
  },
  {
    floor: 75,
    gold: 350000,
    protectStones: 4,
    shardCount: 10,
    label: "350,000 G / 保護石×4 / 欠片×10"
  },
  {
    floor: 100,
    gold: 600000,
    protectStones: 6,
    shardCount: 15,
    label: "600,000 G / 保護石×6 / 欠片×15"
  }
];

/**
 * 階層クリア時の塔限定レアドロップテーブル（マイルストーン確定配布とは別枠）
 */
export const BABEL_TOWER_DROPS = [
  { minFloor: 10, itemId: "uniq_babel_spire_sword", chance: 0.04, minRarity: "epic" },
  { minFloor: 20, itemId: "uniq_babel_star_robe", chance: 0.035, minRarity: "epic" },
  { minFloor: 25, itemId: "crest_fusion_resonance_bell", chance: 0.025, minRarity: "legendary" },
  { minFloor: 30, itemId: "uniq_babel_infinity_orb", chance: 0.03, minRarity: "legendary" },
  { minFloor: 40, itemId: "crest_fusion_crescendo", chance: 0.025, minRarity: "legendary" },
  { minFloor: 50, itemId: "uniq_babel_zenith_crest", chance: 0.025, minRarity: "legendary" },
  { minFloor: 60, itemId: "crest_fusion_chrono_hourglass", chance: 0.025, minRarity: "legendary" }
];

/**
 * 階層に応じた敵スケーリング＆報酬倍率を返す
 * @param {number} floor
 * @returns {object}
 */
export function getBabelFloorScaling(floor) {
  const f = Math.max(1, Math.floor(Number(floor) || 1));
  const tier = f - 1;
  const targetLevel = BABEL_TOWER_CONFIG.baseLevel + tier * BABEL_TOWER_CONFIG.levelPerFloor;
  return {
    floor: f,
    targetLevel,
    hpScale: Math.pow(1.075, tier),
    offenseScale: Math.pow(1.038, tier),
    defenseScale: Math.pow(1.032, tier),
    spdAdd: Math.round(tier * 2.2),
    defIgnoreRate: Math.min(0.65, 0.2 + tier * 0.008),
    expMult: 1 + tier * 0.08,
    goldMult: 1 + tier * 0.1,
    rarityBonusPct: 220 + tier * 10,
    dropRatePctAdd: Math.min(80, Math.floor(tier * 1.5)),
    equipStatBonusPct: Math.min(60, Math.floor(tier / 2))
  };
}

/**
 * 指定階層の出現構成（通常 / 中ボス / 大ボス）を返す
 * @param {number} floor
 * @returns {{ type: "normal"|"mid_boss"|"major_boss", isBoss: boolean, enemyIds: Array<string>, title: string }}
 */
export function getBabelFloorEncounter(floor) {
  const f = Math.max(1, Math.floor(Number(floor) || 1));
  if (f % 10 === 0) {
    const idx = (Math.floor(f / 10) - 1) % BABEL_TOWER_CONFIG.majorBossRotation.length;
    return {
      type: "major_boss",
      isBoss: true,
      enemyIds: [BABEL_TOWER_CONFIG.majorBossRotation[idx]],
      title: `塔主降臨（${f}F）`
    };
  }
  if (f % 5 === 0) {
    const idx = (Math.floor((f - 5) / 10)) % BABEL_TOWER_CONFIG.midBossRotation.length;
    return {
      type: "mid_boss",
      isBoss: true,
      enemyIds: [BABEL_TOWER_CONFIG.midBossRotation[idx]],
      title: `守護者戦（${f}F）`
    };
  }
  const pool = BABEL_TOWER_CONFIG.normalPools;
  const count = f >= 15 ? 3 : 2;
  const enemyIds = [];
  for (let i = 0; i < count; i++) {
    enemyIds.push(pool[Math.floor(Math.random() * pool.length)]);
  }
  return {
    type: "normal",
    isBoss: false,
    enemyIds,
    title: `バベルの塔 ${f}F`
  };
}

/**
 * 最高踏破階層から選択可能な開始チェックポイント一覧（1F / 6F / 11F ...）を返す
 * @param {number} bestFloor
 * @returns {Array<number>}
 */
export function getBabelCheckpoints(bestFloor) {
  const best = Math.max(0, Math.floor(Number(bestFloor) || 0));
  const step = BABEL_TOWER_CONFIG.checkpointInterval || 5;
  const list = [1];
  for (let f = step; f <= best; f += step) {
    list.push(f + 1);
  }
  return list;
}

/**
 * 未達成の次のマイルストーンを返す
 * @param {Array<number>} claimedMilestones
 * @returns {object|null}
 */
export function getNextBabelMilestone(claimedMilestones) {
  const claimed = new Set(Array.isArray(claimedMilestones) ? claimedMilestones : []);
  return BABEL_MILESTONES.find((m) => !claimed.has(m.floor)) || null;
}
