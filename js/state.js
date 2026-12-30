/**
 * ゲーム状態の初期化・localStorage保存/読込・ステータス計算モジュール
 */

import {
  JOBS,
  JOB_MASTER_BOOSTS,
  getJobById,
  getJobLearnedSkillIds,
  getJobMasterLevel,
  getJobMasterBp,
  getJobMasterBoostById
} from "../data/jobs.js";
import {
  MASTERIES,
  SHARED_PARTY_PASSIVE_KEYS,
  getMasteryById,
  getMasteryRank,
  computeMasteryPassiveValue,
  isSharedMastery
} from "../data/masteries.js";

/**
 * 現在のアクティブなゲーム状態への参照（calculateCharacterStats等で共有熟練度を参照する用）
 */
let activeStateRef = null;

export function getActiveStateRef() {
  return activeStateRef;
}

export function setActiveStateRef(state) {
  activeStateRef = state || null;
}
import { getSkillById, SKILL_GROWTH_CONFIG } from "../data/skills.js";
import {
  AFFIXES,
  getItemById,
  RARITY_META,
  isSubWeaponCompatibleWithMain,
  getSubWeaponType
} from "../data/items.js";
import { REGIONS, SECRET_DEPTH_CONFIG } from "../data/regions.js";
import { BABEL_TOWER_CONFIG } from "../data/babel.js";
import { RELICS } from "../data/relics.js";
import {
  CARAVAN_RANKS,
  CARAVAN_FACILITIES,
  CARAVAN_FACILITY_MAX_LEVEL,
  getCaravanRankDef,
  getCaravanFacilityById
} from "../data/caravan.js";
import { getAchievementById } from "../data/achievements.js";
import { getActiveSetsForCharacter } from "../data/sets.js";
import {
  getInnatePassiveById,
  resolveInnatePassive,
  TAVERN_UNLOCK_REGION_ID,
  SCOUT_TRAIT_PASSIVES
} from "../data/companions.js";
import {
  getRaceById,
  getDefaultRaceIdForRegion,
  getUnlockedRaceSkills,
  getRaceUltimateSkillId,
  getUnlockedRaceGimmicks,
  getRaceCapBonuses
} from "../data/races.js";

const NAMED_META_DEFAULTS = {
  hero_allen: {
    isNamed: true,
    originRegionId: "arcadia",
    raceId: "human",
    innatePassiveId: "innate_allen_caravan_lead"
  },
  ally_lyra: {
    isNamed: true,
    originRegionId: "beluga",
    raceId: "elf",
    innatePassiveId: "innate_lyra_thunder_insight"
  },
  ally_gald: {
    isNamed: true,
    originRegionId: "gearheim",
    raceId: "dwarf",
    innatePassiveId: "innate_gald_gentle_prayer"
  },
  ally_celes: {
    isNamed: true,
    originRegionId: "zahar",
    raceId: "automata",
    innatePassiveId: "innate_celes_clockwork_tune"
  }
};

export const SAVE_KEY = "eterna_caravan_save_v1";
export const MAX_BATTLE_LOGS = 30;
export const STAT_KEYS = ["HP", "MP", "ATK", "DEF", "MATK", "MDEF", "SPD", "TEC", "LUK"];

let logSerial = 1;

/**
 * ベースIDから最小限の装備インスタンスを生成する（初期化・仲間加入・マイグレーション用）
 * @param {string} baseId
 * @returns {object|null}
 */
export function buildStarterEquipInstance(baseId) {
  const base = getItemById(baseId);
  if (!base) return null;
  const rarity = base.rarity || "common";
  const rMeta = RARITY_META[rarity] || RARITY_META.common;
  const resolvedModifiers = {};
  for (const [k, v] of Object.entries(base.modifiers || {})) {
    resolvedModifiers[k] = Array.isArray(v) ? Math.round((v[0] + v[1]) / 2) : v;
  }
  return {
    uid: `eq_init_${baseId}_${Math.random().toString(36).slice(2, 6)}`,
    baseId: base.id,
    name: base.name,
    slot: base.slot,
    weapon_type: base.weapon_type || null,
    sub_weapon_type: base.sub_weapon_type || null,
    sub_category: base.sub_category || "その他",
    rarity,
    prefixId: null,
    suffixId: null,
    enhanceLevel: 0,
    baseRolledStats: { ...(base.base_stats || {}) },
    statSources: {
      base: {
        stats: { ...(base.base_stats || {}) },
        modifiers: { ...resolvedModifiers }
      },
      prefix: null,
      suffix: null,
      extra: []
    },
    stats: { ...(base.base_stats || {}) },
    modifiers: resolvedModifiers,
    tags: [...(base.tags || [])],
    grant_skill_id: base.grant_skill_id || null,
    unique_effect: base.unique_effect || null,
    sellPrice: Math.max(5, Math.round((base.base_price || 15) * rMeta.priceMult))
  };
}

/**
 * 初期セーブデータを生成する（主人公1人旅のスタート状態）
 * @returns {object}
 */
export function createInitialRecords() {
  return {
    enemyKills: {},
    discoveredItems: [],
    discoveredMaterials: [],
    discoveredChains: {},
    discoveredStrays: [],
    maxSingleDamage: { value: 0, charName: "", skillName: "", targetName: "" },
    totalGoldEarned: 0,
    totalBattlesWon: 0,
    totalDefeats: 0,
    totalReactions: 0,
    totalBossKills: 0,
    totalRareKills: 0,
    totalDungeonsCleared: 0,
    totalEnhances: 0,
    totalOvertuneSuccess: 0,
    totalOvertuneBreaks: 0,
    maxEnhanceReached: 0,
    totalCrafts: 0,
    totalCrestAlchemies: 0,
    totalExpeditionsClaimed: 0,
    recentDrops: []
  };
}

export function createInitialState() {
  const initial = {
    version: 16,
    currentRegionId: "arcadia",
    caravan: {
      rank: 1,
      facilities: {},
      activeSlots: []
    },
    sharedMasteries: {
      gathering_excavation: { rank: 1, exp: 0 },
      appraisal_treasure: { rank: 1, exp: 0 }
    },
    currentSpotId: "arcadia_highway_1",
    gold: 0,
    totalKills: 0,
    battleCount: 0,
    unreadLootCount: 0,
    exploreBlessing: null,
    unlockedRegions: ["arcadia"],
    unlockedSpots: ["arcadia_highway_1", "arcadia_old_ruins", "arcadia_checkpoint_beluga"],
    newUnlockedSpots: [],
    clearedDungeons: [],
    secretDepths: {},
    babelTower: {
      bestFloor: 0,
      claimedMilestones: [],
      totalFloorsCleared: 0
    },
    completedQuests: [],
    claimedAchievements: [],
    equippedTitleId: null,
    repeatableQuestKills: {},
    repeatableQuestCycleClaims: {},
    discoveredUniqueDrops: [],
    regionContrib: {
      arcadia: { rank: 1, exp: 0 },
      beluga: { rank: 1, exp: 0 }
    },
    townShopPurchases: {},
    townMilestoneClaimed: {},
    settings: {
      autoBattleRunning: true,
      battleSpeed: 1,
      baseTickMs: 2000,
      spdDynamicInterval: false,
      debugMode: false,
      autoSellMaxRarity: "none",
      autoLootMode: "sell", // sell | dismantle_affixed
      controlMode: "auto", // auto | manual
      showMasteryGainLog: true,
      showEquipDetailBreakdown: false,
      relicToggles: {}
    },
    inventory: {
      equipment: [
        buildStarterEquipInstance("dagger_scout"),
        buildStarterEquipInstance("staff_oak")
      ].filter(Boolean),
      materials: {},
      affixShards: {},
      keyItems: []
    },
    party: [
      {
        id: "hero_allen",
        name: "エテルナ",
        isNamed: true,
        originRegionId: "arcadia",
        raceId: "human",
        innatePassiveId: "innate_allen_caravan_lead",
        innateAwakened: false,
        presets: [],
        pinnedEquipSlots: {},
        row: "front", // 前衛（front） / 後衛（back）
        jobId: "warrior",
        level: 1,
        exp: 0,
        aiStrategy: "aggressive", // aggressive | combo | heal_priority | conserve
        jobLevels: {
          warrior: { level: 1, exp: 0 }
        },
        jobSkillLoadouts: {},
        inheritedSkills: [null, null],
        skillProgress: {},
        masterBoosts: {},
        baseStats: {
          HP: 80,
          MP: 20,
          ATK: 12,
          DEF: 10,
          MATK: 6,
          MDEF: 6,
          SPD: 12,
          TEC: 10,
          LUK: 10
        },
        levelGrowth: {
          HP: 0,
          MP: 0,
          ATK: 0,
          DEF: 0,
          MATK: 0,
          MDEF: 0,
          SPD: 0,
          TEC: 0,
          LUK: 0
        },
        masteries: {
          swordsmanship: { rank: 1, exp: 0 }
        },
        equipment: {
          main_weapon: buildStarterEquipInstance("sword_apprentice"),
          sub_weapon: null,
          head: null,
          body: buildStarterEquipInstance("armor_traveler"),
          arms: null,
          legs: null,
          accessory_a: null,
          accessory_b: null,
          crest: null
        }
      }
    ],
    reserveParty: [],
    expeditions: [],
    records: createInitialRecords(),
    battleLogs: []
  };
  activeStateRef = initial;
  return initial;
}

/**
 * Step 1〜2 の古いセーブデータを最新構造（v3）へマイグレーションする
 * @param {object} state
 * @returns {object}
 */
function migrateState(state) {
  const base = createInitialState();
  const unlockedRegionSet = new Set([...(state.unlockedRegions || []), "arcadia"]);
  const unlockedSet = new Set([
    ...(state.unlockedSpots || []),
    "arcadia_highway_1",
    "arcadia_old_ruins",
    "arcadia_checkpoint_beluga"
  ]);
  for (const rId of unlockedRegionSet) {
    const region = REGIONS.find((r) => r.id === rId);
    if (!region) continue;
    for (const spot of region.spots || []) {
      if (spot.unlocked_by_default) {
        unlockedSet.add(spot.id);
      }
    }
  }

  const mergedSettings = {
    ...base.settings,
    ...(state.settings || {}),
    showMasteryGainLog: state.settings?.showMasteryGainLog !== false,
    relicToggles: { ...(state.settings?.relicToggles || {}) }
  };
  if ((state.version || 1) < 6 && mergedSettings.baseTickMs === 1200) {
    mergedSettings.baseTickMs = 2000;
  }

  const merged = {
    ...base,
    ...state,
    version: 16,
    caravan: (() => {
      const raw = state.caravan && typeof state.caravan === "object" ? state.caravan : {};
      const rank = Math.max(
        1,
        Math.min(CARAVAN_RANKS.length, Math.floor(Number(raw.rank) || 1))
      );
      const rankDef = getCaravanRankDef(rank);
      const facilities = {};
      if (raw.facilities && typeof raw.facilities === "object") {
        for (const fac of CARAVAN_FACILITIES) {
          const lv = Math.max(
            0,
            Math.min(CARAVAN_FACILITY_MAX_LEVEL, Math.floor(Number(raw.facilities[fac.id]) || 0))
          );
          if (lv > 0) facilities[fac.id] = lv;
        }
      }
      const rawSlots = Array.isArray(raw.activeSlots) ? raw.activeSlots : [];
      const activeSlots = [];
      for (const id of rawSlots) {
        if (!getCaravanFacilityById(id)) continue;
        if ((facilities[id] || 0) <= 0) continue;
        if (activeSlots.includes(id)) continue;
        if (activeSlots.length >= rankDef.activeSlots) break;
        activeSlots.push(id);
      }
      return { rank, facilities, activeSlots };
    })(),
    sharedMasteries: (() => {
      const out = {};
      for (const [mId, raw] of Object.entries(state.sharedMasteries || {})) {
        if (!isSharedMastery(mId) || !raw) continue;
        out[mId] = {
          rank: Math.max(0, Math.floor(Number(raw.rank) || 0)),
          exp: Math.max(0, Math.floor(Number(raw.exp) || 0))
        };
      }
      return out;
    })(),
    unreadLootCount: state.unreadLootCount || 0,
    exploreBlessing:
      state.exploreBlessing && state.exploreBlessing.remainingBattles > 0
        ? { ...state.exploreBlessing }
        : null,
    unlockedRegions: Array.from(unlockedRegionSet),
    unlockedSpots: Array.from(unlockedSet),
    newUnlockedSpots: Array.isArray(state.newUnlockedSpots) ? state.newUnlockedSpots : [],
    clearedDungeons: Array.isArray(state.clearedDungeons) ? state.clearedDungeons : [],
    secretDepths: (() => {
      const out = {};
      const maxD = SECRET_DEPTH_CONFIG.maxDepth || 5;
      for (const [spId, raw] of Object.entries(state.secretDepths || {})) {
        if (!raw || typeof raw !== "object") continue;
        const maxUnlocked = Math.max(0, Math.min(maxD, Math.floor(Number(raw.maxUnlocked) || 0)));
        const selected = Math.max(0, Math.min(maxUnlocked, Math.floor(Number(raw.selected) || 0)));
        const fieldWins = Math.max(0, Math.floor(Number(raw.fieldWins) || 0));
        const clearedDepths = Array.isArray(raw.clearedDepths)
          ? Array.from(
              new Set(
                raw.clearedDepths
                  .map((d) => Math.floor(Number(d) || 0))
                  .filter((d) => d >= 1 && d <= maxD)
              )
            )
          : [];
        out[spId] = { maxUnlocked, selected, fieldWins, clearedDepths };
      }
      return out;
    })(),
    babelTower: {
      bestFloor: Math.max(0, Math.floor(Number(state.babelTower?.bestFloor) || 0)),
      claimedMilestones: Array.isArray(state.babelTower?.claimedMilestones)
        ? Array.from(
            new Set(
              state.babelTower.claimedMilestones
                .map((f) => Math.floor(Number(f) || 0))
                .filter((f) => f >= 1)
            )
          )
        : [],
      totalFloorsCleared: Math.max(0, Math.floor(Number(state.babelTower?.totalFloorsCleared) || 0))
    },
    completedQuests: Array.isArray(state.completedQuests) ? state.completedQuests : [],
    claimedAchievements: Array.isArray(state.claimedAchievements)
      ? state.claimedAchievements
      : [],
    equippedTitleId: state.equippedTitleId || null,
    repeatableQuestKills: state.repeatableQuestKills ? { ...state.repeatableQuestKills } : {},
    repeatableQuestCycleClaims: state.repeatableQuestCycleClaims
      ? { ...state.repeatableQuestCycleClaims }
      : {},
    discoveredUniqueDrops: Array.isArray(state.discoveredUniqueDrops)
      ? state.discoveredUniqueDrops
      : [],
    regionContrib: {
      ...base.regionContrib,
      ...(state.regionContrib || {})
    },
    townShopPurchases: state.townShopPurchases ? { ...state.townShopPurchases } : {},
    townMilestoneClaimed: state.townMilestoneClaimed ? { ...state.townMilestoneClaimed } : {},
    settings: mergedSettings,
    inventory: {
      equipment: Array.isArray(state.inventory?.equipment)
        ? state.inventory.equipment.map((item) => ({
            ...item,
            sub_category:
              item.sub_category || getItemById(item.baseId)?.sub_category || "その他"
          }))
        : base.inventory.equipment,
      materials: state.inventory?.materials || {},
      affixShards: state.inventory?.affixShards ? { ...state.inventory.affixShards } : {},
      keyItems: Array.isArray(state.inventory?.keyItems) ? state.inventory.keyItems : []
    }
  };

  const normalizeEquipItem = (item) => {
    if (!item || typeof item !== "object") return item;
    const baseDef = getItemById(item.baseId);
    const mergedTags = Array.from(
      new Set([...(Array.isArray(item.tags) ? item.tags : []), ...(baseDef?.tags || [])])
    );
    return {
      ...item,
      sub_category: item.sub_category || baseDef?.sub_category || "その他",
      sub_weapon_type: item.sub_weapon_type || baseDef?.sub_weapon_type || getSubWeaponType(item) || null,
      grant_skill_id: baseDef?.grant_skill_id ?? item.grant_skill_id ?? null,
      unique_effect: baseDef?.unique_effect ?? item.unique_effect ?? null,
      tags: mergedTags
    };
  };

  merged.inventory.equipment = Array.isArray(state.inventory?.equipment)
    ? state.inventory.equipment.map(normalizeEquipItem)
    : base.inventory.equipment;

  if ((state.version || 1) < 7 && !isSpdDynamicUnlocked(merged)) {
    merged.settings.spdDynamicInterval = false;
  }

  const normalizeCharacter = (char) => {
    const jobId = char.jobId || "warrior";
    const jobLevels = char.jobLevels ? { ...char.jobLevels } : {};
    if (!jobLevels[jobId]) {
      jobLevels[jobId] = { level: char.level || 1, exp: 0 };
    }

    const equip = { ...(char.equipment || {}) };
    for (const [slotId, val] of Object.entries(equip)) {
      if (typeof val === "string") {
        equip[slotId] = buildStarterEquipInstance(val);
      } else if (val) {
        equip[slotId] = normalizeEquipItem(val);
      }
    }

    // 片手／両手ルール導入による旧セーブの非互換サブ装備を安全に退避（ロスト防止）
    if (equip.sub_weapon && !isSubWeaponCompatibleWithMain(equip.main_weapon, equip.sub_weapon)) {
      merged.inventory.equipment.push(equip.sub_weapon);
      equip.sub_weapon = null;
    }

    const baseStats = {
      ...(char.baseStats || {}),
      LUK: char.baseStats?.LUK !== undefined ? char.baseStats.LUK : 10
    };
    const levelGrowth = {
      ...(char.levelGrowth || {}),
      LUK:
        char.levelGrowth?.LUK !== undefined
          ? char.levelGrowth.LUK
          : Math.max(0, (char.level || 1) - 1)
    };

    const rawInherited = Array.isArray(char.inheritedSkills) ? char.inheritedSkills : [];
    const inheritedSkills = [
      rawInherited[0] || null,
      rawInherited[1] || null,
      ...(rawInherited.length > 2 ? [rawInherited[2] || null] : [])
    ];
    const namedDefaults = NAMED_META_DEFAULTS[char.id] || null;
    const isNamed = namedDefaults ? true : Boolean(char.isNamed);
    let innatePassiveId = char.innatePassiveId || namedDefaults?.innatePassiveId || null;
    // すでに作成済みのオリジナル仲間に素質パッシブが未設定なら、IDから決定論的に補完する
    if (!isNamed && !innatePassiveId && SCOUT_TRAIT_PASSIVES.length > 0) {
      const idStr = String(char.id || "");
      let hash = 0;
      for (let i = 0; i < idStr.length; i++) {
        hash = (hash * 31 + idStr.charCodeAt(i)) >>> 0;
      }
      innatePassiveId = SCOUT_TRAIT_PASSIVES[hash % SCOUT_TRAIT_PASSIVES.length].id;
    }

    const originRegionId = char.originRegionId || namedDefaults?.originRegionId || null;
    const raceId =
      char.raceId && getRaceById(char.raceId)
        ? char.raceId
        : namedDefaults?.raceId || getDefaultRaceIdForRegion(originRegionId);

    const normalized = {
      ...char,
      isNamed,
      originRegionId,
      raceId,
      innatePassiveId,
      innateAwakened: Boolean(char.innateAwakened),
      presets: Array.isArray(char.presets) ? char.presets : [],
      pinnedEquipSlots: char.pinnedEquipSlots ? { ...char.pinnedEquipSlots } : {},
      jobId,
      jobLevels,
      jobSkillLoadouts: char.jobSkillLoadouts ? { ...char.jobSkillLoadouts } : {},
      inheritedSkills,
      skillProgress: char.skillProgress ? { ...char.skillProgress } : {},
      masterBoosts: char.masterBoosts ? { ...char.masterBoosts } : {},
      baseStats,
      levelGrowth,
      masteries: { ...(char.masteries || {}) },
      equipment: equip
    };

    // MASTER到達レベル変更などで消費BPが現在の獲得BPを超過した場合は安全にリセット
    const bpSummary = getCharacterBpSummary(normalized);
    if (bpSummary.spentBp > bpSummary.totalBp) {
      normalized.masterBoosts = {};
      if (Array.isArray(normalized.inheritedSkills) && normalized.inheritedSkills.length > 2) {
        normalized.inheritedSkills = normalized.inheritedSkills.slice(0, 2);
      }
    }

    return normalized;
  };

  merged.party = merged.party.map(normalizeCharacter);
  merged.reserveParty = Array.isArray(state.reserveParty)
    ? state.reserveParty.map(normalizeCharacter)
    : [];

  // 旧セーブの個人masteriesから共有熟練度をキャラバン共有（sharedMasteries）へ最高ランク優先で移行
  for (const char of [...merged.party, ...merged.reserveParty]) {
    if (!char.masteries || typeof char.masteries !== "object") continue;
    for (const [mId, raw] of Object.entries(char.masteries)) {
      if (!isSharedMastery(mId)) continue;
      const candRank = Math.max(0, Math.floor(Number(raw?.rank) || 0));
      const candExp = Math.max(0, Math.floor(Number(raw?.exp) || 0));
      const cur = merged.sharedMasteries[mId];
      if (!cur || candRank > cur.rank || (candRank === cur.rank && candExp > cur.exp)) {
        merged.sharedMasteries[mId] = { rank: candRank, exp: candExp };
      }
      delete char.masteries[mId];
    }
  }
  for (const baseSharedId of ["gathering_excavation", "appraisal_treasure"]) {
    if (!merged.sharedMasteries[baseSharedId]) {
      merged.sharedMasteries[baseSharedId] = { rank: 1, exp: 0 };
    }
  }
  for (const mDef of MASTERIES) {
    if (!mDef.shared || !mDef.unlock_conditions?.masteries) continue;
    if ((merged.sharedMasteries[mDef.id]?.rank || 0) >= 1) continue;
    const reqs = mDef.unlock_conditions.masteries;
    const ok = Object.entries(reqs).every(
      ([reqId, reqRank]) => (merged.sharedMasteries[reqId]?.rank || 0) >= reqRank
    );
    if (ok) {
      merged.sharedMasteries[mDef.id] = { rank: 1, exp: 0 };
    }
  }
  merged.expeditions = Array.isArray(state.expeditions)
    ? state.expeditions
        .filter((exp) => exp && Array.isArray(exp.memberIds) && exp.memberIds.length > 0)
        .map((exp) => ({
          ...exp,
          memberIds: [...exp.memberIds],
          progressBattles: Math.max(0, Number(exp.progressBattles) || 0),
          requiredBattles: Math.max(1, Number(exp.requiredBattles) || 15),
          completed: Boolean(exp.completed || (exp.progressBattles || 0) >= (exp.requiredBattles || 15))
        }))
    : [];

  // 図鑑・戦績レコードのマージ＆既存セーブからの自動バックフィル
  const baseRec = createInitialRecords();
  const rawRec = state.records || {};
  const rec = {
    ...baseRec,
    ...rawRec,
    enemyKills: { ...(rawRec.enemyKills || {}) },
    discoveredItems: Array.isArray(rawRec.discoveredItems) ? [...rawRec.discoveredItems] : [],
    discoveredMaterials: Array.isArray(rawRec.discoveredMaterials)
      ? [...rawRec.discoveredMaterials]
      : [],
    discoveredChains: { ...(rawRec.discoveredChains || {}) },
    discoveredStrays: Array.isArray(rawRec.discoveredStrays) ? [...rawRec.discoveredStrays] : [],
    recentDrops: Array.isArray(rawRec.recentDrops) ? rawRec.recentDrops.slice(0, 25) : [],
    totalCrestAlchemies: Math.max(0, Math.floor(Number(rawRec.totalCrestAlchemies) || 0)),
    maxSingleDamage: {
      ...baseRec.maxSingleDamage,
      ...(rawRec.maxSingleDamage || {})
    }
  };
  const itemSet = new Set(rec.discoveredItems);
  for (const id of merged.discoveredUniqueDrops || []) {
    if (id) itemSet.add(id);
  }
  let maxEnh = Number(rec.maxEnhanceReached) || 0;
  for (const eq of merged.inventory?.equipment || []) {
    if (eq?.baseId) itemSet.add(eq.baseId);
    if ((eq?.enhanceLevel || 0) > maxEnh) maxEnh = eq.enhanceLevel;
  }
  for (const char of [...merged.party, ...merged.reserveParty]) {
    for (const eq of Object.values(char.equipment || {})) {
      if (eq?.baseId) itemSet.add(eq.baseId);
      if ((eq?.enhanceLevel || 0) > maxEnh) maxEnh = eq.enhanceLevel;
    }
  }
  rec.discoveredItems = Array.from(itemSet);
  rec.maxEnhanceReached = maxEnh;

  const matSet = new Set(rec.discoveredMaterials);
  for (const [mId, qty] of Object.entries(merged.inventory?.materials || {})) {
    if (qty > 0) matSet.add(mId);
  }
  rec.discoveredMaterials = Array.from(matSet);

  for (const clearedSpotId of merged.clearedDungeons || []) {
    let bossId = null;
    for (const r of REGIONS) {
      const sp = (r.spots || []).find((s) => s.id === clearedSpotId);
      if (sp?.boss_id) {
        bossId = sp.boss_id;
        break;
      }
    }
    if (bossId && !rec.enemyKills[bossId]) {
      rec.enemyKills[bossId] = 1;
    }
  }
  if (!rec.totalDungeonsCleared && (merged.clearedDungeons || []).length > 0) {
    rec.totalDungeonsCleared = merged.clearedDungeons.length;
  }
  if (!rec.totalBattlesWon && (merged.battleCount || 0) > 0) {
    rec.totalBattlesWon = merged.battleCount;
  }
  merged.records = rec;

  return merged;
}

/**
 * localStorageからセーブデータを読み込む
 * @returns {object}
 */
export function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) {
      return createInitialState();
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.party) || parsed.party.length === 0) {
      return createInitialState();
    }
    const migrated = migrateState(parsed);
    migrated.battleLogs = Array.isArray(parsed.battleLogs)
      ? parsed.battleLogs.slice(-MAX_BATTLE_LOGS)
      : [];
    activeStateRef = migrated;
    return migrated;
  } catch (error) {
    console.warn("セーブデータの読み込みに失敗したため初期化します:", error);
    return createInitialState();
  }
}

/**
 * セーブデータをlocalStorageへ保存する
 * @param {object} state
 */
export function saveState(state) {
  activeStateRef = state || activeStateRef;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn("セーブデータの保存に失敗しました:", error);
  }
}

/**
 * セーブデータを初期状態にリセットして保存する
 * @returns {object}
 */
export function resetState() {
  const initial = createInitialState();
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch (error) {
    console.warn("セーブデータの削除に失敗しました:", error);
  }
  saveState(initial);
  activeStateRef = initial;
  return initial;
}

/**
 * 次レベルに必要な経験値を返す
 * @param {number} level
 * @returns {number}
 */
export function getRequiredExp(level) {
  return Math.floor(140 * Math.pow(level, 1.85));
}

/**
 * 受取済み実績によるキャラバン永続ボーナス合計を返す
 * @param {object|null} state
 * @returns {{ expGainPct: number, goldGainPct: number, jobExpPct: number, dropRatePct: number, rarityUpPct: number, masteryExpBonusPct: number }}
 */
export function getAchievementBonuses(state) {
  const totals = {
    expGainPct: 0,
    goldGainPct: 0,
    jobExpPct: 0,
    dropRatePct: 0,
    rarityUpPct: 0,
    masteryExpBonusPct: 0
  };
  for (const achId of state?.claimedAchievements || []) {
    const def = getAchievementById(achId);
    if (!def?.bonus) continue;
    for (const [k, v] of Object.entries(def.bonus)) {
      if (totals[k] !== undefined) {
        totals[k] += Number(v) || 0;
      }
    }
  }
  return totals;
}

/**
 * 現在装備中のキャラバン称号テキストを返す
 * @param {object|null} state
 * @returns {string}
 */
export function getEquippedTitleText(state) {
  const id = state?.equippedTitleId;
  if (!id || !(state?.claimedAchievements || []).includes(id)) return "";
  const def = getAchievementById(id);
  return def?.awardTitle || "";
}

/**
 * 指定IDの貴重品・古代秘宝を所持しているか判定する
 * @param {object} state
 * @param {string} itemId
 * @returns {boolean}
 */
export function hasKeyItem(state, itemId) {
  const keyItems = state?.inventory?.keyItems || [];
  return keyItems.some((k) => k.id === itemId);
}

/**
 * 古代秘宝を所持しており、かつ設定でONになっているか判定する
 * @param {object} state
 * @param {string} relicId
 * @returns {boolean}
 */
export function isRelicActive(state, relicId) {
  if (!hasKeyItem(state, relicId)) return false;
  if (relicId === "key_spd_accelerator") {
    return Boolean(state?.settings?.spdDynamicInterval);
  }
  return state?.settings?.relicToggles?.[relicId] !== false;
}

/**
 * キャラバン設備（永続パッシブ＋稼働スロット装着分）の合計ボーナスを返す
 * @param {object|null|undefined} state
 * @returns {object}
 */
export function getCaravanBonuses(state) {
  const totals = {
    expGainPct: 0,
    postBattleHealPct: 0,
    jobExpPct: 0,
    skillExpBonusPct: 0,
    masteryExpBonusPct: 0,
    goldGainPct: 0,
    dropRatePct: 0,
    rarityUpPct: 0,
    smithDiscountPct: 0,
    overtuneBreakCutPct: 0,
    crestDoubleOpPct: 0,
    rareMaterialPct: 0,
    hiddenSpotRatePct: 0,
    chainContinuePct: 0,
    expeditionTimeCutPct: 0,
    expeditionRewardPct: 0,
    dungeonPotionBonus: 0,
    tickReductionMs: 0,
    initCtPct: 0,
    statusResistPct: 0,
    dmgCutPct: 0,
    healPowerPct: 0,
    defeatExpPct: 0
  };
  const caravan = state?.caravan;
  if (!caravan || typeof caravan !== "object") return totals;

  const facilities = caravan.facilities || {};
  const activeSet = new Set(Array.isArray(caravan.activeSlots) ? caravan.activeSlots : []);

  for (const fac of CARAVAN_FACILITIES) {
    const lv = Math.max(
      0,
      Math.min(CARAVAN_FACILITY_MAX_LEVEL, Math.floor(Number(facilities[fac.id]) || 0))
    );
    if (lv <= 0) continue;
    for (const [k, v] of Object.entries(fac.passivePerLv || {})) {
      if (totals[k] !== undefined) totals[k] += v * lv;
    }
    if (activeSet.has(fac.id)) {
      for (const [k, v] of Object.entries(fac.activePerLv || {})) {
        if (totals[k] !== undefined) totals[k] += v * lv;
      }
      for (const ms of fac.dungeonPotionMilestones || []) {
        if (lv >= ms.level) {
          totals.dungeonPotionBonus = Math.max(totals.dungeonPotionBonus, ms.bonus);
        }
      }
    }
  }

  for (const k of Object.keys(totals)) {
    if (k === "tickReductionMs" || k === "dungeonPotionBonus") {
      totals[k] = Math.floor(totals[k]);
    } else {
      totals[k] = Math.round(totals[k] * 100) / 100;
    }
  }
  return totals;
}

/**
 * 有効な時空歯車片およびキャラバン機関による行動間隔短縮合計（ms）を返す
 * @param {object} state
 * @returns {number}
 */
export function getActiveTickReductionMs(state) {
  let total = 0;
  for (const relic of RELICS) {
    if (relic.tickReductionMs > 0 && isRelicActive(state, relic.id)) {
      total += relic.tickReductionMs;
    }
  }
  total += getCaravanBonuses(state).tickReductionMs || 0;
  return total;
}

/**
 * 解放済みの戦闘倍速リストを返す（1x常時、2x/4xは対応秘宝が所持かつON時またはデバッグ時、8xはデバッグ時）
 * @param {object} state
 * @returns {Array<number>}
 */
export function getUnlockedSpeeds(state) {
  if (state?.settings?.debugMode) {
    return [1, 2, 4, 8];
  }
  const speeds = [1];
  if (isRelicActive(state, "key_chrono_gear")) {
    speeds.push(2);
  }
  if (isRelicActive(state, "key_astral_chrono")) {
    speeds.push(4);
  }
  return speeds;
}

/**
 * 将来のやりこみ機能「SPD連動の戦闘間隔加速」が利用可能か判定する（デバッグONまたは専用秘宝所持）
 * @param {object} state
 * @returns {boolean}
 */
export function isSpdDynamicUnlocked(state) {
  if (state?.settings?.debugMode) return true;
  return hasKeyItem(state, "key_spd_accelerator");
}

/**
 * 装備中アイテムが保持するスキルID一覧を返す
 * @param {object} character
 * @returns {Array<string>}
 */
export function getEquippedSkillIds(character) {
  const ids = [];
  for (const item of Object.values(character.equipment || {})) {
    if (item && item.grant_skill_id) {
      ids.push(item.grant_skill_id);
    }
  }
  return ids;
}

/**
 * キャラの指定スキルのレベルとEXPを返す
 * @param {object} character
 * @param {string} skillId
 * @returns {{ level: number, exp: number }}
 */
export function getSkillLevelInfo(character, skillId) {
  const entry = character?.skillProgress?.[skillId];
  return {
    level: Math.min(SKILL_GROWTH_CONFIG.maxLevel, Math.max(1, entry?.level || 1)),
    exp: Math.max(0, entry?.exp || 0)
  };
}

/**
 * 指定ジョブで現在装備している4枠のジョブスキルID配列を返す（未設定時はfixed_skillsで補完）
 * @param {object} character
 * @param {string} [jobId]
 * @returns {Array<string>}
 */
export function getCharacterJobSkillLoadout(character, jobId = character?.jobId) {
  const job = getJobById(jobId);
  if (!job) return [];
  const jobLv = character?.jobLevels?.[jobId]?.level || 1;
  const learned = getJobLearnedSkillIds(job, jobLv);
  const fixed = job.fixed_skills || [];
  const saved = Array.isArray(character?.jobSkillLoadouts?.[jobId])
    ? character.jobSkillLoadouts[jobId]
    : null;

  const result = [];
  for (let i = 0; i < 4; i++) {
    const candidate = saved?.[i];
    if (candidate && learned.includes(candidate) && !result.includes(candidate)) {
      result.push(candidate);
    } else {
      const fallback =
        fixed.find((id) => !result.includes(id)) ||
        learned.find((id) => !result.includes(id)) ||
        fixed[i] ||
        learned[0];
      if (fallback) result.push(fallback);
    }
  }
  return result;
}

/**
 * 指定ジョブをMASTERしているか判定する（段階式Lv到達）
 * @param {object} character
 * @param {object} jobDef
 * @returns {boolean}
 */
export function isJobMastered(character, jobDef) {
  if (!character || !jobDef) return false;
  const lv = character.jobLevels?.[jobDef.id]?.level || 0;
  return lv >= getJobMasterLevel(jobDef.tier);
}

/**
 * キャラがMASTER達成済みのジョブ定義一覧を返す
 * @param {object} character
 * @returns {Array<object>}
 */
export function getCharacterMasteredJobs(character) {
  if (!character) return [];
  return JOBS.filter((j) => isJobMastered(character, j));
}

/**
 * キャラの指定BP振り分けランクを返す
 * @param {object} character
 * @param {string} boostId
 * @returns {number}
 */
export function getCharacterMasterBoostRank(character, boostId) {
  const def = getJobMasterBoostById(boostId);
  if (!def || !character) return 0;
  const raw = Math.max(0, Math.floor(Number(character.masterBoosts?.[boostId]) || 0));
  return Math.min(def.maxRank, raw);
}

/**
 * キャラのBP獲得・消費・残り合計を算出する
 * @param {object} character
 * @returns {{ totalBp: number, spentBp: number, availableBp: number, masteredCount: number }}
 */
export function getCharacterBpSummary(character) {
  const masteredJobs = getCharacterMasteredJobs(character);
  const totalBp = masteredJobs.reduce((sum, j) => sum + getJobMasterBp(j.tier), 0);
  let spentBp = 0;
  for (const def of JOB_MASTER_BOOSTS) {
    const rank = getCharacterMasterBoostRank(character, def.id);
    spentBp += rank * (def.costPerRank || 1);
  }
  return {
    totalBp,
    spentBp,
    availableBp: Math.max(0, totalBp - spentBp),
    masteredCount: masteredJobs.length
  };
}

/**
 * キャラの継承スキル枠数を返す（基礎2枠＋BP『継承枠拡張』で3枠）
 * @param {object} character
 * @returns {number}
 */
export function getCharacterInheritSlotCount(character) {
  return 2 + (getCharacterMasterBoostRank(character, "boost_inherit_slot") >= 1 ? 1 : 0);
}

/**
 * キャラの継承スキル成長反映率を返す（基礎50%＋BP『秘伝継承』で最大100%）
 * @param {object} character
 * @returns {number}
 */
export function getCharacterInheritedGrowthScale(character) {
  const base = SKILL_GROWTH_CONFIG.inheritedGrowthScale || 0.5;
  const bonus = getCharacterMasterBoostRank(character, "boost_inherit_scale") * 0.05;
  return Math.min(1.0, Number((base + bonus).toFixed(2)));
}

/**
 * キャラのジョブEXP獲得倍率（BP『ジョブ熟達』）
 * @param {object} character
 * @returns {number}
 */
export function getCharacterJobExpMult(character) {
  return 1 + getCharacterMasterBoostRank(character, "boost_job_exp") * 0.08;
}

/**
 * キャラのスキル使い込みEXP追加+1確率（%、BP『技の極み』）
 * @param {object} character
 * @returns {number}
 */
export function getCharacterSkillExpBonusPct(character) {
  return getCharacterMasterBoostRank(character, "boost_skill_exp") * 10;
}

/**
 * キャラの熟練度EXP追加+1確率（%、BP『研鑽の道』）
 * @param {object} character
 * @returns {number}
 */
export function getCharacterMasteryExpBonusPct(character) {
  return getCharacterMasterBoostRank(character, "boost_mastery_exp") * 8;
}

/**
 * キャラの継承スキル配列（2枠またはBP拡張で3枠）を返す
 * @param {object} character
 * @returns {Array<string|null>}
 */
export function getCharacterInheritedSkills(character) {
  const slotCount = getCharacterInheritSlotCount(character);
  const raw = Array.isArray(character?.inheritedSkills) ? character.inheritedSkills : [];
  const res = [];
  for (let i = 0; i < slotCount; i++) {
    res.push(raw[i] || null);
  }
  return res;
}

/**
 * キャラに現在適用されるパッシブスキル仕様（ジョブ枠100%・継承枠50%）を返す
 * @param {object} character
 * @returns {Array<{ skill: object, source: "job"|"inherited", level: number, growthScale: number }>}
 */
export function getCharacterActivePassiveSpecs(character) {
  if (!character) return [];
  const specs = [];
  const seen = new Set();

  for (const skillId of getCharacterJobSkillLoadout(character, character.jobId)) {
    const skill = getSkillById(skillId);
    if (!skill || skill.type !== "passive" || seen.has(skillId)) continue;
    seen.add(skillId);
    const { level } = getSkillLevelInfo(character, skillId);
    specs.push({ skill, source: "job", level, growthScale: 1.0 });
  }

  for (const skillId of getCharacterInheritedSkills(character)) {
    if (!skillId || seen.has(skillId)) continue;
    const skill = getSkillById(skillId);
    if (!skill || skill.type !== "passive") continue;
    seen.add(skillId);
    const { level } = getSkillLevelInfo(character, skillId);
    specs.push({
      skill,
      source: "inherited",
      level,
      growthScale: getCharacterInheritedGrowthScale(character)
    });
  }

  return specs;
}

/**
 * 戦闘ユニットへ登録する全スキルエントリ（ジョブ4枠＋継承2枠＋装備固有）を返す
 * @param {object} character
 * @returns {Array<{ skillId: string, source: "job"|"inherited"|"unique", level: number, growthScale: number }>}
 */
export function getCharacterCombatSkillEntries(character) {
  if (!character) return [];
  const entries = [];
  const seen = new Set();

  for (const skillId of getCharacterJobSkillLoadout(character, character.jobId)) {
    if (!skillId || seen.has(skillId)) continue;
    seen.add(skillId);
    entries.push({
      skillId,
      source: "job",
      level: getSkillLevelInfo(character, skillId).level,
      growthScale: 1.0
    });
  }

  for (const skillId of getCharacterInheritedSkills(character)) {
    if (!skillId || seen.has(skillId)) continue;
    seen.add(skillId);
    entries.push({
      skillId,
      source: "inherited",
      level: getSkillLevelInfo(character, skillId).level,
      growthScale: getCharacterInheritedGrowthScale(character)
    });
  }

  for (const skillId of getEquippedSkillIds(character)) {
    if (!skillId || seen.has(skillId)) continue;
    seen.add(skillId);
    entries.push({
      skillId,
      source: "unique",
      level: 1,
      growthScale: 0
    });
  }

  const innateDef = resolveInnatePassive(character);
  if (innateDef?.grant_skill_id && !seen.has(innateDef.grant_skill_id)) {
    seen.add(innateDef.grant_skill_id);
    entries.push({
      skillId: innateDef.grant_skill_id,
      source: "innate",
      level: 1,
      growthScale: 0
    });
  }

  const raceUltId = getRaceUltimateSkillId(character);
  if (raceUltId && !seen.has(raceUltId)) {
    seen.add(raceUltId);
    entries.push({
      skillId: raceUltId,
      source: "race",
      level: 1,
      growthScale: 0
    });
  }

  return entries;
}

/**
 * スキルLvと成長反映倍率に応じた消費MP減少値を返す
 * @param {number} level
 * @param {number} [growthScale=1.0]
 * @returns {number}
 */
export function getSkillMpReduction(level, growthScale = 1.0) {
  if (!growthScale || growthScale <= 0) return 0;
  const lv = level || 1;
  const reached = (SKILL_GROWTH_CONFIG.mpReduceLevels || []).filter((req) => lv >= req).length;
  return growthScale >= 1 ? reached : Math.floor(reached * growthScale);
}

/**
 * MP消費軽減OP・スキル成長を加味した実消費MPを返す（元コスト1以上なら最低1）
 * @param {object} actor
 * @param {object} skill
 * @returns {number}
 */
export function getEffectiveMpCost(actor, skill) {
  const raw = skill?.mp_cost || 0;
  if (raw <= 0) return 0;
  const meta = actor?.skillMetaMap?.[skill.id];
  const mpRed = meta ? getSkillMpReduction(meta.level, meta.growthScale) : 0;
  const baseCost = Math.max(1, raw - mpRed);
  const mpCutCap = actor?.stats?.caps?.mpCostCutPct || 60;
  const cutPct = Math.min(mpCutCap, Math.max(0, actor?.stats?.mpCostCutPct || 0));
  return Math.max(1, Math.round(baseCost * (1 - cutPct / 100)));
}

/**
 * SPEC 8-1 の計算式に基づきキャラクターの最終ステータスと派生ボーナスを算出する
 * 最終ステータス = (素のステータス + 装備固定値) × ジョブ補正倍率 × (1 + 装備・バフ％補正)
 * @param {object} character
 * @returns {object}
 */
export function calculateCharacterStats(character, state = activeStateRef) {
  const job = getJobById(character.jobId);
  const jobMult = job ? job.stat_multipliers : {};

  // 1. 全熟練度ボーナス累計＆熟練度パッシブを計算（内訳も記録）
  const masteryBonus = {};
  const masterySources = {};
  const equipFlat = {};
  const equipSources = {};
  const equipPctMap = {};
  const passivePctMap = {};
  const masterJobPctMap = {};
  for (const key of STAT_KEYS) {
    masteryBonus[key] = 0;
    masterySources[key] = [];
    equipFlat[key] = 0;
    equipSources[key] = [];
    equipPctMap[key] = 0;
    passivePctMap[key] = 0;
    masterJobPctMap[key] = 0;
  }

  const mods = {
    hp_pct: 0,
    atk_pct: 0,
    def_pct: 0,
    matk_pct: 0,
    spd_pct: 0,
    luk_pct: 0,
    crit_rate_pct: 0,
    crit_dmg_pct: 0,
    status_chance_pct: 0,
    drop_rate_pct: 0,
    rarity_up_pct: 0,
    rare_material_rate: 0,
    follow_up_pct: 0,
    assist_extra_hits: 0,
    on_kill_heal_pct: 0,
    reaction_dmg_pct: 0,
    def_pen_pct: 0,
    lifesteal_pct: 0,
    lifesteal_cap_pct: 0,
    dmg_cut_pct: 0,
    status_resist_pct: 0,
    mp_cost_cut_pct: 0,
    init_ct_pct: 0,
    hp_regen_pct: 0,
    mp_regen_flat: 0,
    counter_pct: 0,
    chain_counter_pct: 0,
    cover_pct: 0,
    thorns_pct: 0,
    boss_dmg_pct: 0,
    heal_power_pct: 0,
    exp_gain_pct: 0,
    gold_gain_pct: 0,
    fire_dmg_pct: 0,
    thunder_dmg_pct: 0,
    wind_dmg_pct: 0,
    water_dmg_pct: 0,
    ice_dmg_pct: 0,
    earth_dmg_pct: 0,
    holy_dmg_pct: 0,
    dark_dmg_pct: 0
  };
  const masteryPassives = {};

  // 個人熟練度（combat / 戦闘系hybrid）
  for (const [masteryId, entry] of Object.entries(character.masteries || {})) {
    const masteryDef = getMasteryById(masteryId);
    if (!masteryDef || masteryDef.shared) continue;
    const rank = entry?.rank || 0;
    if (rank <= 0) continue;

    for (const [statKey, perRank] of Object.entries(masteryDef.stat_per_rank || {})) {
      if (masteryBonus[statKey] !== undefined) {
        const gain = perRank * rank;
        masteryBonus[statKey] += gain;
        if (gain > 0) {
          masterySources[statKey].push({ name: masteryDef.name, rank, value: gain });
        }
      }
    }
    for (const pKey of Object.keys(masteryDef.passive_bonus_per_rank || {})) {
      const pVal = computeMasteryPassiveValue(masteryDef, pKey, rank);
      if (pVal <= 0) continue;
      masteryPassives[pKey] = (masteryPassives[pKey] || 0) + pVal;
      if (mods[pKey] !== undefined) {
        mods[pKey] += pVal;
      }
    }
  }

  // キャラバン共有熟練度（adventure / 冒険系hybrid）
  // 基礎ステは全員へ加算。drop/rarity/rareMat/gold系は4倍化防止のためmodsへ入れずパーティ全体で1回だけ合算する
  for (const [masteryId, entry] of Object.entries(state?.sharedMasteries || {})) {
    const masteryDef = getMasteryById(masteryId);
    if (!masteryDef || !masteryDef.shared) continue;
    const rank = entry?.rank || 0;
    if (rank <= 0) continue;

    for (const [statKey, perRank] of Object.entries(masteryDef.stat_per_rank || {})) {
      if (masteryBonus[statKey] !== undefined) {
        const gain = perRank * rank;
        masteryBonus[statKey] += gain;
        if (gain > 0) {
          masterySources[statKey].push({ name: `${masteryDef.name}(共有)`, rank, value: gain });
        }
      }
    }
    for (const pKey of Object.keys(masteryDef.passive_bonus_per_rank || {})) {
      if (SHARED_PARTY_PASSIVE_KEYS.has(pKey)) continue;
      const pVal = computeMasteryPassiveValue(masteryDef, pKey, rank);
      if (pVal <= 0) continue;
      masteryPassives[pKey] = (masteryPassives[pKey] || 0) + pVal;
      if (mods[pKey] !== undefined) {
        mods[pKey] += pVal;
      }
    }
  }

  // 2. 装備固定値・装備モディファイア・装備固有ユニーク効果を合算（固有パッシブの武器カテゴリ適性倍率・紋章共鳴増幅を適用）
  const activeSets = getActiveSetsForCharacter(character);
  const innateDef = resolveInnatePassive(character);
  const weaponAff = innateDef?.weaponAffinity || null;
  const uniqueEffects = { ...(innateDef?.uniqueEffects || {}) };

  let crestPowerBonusPct = 0;
  for (const spec of getCharacterActivePassiveSpecs(character)) {
    const cVal = Number(spec.skill?.unique_effects?.crestPowerBonusPct) || 0;
    if (cVal <= 0) continue;
    const passiveMult =
      1 + Math.max(0, spec.level - 1) * SKILL_GROWTH_CONFIG.passiveScalePerLv * spec.growthScale;
    crestPowerBonusPct += cVal * passiveMult;
  }
  for (const rawEquipPre of Object.values(character.equipment || {})) {
    if (!rawEquipPre) continue;
    const eqPre = typeof rawEquipPre === "string" ? getItemById(rawEquipPre) : rawEquipPre;
    const cVal = Number(eqPre?.unique_effect?.uniqueEffects?.crestPowerBonusPct) || 0;
    if (cVal > 0) {
      crestPowerBonusPct += cVal;
    }
  }
  for (const setEntry of activeSets) {
    for (const tier of setEntry.activeTiers || []) {
      const cVal = Number(tier.unique_effects?.crestPowerBonusPct) || 0;
      if (cVal > 0) {
        crestPowerBonusPct += cVal;
      }
    }
  }
  if (crestPowerBonusPct > 0) {
    const crestAlchemyRank = getMasteryRank(state, character, "crest_alchemy_arts");
    crestPowerBonusPct = Math.min(160, Math.round((crestPowerBonusPct + crestAlchemyRank * 1.5) * 10) / 10);
    uniqueEffects.crestPowerBonusPct = Math.round(crestPowerBonusPct);
  }

  for (const rawEquip of Object.values(character.equipment || {})) {
    if (!rawEquip) continue;
    const item = typeof rawEquip === "string" ? getItemById(rawEquip) : rawEquip;
    if (!item) continue;

    const eqType = item.weapon_type || getSubWeaponType(item);
    const hasAffinity = Boolean(
      weaponAff && eqType && Array.isArray(weaponAff.types) && weaponAff.types.includes(eqType)
    );
    const isCrestBoosted = item.slot === "crest" && crestPowerBonusPct > 0;
    const statSource = item.stats || item.base_stats || {};
    for (const [statKey, val] of Object.entries(statSource)) {
      if (equipFlat[statKey] !== undefined) {
        const bonusVal = hasAffinity
          ? Math.round(val * ((weaponAff.bonusPct || 0) / 100))
          : isCrestBoosted
            ? Math.round(val * (crestPowerBonusPct / 100))
            : 0;
        const totalVal = val + bonusVal;
        equipFlat[statKey] += totalVal;
        if (totalVal !== 0) {
          equipSources[statKey].push({
            name: hasAffinity
              ? `${item.name}（適性+${weaponAff.bonusPct}%）`
              : isCrestBoosted
                ? `${item.name}（紋章共鳴+${Math.round(crestPowerBonusPct)}%）`
                : item.name,
            value: totalVal
          });
        }
      }
    }

    for (const [modKey, val] of Object.entries(item.modifiers || {})) {
      const numVal = Array.isArray(val) ? Math.round((val[0] + val[1]) / 2) : Number(val) || 0;
      const boostedVal =
        isCrestBoosted && modKey !== "assist_extra_hits"
          ? Math.round(numVal * (1 + crestPowerBonusPct / 100) * 10) / 10
          : numVal;
      mods[modKey] = (mods[modKey] || 0) + boostedVal;
    }

    const equipUnique = item.unique_effect?.uniqueEffects;
    if (equipUnique && typeof equipUnique === "object") {
      for (const [uKey, uVal] of Object.entries(equipUnique)) {
        if (uKey === "crestPowerBonusPct") continue;
        if (uKey === "gutsOnce") {
          uniqueEffects.gutsOnce = Math.max(uniqueEffects.gutsOnce || 0, Math.floor(Number(uVal) || 0));
        } else if (uKey === "healCleanseCount" || uKey === "assistExtraHits") {
          uniqueEffects[uKey] = (uniqueEffects[uKey] || 0) + Math.floor(Number(uVal) || 0);
        } else {
          uniqueEffects[uKey] = Math.round(((uniqueEffects[uKey] || 0) + (Number(uVal) || 0)) * 10) / 10;
        }
      }
    }
  }

  // 3. 装備OP・パッシブスキル由来の％補正とドロップ率・ユニーク効果を合算
  equipPctMap.HP = mods.hp_pct;
  equipPctMap.ATK = mods.atk_pct;
  equipPctMap.DEF = mods.def_pct;
  equipPctMap.MATK = mods.matk_pct;
  equipPctMap.SPD = mods.spd_pct;
  equipPctMap.LUK = mods.luk_pct;

  const pctBonus = {
    HP: mods.hp_pct / 100,
    MP: 0,
    ATK: mods.atk_pct / 100,
    DEF: mods.def_pct / 100,
    MATK: mods.matk_pct / 100,
    MDEF: 0,
    SPD: mods.spd_pct / 100,
    TEC: 0,
    LUK: mods.luk_pct / 100
  };

  for (const spec of getCharacterActivePassiveSpecs(character)) {
    const { skill, level, growthScale } = spec;
    const passiveMult =
      1 + Math.max(0, level - 1) * SKILL_GROWTH_CONFIG.passiveScalePerLv * growthScale;
    for (const [statKey, pct] of Object.entries(skill.stat_pct_bonus || {})) {
      if (pctBonus[statKey] !== undefined) {
        const scaledPct = pct * passiveMult;
        pctBonus[statKey] += scaledPct;
        passivePctMap[statKey] += Math.round(scaledPct * 1000) / 10;
      }
    }
    if (skill.drop_rate_pct) {
      mods.drop_rate_pct += Math.round(skill.drop_rate_pct * passiveMult * 10) / 10;
    }
    for (const [mKey, mVal] of Object.entries(skill.modifiers || {})) {
      if (mods[mKey] !== undefined) {
        mods[mKey] += Math.round((Number(mVal) || 0) * passiveMult * 10) / 10;
      }
    }
    for (const [uKey, uVal] of Object.entries(skill.unique_effects || {})) {
      if (uKey === "crestPowerBonusPct") continue;
      if (uKey === "gutsOnce") {
        uniqueEffects.gutsOnce = Math.max(uniqueEffects.gutsOnce || 0, Math.floor(Number(uVal) || 0));
      } else if (uKey === "healCleanseCount" || uKey === "assistExtraHits") {
        uniqueEffects[uKey] =
          (uniqueEffects[uKey] || 0) + Math.floor(Number(uVal) || 0);
      } else {
        uniqueEffects[uKey] =
          Math.round(((uniqueEffects[uKey] || 0) + (Number(uVal) || 0) * passiveMult) * 10) / 10;
      }
    }
  }

  if (innateDef) {
    for (const [statKey, pct] of Object.entries(innateDef.stat_pct_bonus || {})) {
      if (pctBonus[statKey] !== undefined) {
        pctBonus[statKey] += pct;
        passivePctMap[statKey] += Math.round(pct * 1000) / 10;
      }
    }
    for (const [mKey, mVal] of Object.entries(innateDef.modifiers || {})) {
      if (mods[mKey] !== undefined) {
        mods[mKey] += Number(mVal) || 0;
      }
    }
  }

  // 種族スキル（Lv.5 / Lv.25 / Lv.50 解放パッシブ）
  const raceDef = getRaceById(character.raceId);
  const unlockedRaceSkills = getUnlockedRaceSkills(character);
  for (const rSkill of unlockedRaceSkills) {
    if (rSkill.grant_skill_id) continue;
    for (const [statKey, pct] of Object.entries(rSkill.stat_pct_bonus || {})) {
      if (pctBonus[statKey] !== undefined) {
        pctBonus[statKey] += pct;
        passivePctMap[statKey] += Math.round(pct * 1000) / 10;
      }
    }
    for (const [mKey, mVal] of Object.entries(rSkill.modifiers || {})) {
      if (mods[mKey] !== undefined) {
        mods[mKey] += Number(mVal) || 0;
      }
    }
    for (const [uKey, uVal] of Object.entries(rSkill.unique_effects || {})) {
      if (uKey === "gutsOnce") {
        uniqueEffects.gutsOnce = Math.max(uniqueEffects.gutsOnce || 0, Math.floor(Number(uVal) || 0));
      } else if (uKey === "healCleanseCount" || uKey === "assistExtraHits") {
        uniqueEffects[uKey] = (uniqueEffects[uKey] || 0) + Math.floor(Number(uVal) || 0);
      } else {
        uniqueEffects[uKey] =
          Math.round(((uniqueEffects[uKey] || 0) + (Number(uVal) || 0)) * 10) / 10;
      }
    }
  }

  // シリーズ装備のセット効果（全13セット・重複baseIdカウント防止済み）
  for (const setEntry of activeSets) {
    for (const tier of setEntry.activeTiers || []) {
      for (const [statKey, pct] of Object.entries(tier.stat_pct_bonus || {})) {
        if (pctBonus[statKey] !== undefined) {
          pctBonus[statKey] += Number(pct) || 0;
          passivePctMap[statKey] += Math.round((Number(pct) || 0) * 1000) / 10;
        }
      }
      for (const [mKey, mVal] of Object.entries(tier.modifiers || {})) {
        if (mods[mKey] !== undefined) {
          mods[mKey] += Number(mVal) || 0;
        }
      }
      for (const [uKey, uVal] of Object.entries(tier.unique_effects || {})) {
        if (uKey === "crestPowerBonusPct") continue;
        if (
          uKey === "gutsOnce" ||
          uKey === "weaknessAdapt" ||
          uKey === "statusResistCounter" ||
          uKey === "cdAccelerateOnCrit"
        ) {
          uniqueEffects[uKey] = Math.max(uniqueEffects[uKey] || 0, Math.floor(Number(uVal) || 0));
        } else if (uKey === "pulseShieldEvery") {
          const cur = Math.floor(uniqueEffects.pulseShieldEvery || 0);
          const next = Math.floor(Number(uVal) || 0);
          uniqueEffects.pulseShieldEvery = cur > 0 ? Math.min(cur, next) : next;
        } else if (uKey === "healCleanseCount" || uKey === "assistExtraHits") {
          uniqueEffects[uKey] = (uniqueEffects[uKey] || 0) + Math.floor(Number(uVal) || 0);
        } else {
          uniqueEffects[uKey] =
            Math.round(((uniqueEffects[uKey] || 0) + (Number(uVal) || 0)) * 10) / 10;
        }
      }
    }
  }

  // ジョブMASTER永続ボーナス＆BPステータス/トレハン系
  const masteredJobs = getCharacterMasteredJobs(character);
  for (const mJob of masteredJobs) {
    const mb = mJob.master_bonus;
    if (!mb) continue;
    for (const [statKey, pct] of Object.entries(mb.stat_pct_bonus || {})) {
      if (pctBonus[statKey] !== undefined) {
        pctBonus[statKey] += pct;
        masterJobPctMap[statKey] += Math.round(pct * 1000) / 10;
      }
    }
    for (const [mKey, mVal] of Object.entries(mb.modifiers || {})) {
      if (mods[mKey] !== undefined) {
        mods[mKey] += Number(mVal) || 0;
      }
    }
  }
  const bpCharExpRank = getCharacterMasterBoostRank(character, "boost_char_exp");
  if (bpCharExpRank > 0) {
    mods.exp_gain_pct += bpCharExpRank * 5;
  }
  const bpTreasureRank = getCharacterMasterBoostRank(character, "boost_treasure_luck");
  if (bpTreasureRank > 0) {
    mods.drop_rate_pct += bpTreasureRank * 2;
    mods.rarity_up_pct += bpTreasureRank * 4;
  }

  // キャラバン設備ボーナス（耐久・支援・開幕CT系）
  const caravanBonus = getCaravanBonuses(state);
  mods.dmg_cut_pct += caravanBonus.dmgCutPct || 0;
  mods.heal_power_pct += caravanBonus.healPowerPct || 0;
  mods.status_resist_pct += caravanBonus.statusResistPct || 0;
  mods.init_ct_pct += caravanBonus.initCtPct || 0;

  // 4. 最終ステータス算出＆内訳記録
  const finalStats = {};
  const breakdown = {};
  const jobName = job ? job.name : "冒険者";
  for (const key of STAT_KEYS) {
    const base = character.baseStats[key] || 0;
    const growth = character.levelGrowth[key] || 0;
    const rawStat = base + growth + masteryBonus[key];
    const mult = jobMult[key] !== undefined ? jobMult[key] : 1.0;
    const pct = pctBonus[key] || 0;
    finalStats[key] = Math.max(1, Math.floor((rawStat + equipFlat[key]) * mult * (1 + pct)));

    breakdown[key] = {
      base,
      levelGrowth: growth,
      masteryTotal: masteryBonus[key],
      masterySources: masterySources[key],
      equipFlat: equipFlat[key],
      equipSources: equipSources[key],
      jobName,
      jobMult: mult,
      equipPct: Math.round(equipPctMap[key] * 10) / 10,
      passivePct: Math.round(passivePctMap[key] * 10) / 10,
      jobMasterPct: Math.round(masterJobPctMap[key] * 10) / 10,
      totalPct: Math.round((equipPctMap[key] + passivePctMap[key] + masterJobPctMap[key]) * 10) / 10,
      final: finalStats[key]
    };
  }

  // 派生ステータス（TEC→異常付与/会心、LUK→トレハン/会心）
  const tecCrit = Number((finalStats.TEC * 0.15).toFixed(1));
  const lukCrit = Number((finalStats.LUK * 0.1).toFixed(1));
  const equipCrit = Number((mods.crit_rate_pct || 0).toFixed(1));
  finalStats.critRate = Number((5 + tecCrit + lukCrit + equipCrit).toFixed(1));
  finalStats.critMult = Number((1.5 + mods.crit_dmg_pct / 100).toFixed(2));

  const tecStatusBonus = Number(
    Math.min(20, Math.max(0, (finalStats.TEC - 10) * 0.5)).toFixed(1)
  );
  const equipStatusChancePct = Number((mods.status_chance_pct || 0).toFixed(1));
  finalStats.statusChanceBonusPct = Number(
    (tecStatusBonus + equipStatusChancePct).toFixed(1)
  );

  const lukDropPct = Number((finalStats.LUK * 0.2).toFixed(1));
  const lukRarityUpPct = Math.floor(finalStats.LUK * 0.5);
  const lukRareMatPct = Number((finalStats.LUK * 0.15).toFixed(1));

  const otherDropPct = Number((mods.drop_rate_pct || 0).toFixed(1));
  const otherRarityUpPct = Math.round(mods.rarity_up_pct || 0);
  const otherRareMatPct = Number((mods.rare_material_rate || 0).toFixed(1));

  finalStats.dropRatePct = Number((otherDropPct + lukDropPct).toFixed(1));
  finalStats.rarityUpPct = otherRarityUpPct + lukRarityUpPct;
  finalStats.rareMaterialPct = Number((otherRareMatPct + lukRareMatPct).toFixed(1));
  const raceCapBonuses = getRaceCapBonuses(character);
  const raceGimmicks = Array.from(getUnlockedRaceGimmicks(character));
  const caps = {
    followUpPct: 80 + (raceCapBonuses.followUpPct || 0),
    assistExtraHits: 2 + (raceCapBonuses.assistExtraHits || 0),
    defPenPct: 60 + (raceCapBonuses.defPenPct || 0),
    lifestealCapBonusPct: 32 + (raceCapBonuses.lifestealCapBonusPct || 0),
    lifestealTotalCap: 40 + (raceCapBonuses.lifestealCapBonusPct || 0),
    mpCostCutPct: 60 + (raceCapBonuses.mpCostCutPct || 0),
    chainCounterPct: 80 + (raceCapBonuses.chainCounterPct || 0),
    coverPct: 60 + (raceCapBonuses.coverPct || 0),
    thornsPct: 50 + (raceCapBonuses.thornsPct || 0)
  };

  finalStats.followUpPct = Math.min(caps.followUpPct, Math.round(mods.follow_up_pct));
  finalStats.assistExtraHits = Math.min(
    caps.assistExtraHits,
    Math.floor((mods.assist_extra_hits || 0) + (uniqueEffects.assistExtraHits || 0))
  );
  finalStats.onKillHealPct = Math.round(mods.on_kill_heal_pct);
  finalStats.reactionDmgPct = Math.round(mods.reaction_dmg_pct || 0);
  finalStats.defPenPct = Math.min(caps.defPenPct, Math.round(mods.def_pen_pct || 0));
  finalStats.lifestealPct = Math.min(35, Math.round(mods.lifesteal_pct || 0));
  finalStats.lifestealCapBonusPct = Math.min(
    caps.lifestealCapBonusPct,
    Math.round(mods.lifesteal_cap_pct || 0)
  );
  finalStats.lifestealCapPct = Math.min(
    caps.lifestealTotalCap,
    8 + finalStats.lifestealCapBonusPct
  );
  finalStats.dmgCutPct = Math.min(55, Math.round(mods.dmg_cut_pct || 0));
  finalStats.statusResistPct = Math.min(85, Math.round(mods.status_resist_pct || 0));
  finalStats.mpCostCutPct = Math.min(caps.mpCostCutPct, Math.round(mods.mp_cost_cut_pct || 0));
  finalStats.initCtPct = Math.min(80, Math.round(mods.init_ct_pct || 0));
  finalStats.hpRegenPct = Math.min(25, Math.round(mods.hp_regen_pct || 0));
  finalStats.mpRegenFlat = Math.round(mods.mp_regen_flat || 0);
  finalStats.counterPct = Math.min(60, Math.round(mods.counter_pct || 0));
  finalStats.chainCounterPct = Math.min(
    caps.chainCounterPct,
    Math.round((mods.chain_counter_pct || 0) + (uniqueEffects.chainCounterChancePct || 0))
  );
  finalStats.coverPct = Math.min(caps.coverPct, Math.round(mods.cover_pct || 0));
  finalStats.thornsPct = Math.min(caps.thornsPct, Math.round(mods.thorns_pct || 0));
  finalStats.caps = caps;

  // 追撃・反撃・守護拡張系ユニーク効果の最終クランプ
  uniqueEffects.assistPhysicalScalePct = Math.min(75, Math.round(uniqueEffects.assistPhysicalScalePct || 0));
  uniqueEffects.assistMagicScalePct = Math.min(75, Math.round(uniqueEffects.assistMagicScalePct || 0));
  uniqueEffects.assistStatusScalePct = Math.min(75, Math.round(uniqueEffects.assistStatusScalePct || 0));
  uniqueEffects.assistExtraHits = finalStats.assistExtraHits;
  uniqueEffects.chainCounterChancePct = finalStats.chainCounterPct;
  uniqueEffects.assistCounterScalePct = Math.min(60, Math.round(uniqueEffects.assistCounterScalePct || 0));
  uniqueEffects.coverMitigationBonusPct = Math.min(20, Math.round(uniqueEffects.coverMitigationBonusPct || 0));
  finalStats.bossDmgPct = Math.round(mods.boss_dmg_pct || 0);
  finalStats.healPowerPct = Math.round(mods.heal_power_pct || 0);
  finalStats.expGainPct = Math.min(150, Math.round(mods.exp_gain_pct || 0));
  finalStats.goldGainPct = Math.min(100, Math.round(mods.gold_gain_pct || 0));
  finalStats.masteredJobCount = masteredJobs.length;
  finalStats.defendMpBonus = Math.floor(masteryPassives.defend_mp_flat || 0);
  finalStats.defeatExpPct =
    Math.round((masteryPassives.defeat_exp_pct || 0) + (caravanBonus.defeatExpPct || 0));
  finalStats.lowHpDmgCutPct = Math.min(30, Math.round(masteryPassives.low_hp_dmg_cut_pct || 0));
  finalStats.elementDmgPct = {
    fire: mods.fire_dmg_pct || 0,
    thunder: mods.thunder_dmg_pct || 0,
    wind: mods.wind_dmg_pct || 0,
    water: mods.water_dmg_pct || 0,
    ice: mods.ice_dmg_pct || 0,
    earth: mods.earth_dmg_pct || 0,
    holy: mods.holy_dmg_pct || 0,
    dark: mods.dark_dmg_pct || 0
  };

  if (breakdown.TEC) {
    breakdown.TEC.tecStatusBonus = tecStatusBonus;
    breakdown.TEC.equipStatusChancePct = equipStatusChancePct;
    breakdown.TEC.totalStatusChanceBonusPct = finalStats.statusChanceBonusPct;
  }
  if (breakdown.LUK) {
    breakdown.LUK.lukDropPct = lukDropPct;
    breakdown.LUK.otherDropPct = otherDropPct;
    breakdown.LUK.totalDropRatePct = finalStats.dropRatePct;
    breakdown.LUK.lukRarityUpPct = lukRarityUpPct;
    breakdown.LUK.otherRarityUpPct = otherRarityUpPct;
    breakdown.LUK.totalRarityUpPct = finalStats.rarityUpPct;
    breakdown.LUK.lukRareMatPct = lukRareMatPct;
    breakdown.LUK.otherRareMatPct = otherRareMatPct;
    breakdown.LUK.totalRareMaterialPct = finalStats.rareMaterialPct;
  }

  breakdown.derived = {
    baseCrit: 5,
    tecCrit,
    lukCrit,
    equipCrit,
    critRate: finalStats.critRate,
    baseCritMult: 1.5,
    equipCritDmgPct: Math.round(mods.crit_dmg_pct || 0),
    critMult: finalStats.critMult,
    tecStatusBonus,
    equipStatusChancePct,
    statusChanceBonusPct: finalStats.statusChanceBonusPct,
    followUpPct: finalStats.followUpPct,
    assistExtraHits: finalStats.assistExtraHits,
    onKillHealPct: finalStats.onKillHealPct,
    reactionDmgPct: finalStats.reactionDmgPct,
    defPenPct: finalStats.defPenPct,
    lifestealPct: finalStats.lifestealPct,
    lifestealCapBonusPct: finalStats.lifestealCapBonusPct,
    lifestealCapPct: finalStats.lifestealCapPct,
    dmgCutPct: finalStats.dmgCutPct,
    statusResistPct: finalStats.statusResistPct,
    mpCostCutPct: finalStats.mpCostCutPct,
    initCtPct: finalStats.initCtPct,
    hpRegenPct: finalStats.hpRegenPct,
    mpRegenFlat: finalStats.mpRegenFlat,
    counterPct: finalStats.counterPct,
    chainCounterPct: finalStats.chainCounterPct,
    coverPct: finalStats.coverPct,
    thornsPct: finalStats.thornsPct,
    bossDmgPct: finalStats.bossDmgPct,
    healPowerPct: finalStats.healPowerPct,
    expGainPct: finalStats.expGainPct,
    goldGainPct: finalStats.goldGainPct,
    dropRatePct: finalStats.dropRatePct,
    rarityUpPct: finalStats.rarityUpPct,
    rareMaterialPct: finalStats.rareMaterialPct,
    elementDmgPct: finalStats.elementDmgPct,
    caps
  };
  finalStats.breakdown = breakdown;
  finalStats.innatePassive = innateDef || null;
  finalStats.race = raceDef || null;
  finalStats.unlockedRaceSkills = unlockedRaceSkills;
  finalStats.raceGimmicks = raceGimmicks;
  finalStats.uniqueEffects = uniqueEffects;
  finalStats.activeSets = activeSets;

  return finalStats;
}

/**
 * 一軍メンバーの固有パッシブに由来するパーティ全体オーラボーナスを合算して返す
 * @param {object|null} state
 * @returns {{ partyExpBonusPct: number, partyReactionDmgPct: number }}
 */
export function getPartyAuraBonuses(state) {
  let partyExpBonusPct = 0;
  let partyReactionDmgPct = 0;
  for (const char of state?.party || []) {
    const u = resolveInnatePassive(char)?.uniqueEffects;
    if (u) {
      partyExpBonusPct += u.partyExpBonusPct || 0;
      partyReactionDmgPct += u.partyReactionDmgPct || 0;
    }
    for (const spec of getCharacterActivePassiveSpecs(char)) {
      const pu = spec.skill?.unique_effects;
      if (!pu) continue;
      const passiveMult =
        1 + Math.max(0, spec.level - 1) * SKILL_GROWTH_CONFIG.passiveScalePerLv * spec.growthScale;
      if (pu.partyExpBonusPct) {
        partyExpBonusPct += Math.round(pu.partyExpBonusPct * passiveMult * 10) / 10;
      }
      if (pu.partyReactionDmgPct) {
        partyReactionDmgPct += Math.round(pu.partyReactionDmgPct * passiveMult * 10) / 10;
      }
    }
  }
  return { partyExpBonusPct, partyReactionDmgPct };
}

/**
 * 一軍＋控えの全メンバー配列を返す
 * @param {object} state
 * @returns {Array<object>}
 */
export function getAllMembers(state) {
  return [...(state?.party || []), ...(state?.reserveParty || [])];
}

/**
 * IDで一軍または控えからメンバーを検索する
 * @param {object} state
 * @param {string} charId
 * @returns {{ char: object, location: "party"|"reserve", index: number }|null}
 */
export function findMemberById(state, charId) {
  if (!state || !charId) return null;
  const pIdx = (state.party || []).findIndex((c) => c.id === charId);
  if (pIdx !== -1) {
    return { char: state.party[pIdx], location: "party", index: pIdx };
  }
  const rIdx = (state.reserveParty || []).findIndex((c) => c.id === charId);
  if (rIdx !== -1) {
    return { char: state.reserveParty[rIdx], location: "reserve", index: rIdx };
  }
  return null;
}

/**
 * 指定メンバーが参加中の遠征オブジェクトを返す
 * @param {object} state
 * @param {string} charId
 * @returns {object|null}
 */
export function getMemberExpedition(state, charId) {
  if (!state || !charId) return null;
  return (state.expeditions || []).find((exp) => exp.memberIds?.includes(charId)) || null;
}

/**
 * 指定メンバーが現在遠征中かどうかを返す
 * @param {object} state
 * @param {string} charId
 * @returns {boolean}
 */
export function isMemberOnExpedition(state, charId) {
  return Boolean(getMemberExpedition(state, charId));
}

/**
 * 帰還完了（報酬受取待ち）の遠征件数を返す
 * @param {object} state
 * @returns {number}
 */
export function getCompletedExpeditionCount(state) {
  return (state?.expeditions || []).filter((exp) => exp.completed).length;
}

/**
 * 酒場スカウト＆控え遠征が解放済みか判定する（ザハール到達 or デバッグモードON）
 * @param {object} state
 * @returns {boolean}
 */
export function isTavernUnlocked(state) {
  return (
    (state?.unlockedRegions || []).includes(TAVERN_UNLOCK_REGION_ID) ||
    Boolean(state?.settings?.debugMode)
  );
}

/**
 * 戦闘ログを追記し、直近30行（MAX_BATTLE_LOGS）に自動整理する
 * @param {object} state
 * @param {string} text
 * @param {"normal"|"system"|"player"|"enemy"|"heal"|"win"|"levelup"|"lose"|"loot"|"reaction"} [type]
 */
export function appendBattleLog(state, text, type = "normal") {
  if (!Array.isArray(state.battleLogs)) {
    state.battleLogs = [];
  }
  state.battleLogs.push({
    id: logSerial++,
    text,
    type
  });
  if (state.battleLogs.length > MAX_BATTLE_LOGS) {
    state.battleLogs.splice(0, state.battleLogs.length - MAX_BATTLE_LOGS);
  }
}

/**
 * state.records の構造を安全に保証して返す
 * @param {object} state
 * @returns {object}
 */
export function ensureRecords(state) {
  if (!state.records) {
    state.records = createInitialRecords();
  }
  const rec = state.records;
  if (!rec.enemyKills) rec.enemyKills = {};
  if (!Array.isArray(rec.discoveredItems)) rec.discoveredItems = [];
  if (!Array.isArray(rec.discoveredMaterials)) rec.discoveredMaterials = [];
  if (!rec.discoveredChains) rec.discoveredChains = {};
  if (!Array.isArray(rec.discoveredStrays)) rec.discoveredStrays = [];
  if (!rec.maxSingleDamage) {
    rec.maxSingleDamage = { value: 0, charName: "", skillName: "", targetName: "" };
  }
  return rec;
}

/**
 * 敵の討伐数を図鑑・戦績へ記録する
 * @param {object} state
 * @param {object} enemy
 */
export function recordEnemyKill(state, enemy) {
  if (!state || !enemy) return;
  const enemyId = enemy.templateId || enemy.id;
  if (!enemyId) return;
  const rec = ensureRecords(state);
  rec.enemyKills[enemyId] = (rec.enemyKills[enemyId] || 0) + 1;
  if (enemy.isBoss || enemy.is_boss) {
    rec.totalBossKills = (rec.totalBossKills || 0) + 1;
  }
  if (enemy.isRare || enemy.is_rare) {
    rec.totalRareKills = (rec.totalRareKills || 0) + 1;
  }
}

/**
 * 最大単発ダメージ記録を更新する
 * @param {object} state
 * @param {number} damage
 * @param {string} charName
 * @param {string} skillName
 * @param {string} targetName
 */
export function recordDamageDealt(state, damage, charName, skillName, targetName) {
  if (!state || !damage || damage <= 0) return;
  const rec = ensureRecords(state);
  if (damage > (rec.maxSingleDamage.value || 0)) {
    rec.maxSingleDamage = {
      value: Math.round(damage),
      charName: charName || "",
      skillName: skillName || "",
      targetName: targetName || ""
    };
  }
}

/**
 * 入手・遭遇した装備ベースIDを図鑑へ登録する
 * @param {object} state
 * @param {string} baseId
 */
export function recordItemDiscovered(state, baseId) {
  if (!state || !baseId) return;
  const rec = ensureRecords(state);
  if (!rec.discoveredItems.includes(baseId)) {
    rec.discoveredItems.push(baseId);
  }
}

/**
 * 入手した素材IDを図鑑へ登録する
 * @param {object} state
 * @param {string} matId
 */
export function recordMaterialDiscovered(state, matId) {
  if (!state || !matId) return;
  const rec = ensureRecords(state);
  if (!rec.discoveredMaterials.includes(matId)) {
    rec.discoveredMaterials.push(matId);
  }
}

/**
 * 特別連鎖イベントの到達段階を記録する
 * @param {object} state
 * @param {string} chainId
 * @param {number} stepNumber
 */
export function recordChainProgress(state, chainId, stepNumber) {
  if (!state || !chainId) return;
  const rec = ensureRecords(state);
  const prev = Number(rec.discoveredChains[chainId]) || 0;
  if (stepNumber > prev) {
    rec.discoveredChains[chainId] = stepNumber;
  }
}

/**
 * はぐれモンスター遭遇記録を追加する
 * @param {object} state
 * @param {string} patternId
 */
export function recordStrayEncounter(state, patternId) {
  if (!state || !patternId) return;
  const rec = ensureRecords(state);
  if (!rec.discoveredStrays.includes(patternId)) {
    rec.discoveredStrays.push(patternId);
  }
}

/**
 * 数値カウンタ系の戦績を加算する
 * @param {object} state
 * @param {string} field
 * @param {number} [amount=1]
 */
export function recordStatIncrement(state, field, amount = 1) {
  if (!state || !field || !amount) return;
  const rec = ensureRecords(state);
  rec[field] = (Number(rec[field]) || 0) + amount;
}

/**
 * 到達した最高強化値を更新する
 * @param {object} state
 * @param {number} enhanceLevel
 */
export function recordMaxEnhance(state, enhanceLevel) {
  if (!state || typeof enhanceLevel !== "number") return;
  const rec = ensureRecords(state);
  if (enhanceLevel > (Number(rec.maxEnhanceReached) || 0)) {
    rec.maxEnhanceReached = enhanceLevel;
  }
}

/**
 * 指定秘境スポットの覚醒深度ステータスを返す
 * @param {object} state
 * @param {string} spotId
 * @returns {{ maxUnlocked: number, selected: number, fieldWins: number, clearedDepths: Array<number> }}
 */
export function getSecretRealmDepthState(state, spotId) {
  if (!state || !spotId) {
    return { maxUnlocked: 0, selected: 0, fieldWins: 0, clearedDepths: [] };
  }
  const raw = state.secretDepths?.[spotId];
  const maxD = SECRET_DEPTH_CONFIG.maxDepth || 5;
  const maxUnlocked = Math.max(0, Math.min(maxD, Math.floor(Number(raw?.maxUnlocked) || 0)));
  const selectedRaw = Math.max(0, Math.min(maxD, Math.floor(Number(raw?.selected) || 0)));
  const selected = state?.settings?.debugMode ? selectedRaw : Math.min(maxUnlocked, selectedRaw);
  const fieldWins = Math.max(0, Math.floor(Number(raw?.fieldWins) || 0));
  const clearedDepths = Array.isArray(raw?.clearedDepths) ? [...raw.clearedDepths] : [];
  return { maxUnlocked, selected, fieldWins, clearedDepths };
}

/**
 * 指定秘境スポットで現在選択中の覚醒深度を返す
 * @param {object} state
 * @param {string} spotId
 * @returns {number}
 */
export function getSelectedSecretDepth(state, spotId) {
  return getSecretRealmDepthState(state, spotId).selected;
}

/**
 * 指定秘境スポットの選択覚醒深度を更新して保存する
 * @param {object} state
 * @param {string} spotId
 * @param {number} depth
 * @returns {number}
 */
export function setSelectedSecretDepth(state, spotId, depth) {
  if (!state || !spotId) return 0;
  if (!state.secretDepths) state.secretDepths = {};
  const maxD = SECRET_DEPTH_CONFIG.maxDepth || 5;
  const cur = getSecretRealmDepthState(state, spotId);
  const limit = state?.settings?.debugMode ? maxD : cur.maxUnlocked;
  const clamped = Math.max(0, Math.min(limit, Math.floor(Number(depth) || 0)));
  state.secretDepths[spotId] = {
    ...cur,
    selected: clamped
  };
  saveState(state);
  return clamped;
}

/**
 * 全秘境で踏破・制覇済みの最高覚醒深度を返す（実績判定用）
 * @param {object} state
 * @returns {number}
 */
export function getMaxSecretDepthCleared(state) {
  let best = 0;
  for (const entry of Object.values(state?.secretDepths || {})) {
    for (const d of entry?.clearedDepths || []) {
      if (d > best) best = d;
    }
  }
  return best;
}

/**
 * 秘境の覚醒深度進行＆初達成報酬付与を処理する
 * @param {object} state
 * @param {string} spotId
 * @param {number} clearedDepth
 * @param {{ isDungeon?: boolean }} [options={}]
 * @returns {{ unlockedNewDepth: boolean, newMaxDepth: number, clearedRewardDepth: number|null, rewardNotes: Array<string> }}
 */
export function advanceSecretRealmDepth(state, spotId, clearedDepth, options = {}) {
  const result = {
    unlockedNewDepth: false,
    newMaxDepth: 0,
    clearedRewardDepth: null,
    rewardNotes: []
  };
  if (!state || !spotId) return result;
  if (!state.secretDepths) state.secretDepths = {};
  const maxD = SECRET_DEPTH_CONFIG.maxDepth || 5;
  const cur = getSecretRealmDepthState(state, spotId);
  const d = Math.max(0, Math.min(maxD, Math.floor(Number(clearedDepth) || 0)));

  const grantDepthReward = (targetDepth) => {
    const rw = SECRET_DEPTH_CONFIG.firstClearRewards?.[targetDepth];
    if (!rw || cur.clearedDepths.includes(targetDepth)) return;
    cur.clearedDepths.push(targetDepth);
    result.clearedRewardDepth = targetDepth;
    if (!state.inventory) {
      state.inventory = { equipment: [], materials: {}, affixShards: {}, keyItems: [] };
    }
    if (!state.inventory.materials) state.inventory.materials = {};
    if (!state.inventory.affixShards) state.inventory.affixShards = {};
    if (rw.gold) {
      state.gold += rw.gold;
      recordStatIncrement(state, "totalGoldEarned", rw.gold);
      result.rewardNotes.push(`+${rw.gold.toLocaleString()} G`);
    }
    if (rw.protectStones) {
      state.inventory.materials.mat_protect_stone =
        (state.inventory.materials.mat_protect_stone || 0) + rw.protectStones;
      recordMaterialDiscovered(state, "mat_protect_stone");
      result.rewardNotes.push(`🛡星護の保護石×${rw.protectStones}`);
    }
    if (rw.shardCount && AFFIXES.length > 0) {
      const af = AFFIXES[Math.floor(Math.random() * AFFIXES.length)];
      state.inventory.affixShards[af.id] =
        (state.inventory.affixShards[af.id] || 0) + rw.shardCount;
      result.rewardNotes.push(`💠${af.name}の欠片×${rw.shardCount}`);
    }
  };

  if (options.isDungeon) {
    if (d >= 1) {
      grantDepthReward(d);
    }
    if (d >= cur.maxUnlocked && cur.maxUnlocked < maxD) {
      cur.maxUnlocked = Math.min(maxD, d + 1);
      result.unlockedNewDepth = true;
    }
  } else {
    const reqWins = SECRET_DEPTH_CONFIG.fieldWinsPerDepth || 25;
    if (d === cur.maxUnlocked && (cur.maxUnlocked < maxD || !cur.clearedDepths.includes(maxD))) {
      cur.fieldWins += 1;
      if (cur.fieldWins >= reqWins) {
        cur.fieldWins = 0;
        if (d >= 1) {
          grantDepthReward(d);
        }
        if (cur.maxUnlocked < maxD) {
          cur.maxUnlocked += 1;
          result.unlockedNewDepth = true;
        }
      }
    }
  }

  result.newMaxDepth = cur.maxUnlocked;
  state.secretDepths[spotId] = cur;
  return result;
}

/**
 * バベルの塔が解放済みか判定する（エテルナ最奥『星環の玉座』踏破またはデバッグモードON）
 * @param {object} state
 * @returns {boolean}
 */
export function isBabelTowerUnlocked(state) {
  if (state?.settings?.debugMode) return true;
  const reqSpot = BABEL_TOWER_CONFIG.unlockSpotId || "aeterna_throne";
  return Array.isArray(state?.clearedDungeons) && state.clearedDungeons.includes(reqSpot);
}

/**
 * バベルの塔の進行状態を安全に返す
 * @param {object} state
 * @returns {{ bestFloor: number, claimedMilestones: Array<number>, totalFloorsCleared: number }}
 */
export function getBabelTowerState(state) {
  const raw = state?.babelTower || {};
  return {
    bestFloor: Math.max(0, Math.floor(Number(raw.bestFloor) || 0)),
    claimedMilestones: Array.isArray(raw.claimedMilestones) ? [...raw.claimedMilestones] : [],
    totalFloorsCleared: Math.max(0, Math.floor(Number(raw.totalFloorsCleared) || 0))
  };
}

/**
 * 直近レアドロップ履歴へ1件追加する（最新25件を先頭保持）
 * @param {object} state
 * @param {{ name: string, rarity?: string, slot?: string, isUnique?: boolean, isAlchemized?: boolean, isCrest?: boolean, sourceName?: string, spotName?: string }} entry
 */
export function recordRecentDrop(state, entry) {
  if (!state || !entry?.name) return;
  if (!state.records) state.records = createInitialRecords();
  if (!Array.isArray(state.records.recentDrops)) {
    state.records.recentDrops = [];
  }
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  state.records.recentDrops.unshift({
    name: entry.name,
    rarity: entry.rarity || "rare",
    slot: entry.slot || "",
    isUnique: Boolean(entry.isUnique),
    isAlchemized: Boolean(entry.isAlchemized),
    isCrest: Boolean(entry.isCrest),
    sourceName: entry.sourceName || "",
    spotName: entry.spotName || "",
    time: `${hh}:${mm}`
  });
  if (state.records.recentDrops.length > 25) {
    state.records.recentDrops.length = 25;
  }
}
