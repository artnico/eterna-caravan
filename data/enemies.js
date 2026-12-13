/**
 * モンスター・ボスのマスターデータ
 */

export const ENEMIES = [
  {
    id: "green_slime",
    name: "グリーンスライム",
    level: 1,
    element: "none",
    weaknesses: ["wind", "fire"],
    resistances: [],
    description: "緑風街道に数多く生息する柔らかな魔物。初心者冒険者の良い練習相手。",
    stats: {
      HP: 58,
      MP: 10,
      ATK: 15,
      DEF: 9,
      MATK: 6,
      MDEF: 6,
      SPD: 10,
      TEC: 7
    },
    exp: 14,
    gold: 8,
    equip_drop_rate: 0.16,
    material_drops: [
      { material_id: "mat_slime_gel", chance: 0.35 }
    ],
    skills: ["skill_enemy_tackle"]
  },
  {
    id: "wind_slime",
    name: "ウィンドスライム",
    level: 2,
    element: "wind",
    weaknesses: ["fire"],
    resistances: ["wind"],
    description: "風の精霊力を帯びたスライム。素早い動きから風の刃を放つ。",
    stats: {
      HP: 82,
      MP: 14,
      ATK: 19,
      DEF: 12,
      MATK: 13,
      MDEF: 11,
      SPD: 14,
      TEC: 9
    },
    exp: 22,
    gold: 13,
    equip_drop_rate: 0.22,
    material_drops: [
      { material_id: "mat_slime_gel", chance: 0.22 },
      { material_id: "mat_wind_feather", chance: 0.28 }
    ],
    skills: ["skill_enemy_tackle", "skill_enemy_wind_cutter"]
  },
  {
    id: "highway_goblin",
    name: "街道ゴブリン",
    level: 3,
    element: "none",
    weaknesses: ["fire", "thunder"],
    resistances: [],
    description: "街道を荒らす小鬼。粗末な武器や装飾品を隠し持っている。",
    stats: {
      HP: 118,
      MP: 12,
      ATK: 24,
      DEF: 16,
      MATK: 8,
      MDEF: 10,
      SPD: 15,
      TEC: 11
    },
    exp: 32,
    gold: 20,
    equip_drop_rate: 0.28,
    material_drops: [
      { material_id: "mat_ancient_shard", chance: 0.22 }
    ],
    skills: ["skill_enemy_tackle"]
  },
  {
    id: "arcadia_wolf",
    name: "疾風の草原狼",
    level: 4,
    element: "wind",
    weaknesses: ["fire"],
    resistances: ["wind"],
    description: "古代遺跡の周囲を縄張りとする俊敏な狼。素早い連撃と風の刃を繰り出す。",
    stats: {
      HP: 195,
      MP: 16,
      ATK: 31,
      DEF: 22,
      MATK: 16,
      MDEF: 16,
      SPD: 19,
      TEC: 14
    },
    exp: 46,
    gold: 30,
    equip_drop_rate: 0.26,
    material_drops: [
      { material_id: "mat_wind_feather", chance: 0.35 }
    ],
    skills: ["skill_enemy_tackle", "skill_enemy_wind_cutter"]
  },
  {
    id: "ruin_golem",
    name: "遺跡の石像兵",
    level: 5,
    element: "earth",
    weaknesses: ["thunder", "water"],
    resistances: ["wind"],
    description: "高い物理防御を誇る古代の守護像。感電＋重撃の『超電導ブレイク』で装甲を貫きやすい。",
    stats: {
      HP: 290,
      MP: 14,
      ATK: 34,
      DEF: 52,
      MATK: 12,
      MDEF: 24,
      SPD: 11,
      TEC: 11
    },
    exp: 64,
    gold: 42,
    equip_drop_rate: 0.32,
    material_drops: [
      { material_id: "mat_ancient_shard", chance: 0.38 }
    ],
    skills: ["skill_enemy_tackle"]
  },
  {
    id: "chapel_skeleton",
    name: "礼拝堂の骸骨剣士",
    level: 6,
    element: "none",
    weaknesses: ["fire", "thunder"],
    resistances: [],
    description: "忘れられた礼拝堂を彷徨う古の剣士。鋭い斬撃で侵入者を迎え撃つ。",
    stats: {
      HP: 230,
      MP: 16,
      ATK: 34,
      DEF: 24,
      MATK: 10,
      MDEF: 18,
      SPD: 15,
      TEC: 13
    },
    exp: 72,
    gold: 48,
    equip_drop_rate: 0.34,
    material_drops: [
      { material_id: "mat_ancient_shard", chance: 0.42 }
    ],
    skills: ["skill_enemy_tackle"]
  },
  {
    id: "boss_chapel_warden",
    name: "古代礼拝堂の守護騎士",
    level: 7,
    is_boss: true,
    element: "none",
    weaknesses: ["thunder", "fire"],
    resistances: [],
    description: "地下礼拝堂の最奥を守る古の騎士霊。大技の予兆が見えたら超電導ブレイクで阻止しよう！",
    stats: {
      HP: 520,
      MP: 40,
      ATK: 38,
      DEF: 36,
      MATK: 20,
      MDEF: 26,
      SPD: 14,
      TEC: 14
    },
    charge_interval: 3,
    charge_skill_id: "skill_boss_holy_cleave",
    charge_warning: "守護騎士が聖剣を掲げ、大技『裁きの大剣撃』を溜めている…！",
    exp: 160,
    gold: 150,
    equip_drop_rate: 1.0,
    material_drops: [
      { material_id: "mat_ancient_shard", chance: 1.0 }
    ],
    skills: ["skill_enemy_tackle"]
  },
  {
    id: "boss_checkpoint_knight",
    name: "機甲隊長バルド",
    level: 8,
    is_boss: true,
    element: "thunder",
    weaknesses: ["thunder", "water"],
    resistances: [],
    description: "潮風の国境関所を預かる重装甲の隊長。主砲チャージの予兆中にブレイクを狙え！",
    stats: {
      HP: 640,
      MP: 50,
      ATK: 42,
      DEF: 44,
      MATK: 26,
      MDEF: 28,
      SPD: 15,
      TEC: 15
    },
    charge_interval: 3,
    charge_skill_id: "skill_boss_tempest_cannon",
    charge_warning: "機甲隊長バルドが主砲を展開し、大技『機甲轟雷砲』をチャージしている…！",
    exp: 220,
    gold: 220,
    equip_drop_rate: 1.0,
    material_drops: [
      { material_id: "mat_ancient_shard", chance: 1.0 }
    ],
    skills: ["skill_enemy_tackle", "skill_enemy_shock_sting"]
  },
  {
    id: "beluga_crab",
    name: "珊瑚甲羅の巨蟹",
    level: 9,
    element: "water",
    weaknesses: ["thunder"],
    resistances: ["water"],
    description: "運河や浅瀬に棲む巨大な蟹。頑丈な甲羅と高圧の水流攻撃を持つ。",
    stats: {
      HP: 340,
      MP: 20,
      ATK: 42,
      DEF: 45,
      MATK: 16,
      MDEF: 24,
      SPD: 13,
      TEC: 12
    },
    exp: 88,
    gold: 60,
    equip_drop_rate: 0.30,
    material_drops: [
      { material_id: "mat_beluga_scale", chance: 0.40 }
    ],
    skills: ["skill_enemy_tackle", "skill_enemy_water_jet"]
  },
  {
    id: "storm_jelly",
    name: "雷雲クラゲ",
    level: 10,
    element: "thunder",
    weaknesses: ["earth", "fire"],
    resistances: ["thunder"],
    description: "雷気を帯びて漂う海洋魔物。素早い行動と痺れ触手に注意。",
    stats: {
      HP: 310,
      MP: 28,
      ATK: 32,
      DEF: 26,
      MATK: 44,
      MDEF: 34,
      SPD: 19,
      TEC: 15
    },
    exp: 102,
    gold: 72,
    equip_drop_rate: 0.32,
    material_drops: [
      { material_id: "mat_beluga_pearl", chance: 0.30 }
    ],
    skills: ["skill_enemy_shock_sting"]
  },
  {
    id: "deep_sahuagin",
    name: "深海槍兵サハギン",
    level: 12,
    element: "water",
    weaknesses: ["thunder"],
    resistances: ["water"],
    description: "雷鳴の珊瑚礁を守る精鋭の海魔。高い攻撃力と機動力で襲いかかる。",
    stats: {
      HP: 430,
      MP: 26,
      ATK: 52,
      DEF: 38,
      MATK: 24,
      MDEF: 30,
      SPD: 21,
      TEC: 16
    },
    exp: 135,
    gold: 95,
    equip_drop_rate: 0.35,
    material_drops: [
      { material_id: "mat_beluga_scale", chance: 0.45 },
      { material_id: "mat_beluga_pearl", chance: 0.28 }
    ],
    skills: ["skill_enemy_tackle", "skill_enemy_water_jet"]
  }
];

/**
 * 敵IDからモンスターデータを取得する
 * @param {string} enemyId
 * @returns {object|undefined}
 */
export function getEnemyById(enemyId) {
  return ENEMIES.find((enemy) => enemy.id === enemyId);
}
