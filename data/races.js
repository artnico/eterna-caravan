/**
 * 種族（Race）マスターデータ
 * 全7種族・キャラレベル（Lv.5 / 25 / 50 / 75）に応じた段階解放スキルを定義
 */

export const RACE_UNLOCK_LEVELS = [5, 25, 50, 75];

export const RACES = [
  {
    id: "human",
    name: "人間",
    icon: "🧑",
    summary: "バランスと順応力に優れ、連携・連続反撃と経験効率でパーティを牽引する種族。",
    defaultRegionIds: ["arcadia"],
    masteryAffinity: { bonusPct: 10, allMasteries: true, label: "全熟練度 EXP+10%" },
    skills: [
      {
        unlockLevel: 5,
        name: "人間の適応力",
        description: "全ステ+2% / 獲得EXP+6%",
        stat_pct_bonus: {
          HP: 0.02,
          MP: 0.02,
          ATK: 0.02,
          DEF: 0.02,
          MATK: 0.02,
          MDEF: 0.02,
          SPD: 0.02,
          TEC: 0.02,
          LUK: 0.02
        },
        modifiers: { exp_gain_pct: 6 }
      },
      {
        unlockLevel: 25,
        name: "連携の心得",
        description: "連携ダメ+12% / 連続反撃+18%",
        modifiers: { reaction_dmg_pct: 12 },
        unique_effects: { chainCounterChancePct: 18 }
      },
      {
        unlockLevel: 50,
        name: "不屈の旅人",
        description: "HP+8% / 異常耐性+14% / 討伐回復+4% / 連続反撃+12%",
        stat_pct_bonus: { HP: 0.08 },
        modifiers: { status_resist_pct: 14, on_kill_heal_pct: 4 },
        unique_effects: { chainCounterChancePct: 12 }
      },
      {
        unlockLevel: 75,
        name: "旅団の号令",
        description: "【固有ギミック】連携・会心発動時に他味方全員のCT+12加速 ／ 連続反撃上限 80%→90%",
        race_gimmick: "human_rally",
        cap_bonuses: { chainCounterPct: 10 }
      }
    ]
  },
  {
    id: "elf",
    name: "エルフ",
    icon: "🌿",
    summary: "精霊との感応力に長け、MP循環・属性魔導・属性援護追撃を得意とする種族。",
    defaultRegionIds: ["beluga"],
    masteryAffinity: {
      bonusPct: 15,
      masteryIds: [
        "fire_magic",
        "thunder_magic",
        "water_ice_magic",
        "wind_magic",
        "earth_magic",
        "holy_healing",
        "dark_curse",
        "staff_wand_arts",
        "grimoire_arts",
        "archmage_arts"
      ],
      label: "魔法・魔導具系熟練度 EXP+15%"
    },
    skills: [
      {
        unlockLevel: 5,
        name: "精霊の感応",
        description: "MATK+5% / MP+8%",
        stat_pct_bonus: { MATK: 0.05, MP: 0.08 }
      },
      {
        unlockLevel: 25,
        name: "魔力還流",
        description: "毎T MP+2 / MP消費軽減+8%",
        modifiers: { mp_regen_flat: 2, mp_cost_cut_pct: 8 }
      },
      {
        unlockLevel: 50,
        name: "元素共鳴の血",
        description: "異常付与+10% / 属性援護追撃(追撃率×40%)",
        modifiers: { status_chance_pct: 10 },
        unique_effects: { assistMagicScalePct: 40 }
      },
      {
        unlockLevel: 75,
        name: "精霊の残響",
        description: "【固有ギミック】属性・魔法攻撃時35%(連携時100%)でMP0の残響詠唱(威力50%) ／ MP軽減上限 60%→70%",
        race_gimmick: "elf_echo",
        cap_bonuses: { mpCostCutPct: 10 }
      }
    ]
  },
  {
    id: "dwarf",
    name: "ドワーフ",
    icon: "⛏️",
    summary: "強靭な肉体と不屈の守護精神を持ち、かばう・棘反射・援護反撃で味方を守る種族。",
    defaultRegionIds: ["nornheim"],
    masteryAffinity: {
      bonusPct: 15,
      masteryIds: [
        "shield_arts",
        "axe_arts",
        "guardian_aegis_arts",
        "guard_evasion_arts",
        "paladin_holy_arts",
        "smithing_alchemy",
        "master_craft_arts"
      ],
      label: "盾・斧・守護・鍛冶系熟練度 EXP+15%"
    },
    skills: [
      {
        unlockLevel: 5,
        name: "岩肌の頑健",
        description: "HP+6% / DEF+6%",
        stat_pct_bonus: { HP: 0.06, DEF: 0.06 }
      },
      {
        unlockLevel: 25,
        name: "鉄壁の構え",
        description: "被ダメ軽減+6% / かばう率+16%",
        modifiers: { dmg_cut_pct: 6, cover_pct: 16 }
      },
      {
        unlockLevel: 50,
        name: "鋼鉄の報復",
        description: "棘反射+14% / かばう+6% / 援護反撃(反撃率×35%)",
        modifiers: { thorns_pct: 14, cover_pct: 6 },
        unique_effects: { assistCounterScalePct: 35 }
      },
      {
        unlockLevel: 75,
        name: "城塞障壁",
        description: "【固有ギミック】かばう・反撃時に最大HP12%の吸収障壁(上限30%)展開 ／ かばう上限70%・棘上限60%",
        race_gimmick: "dwarf_shield",
        cap_bonuses: { coverPct: 10, thornsPct: 10 }
      }
    ]
  },
  {
    id: "automata",
    name: "機人",
    icon: "⚙️",
    summary: "精密演算回路と高速駆動を備え、防御貫通・追撃・物理援護追撃に秀でた種族。",
    defaultRegionIds: ["gearheim"],
    masteryAffinity: {
      bonusPct: 15,
      masteryIds: [
        "ranged_gun_arts",
        "magazine_arts",
        "follow_combo_arts",
        "railgun_thunder_arts",
        "flare_gun_arts",
        "heavy_artillery_arts",
        "appraisal_treasure"
      ],
      label: "魔導銃・弾倉・連撃・鑑定系熟練度 EXP+15%"
    },
    skills: [
      {
        unlockLevel: 5,
        name: "精密演算回路",
        description: "TEC+6% / 状態異常耐性+18%",
        stat_pct_bonus: { TEC: 0.06 },
        modifiers: { status_resist_pct: 18 }
      },
      {
        unlockLevel: 25,
        name: "追尾照準",
        description: "防御貫通+10% / 追撃発生率+8%",
        modifiers: { def_pen_pct: 10, follow_up_pct: 8 }
      },
      {
        unlockLevel: 50,
        name: "オーバークロック駆動",
        description: "開幕CT+15% / 物理援護追撃(×45%・回数+1)",
        modifiers: { init_ct_pct: 15 },
        unique_effects: { assistPhysicalScalePct: 45, assistExtraHits: 1 }
      },
      {
        unlockLevel: 75,
        name: "解析ロックオン",
        description: "【固有ギミック】同対象への連続攻撃で解析ロック蓄積(最大5段:与ダメ+40%・会心+30%) ／ 追撃上限 80%→90%",
        race_gimmick: "automata_lockon",
        cap_bonuses: { followUpPct: 10 }
      }
    ]
  },
  {
    id: "beastkin",
    name: "獣人",
    icon: "🐺",
    summary: "研ぎ澄まされた野性と俊敏さで、高速会心・吸血・連続反撃を繰り出す種族。",
    defaultRegionIds: ["zahar"],
    masteryAffinity: {
      bonusPct: 15,
      masteryIds: [
        "martial_arts",
        "dagger_arts",
        "offhand_dagger_arts",
        "blood_drain_arts",
        "dual_counter_arts",
        "flash_martial_arts",
        "gathering_excavation"
      ],
      label: "体術・短剣・吸命・反撃系熟練度 EXP+15%"
    },
    skills: [
      {
        unlockLevel: 5,
        name: "野性の俊敏",
        description: "SPD+7% / 会心率+4%",
        stat_pct_bonus: { SPD: 0.07 },
        modifiers: { crit_rate_pct: 4 }
      },
      {
        unlockLevel: 25,
        name: "捕食者の牙",
        description: "吸血+5% / 吸血上限+5%",
        modifiers: { lifesteal_pct: 5, lifesteal_cap_pct: 5 }
      },
      {
        unlockLevel: 50,
        name: "獣王の闘気",
        description: "会心ダメ+18% / 連続反撃+24%",
        modifiers: { crit_dmg_pct: 18 },
        unique_effects: { chainCounterChancePct: 24 }
      },
      {
        unlockLevel: 75,
        name: "血月の渇望",
        description: "【固有ギミック】吸血の余剰回復を血刃チャージ(上限HP25%)し次攻撃で防御無視放出 ／ 吸血上限 40%→50%",
        race_gimmick: "beastkin_blood_blade",
        cap_bonuses: { lifestealCapBonusPct: 10 }
      }
    ]
  },
  {
    id: "dragonkin",
    name: "竜人",
    icon: "🐉",
    summary: "古竜の血を継ぎ、高い基礎能力・ボス特効・背水＆不屈を併せ持つ豪傑種族。",
    defaultRegionIds: [],
    masteryAffinity: {
      bonusPct: 15,
      masteryIds: [
        "two_hand_arts",
        "swordsmanship",
        "spear_arts",
        "axe_arts",
        "indomitable_spirit",
        "sword_master_arts",
        "trial_conquest_lore"
      ],
      label: "両手・剣槍斧・逆境・試練系熟練度 EXP+15%"
    },
    skills: [
      {
        unlockLevel: 5,
        name: "竜鱗の加護",
        description: "HP+5% / ATK+4% / MATK+4%",
        stat_pct_bonus: { HP: 0.05, ATK: 0.04, MATK: 0.04 }
      },
      {
        unlockLevel: 25,
        name: "竜の威圧",
        description: "DEF/MDEF+8% / ボス特効+12%",
        stat_pct_bonus: { DEF: 0.08, MDEF: 0.08 },
        modifiers: { boss_dmg_pct: 12 }
      },
      {
        unlockLevel: 50,
        name: "逆鱗覚醒",
        description: "棘反射+10% / 低HP与ダメ+18% / 不屈1回",
        modifiers: { thorns_pct: 10 },
        unique_effects: { lowHpAtkBonusPct: 18, gutsOnce: 1 }
      },
      {
        unlockLevel: 75,
        name: "逆鱗の覇圧",
        description: "【固有ギミック】撃破時の余剰ダメ60%を他敵へ拡散＆不屈発動で即時CT100 ／ 貫通上限 60%→70%",
        race_gimmick: "dragonkin_overkill",
        cap_bonuses: { defPenPct: 10 }
      }
    ]
  },
  {
    id: "astral",
    name: "星民",
    icon: "✨",
    summary: "星環の加護を宿し、幸運・トレハン補正・異常特効と援護追撃拡張を持つ希少種族。",
    defaultRegionIds: ["aeterna"],
    masteryAffinity: {
      bonusPct: 15,
      masteryIds: [
        "tactics_combo_arts",
        "astral_staff_arts",
        "abyss_staff_arts",
        "dark_curse",
        "holy_healing",
        "follow_combo_arts",
        "crest_alchemy_arts",
        "treasure_expedition_arts"
      ],
      label: "戦術・聖闇・星光・秘宝練成系熟練度 EXP+15%"
    },
    skills: [
      {
        unlockLevel: 5,
        name: "星環の祝福",
        description: "LUK+8% / ドロップ率+5%",
        stat_pct_bonus: { LUK: 0.08 },
        modifiers: { drop_rate_pct: 5 }
      },
      {
        unlockLevel: 25,
        name: "星導の目利き",
        description: "レア度UP+12% / 開幕CT+12%",
        modifiers: { rarity_up_pct: 12, init_ct_pct: 12 }
      },
      {
        unlockLevel: 50,
        name: "星辰の協奏",
        description: "異常敵ダメ+14% / 援護追撃回数+1回",
        unique_effects: { statusTargetDmgPct: 14, assistExtraHits: 1 }
      },
      {
        unlockLevel: 75,
        name: "星環伝播",
        description: "【固有ギミック】異常敵撃破で全敵へ異常伝播＆異常3種以上の敵へ確定『星光追討』(威力40%) ／ 援護回数上限 +2→+3回",
        race_gimmick: "astral_contagion",
        cap_bonuses: { assistExtraHits: 1 }
      }
    ]
  }
];

/**
 * 種族IDから種族定義を取得する
 * @param {string|null|undefined} raceId
 * @returns {object|undefined}
 */
export function getRaceById(raceId) {
  if (!raceId) return undefined;
  return RACES.find((r) => r.id === raceId);
}

/**
 * 出身リージョンIDに対応するデフォルト種族IDを返す（既存オリジナル仲間マイグレーション用）
 * @param {string|null|undefined} regionId
 * @returns {string}
 */
export function getDefaultRaceIdForRegion(regionId) {
  if (regionId) {
    const matched = RACES.find(
      (r) => Array.isArray(r.defaultRegionIds) && r.defaultRegionIds.includes(regionId)
    );
    if (matched) return matched.id;
  }
  return "human";
}

/**
 * 全種族からランダムに1種を抽選して返す
 * @returns {object}
 */
export function pickRandomRace() {
  return RACES[Math.floor(Math.random() * RACES.length)];
}

/**
 * キャラクターの現在レベルで解放済みの種族スキル一覧を返す
 * @param {object|null|undefined} character
 * @returns {Array<object>}
 */
export function getUnlockedRaceSkills(character) {
  const race = getRaceById(character?.raceId);
  if (!race) return [];
  const lv = character?.level || 1;
  return (race.skills || []).filter((s) => lv >= (s.unlockLevel || 999));
}

/**
 * キャラクターが解放済みの種族奥義（アクティブ技）IDを返す（互換用・現在は常にnull）
 * @param {object|null|undefined} character
 * @returns {string|null}
 */
export function getRaceUltimateSkillId(character) {
  const unlocked = getUnlockedRaceSkills(character);
  const ult = unlocked.find((s) => Boolean(s.grant_skill_id));
  return ult ? ult.grant_skill_id : null;
}

/**
 * キャラクターが解放済みの種族固有ギミックID集合を返す
 * @param {object|null|undefined} character
 * @returns {Set<string>}
 */
export function getUnlockedRaceGimmicks(character) {
  const set = new Set();
  for (const s of getUnlockedRaceSkills(character)) {
    if (s.race_gimmick) {
      set.add(s.race_gimmick);
    }
  }
  return set;
}

/**
 * キャラクターが解放済みの種族上限突破ボーナス合算マップを返す
 * @param {object|null|undefined} character
 * @returns {Record<string, number>}
 */
export function getRaceCapBonuses(character) {
  const bonuses = {};
  for (const s of getUnlockedRaceSkills(character)) {
    for (const [k, v] of Object.entries(s.cap_bonuses || {})) {
      bonuses[k] = (bonuses[k] || 0) + (Number(v) || 0);
    }
  }
  return bonuses;
}

/**
 * キャラクターの種族に応じた指定熟練度への獲得EXPボーナス(%)を返す
 * @param {object|null|undefined} character
 * @param {string|null|undefined} masteryId
 * @returns {number}
 */
export function getRaceMasteryExpBonusPct(character, masteryId) {
  if (!character || !masteryId) return 0;
  const race = getRaceById(character.raceId);
  const aff = race?.masteryAffinity;
  if (!aff || !aff.bonusPct) return 0;
  if (aff.allMasteries) return aff.bonusPct;
  if (Array.isArray(aff.masteryIds) && aff.masteryIds.includes(masteryId)) {
    return aff.bonusPct;
  }
  return 0;
}
