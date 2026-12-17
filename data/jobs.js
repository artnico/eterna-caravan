/**
 * ジョブツリー（Tier 1〜3 全21職）・成長傾向・解放条件のマスターデータ
 */

export const JOBS = [
  // === Tier 1：基本職（5種） ===
  {
    id: "warrior",
    name: "戦士",
    tier: 1,
    role: "前衛タンク・物理火力",
    description: "HPと物理防御に優れ、剣・斧と盾で前線を支える基本職。",
    unlock_conditions: null,
    stat_multipliers: {
      HP: 1.15,
      MP: 0.90,
      ATK: 1.15,
      DEF: 1.15,
      MATK: 0.80,
      MDEF: 0.90,
      SPD: 1.00,
      TEC: 1.00,
      LUK: 1.00
    },
    level_up_growth: {
      HP: 12,
      MP: 2,
      ATK: 3,
      DEF: 2,
      MATK: 1,
      MDEF: 1,
      SPD: 1,
      TEC: 1,
      LUK: 1
    },
    equip_weapons: ["sword", "axe"],
    fixed_skills: [
      "skill_slash",
      "skill_guard_stance",
      "skill_heavy_cleave",
      "passive_iron_body"
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_war_whirlwind" },
      { level: 7, skillId: "passive_war_counter" },
      { level: 10, skillId: "skill_war_earth_shatter" }
    ]
  },
  {
    id: "mage",
    name: "魔術師",
    tier: 1,
    role: "後衛・属性魔法アタッカー",
    description: "火・雷・氷などの属性魔法と状態異常の起点を得意とする基本職。",
    unlock_conditions: null,
    stat_multipliers: {
      HP: 0.85,
      MP: 1.30,
      ATK: 0.80,
      DEF: 0.85,
      MATK: 1.30,
      MDEF: 1.20,
      SPD: 1.00,
      TEC: 1.05,
      LUK: 1.00
    },
    level_up_growth: {
      HP: 7,
      MP: 6,
      ATK: 1,
      DEF: 1,
      MATK: 4,
      MDEF: 2,
      SPD: 1,
      TEC: 2,
      LUK: 1
    },
    equip_weapons: ["staff", "wand"],
    fixed_skills: [
      "skill_fireball",
      "skill_thunder_shot",
      "skill_frost_bolt",
      "passive_arcane_mind"
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_mage_aqua_wave" },
      { level: 7, skillId: "passive_mage_mana_flow" },
      { level: 10, skillId: "skill_mage_meteor_spark" }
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
      TEC: 1.25,
      LUK: 1.25
    },
    level_up_growth: {
      HP: 8,
      MP: 3,
      ATK: 2,
      DEF: 2,
      MATK: 1,
      MDEF: 1,
      SPD: 3,
      TEC: 3,
      LUK: 3
    },
    equip_weapons: ["dagger", "bow"],
    fixed_skills: [
      "skill_poison_fang",
      "skill_gale_edge",
      "skill_assassin_rush",
      "passive_treasure_hunter"
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_thief_quick_step" },
      { level: 7, skillId: "passive_thief_follow_up" },
      { level: 10, skillId: "skill_thief_shadow_fang" }
    ]
  },
  {
    id: "cleric",
    name: "聖職者",
    tier: 1,
    role: "後衛・回復支援・聖魔法",
    description: "味方を癒やす治癒術と聖属性魔法でパーティの生存力を高める基本職。",
    unlock_conditions: null,
    stat_multipliers: {
      HP: 1.00,
      MP: 1.25,
      ATK: 0.85,
      DEF: 0.95,
      MATK: 1.20,
      MDEF: 1.25,
      SPD: 1.00,
      TEC: 1.00,
      LUK: 1.05
    },
    level_up_growth: {
      HP: 9,
      MP: 5,
      ATK: 1,
      DEF: 2,
      MATK: 3,
      MDEF: 3,
      SPD: 1,
      TEC: 1,
      LUK: 1
    },
    equip_weapons: ["staff", "mace"],
    fixed_skills: [
      "skill_heal",
      "skill_holy_light",
      "skill_meditate",
      "passive_holy_grace"
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_cleric_group_heal" },
      { level: 7, skillId: "passive_cleric_sanctuary" },
      { level: 10, skillId: "skill_cleric_star_judgment" }
    ]
  },
  {
    id: "engineer",
    name: "機工士",
    tier: 1,
    role: "後衛・魔導銃・貫通射撃",
    description: "属性弾や徹甲弾で敵の装甲を撃ち抜き、状態異常連携も支える基本職。",
    unlock_conditions: null,
    stat_multipliers: {
      HP: 0.95,
      MP: 1.05,
      ATK: 1.15,
      DEF: 0.95,
      MATK: 1.00,
      MDEF: 0.95,
      SPD: 1.10,
      TEC: 1.20,
      LUK: 1.05
    },
    level_up_growth: {
      HP: 8,
      MP: 3,
      ATK: 3,
      DEF: 2,
      MATK: 2,
      MDEF: 1,
      SPD: 2,
      TEC: 3,
      LUK: 1
    },
    equip_weapons: ["gun", "bow"],
    fixed_skills: [
      "skill_thunder_rifle",
      "skill_flare_cannon",
      "skill_armor_piercer",
      "passive_mechanic_eye"
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_eng_frost_shot" },
      { level: 7, skillId: "passive_eng_pierce_sight" },
      { level: 10, skillId: "skill_eng_rail_barrage" }
    ]
  },

  // === Tier 2：上位職（10種） ===
  {
    id: "paladin",
    name: "聖騎士",
    tier: 2,
    role: "前衛鉄壁タンク・全体治癒",
    description: "強固な守りと全体回復・重撃盾技を兼ね備えた騎士の上位職。",
    unlock_conditions: {
      jobs: { warrior: 15, cleric: 8 },
      masteries: { swordsmanship: 6, shield_arts: 5 }
    },
    stat_multipliers: {
      HP: 1.25,
      MP: 1.05,
      ATK: 1.15,
      DEF: 1.30,
      MATK: 0.95,
      MDEF: 1.15,
      SPD: 0.95,
      TEC: 1.00,
      LUK: 1.05
    },
    level_up_growth: {
      HP: 15,
      MP: 4,
      ATK: 3,
      DEF: 4,
      MATK: 2,
      MDEF: 2,
      SPD: 1,
      TEC: 1,
      LUK: 1
    },
    equip_weapons: ["sword", "mace"],
    fixed_skills: [
      "skill_shield_bash",
      "skill_heavy_cleave",
      "skill_holy_aegis",
      "passive_guardian_vow"
    ]
  },
  {
    id: "berserker",
    name: "狂戦士",
    tier: 2,
    role: "前衛・破砕特化アタッカー",
    description: "圧倒的な物理火力と大斧・大剣の一撃で敵を粉砕する物理特化職。",
    unlock_conditions: {
      jobs: { warrior: 15 },
      masteries: { swordsmanship: 8 }
    },
    stat_multipliers: {
      HP: 1.25,
      MP: 0.85,
      ATK: 1.35,
      DEF: 1.05,
      MATK: 0.75,
      MDEF: 0.85,
      SPD: 1.05,
      TEC: 1.05,
      LUK: 0.95
    },
    level_up_growth: {
      HP: 14,
      MP: 2,
      ATK: 5,
      DEF: 2,
      MATK: 1,
      MDEF: 1,
      SPD: 2,
      TEC: 1,
      LUK: 1
    },
    equip_weapons: ["axe", "greatsword"],
    fixed_skills: [
      "skill_berserk_cleave",
      "skill_earthquake_smash",
      "skill_guard_stance",
      "passive_bloodlust"
    ]
  },
  {
    id: "assassin",
    name: "暗殺者",
    tier: 2,
    role: "前衛・状態異常連撃特化",
    description: "毒と闇の短剣技を駆使し、状態異常の敵へ多段追撃を叩き込む。",
    unlock_conditions: {
      jobs: { thief: 15 },
      masteries: { dagger_arts: 8 }
    },
    stat_multipliers: {
      HP: 0.95,
      MP: 1.00,
      ATK: 1.20,
      DEF: 0.90,
      MATK: 0.95,
      MDEF: 0.95,
      SPD: 1.35,
      TEC: 1.35,
      LUK: 1.15
    },
    level_up_growth: {
      HP: 9,
      MP: 3,
      ATK: 3,
      DEF: 1,
      MATK: 1,
      MDEF: 1,
      SPD: 4,
      TEC: 4,
      LUK: 2
    },
    equip_weapons: ["dagger", "sword"],
    fixed_skills: [
      "skill_poison_fang",
      "skill_shadow_execute",
      "skill_assassin_rush",
      "passive_deadly_edge"
    ]
  },
  {
    id: "hunter",
    name: "狩人",
    tier: 2,
    role: "後衛・高会心スナイパー",
    description: "風と氷の矢で遠くから的確に弱点と状態異常を射抜く弓の上位職。",
    unlock_conditions: {
      jobs: { thief: 15 },
      masteries: { ranged_gun_arts: 6, wind_magic: 5 }
    },
    stat_multipliers: {
      HP: 1.00,
      MP: 1.05,
      ATK: 1.25,
      DEF: 0.95,
      MATK: 0.95,
      MDEF: 0.95,
      SPD: 1.25,
      TEC: 1.30,
      LUK: 1.20
    },
    level_up_growth: {
      HP: 10,
      MP: 3,
      ATK: 4,
      DEF: 2,
      MATK: 1,
      MDEF: 1,
      SPD: 3,
      TEC: 3,
      LUK: 2
    },
    equip_weapons: ["bow", "gun"],
    fixed_skills: [
      "skill_snipe_arrow",
      "skill_frost_arrow",
      "skill_evasive_step",
      "passive_hawk_eye"
    ]
  },
  {
    id: "archmage",
    name: "大魔導士",
    tier: 2,
    role: "後衛・全体殲滅魔導",
    description: "隕石・雷・重力の広範囲魔導を自在に操る魔術師の上位職。",
    unlock_conditions: {
      jobs: { mage: 15 },
      masteries: { fire_magic: 6, thunder_magic: 6 }
    },
    stat_multipliers: {
      HP: 0.90,
      MP: 1.40,
      ATK: 0.75,
      DEF: 0.85,
      MATK: 1.45,
      MDEF: 1.30,
      SPD: 1.05,
      TEC: 1.15,
      LUK: 1.00
    },
    level_up_growth: {
      HP: 8,
      MP: 7,
      ATK: 1,
      DEF: 1,
      MATK: 5,
      MDEF: 3,
      SPD: 1,
      TEC: 2,
      LUK: 1
    },
    equip_weapons: ["staff", "wand"],
    fixed_skills: [
      "skill_meteor_flare",
      "skill_thunder_shot",
      "skill_gravity_crush",
      "passive_grand_arcana"
    ]
  },
  {
    id: "warlock",
    name: "呪術師",
    tier: 2,
    role: "後衛・状態異常デバッファー",
    description: "毒・防御低下・凍結など多様な弱体を敵に刻み込む闇魔導の専門家。",
    unlock_conditions: {
      jobs: { mage: 15 },
      masteries: { water_ice_magic: 7, appraisal_treasure: 5 }
    },
    stat_multipliers: {
      HP: 0.95,
      MP: 1.30,
      ATK: 0.80,
      DEF: 0.90,
      MATK: 1.35,
      MDEF: 1.25,
      SPD: 1.10,
      TEC: 1.25,
      LUK: 1.05
    },
    level_up_growth: {
      HP: 9,
      MP: 6,
      ATK: 1,
      DEF: 1,
      MATK: 4,
      MDEF: 3,
      SPD: 2,
      TEC: 3,
      LUK: 2
    },
    equip_weapons: ["wand", "staff"],
    fixed_skills: [
      "skill_dark_curse",
      "skill_abyss_bind",
      "skill_frost_bolt",
      "passive_curse_master"
    ]
  },
  {
    id: "priest",
    name: "司祭",
    tier: 2,
    role: "後衛・全体回復＆聖光殲滅",
    description: "パーティ全体回復と強力な聖属性全体魔法で旅団を支える高位聖職者。",
    unlock_conditions: {
      jobs: { cleric: 15 },
      masteries: { holy_healing: 8 }
    },
    stat_multipliers: {
      HP: 1.05,
      MP: 1.35,
      ATK: 0.85,
      DEF: 1.00,
      MATK: 1.30,
      MDEF: 1.35,
      SPD: 1.05,
      TEC: 1.05,
      LUK: 1.10
    },
    level_up_growth: {
      HP: 10,
      MP: 6,
      ATK: 1,
      DEF: 2,
      MATK: 4,
      MDEF: 4,
      SPD: 1,
      TEC: 1,
      LUK: 2
    },
    equip_weapons: ["staff", "mace"],
    fixed_skills: [
      "skill_group_heal",
      "skill_heal",
      "skill_divine_judgment",
      "passive_holy_grace"
    ]
  },
  {
    id: "battle_maiden",
    name: "戦巫女",
    tier: 2,
    role: "前衛・聖槍アタッカー＆支援",
    description: "槍を振るって前線で戦いながら治癒もこなす万能の守護巫女。",
    unlock_conditions: {
      jobs: { cleric: 12, warrior: 10 },
      masteries: { holy_healing: 6, swordsmanship: 5 }
    },
    stat_multipliers: {
      HP: 1.15,
      MP: 1.15,
      ATK: 1.20,
      DEF: 1.10,
      MATK: 1.15,
      MDEF: 1.15,
      SPD: 1.15,
      TEC: 1.10,
      LUK: 1.05
    },
    level_up_growth: {
      HP: 12,
      MP: 4,
      ATK: 3,
      DEF: 2,
      MATK: 3,
      MDEF: 2,
      SPD: 2,
      TEC: 2,
      LUK: 2
    },
    equip_weapons: ["spear", "mace"],
    fixed_skills: [
      "skill_sacred_lance",
      "skill_heal",
      "skill_holy_light",
      "passive_holy_grace"
    ]
  },
  {
    id: "magi_gunner",
    name: "魔導砲手",
    tier: 2,
    role: "後衛・全体電磁砲＆重火器",
    description: "魔導レールガンと徹甲弾で敵陣を吹き飛ばす重火力ガンナー。",
    unlock_conditions: {
      jobs: { engineer: 15 },
      masteries: { ranged_gun_arts: 7, thunder_magic: 5 }
    },
    stat_multipliers: {
      HP: 1.00,
      MP: 1.15,
      ATK: 1.30,
      DEF: 1.00,
      MATK: 1.15,
      MDEF: 1.00,
      SPD: 1.15,
      TEC: 1.25,
      LUK: 1.05
    },
    level_up_growth: {
      HP: 10,
      MP: 4,
      ATK: 4,
      DEF: 2,
      MATK: 2,
      MDEF: 2,
      SPD: 2,
      TEC: 3,
      LUK: 1
    },
    equip_weapons: ["gun", "bow"],
    fixed_skills: [
      "skill_railgun_barrage",
      "skill_armor_piercer",
      "skill_thunder_rifle",
      "passive_mechanic_eye"
    ]
  },
  {
    id: "alchemist",
    name: "錬金術師",
    tier: 2,
    role: "後衛・状態異常爆薬＆エリクサー",
    description: "毒炎フラスコで状態異常を撒きつつエリクサーで味方全体を支える技師。",
    unlock_conditions: {
      jobs: { engineer: 12, mage: 10 },
      masteries: { fire_magic: 6, gathering_excavation: 5 }
    },
    stat_multipliers: {
      HP: 1.00,
      MP: 1.25,
      ATK: 1.00,
      DEF: 1.00,
      MATK: 1.25,
      MDEF: 1.15,
      SPD: 1.10,
      TEC: 1.25,
      LUK: 1.20
    },
    level_up_growth: {
      HP: 10,
      MP: 5,
      ATK: 2,
      DEF: 2,
      MATK: 4,
      MDEF: 2,
      SPD: 2,
      TEC: 3,
      LUK: 3
    },
    equip_weapons: ["gun", "wand"],
    fixed_skills: [
      "skill_alch_bomb",
      "skill_alch_elixir",
      "skill_aqua_shot",
      "passive_arcane_mind"
    ]
  },

  // === Tier 3：複合・特化職（6種） ===
  {
    id: "magic_swordsman",
    name: "魔剣士",
    tier: 3,
    role: "前衛・物理×魔法複合アタッカー",
    description: "剣に属性を宿し、物理と魔法の複合倍率で斬り裂く上位複合職。",
    unlock_conditions: {
      jobs: { warrior: 15, mage: 15 },
      masteries: { magic_swordsmanship: 5 }
    },
    stat_multipliers: {
      HP: 1.15,
      MP: 1.15,
      ATK: 1.25,
      DEF: 1.05,
      MATK: 1.25,
      MDEF: 1.05,
      SPD: 1.10,
      TEC: 1.10,
      LUK: 1.05
    },
    level_up_growth: {
      HP: 13,
      MP: 6,
      ATK: 4,
      DEF: 2,
      MATK: 4,
      MDEF: 2,
      SPD: 2,
      TEC: 2,
      LUK: 2
    },
    equip_weapons: ["sword", "greatsword"],
    fixed_skills: [
      "skill_flame_slash",
      "skill_frost_blade",
      "skill_thunder_blade",
      "passive_spellblade"
    ]
  },
  {
    id: "pirate",
    name: "海賊",
    tier: 3,
    role: "前衛/後衛・水銃連携＆高トレハン",
    description: "群島連合ベルーガ仕込みの水圧乱射と豪運で財宝を奪い取る自由の複合職。",
    unlock_conditions: {
      jobs: { thief: 18, engineer: 15 },
      masteries: { dagger_arts: 7, ranged_gun_arts: 7 }
    },
    stat_multipliers: {
      HP: 1.10,
      MP: 1.05,
      ATK: 1.25,
      DEF: 1.00,
      MATK: 1.00,
      MDEF: 1.00,
      SPD: 1.35,
      TEC: 1.30,
      LUK: 1.40
    },
    level_up_growth: {
      HP: 11,
      MP: 4,
      ATK: 4,
      DEF: 2,
      MATK: 2,
      MDEF: 1,
      SPD: 4,
      TEC: 3,
      LUK: 4
    },
    equip_weapons: ["sword", "gun"],
    fixed_skills: [
      "skill_pirate_barrage",
      "skill_gale_edge",
      "skill_assassin_rush",
      "passive_pirate_luck"
    ]
  },
  {
    id: "dragoon",
    name: "竜騎兵",
    tier: 3,
    role: "前衛・風槍の超重撃アタッカー",
    description: "機工技術と槍術を融合し、空中からの竜槍一閃で敵を穿つ複合職。",
    unlock_conditions: {
      jobs: { warrior: 18, battle_maiden: 12 },
      masteries: { spear_arts: 7, wind_magic: 5 }
    },
    stat_multipliers: {
      HP: 1.25,
      MP: 1.05,
      ATK: 1.35,
      DEF: 1.20,
      MATK: 0.95,
      MDEF: 1.00,
      SPD: 1.25,
      TEC: 1.15,
      LUK: 1.05
    },
    level_up_growth: {
      HP: 14,
      MP: 3,
      ATK: 5,
      DEF: 3,
      MATK: 1,
      MDEF: 2,
      SPD: 3,
      TEC: 2,
      LUK: 2
    },
    equip_weapons: ["spear", "greatsword"],
    fixed_skills: [
      "skill_dragon_dive",
      "skill_sacred_lance",
      "skill_armor_piercer",
      "passive_dragon_soul"
    ]
  },
  {
    id: "sage",
    name: "賢者",
    tier: 3,
    role: "後衛・全能大魔法＆全体治癒",
    description: "究明された黒と白の魔導を同時に操り、攻撃も回復も最高峰でこなす複合職。",
    unlock_conditions: {
      jobs: { archmage: 15, priest: 15 },
      masteries: { fire_magic: 8, holy_healing: 8 }
    },
    stat_multipliers: {
      HP: 1.00,
      MP: 1.45,
      ATK: 0.80,
      DEF: 0.95,
      MATK: 1.45,
      MDEF: 1.40,
      SPD: 1.10,
      TEC: 1.20,
      LUK: 1.10
    },
    level_up_growth: {
      HP: 10,
      MP: 8,
      ATK: 1,
      DEF: 2,
      MATK: 5,
      MDEF: 4,
      SPD: 2,
      TEC: 2,
      LUK: 2
    },
    equip_weapons: ["staff", "wand"],
    fixed_skills: [
      "skill_group_heal",
      "skill_meteor_flare",
      "skill_divine_judgment",
      "passive_sage_wisdom"
    ]
  },
  {
    id: "shadow_binder",
    name: "影縫い",
    tier: 3,
    role: "前衛/後衛・呪詛起点＆暗殺連撃",
    description: "自ら毒と防御低下の呪詛を刻み、そのまま急所連撃を叩き込む自己完結の複合職。",
    unlock_conditions: {
      jobs: { assassin: 15, warlock: 15 },
      masteries: { dagger_arts: 8, dark_curse: 7 }
    },
    stat_multipliers: {
      HP: 1.05,
      MP: 1.20,
      ATK: 1.25,
      DEF: 0.95,
      MATK: 1.25,
      MDEF: 1.15,
      SPD: 1.35,
      TEC: 1.35,
      LUK: 1.15
    },
    level_up_growth: {
      HP: 10,
      MP: 5,
      ATK: 4,
      DEF: 2,
      MATK: 3,
      MDEF: 2,
      SPD: 4,
      TEC: 4,
      LUK: 2
    },
    equip_weapons: ["dagger", "wand"],
    fixed_skills: [
      "skill_abyss_bind",
      "skill_dark_curse",
      "skill_shadow_needle",
      "passive_deadly_edge"
    ]
  },
  {
    id: "aegis_machina",
    name: "重装機神",
    tier: 3,
    role: "前衛・最硬装甲＆全体重撃砲",
    description: "鉄壁の重装甲と全体貫通電磁砲・全体治癒を併せ持つ最強クラスの複合職。",
    unlock_conditions: {
      jobs: { paladin: 15, magi_gunner: 15 },
      masteries: { heavy_artillery_arts: 5 }
    },
    stat_multipliers: {
      HP: 1.35,
      MP: 1.15,
      ATK: 1.35,
      DEF: 1.40,
      MATK: 1.05,
      MDEF: 1.20,
      SPD: 1.00,
      TEC: 1.20,
      LUK: 1.00
    },
    level_up_growth: {
      HP: 16,
      MP: 4,
      ATK: 4,
      DEF: 4,
      MATK: 2,
      MDEF: 3,
      SPD: 2,
      TEC: 2,
      LUK: 1
    },
    equip_weapons: ["gun", "sword"],
    fixed_skills: [
      "skill_aegis_buster",
      "skill_shield_bash",
      "skill_holy_aegis",
      "passive_aegis_core"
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

/**
 * 指定ジョブとジョブLvで習得済みのスキルID一覧（固定＋段階習得）を重複除去で返す
 * @param {object|undefined} jobDef
 * @param {number} [jobLevel=1]
 * @returns {Array<string>}
 */
export function getJobLearnedSkillIds(jobDef, jobLevel = 1) {
  if (!jobDef) return [];
  const ids = [...(jobDef.fixed_skills || [])];
  for (const entry of jobDef.learnable_skills || []) {
    if ((jobLevel || 1) >= (entry.level || 1) && entry.skillId && !ids.includes(entry.skillId)) {
      ids.push(entry.skillId);
    }
  }
  return ids;
}
