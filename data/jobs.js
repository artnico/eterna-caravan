/**
 * ジョブツリー・成長傾向・解放条件のマスターデータ
 */

export const JOBS = [
  {
    id: "warrior",
    name: "戦士",
    tier: 1,
    role: "前衛タンク・物理火力",
    description: "HPと物理防御に優れ、剣と鎧で前線を支える基本職。",
    unlock_conditions: null,
    stat_multipliers: {
      HP: 1.15,
      MP: 0.90,
      ATK: 1.15,
      DEF: 1.15,
      MATK: 0.80,
      MDEF: 0.90,
      SPD: 1.00,
      TEC: 1.00
    },
    level_up_growth: {
      HP: 12,
      MP: 2,
      ATK: 3,
      DEF: 2,
      MATK: 1,
      MDEF: 1,
      SPD: 1,
      TEC: 1
    },
    equip_weapons: ["sword", "axe"],
    fixed_skills: [
      "skill_slash",
      "skill_guard_stance",
      "skill_heavy_cleave",
      "passive_iron_body"
    ]
  },
  {
    id: "mage",
    name: "魔術師",
    tier: 1,
    role: "後衛・属性範囲火力",
    description: "火・雷などの属性魔法と状態異常の起点を得意とする基本職。",
    unlock_conditions: null,
    stat_multipliers: {
      HP: 0.85,
      MP: 1.30,
      ATK: 0.80,
      DEF: 0.85,
      MATK: 1.30,
      MDEF: 1.20,
      SPD: 1.00,
      TEC: 1.05
    },
    level_up_growth: {
      HP: 7,
      MP: 6,
      ATK: 1,
      DEF: 1,
      MATK: 4,
      MDEF: 2,
      SPD: 1,
      TEC: 2
    },
    equip_weapons: ["staff", "wand"],
    fixed_skills: [
      "skill_fireball",
      "skill_thunder_shot",
      "skill_frost_bolt",
      "passive_arcane_mind"
    ]
  },
  {
    id: "thief",
    name: "盗賊",
    tier: 1,
    role: "前衛/後衛・手数・トレハン",
    description: "高い行動速度と会心率、ドロップ率UPを備えるトレハン基本職。",
    unlock_conditions: null,
    stat_multipliers: {
      HP: 0.95,
      MP: 0.95,
      ATK: 1.05,
      DEF: 0.90,
      MATK: 0.90,
      MDEF: 0.95,
      SPD: 1.25,
      TEC: 1.25
    },
    level_up_growth: {
      HP: 8,
      MP: 3,
      ATK: 2,
      DEF: 2,
      MATK: 1,
      MDEF: 1,
      SPD: 3,
      TEC: 3
    },
    equip_weapons: ["dagger", "bow"],
    fixed_skills: [
      "skill_poison_fang",
      "skill_gale_edge",
      "skill_assassin_rush",
      "passive_treasure_hunter"
    ]
  },
  {
    id: "magic_swordsman",
    name: "魔剣士",
    tier: 3,
    role: "前衛・物理×魔法複合アタッカー",
    description: "剣に属性を宿し、物理と魔法の複合倍率で斬り裂く上位複合職。",
    unlock_conditions: {
      jobs: { warrior: 5, mage: 5 },
      masteries: { magic_swordsmanship: 3 }
    },
    stat_multipliers: {
      HP: 1.15,
      MP: 1.15,
      ATK: 1.25,
      DEF: 1.05,
      MATK: 1.25,
      MDEF: 1.05,
      SPD: 1.10,
      TEC: 1.10
    },
    level_up_growth: {
      HP: 13,
      MP: 6,
      ATK: 4,
      DEF: 2,
      MATK: 4,
      MDEF: 2,
      SPD: 2,
      TEC: 2
    },
    equip_weapons: ["sword", "greatsword"],
    fixed_skills: [
      "skill_flame_slash",
      "skill_frost_blade",
      "skill_thunder_blade",
      "passive_spellblade"
    ]
  }
];

/**
 * ジョブIDからジョブデータを取得する
 * @param {string} jobId
 * @returns {object|undefined}
 */
export function getJobById(jobId) {
  return JOBS.find((job) => job.id === jobId);
}
