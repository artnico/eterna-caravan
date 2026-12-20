/**
 * 手動ダンジョンの採取限定レア素材テーブル・熟練度チャレンジ仕掛け定義（データ駆動）
 */

/**
 * 滞在国ごとのダンジョン限定レア素材採取テーブル
 * 採集学（gathering_excavation）のパーティ内最大ランクが minRank 以上で確率抽選される
 */
export const DUNGEON_RARE_GATHER_TABLE = {
  arcadia: {
    materialId: "mat_dg_arcadia_mithril",
    minRank: 4,
    baseChance: 0.45,
    bonusPerRank: 0.03,
    maxChance: 0.9
  },
  beluga: {
    materialId: "mat_dg_beluga_coral",
    minRank: 6,
    baseChance: 0.45,
    bonusPerRank: 0.03,
    maxChance: 0.9
  },
  gearheim: {
    materialId: "mat_dg_gearheim_alloy",
    minRank: 8,
    baseChance: 0.45,
    bonusPerRank: 0.03,
    maxChance: 0.9
  },
  zahar: {
    materialId: "mat_dg_zahar_gold_sand",
    minRank: 10,
    baseChance: 0.45,
    bonusPerRank: 0.03,
    maxChance: 0.9
  },
  nornheim: {
    materialId: "mat_dg_nornheim_heart",
    minRank: 12,
    baseChance: 0.45,
    bonusPerRank: 0.03,
    maxChance: 0.9
  },
  aeterna: {
    materialId: "mat_dg_aeterna_ether",
    minRank: 14,
    baseChance: 0.45,
    bonusPerRank: 0.03,
    maxChance: 0.9
  }
};

/**
 * 手動ダンジョンの熟練度チャレンジ仕掛け定義（全8種）
 */
export const DUNGEON_GIMMICK_CHALLENGES = [
  {
    id: "gimmick_magic_seal",
    title: "封印の魔導扉",
    icon: "🔮",
    masteryLabel: "魔法系熟練度",
    masteryIds: [
      "fire_magic",
      "thunder_magic",
      "water_ice_magic",
      "wind_magic",
      "earth_magic",
      "holy_healing",
      "dark_curse",
      "grimoire_arts"
    ],
    rewardTags: ["action:magic", "adventure:explore"],
    rankOffset: 0,
    successText: "魔導の波長を完全に同調させ、封印の魔導扉を無傷で解除した！",
    failText: "封印陣に魔力を弾かれながらも強引に突破した（全員HP-10%）。"
  },
  {
    id: "gimmick_warrior_statue",
    title: "古代武人の試練石像",
    icon: "⚔️",
    masteryLabel: "武器系熟練度",
    masteryIds: [
      "swordsmanship",
      "axe_arts",
      "spear_arts",
      "dagger_arts",
      "bow_arts",
      "ranged_gun_arts",
      "martial_arts",
      "staff_wand_arts",
      "two_hand_arts",
      "offhand_dagger_arts",
      "quiver_arts",
      "magazine_arts"
    ],
    rewardTags: ["adventure:explore", "action:guard"],
    rankOffset: 0,
    successText: "石像の構えを見切り、見事な型を示して試練の扉を開いた！",
    failText: "石像の剣圧を受け止めながら強引に潜り抜けた（全員HP-10%）。"
  },
  {
    id: "gimmick_gear_door",
    title: "精密歯車の隠し扉",
    icon: "⚙️",
    masteryLabel: "開錠術",
    masteryIds: ["lockpick_trap"],
    rewardTags: ["adventure:lockpick", "adventure:explore"],
    rankOffset: 0,
    successText: "複雑な歯車機構の噛み合わせを見抜き、隠し扉を静かに開放した！",
    failText: "罠の針に掠めながらも扉をこじ開けた（全員HP-10%）。"
  },
  {
    id: "gimmick_fake_wall",
    title: "偽装壁と古文書の謎",
    icon: "🔍",
    masteryLabel: "鑑定学",
    masteryIds: ["appraisal_treasure"],
    rewardTags: ["adventure:appraise", "adventure:explore"],
    rankOffset: 0,
    successText: "古文書の真贋と壁面の僅かな継ぎ目を見抜き、隠し部屋を発見した！",
    failText: "崩れる偽壁を避けきれなかったが、何とか先へ進んだ（全員HP-10%）。"
  },
  {
    id: "gimmick_rock_vein",
    title: "崩落岩盤の発掘突破",
    icon: "⛏️",
    masteryLabel: "採集学",
    masteryIds: ["gathering_excavation"],
    rewardTags: ["adventure:gather", "adventure:explore"],
    rankOffset: 0,
    successText: "岩盤の脆い層を的確に見極め、落盤を起こさず安全に掘り抜いた！",
    failText: "小さな落石を浴びつつも岩盤を強引に押し開いた（全員HP-10%）。"
  },
  {
    id: "gimmick_poison_mist",
    title: "毒霧回廊の中和突破",
    icon: "🧪",
    masteryLabel: "調合学",
    masteryIds: ["alchemy_potion"],
    rewardTags: ["adventure:potion", "adventure:explore"],
    rankOffset: 0,
    successText: "手持ちの薬草で即座に中和香を調合し、毒霧回廊を無傷で踏破した！",
    failText: "毒霧を吸い込み体力を削られながらも回廊を駆け抜けた（全員HP-10%）。"
  },
  {
    id: "gimmick_tactics_slab",
    title: "古戦場の陣形石碑",
    icon: "🧭",
    masteryLabel: "戦術学／見切り術",
    masteryIds: ["tactics_combo_arts", "guard_evasion_arts"],
    rewardTags: ["action:reaction", "action:guard", "adventure:explore"],
    rankOffset: 0,
    successText: "石碑が示す古の連携図を即座に読み解き、隠し報酬区画を開放した！",
    failText: "仕掛けの矢雨を防ぎつつ強引に通過した（全員HP-10%）。"
  },
  {
    id: "gimmick_maze_path",
    title: "迷宮構造の踏破術",
    icon: "🗺️",
    masteryLabel: "踏破学",
    masteryIds: ["expedition_lore"],
    rewardTags: ["adventure:dungeon", "adventure:explore"],
    rankOffset: 0,
    successText: "風の流れと床の傾斜から抜け道を見抜き、隠し通路の宝物を回収した！",
    failText: "入り組んだ罠通路に迷い込み疲労しながらも先へ出た（全員HP-10%）。"
  }
];

/**
 * 地域IDに対応するダンジョン限定レア素材採取設定を返す
 * @param {string} regionId
 * @returns {object|null}
 */
export function getDungeonRareGatherEntry(regionId) {
  return DUNGEON_RARE_GATHER_TABLE[regionId] || DUNGEON_RARE_GATHER_TABLE.arcadia || null;
}

/**
 * ダンジョン推奨レベルに応じた仕掛け突破の必要熟練度ランクを返す
 * @param {number} recommendedLv
 * @param {number} [rankOffset=0]
 * @returns {number}
 */
export function getRequiredGimmickRank(recommendedLv, rankOffset = 0) {
  return Math.max(2, Math.floor((recommendedLv || 6) / 5) + 1 + rankOffset);
}
