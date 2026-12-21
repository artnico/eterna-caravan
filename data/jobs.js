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
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_pal_holy_cross" },
      { level: 7, skillId: "passive_pal_fortress" },
      { level: 10, skillId: "skill_pal_judgment_aegis" }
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
      masteries: { axe_arts: 6 }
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
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_ber_blood_cleave" },
      { level: 7, skillId: "passive_ber_fury" },
      { level: 10, skillId: "skill_ber_cataclysm_axe" }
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
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_asn_venom_burst" },
      { level: 7, skillId: "passive_asn_lethal" },
      { level: 10, skillId: "skill_asn_phantom_dance" }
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
      masteries: { bow_arts: 6, wind_magic: 5 }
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
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_hnt_gale_volley" },
      { level: 7, skillId: "passive_hnt_marksman" },
      { level: 10, skillId: "skill_hnt_starfall_arrow" }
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
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_arc_tri_flare" },
      { level: 7, skillId: "passive_arc_overload" },
      { level: 10, skillId: "skill_arc_supernova" }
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
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_wlk_miasma_wave" },
      { level: 7, skillId: "passive_wlk_hex_master" },
      { level: 10, skillId: "skill_wlk_soul_eclipse" }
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
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_pri_sanctuary_ray" },
      { level: 7, skillId: "passive_pri_blessing" },
      { level: 10, skillId: "skill_pri_miracle_hymn" }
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
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_bmd_celestial_thrust" },
      { level: 7, skillId: "passive_bmd_war_prayer" },
      { level: 10, skillId: "skill_bmd_valkyrie_hymn" }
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
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_mgn_cluster_shell" },
      { level: 7, skillId: "passive_mgn_overcharge" },
      { level: 10, skillId: "skill_mgn_omega_cannon" }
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
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_alc_acid_flask" },
      { level: 7, skillId: "passive_alc_catalyst" },
      { level: 10, skillId: "skill_alc_philosopher_brew" }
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
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_msw_elemental_drive" },
      { level: 7, skillId: "passive_msw_runic_edge" },
      { level: 10, skillId: "skill_msw_astral_saber" }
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
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_pir_storm_cutlass" },
      { level: 7, skillId: "passive_pir_plunder_king" },
      { level: 10, skillId: "skill_pir_kraken_broadside" }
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
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_drg_tempest_lance" },
      { level: 7, skillId: "passive_drg_sky_crest" },
      { level: 10, skillId: "skill_drg_dragon_nova" }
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
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_sag_prism_ray" },
      { level: 7, skillId: "passive_sag_omni_mind" },
      { level: 10, skillId: "skill_sag_genesis_miracle" }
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
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_shb_curse_stitch" },
      { level: 7, skillId: "passive_shb_night_veil" },
      { level: 10, skillId: "skill_shb_abyss_execution" }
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
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_aeg_iron_salvo" },
      { level: 7, skillId: "passive_aeg_titan_frame" },
      { level: 10, skillId: "skill_aeg_orbital_buster" }
    ]
  },

  // === 新規 Tier 2（上位職 +5職＝計15職） ===
  {
    id: "kengo",
    name: "剣豪",
    tier: 2,
    role: "前衛・居合会心・反撃剣士",
    description: "研ぎ澄まされた一閃と反撃を極める孤高の剣士。見切り術を活かした攻防一体の立ち回りが光る。",
    unlock_conditions: {
      jobs: { warrior: 15 },
      masteries: { swordsmanship: 7, guard_evasion_arts: 4 }
    },
    stat_multipliers: {
      HP: 1.05,
      MP: 0.95,
      ATK: 1.25,
      DEF: 1.00,
      MATK: 0.85,
      MDEF: 0.95,
      SPD: 1.20,
      TEC: 1.25,
      LUK: 1.05
    },
    level_up_growth: { HP: 11, MP: 3, ATK: 4, DEF: 2, MATK: 1, MDEF: 2, SPD: 3, TEC: 3, LUK: 1 },
    equip_weapons: ["sword", "greatsword"],
    fixed_skills: [
      "skill_kengo_iaido",
      "skill_kengo_twin_flash",
      "skill_guard_stance",
      "passive_kengo_mind_eye"
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_kengo_counter_slash" },
      { level: 7, skillId: "passive_kengo_blade_heart" },
      { level: 10, skillId: "skill_kengo_moon_sever" }
    ]
  },
  {
    id: "monk",
    name: "武闘家",
    tier: 2,
    role: "前衛・高速連打・体術使い",
    description: "体術を主軸に戦う高速連撃アタッカー。気功再生と行動後CT加速で手数を圧倒する。",
    unlock_conditions: {
      jobs: { thief: 12, warrior: 8 },
      masteries: { dagger_arts: 5, guard_evasion_arts: 3 }
    },
    stat_multipliers: {
      HP: 1.15,
      MP: 1.00,
      ATK: 1.20,
      DEF: 1.00,
      MATK: 0.90,
      MDEF: 0.95,
      SPD: 1.25,
      TEC: 1.20,
      LUK: 1.05
    },
    level_up_growth: { HP: 13, MP: 3, ATK: 4, DEF: 2, MATK: 1, MDEF: 2, SPD: 4, TEC: 3, LUK: 1 },
    equip_weapons: ["dagger"],
    fixed_skills: [
      "skill_monk_flurry",
      "skill_monk_chakra_heal",
      "skill_monk_impact_palm",
      "passive_monk_swift_body"
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_monk_gale_kick" },
      { level: 7, skillId: "passive_monk_iron_fist" },
      { level: 10, skillId: "skill_monk_dragon_fist" }
    ]
  },
  {
    id: "elementalist",
    name: "精霊術師",
    tier: 2,
    role: "後衛・水風土の元素連携術師",
    description: "氷水・疾風・大地の精霊を操り、多彩な状態異常でパーティの元素連携を生み出す魔導職。",
    unlock_conditions: {
      jobs: { mage: 15 },
      masteries: { water_ice_magic: 5, wind_magic: 5, earth_magic: 5 }
    },
    stat_multipliers: {
      HP: 0.90,
      MP: 1.30,
      ATK: 0.75,
      DEF: 0.85,
      MATK: 1.28,
      MDEF: 1.20,
      SPD: 1.10,
      TEC: 1.20,
      LUK: 1.05
    },
    level_up_growth: { HP: 8, MP: 6, ATK: 1, DEF: 1, MATK: 5, MDEF: 3, SPD: 2, TEC: 3, LUK: 1 },
    equip_weapons: ["wand", "staff"],
    fixed_skills: [
      "skill_ele_aqua_vortex",
      "skill_ele_gale_lance",
      "skill_ele_quake_spike",
      "passive_ele_harmony"
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_ele_frost_prison" },
      { level: 7, skillId: "passive_ele_spirit_flow" },
      { level: 10, skillId: "skill_ele_grand_element" }
    ]
  },
  {
    id: "holy_bard",
    name: "聖律詩人",
    tier: 2,
    role: "後衛・全体回復＆高速支援",
    description: "聖なる歌で仲間を癒やし、連携ダメージと行動回転を高める万能サポート職。",
    unlock_conditions: {
      jobs: { cleric: 15 },
      masteries: { holy_healing: 6, tactics_combo_arts: 4 }
    },
    stat_multipliers: {
      HP: 1.00,
      MP: 1.25,
      ATK: 0.90,
      DEF: 0.95,
      MATK: 1.18,
      MDEF: 1.20,
      SPD: 1.22,
      TEC: 1.15,
      LUK: 1.15
    },
    level_up_growth: { HP: 10, MP: 5, ATK: 2, DEF: 2, MATK: 4, MDEF: 3, SPD: 3, TEC: 2, LUK: 2 },
    equip_weapons: ["mace", "bow", "staff"],
    fixed_skills: [
      "skill_bard_hymn_heal",
      "skill_bard_tempo_shot",
      "skill_holy_light",
      "passive_bard_melody"
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_bard_resonate_chord" },
      { level: 7, skillId: "passive_bard_encore" },
      { level: 10, skillId: "skill_bard_grand_symphony" }
    ]
  },
  {
    id: "clock_knight",
    name: "機関騎士",
    tier: 2,
    role: "前衛・銃剣一体の装甲機士",
    description: "蒸気駆動の鎧を纏い、剣と魔導銃の双方で戦線を支える前衛ハイブリッド機工士。",
    unlock_conditions: {
      jobs: { engineer: 12, warrior: 10 },
      masteries: { ranged_gun_arts: 6, shield_arts: 4, smithing_alchemy: 3 }
    },
    stat_multipliers: {
      HP: 1.20,
      MP: 1.05,
      ATK: 1.18,
      DEF: 1.25,
      MATK: 1.00,
      MDEF: 1.05,
      SPD: 1.05,
      TEC: 1.18,
      LUK: 1.00
    },
    level_up_growth: { HP: 14, MP: 4, ATK: 3, DEF: 4, MATK: 2, MDEF: 2, SPD: 2, TEC: 3, LUK: 1 },
    equip_weapons: ["gun", "sword"],
    fixed_skills: [
      "skill_clk_gear_slash",
      "skill_clk_steam_shot",
      "skill_guard_stance",
      "passive_clk_armor_drive"
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_clk_overclock_strike" },
      { level: 7, skillId: "passive_clk_precision_frame" },
      { level: 10, skillId: "skill_clk_chrono_barrage" }
    ]
  },

  // === 新規 Tier 3（複合職 +6職＝計12職） ===
  {
    id: "blade_saint",
    name: "剣聖",
    tier: 3,
    role: "前衛・極限連斬＆確定会心剣士",
    description: "剣豪と暗殺の技を昇華させた究極の剣士。確定会心の絶斬と高確率反撃で敵を圧倒する。",
    unlock_conditions: {
      jobs: { kengo: 15, assassin: 15 },
      masteries: { sword_master_arts: 4 }
    },
    stat_multipliers: {
      HP: 1.15,
      MP: 1.05,
      ATK: 1.38,
      DEF: 1.05,
      MATK: 0.90,
      MDEF: 1.00,
      SPD: 1.32,
      TEC: 1.35,
      LUK: 1.12
    },
    level_up_growth: { HP: 12, MP: 3, ATK: 5, DEF: 2, MATK: 1, MDEF: 2, SPD: 4, TEC: 4, LUK: 2 },
    equip_weapons: ["sword", "greatsword"],
    fixed_skills: [
      "skill_bst_nine_flash",
      "skill_kengo_iaido",
      "skill_kengo_twin_flash",
      "passive_bst_transcend"
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_bst_void_cut" },
      { level: 7, skillId: "passive_bst_zero_stance" },
      { level: 10, skillId: "skill_bst_heaven_sever" }
    ]
  },
  {
    id: "dark_knight",
    name: "暗黒騎士",
    tier: 3,
    role: "前衛・高吸血＆防御破壊重戦士",
    description: "狂戦士の破壊力と呪術の闇を宿す不屈の黒騎士。生気を奪いながら単騎でも戦線を維持する。",
    unlock_conditions: {
      jobs: { berserker: 15, warlock: 15 },
      masteries: { axe_arts: 7, dark_curse: 7, indomitable_spirit: 4 }
    },
    stat_multipliers: {
      HP: 1.32,
      MP: 1.10,
      ATK: 1.36,
      DEF: 1.22,
      MATK: 1.10,
      MDEF: 1.10,
      SPD: 1.05,
      TEC: 1.15,
      LUK: 1.00
    },
    level_up_growth: { HP: 15, MP: 4, ATK: 5, DEF: 3, MATK: 2, MDEF: 2, SPD: 2, TEC: 2, LUK: 1 },
    equip_weapons: ["greatsword", "axe"],
    fixed_skills: [
      "skill_dkn_blood_reaver",
      "skill_dkn_abyss_cleave",
      "skill_dark_curse",
      "passive_dkn_dark_pact"
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_dkn_soul_eater" },
      { level: 7, skillId: "passive_dkn_undying" },
      { level: 10, skillId: "skill_dkn_eclipse_doom" }
    ]
  },
  {
    id: "treasure_hunter",
    name: "秘宝狩人",
    tier: 3,
    role: "後衛・トレハン＆周回特化職",
    description: "LUK・ドロップ率・レア度・獲得Gのすべてを極めるハクスラ周回専門の複合職。",
    unlock_conditions: {
      jobs: { hunter: 15, alchemist: 15 },
      masteries: { treasure_expedition_arts: 4, appraisal_treasure: 6 }
    },
    stat_multipliers: {
      HP: 1.05,
      MP: 1.10,
      ATK: 1.24,
      DEF: 1.00,
      MATK: 1.05,
      MDEF: 1.05,
      SPD: 1.30,
      TEC: 1.28,
      LUK: 1.45
    },
    level_up_growth: { HP: 11, MP: 4, ATK: 4, DEF: 2, MATK: 2, MDEF: 2, SPD: 4, TEC: 3, LUK: 4 },
    equip_weapons: ["bow", "gun", "dagger"],
    fixed_skills: [
      "skill_trh_fortune_shot",
      "skill_trh_plunder_volley",
      "skill_alch_elixir",
      "passive_trh_golden_eye"
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_trh_trap_snare" },
      { level: 7, skillId: "passive_trh_jackpot" },
      { level: 10, skillId: "skill_trh_mirage_raid" }
    ]
  },
  {
    id: "ice_valkyrie",
    name: "蒼氷の戦乙女",
    tier: 3,
    role: "前衛・氷結槍＆聖癒の万能騎士",
    description: "聖騎士の守りと戦巫女の聖槍・氷魔導を兼ね備える万能前衛。凍結ブレイクから全体治癒まで担う。",
    unlock_conditions: {
      jobs: { paladin: 15, battle_maiden: 15 },
      masteries: { spear_arts: 7, water_ice_magic: 7, holy_healing: 7 }
    },
    stat_multipliers: {
      HP: 1.28,
      MP: 1.20,
      ATK: 1.26,
      DEF: 1.30,
      MATK: 1.22,
      MDEF: 1.30,
      SPD: 1.12,
      TEC: 1.18,
      LUK: 1.08
    },
    level_up_growth: { HP: 14, MP: 5, ATK: 4, DEF: 4, MATK: 3, MDEF: 4, SPD: 2, TEC: 2, LUK: 1 },
    equip_weapons: ["spear", "sword"],
    fixed_skills: [
      "skill_vlk_glacial_lance",
      "skill_vlk_frost_aegis",
      "skill_sacred_lance",
      "passive_vlk_frozen_grace"
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_vlk_diamond_shatter" },
      { level: 7, skillId: "passive_vlk_valhalla_vow" },
      { level: 10, skillId: "skill_vlk_aurora_judgment" }
    ]
  },
  {
    id: "star_weaver",
    name: "星詠み",
    tier: 3,
    role: "後衛・魔導書特化の極限魔法職",
    description: "大魔導と精霊術を極め、魔導書から星辰の破壊魔法を連発する最高峰アタッカー。",
    unlock_conditions: {
      jobs: { archmage: 15, elementalist: 15 },
      masteries: { archmage_arts: 4, grimoire_arts: 5 }
    },
    stat_multipliers: {
      HP: 0.95,
      MP: 1.45,
      ATK: 0.78,
      DEF: 0.90,
      MATK: 1.42,
      MDEF: 1.28,
      SPD: 1.18,
      TEC: 1.25,
      LUK: 1.15
    },
    level_up_growth: { HP: 9, MP: 7, ATK: 1, DEF: 2, MATK: 6, MDEF: 3, SPD: 3, TEC: 3, LUK: 2 },
    equip_weapons: ["wand", "staff"],
    fixed_skills: [
      "skill_stw_astral_comet",
      "skill_stw_starlight_weave",
      "skill_ele_frost_prison",
      "passive_stw_celestial_tome"
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_stw_constellation_ray" },
      { level: 7, skillId: "passive_stw_infinite_mana" },
      { level: 10, skillId: "skill_stw_big_bang" }
    ]
  },
  {
    id: "fist_saint",
    name: "拳聖",
    tier: 3,
    role: "前衛・神速多段＆気功の闘神",
    description: "神速体術を極め、5連拳撃・高速CT加速・自己再生を同時に体現するスピード特化複合職。",
    unlock_conditions: {
      jobs: { monk: 15, battle_maiden: 15 },
      masteries: { flash_martial_arts: 4 }
    },
    stat_multipliers: {
      HP: 1.24,
      MP: 1.12,
      ATK: 1.34,
      DEF: 1.10,
      MATK: 1.05,
      MDEF: 1.12,
      SPD: 1.40,
      TEC: 1.32,
      LUK: 1.12
    },
    level_up_growth: { HP: 14, MP: 4, ATK: 5, DEF: 3, MATK: 2, MDEF: 2, SPD: 5, TEC: 4, LUK: 1 },
    equip_weapons: ["dagger", "spear"],
    fixed_skills: [
      "skill_fst_god_flurry",
      "skill_fst_zen_pulse",
      "skill_monk_impact_palm",
      "passive_fst_flash_step"
    ],
    learnable_skills: [
      { level: 4, skillId: "skill_fst_shockwave_palm" },
      { level: 7, skillId: "passive_fst_aura_body" },
      { level: 10, skillId: "skill_fst_ten_thousand_fists" }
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
