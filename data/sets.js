/**
 * シリーズ装備のセット効果（全13セット：各国6＋エンド＆特別航路7）マスターデータ
 * 同じ baseId の重複装備は1種類としてカウントする
 */

export const EQUIPMENT_SETS = [
  // === 各国ストーリー 6セット（2部位 / 3部位） ===
  {
    id: "set_arcadia_kingdom",
    name: "アルカディア古王国",
    icon: "🏰",
    category: "region",
    itemIds: [
      "uniq_warden_holy_sword",
      "uniq_bardo_iron_armor",
      "uniq_baldo_magazine",
      "uniq_golem_stone_shield",
      "uniq_skeleton_blade",
      "uniq_wraith_prayer_mace",
      "craft_dg_silver_blade",
      "crest_ancient_knight"
    ],
    tiers: [
      {
        count: 2,
        summary: "HP+8% / DEF+8% / 被ダメ軽減+4%",
        stat_pct_bonus: { HP: 0.08, DEF: 0.08 },
        modifiers: { dmg_cut_pct: 4 }
      },
      {
        count: 3,
        summary: "回復力+15% / 回復時異常+1件追加浄化",
        modifiers: { heal_power_pct: 15 },
        unique_effects: { healCleanseCount: 1 }
      }
    ]
  },
  {
    id: "set_beluga_corsair",
    name: "ベルーガ海竜",
    icon: "⚓",
    category: "region",
    itemIds: [
      "uniq_sea_dragon_amulet",
      "uniq_admiral_coat",
      "uniq_steam_admiral_gun",
      "uniq_kraken_abyss_staff",
      "uniq_pirate_cutlass",
      "uniq_pirate_wind_quiver",
      "uniq_escort_corsair_offdagger",
      "craft_dg_coral_ring",
      "crest_sea_dragon",
      "crest_beluga_storm"
    ],
    tiers: [
      {
        count: 2,
        summary: "SPD+8% / 水属性+12% / ドロップ+5%",
        stat_pct_bonus: { SPD: 0.08 },
        modifiers: { water_dmg_pct: 12, drop_rate_pct: 5 }
      },
      {
        count: 3,
        summary: "追撃+8% / 物理援護追撃+20%",
        modifiers: { follow_up_pct: 8 },
        unique_effects: { assistPhysicalScalePct: 20 }
      }
    ]
  },
  {
    id: "set_gearheim_machina",
    name: "ギアヘイム機工",
    icon: "🔧",
    category: "region",
    itemIds: [
      "uniq_chronos_pocketwatch",
      "uniq_chrono_greaves",
      "uniq_orgel_clock_gun",
      "uniq_drone_arc_gun",
      "uniq_steam_piston_gloves",
      "uniq_escort_gear_magazine",
      "uniq_escort_iron_mace",
      "crest_gear_core",
      "crest_thunder_emperor"
    ],
    tiers: [
      {
        count: 2,
        summary: "TEC+10% / 雷属性+12% / 防御貫通+8%",
        stat_pct_bonus: { TEC: 0.1 },
        modifiers: { thunder_dmg_pct: 12, def_pen_pct: 8 }
      },
      {
        count: 3,
        summary: "会心+8% / 会心時に自身CT+12",
        modifiers: { crit_pct: 8 },
        unique_effects: { onCritCtBonus: 12 }
      }
    ]
  },
  {
    id: "set_zahar_sunking",
    name: "ザハール太陽王",
    icon: "☀️",
    category: "region",
    itemIds: [
      "uniq_pharaoh_sun_crown",
      "uniq_mirage_ifrit_greatsword",
      "uniq_anubis_offdagger",
      "uniq_djinn_mirage_grimoire",
      "uniq_escort_mirage_quiver",
      "uniq_escort_obsidian_wand",
      "craft_dg_sand_crest",
      "crest_sun_king",
      "crest_mirage_flame",
      "crest_cursed_king"
    ],
    tiers: [
      {
        count: 2,
        summary: "ATK/MATK+8% / 異常付与+12%",
        stat_pct_bonus: { ATK: 0.08, MATK: 0.08 },
        modifiers: { status_chance_pct: 12 }
      },
      {
        count: 3,
        summary: "異常中の敵へ与ダメ+18% / 異常付与時MP+4回復",
        unique_effects: { statusTargetDmgPct: 18, onStatusMpRecover: 4 }
      }
    ]
  },
  {
    id: "set_nornheim_valkyrie",
    name: "ノルンヘイム氷結戦乙女",
    icon: "❄️",
    category: "region",
    itemIds: [
      "uniq_frost_dragon_mail",
      "uniq_brunhilde_sword",
      "uniq_valkyrie_ice_tiara",
      "uniq_sky_gatekeeper_gun",
      "uniq_escort_valkyrie_gauntlets",
      "uniq_escort_frost_quiver",
      "craft_dg_ice_armor",
      "crest_ice_valkyrie",
      "crest_frost_dragon"
    ],
    tiers: [
      {
        count: 2,
        summary: "MDEF+10% / 氷属性+12% / 聖属性+12%",
        stat_pct_bonus: { MDEF: 0.1 },
        modifiers: { ice_dmg_pct: 12, holy_dmg_pct: 12 }
      },
      {
        count: 3,
        summary: "回復力+18% / 回復対象へCT+12加速",
        modifiers: { heal_power_pct: 18 },
        unique_effects: { healTargetCtBonus: 12 }
      }
    ]
  },
  {
    id: "set_aeterna_astral",
    name: "エテルナ星環",
    icon: "⭐",
    category: "region",
    itemIds: [
      "uniq_sovereign_genesis_blade",
      "uniq_void_dragon_dagger",
      "uniq_seraph_star_robe",
      "uniq_astral_aegis_shield",
      "uniq_observer_astrolabe",
      "uniq_escort_astral_boots",
      "uniq_escort_astral_magazine",
      "uniq_escort_void_offdagger",
      "crest_astral_ring",
      "crest_void_star"
    ],
    tiers: [
      {
        count: 2,
        summary: "MATK+10% / SPD+8% / 連携ダメ+15%",
        stat_pct_bonus: { MATK: 0.1, SPD: 0.08 },
        modifiers: { reaction_dmg_pct: 15 }
      },
      {
        count: 3,
        summary: "全主要属性+8% / 連携起爆時に自身CT+16",
        modifiers: {
          fire_dmg_pct: 8,
          water_dmg_pct: 8,
          wind_dmg_pct: 8,
          thunder_dmg_pct: 8,
          ice_dmg_pct: 8,
          holy_dmg_pct: 8,
          dark_dmg_pct: 8
        },
        unique_effects: { onReactionCtBonus: 16 }
      }
    ]
  },

  // === エンド＆特別航路 7大ボスセット（2部位 / 3部位 / 4部位ギミック） ===
  {
    id: "set_boss_leviathan",
    name: "深淵海竜リヴァイアサン",
    icon: "🌊",
    category: "boss",
    itemIds: [
      "uniq_leviathan_abyss_spear",
      "uniq_leviathan_scale_mail",
      "uniq_leviathan_abyss_pearl",
      "uniq_leviathan_abyss_tome",
      "uniq_leviathan_tidal_helm",
      "uniq_leviathan_ocean_crest"
    ],
    tiers: [
      {
        count: 2,
        summary: "HP+10% / 水属性+15% / 毎THP再生+3%",
        stat_pct_bonus: { HP: 0.1 },
        modifiers: { water_dmg_pct: 15, hp_regen_pct: 3 }
      },
      {
        count: 3,
        summary: "連携ダメ+18% / 異常付与+12%",
        modifiers: { reaction_dmg_pct: 18, status_chance_pct: 12 }
      },
      {
        count: 4,
        name: "深淵の潮汐",
        summary: "攻撃時35%で『浸水』追加 / 連携時PT全体HP8%回復＆自身CT+14",
        unique_effects: {
          onAttackWetChance: 35,
          onReactionPartyHealPct: 8,
          onReactionCtBonus: 14
        }
      }
    ]
  },
  {
    id: "set_boss_behemoth",
    name: "砂塵巨獣ベヒーモス",
    icon: "🏜️",
    category: "boss",
    itemIds: [
      "uniq_mirage_emperor_bow",
      "uniq_behemoth_titan_blade",
      "uniq_behemoth_war_gauntlet",
      "uniq_behemoth_magma_axe",
      "uniq_behemoth_titan_greaves",
      "uniq_behemoth_earth_crest"
    ],
    tiers: [
      {
        count: 2,
        summary: "HP/DEF+12% / 被ダメ軽減+6%",
        stat_pct_bonus: { HP: 0.12, DEF: 0.12 },
        modifiers: { dmg_cut_pct: 6 }
      },
      {
        count: 3,
        summary: "ATK+12% / DEF18%をATK加算",
        stat_pct_bonus: { ATK: 0.12 },
        unique_effects: { defToAtkPct: 18 }
      },
      {
        count: 4,
        name: "巨獣の激昂",
        summary: "背水与ダメ最大+45% / 不屈1回 / 危機時全浄化＆HP22%障壁",
        unique_effects: {
          lowHpAtkBonusPct: 45,
          gutsOnce: 1,
          lowHpAutoBarrierPct: 22
        }
      }
    ]
  },
  {
    id: "set_boss_bahamut",
    name: "原初星竜バハムート",
    icon: "🌌",
    category: "boss",
    itemIds: [
      "uniq_origin_astral_grimoire",
      "uniq_bahamut_astral_sword",
      "uniq_bahamut_star_crown",
      "uniq_bahamut_astral_staff",
      "uniq_bahamut_genesis_plate",
      "uniq_bahamut_origin_crest"
    ],
    tiers: [
      {
        count: 2,
        summary: "ATK/MATK+10% / ボス特効+12%",
        stat_pct_bonus: { ATK: 0.1, MATK: 0.1 },
        modifiers: { boss_dmg_pct: 12 }
      },
      {
        count: 3,
        summary: "会心+10% / 会心ダメ+20% / 会心時貫通+15%",
        modifiers: { crit_pct: 10, crit_dmg_pct: 20 },
        unique_effects: { critDefPenPct: 15 }
      },
      {
        count: 4,
        name: "星竜の原初咆哮",
        summary: "無属性の弱点自動変換 / 会心時固有技CT-1 / 連撃漸増+6%/段",
        unique_effects: {
          weaknessAdapt: 1,
          cdAccelerateOnCrit: 1,
          crescendoDmgPct: 6
        }
      }
    ]
  },
  {
    id: "set_boss_babel",
    name: "バベル天頂",
    icon: "🗼",
    category: "boss",
    itemIds: [
      "uniq_babel_spire_sword",
      "uniq_babel_star_robe",
      "uniq_babel_infinity_orb",
      "uniq_babel_zenith_crest",
      "crest_fusion_resonance_bell",
      "crest_fusion_crescendo",
      "crest_fusion_chrono_hourglass"
    ],
    tiers: [
      {
        count: 2,
        summary: "HP+10% / MP+12% / 消費MP-12%",
        stat_pct_bonus: { HP: 0.1, MP: 0.12 },
        modifiers: { mp_cost_cut_pct: 12 }
      },
      {
        count: 3,
        summary: "異常耐性+18% / 開幕CT+15 / 毎TMP+5",
        modifiers: { status_resist_pct: 18, init_ct_pct: 15, mp_regen_flat: 5 }
      },
      {
        count: 4,
        name: "天頂の星脈",
        summary: "3行動ごとPT全体HP14%障壁 / 異常レジスト時に自動反撃＆CT+15",
        unique_effects: {
          pulseShieldEvery: 3,
          pulseShieldPct: 14,
          statusResistCounter: 1
        }
      }
    ]
  },
  {
    id: "set_boss_eldorados",
    name: "黄金隊商王エルドラドス",
    icon: "👑",
    category: "boss",
    itemIds: [
      "uniq_route_r2_eld_greatsword",
      "uniq_route_r2_eld_armor",
      "uniq_route_r2_eld_gun",
      "uniq_route_r2_eld_sword",
      "uniq_route_r2_eld_charm",
      "crest_route_gold_caravan",
      "craft_route_r2_mace",
      "craft_route_r2_wand",
      "craft_route_r2_offdagger",
      "craft_route_r2_quiver"
    ],
    tiers: [
      {
        count: 2,
        summary: "LUK+14% / 獲得G+20% / ドロップ+8%",
        stat_pct_bonus: { LUK: 0.14 },
        modifiers: { gold_gain_pct: 20, drop_rate_pct: 8 }
      },
      {
        count: 3,
        summary: "反撃+12% / 連続反撃+22% / 反撃威力+20%",
        modifiers: { counter_pct: 12, chain_counter_pct: 22 },
        unique_effects: { counterPowerBonusPct: 20 }
      },
      {
        count: 4,
        name: "黄金の号令",
        summary: "物理援護+28%＆援護回数+1 / 攻撃時30%で『防御低下』付与",
        unique_effects: {
          assistPhysicalScalePct: 28,
          assistExtraHits: 1,
          onAttackArmorBreakChance: 30
        }
      }
    ]
  },
  {
    id: "set_boss_vulcan",
    name: "超蒸気巨神バルカン・ギア",
    icon: "⚙️",
    category: "boss",
    itemIds: [
      "uniq_route_r3_vulcan_body",
      "uniq_route_r3_vulcan_shield",
      "uniq_route_r3_vulcan_axe",
      "uniq_route_r3_vulcan_cannon",
      "uniq_route_r3_vulcan_core",
      "crest_route_steam_bastion",
      "craft_route_r3_staff",
      "craft_route_r3_magazine",
      "craft_route_r3_axe",
      "craft_route_r3_shield"
    ],
    tiers: [
      {
        count: 2,
        summary: "DEF+14% / HP+10% / 棘反射+16%",
        stat_pct_bonus: { DEF: 0.14, HP: 0.1 },
        modifiers: { thorns_pct: 16 }
      },
      {
        count: 3,
        summary: "かばう+16% / かばう軽減+10% / 連続反撃+20%",
        modifiers: { cover_pct: 16, chain_counter_pct: 20 },
        unique_effects: { coverMitigationBonusPct: 10 }
      },
      {
        count: 4,
        name: "過熱蒸気炉",
        summary: "被弾するたびに自身CT+12加速＆40%で攻撃者へ『炎上(2T)』返し",
        unique_effects: {
          onHitCtBonus: 12,
          onHitBurnChance: 40
        }
      }
    ]
  },
  {
    id: "set_boss_uranus",
    name: "天蓋星神ウラノス",
    icon: "✨",
    category: "boss",
    itemIds: [
      "uniq_route_r4_uranus_wand",
      "uniq_route_r4_uranus_robe",
      "uniq_route_r4_uranus_mace",
      "uniq_route_r4_uranus_prism",
      "uniq_route_r4_uranus_sword",
      "crest_route_sky_sovereign",
      "crest_route_star_compass",
      "craft_route_r4_bow",
      "craft_route_r4_dagger",
      "craft_route_r4_greatsword",
      "craft_route_r4_spear"
    ],
    tiers: [
      {
        count: 2,
        summary: "MATK/TEC+12% / 連携ダメ+16%",
        stat_pct_bonus: { MATK: 0.12, TEC: 0.12 },
        modifiers: { reaction_dmg_pct: 16 }
      },
      {
        count: 3,
        summary: "状態異常1種ごとに与ダメ+8% / 魔法援護追撃+25%",
        unique_effects: { perStatusDmgPct: 8, assistMagicScalePct: 25 }
      },
      {
        count: 4,
        name: "星律紋章回路",
        summary: "装備クレスト増幅+35% / 連携起爆時PT全員MP+4＆自身CT+15",
        unique_effects: {
          crestPowerBonusPct: 35,
          onReactionPartyMpFlat: 4,
          onReactionCtBonus: 15
        }
      }
    ]
  }
];

const ITEM_TO_SET_MAP = new Map();
for (const setDef of EQUIPMENT_SETS) {
  for (const itemId of setDef.itemIds || []) {
    ITEM_TO_SET_MAP.set(itemId, setDef);
  }
}

/**
 * セットIDから定義を取得する
 * @param {string} setId
 * @returns {object|undefined}
 */
export function getEquipmentSetById(setId) {
  return EQUIPMENT_SETS.find((s) => s.id === setId);
}

/**
 * アイテムまたはbaseIdが属するセット定義を返す
 * @param {object|string|null|undefined} itemOrId
 * @returns {object|null}
 */
export function getEquipmentSetForItem(itemOrId) {
  if (!itemOrId) return null;
  const id = typeof itemOrId === "string" ? itemOrId : itemOrId.baseId || itemOrId.id;
  return id ? ITEM_TO_SET_MAP.get(id) || null : null;
}

/**
 * キャラが現在装備中のシリーズセット集計（ユニーク baseId 数で重複カウント防止）と発動段階を返す
 * @param {object|null|undefined} character
 * @returns {Array<{ set: object, count: number, maxTierCount: number, activeTiers: Array<object>, nextTier: object|null }>}
 */
export function getActiveSetsForCharacter(character) {
  if (!character?.equipment) return [];
  const countedBySet = new Map();
  for (const rawEquip of Object.values(character.equipment)) {
    if (!rawEquip) continue;
    const baseId = typeof rawEquip === "string" ? rawEquip : rawEquip.baseId || rawEquip.id;
    const setDef = getEquipmentSetForItem(baseId);
    if (!setDef || !baseId) continue;
    if (!countedBySet.has(setDef.id)) {
      countedBySet.set(setDef.id, { set: setDef, baseIds: new Set() });
    }
    countedBySet.get(setDef.id).baseIds.add(baseId);
  }

  const results = [];
  for (const { set, baseIds } of countedBySet.values()) {
    const count = baseIds.size;
    const sortedTiers = [...(set.tiers || [])].sort((a, b) => a.count - b.count);
    const activeTiers = sortedTiers.filter((t) => count >= t.count);
    const nextTier = sortedTiers.find((t) => count < t.count) || null;
    results.push({
      set,
      count,
      maxTierCount: sortedTiers[sortedTiers.length - 1]?.count || 0,
      activeTiers,
      nextTier
    });
  }
  results.sort((a, b) => {
    const activeDiff = b.activeTiers.length - a.activeTiers.length;
    if (activeDiff !== 0) return activeDiff;
    return b.count - a.count;
  });
  return results;
}
