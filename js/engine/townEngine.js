/**
 * 街機能エンジン
 * 鍛冶・魔導工房（装備強化＋99＆2種リフォージ）、ご当地クラフト、交易所・ご当地ショップを担当
 */

import { REGIONS, getRegionById } from "../../data/regions.js";
import {
  AFFIXES,
  CRESTS,
  EXTRA_OP_POOL,
  RARITY_META,
  NON_ELEMENTAL_WEAPON_CONFIG,
  isNonElementalMainWeapon,
  getItemById,
  getMaterialById,
  getAffixById,
  formatEquipmentName
} from "../../data/items.js";
import {
  REGION_ORDER,
  TOWN_RANK_CONFIG,
  TOWN_INVEST_GOLD_TIERS,
  TOWN_DONATE_MATERIAL_CONFIG,
  ENHANCE_CONFIG,
  REFORGE_CONFIG,
  SHARD_IMPRINT_CONFIG,
  CREST_GACHA_CONFIG,
  CREST_FUSION_RECIPES,
  getCraftRecipeById,
  getCrestFusionRecipeById,
  getTownShopItemById
} from "../../data/town.js";
import {
  appendBattleLog,
  findMemberById,
  getAllMembers,
  isMemberOnExpedition,
  isRelicActive,
  getCaravanBonuses,
  saveState,
  recordItemDiscovered,
  recordStatIncrement,
  recordMaxEnhance,
  recordRecentDrop
} from "../state.js";
import {
  getMasteryById,
  getMasteryRank,
  computeMasteryPassiveValue,
  getPartyMasteryPassiveTotal
} from "../../data/masteries.js";
import { processPartyActionTags } from "./growthEngine.js";
import { addRegionContrib, getTownRankBonuses } from "./questEngine.js";
import {
  createEquipmentInstance,
  rollAffixesForRegion,
  rollEquipmentDrop,
  rollRangeOrVariance,
  rollExtraOpValue
} from "./lootEngine.js";

/**
 * 装備インスタンスの強化用フィールド（enhanceLevel, baseRolledStats）を補完する
 * @param {object} item
 * @returns {object}
 */
export function ensureEnhanceFields(item) {
  if (!item) return item;
  if (typeof item.enhanceLevel !== "number") {
    item.enhanceLevel = 0;
  }
  if (!item.baseRolledStats) {
    item.baseRolledStats = { ...(item.stats || {}) };
  }
  return item;
}

/**
 * パーティ装備中・インベントリ内から uid で装備を検索し参照情報を返す
 * @param {object} state
 * @param {string} uid
 * @returns {{ item: object, location: "equipped"|"inventory", charId?: string, charName?: string, slotId?: string, index?: number }|null}
 */
export function findEquipmentRef(state, uid) {
  if (!state || !uid) return null;
  for (const char of getAllMembers(state)) {
    for (const [slotId, item] of Object.entries(char.equipment || {})) {
      if (item && item.uid === uid) {
        ensureEnhanceFields(item);
        return {
          item,
          location: "equipped",
          charId: char.id,
          charName: char.name,
          slotId
        };
      }
    }
  }
  const list = state.inventory?.equipment || [];
  const index = list.findIndex((i) => i && i.uid === uid);
  if (index !== -1) {
    const item = list[index];
    ensureEnhanceFields(item);
    return {
      item,
      location: "inventory",
      index
    };
  }
  return null;
}

/**
 * パーティ内の「鍛冶学」「大工房秘伝」に基づく工房ボーナス（合算）を返す
 * @param {object|null} state
 * @returns {{ rank: number, discountPct: number, breakCutPct: number }}
 */
export function getPartySmithingBonuses(state) {
  const townDiscount = getTownRankBonuses(state, state?.currentRegionId || "arcadia").smithDiscountPct || 0;
  const caravanBonus = getCaravanBonuses(state);
  const caravanDiscount = caravanBonus.smithDiscountPct || 0;
  const caravanBreakCut = caravanBonus.overtuneBreakCutPct || 0;
  if (!state?.party) {
    return {
      rank: 0,
      discountPct: Math.min(45, townDiscount + caravanDiscount),
      breakCutPct: Math.min(32, caravanBreakCut)
    };
  }
  const rank = getMasteryRank(state, null, "smithing_alchemy");
  const masteryDiscount = getPartyMasteryPassiveTotal(state, "smith_discount_pct", 35);
  const discountPct = Math.min(45, masteryDiscount + townDiscount + caravanDiscount);
  const breakCutPct = Math.min(
    32,
    getPartyMasteryPassiveTotal(state, "overtune_break_cut_pct", 20) + caravanBreakCut
  );
  if (rank <= 0 && discountPct <= 0 && breakCutPct <= 0) {
    return { rank: 0, discountPct: 0, breakCutPct: 0 };
  }
  return { rank, discountPct, breakCutPct };
}

/**
 * オーバーチューン（+11以降）挑戦時の破損確率（%）を返す
 * @param {number} nextLevel
 * @param {object|null} [state=null]
 * @returns {number}
 */
export function getOvertuneBreakRatePct(nextLevel, state = null) {
  if (nextLevel <= ENHANCE_CONFIG.safeMaxLevel) return 0;
  const baseRate = Math.min(
    ENHANCE_CONFIG.overtuneMaxBreakPct,
    ENHANCE_CONFIG.overtuneBaseBreakPct +
      (nextLevel - (ENHANCE_CONFIG.safeMaxLevel + 1)) * ENHANCE_CONFIG.overtuneBreakStepPct
  );
  const { breakCutPct } = getPartySmithingBonuses(state);
  return Math.max(5, Math.round((baseRate - breakCutPct) * 10) / 10);
}

/**
 * 未強化の個体値ステータスと強化レベルから強化後ステータスを算出する（+1〜+10安全帯、+11〜オーバーチューン帯・上限なし）
 * @param {Record<string, number>} baseRolledStats
 * @param {number} enhanceLevel
 * @param {{ isNonElementalWeapon?: boolean }} [options={}]
 * @returns {Record<string, number>}
 */
export function computeStatsForEnhanceLevel(baseRolledStats, enhanceLevel, options = {}) {
  const lv = Math.max(0, enhanceLevel || 0);
  const safeLv = Math.min(ENHANCE_CONFIG.safeMaxLevel, lv);
  const otLv = Math.max(0, lv - ENHANCE_CONFIG.safeMaxLevel);
  const growthMult = options?.isNonElementalWeapon
    ? NON_ELEMENTAL_WEAPON_CONFIG.enhanceGrowthMult
    : 1.0;
  const out = {};
  for (const [statKey, rawVal] of Object.entries(baseRolledStats || {})) {
    const baseVal = Number(rawVal) || 0;
    if (lv <= 0) {
      out[statKey] = baseVal;
      continue;
    }
    const pctGain = Math.round(
      baseVal *
        (safeLv * ENHANCE_CONFIG.safeStatPctPerLevel +
          otLv * ENHANCE_CONFIG.overtuneStatPctPerLevel)
    );
    const flatRate = ENHANCE_CONFIG.flatBonusPerLevel[statKey] || 0.35;
    const flatGain = Math.floor(
      safeLv * flatRate + otLv * flatRate * ENHANCE_CONFIG.overtuneFlatMult
    );
    const rawGain = pctGain + flatGain;
    out[statKey] = baseVal + Math.max(1, Math.round(rawGain * growthMult));
  }
  return out;
}

/**
 * 強化レベルに応じた売値を算出する
 * @param {object|undefined} baseDef
 * @param {string} rarity
 * @param {number} enhanceLevel
 * @returns {number}
 */
function computeEnhancedSellPrice(baseDef, rarity, enhanceLevel) {
  const priceMult = RARITY_META[rarity]?.priceMult || 1.0;
  const enhMult = 1 + (enhanceLevel || 0) * 0.08;
  return Math.max(5, Math.round((baseDef?.base_price || 15) * priceMult * enhMult));
}

/**
 * 滞在国の代表採取素材IDを返す
 * @param {string} regionId
 * @returns {string}
 */
function getRegionPrimaryMaterialId(regionId) {
  const region = getRegionById(regionId);
  return region?.gather_materials?.[0] || "mat_ancient_shard";
}

/**
 * 指定レベル（nextLevel）へ1段階強化する際のコストを返す（重めコスト設定・+5以降素材要求）
 * @param {object} item
 * @param {number} nextLevel
 * @param {string} regionId
 * @returns {{ gold: number, materialId: string|null, materialCount: number }}
 */
export function getEnhanceStepCost(item, nextLevel, regionId, state = null) {
  const rarityMult = ENHANCE_CONFIG.rarityCostMult[item?.rarity] || 1.0;
  let gold = 0;
  let materialCount = 0;

  if (nextLevel <= ENHANCE_CONFIG.safeMaxLevel) {
    const baseGold = 45 + nextLevel * 38 + Math.floor(Math.pow(nextLevel, 1.55) * 8);
    gold = Math.max(40, Math.round(baseGold * rarityMult));
    if (nextLevel >= 5) {
      materialCount = nextLevel >= 8 ? 2 : 1;
    }
  } else {
    const baseGold = 45 + nextLevel * 55 + Math.floor(Math.pow(nextLevel, 1.65) * 12);
    gold = Math.max(80, Math.round(baseGold * rarityMult));
    materialCount = 2 + Math.floor((nextLevel - ENHANCE_CONFIG.safeMaxLevel) / 3);
  }

  const { discountPct } = getPartySmithingBonuses(state);
  if (discountPct > 0) {
    gold = Math.max(20, Math.round(gold * (1 - discountPct / 100)));
  }

  return {
    gold,
    materialId: materialCount > 0 ? getRegionPrimaryMaterialId(regionId) : null,
    materialCount
  };
}

/**
 * 指定回数（通常+1/+5、オーバーチューンは+1のみ）の強化プランとプレビュー情報を算出する
 * @param {object} state
 * @param {string} uid
 * @param {number} steps
 * @param {string} regionId
 * @returns {object}
 */
export function getMultiEnhancePlan(state, uid, steps, regionId) {
  const ref = findEquipmentRef(state, uid);
  if (!ref) {
    return { possible: false, canAfford: false, reason: "装備が見つかりません。" };
  }
  const item = ref.item;
  const curLv = item.enhanceLevel || 0;
  const isOvertune = curLv >= ENHANCE_CONFIG.safeMaxLevel;
  const actualSteps = isOvertune
    ? 1
    : Math.max(0, Math.min(steps, ENHANCE_CONFIG.safeMaxLevel - curLv));

  if (actualSteps <= 0) {
    return {
      possible: false,
      canAfford: false,
      isOvertune,
      currentLevel: curLv,
      targetLevel: curLv,
      reason: "強化対象レベルに達しています。"
    };
  }

  let totalGold = 0;
  const materialsNeeded = {};
  for (let i = 1; i <= actualSteps; i++) {
    const step = getEnhanceStepCost(item, curLv + i, regionId, state);
    totalGold += step.gold;
    if (step.materialId && step.materialCount > 0) {
      materialsNeeded[step.materialId] = (materialsNeeded[step.materialId] || 0) + step.materialCount;
    }
  }

  const missing = [];
  if ((state.gold || 0) < totalGold) {
    missing.push(`${totalGold.toLocaleString()} G`);
  }
  for (const [matId, req] of Object.entries(materialsNeeded)) {
    const owned = state.inventory?.materials?.[matId] || 0;
    if (owned < req) {
      const mat = getMaterialById(matId);
      missing.push(`${mat ? mat.name : matId}×${req - owned}`);
    }
  }

  const targetLevel = curLv + actualSteps;
  const nonElemWeapon = isNonElementalMainWeapon(item);
  const nextStats = computeStatsForEnhanceLevel(item.baseRolledStats, targetLevel, {
    isNonElementalWeapon: nonElemWeapon
  });
  const breakRatePct = isOvertune ? getOvertuneBreakRatePct(targetLevel, state) : 0;
  const protectOwned = state.inventory?.materials?.[ENHANCE_CONFIG.protectMaterialId] || 0;

  return {
    possible: true,
    canAfford: missing.length === 0,
    isOvertune,
    isNonElementalWeapon: nonElemWeapon,
    breakRatePct,
    protectOwned,
    actualSteps,
    currentLevel: curLv,
    targetLevel,
    totalGold,
    materialsNeeded,
    nextStats,
    reason: missing.length > 0 ? `不足：${missing.join(" / ")}` : ""
  };
}

/**
 * 装備を強化またはオーバーチューンする（+1〜+10は安全、+11以降は破損確率あり・保護石回避可・破損時はアフィックス欠片を還元）
 * @param {object} state
 * @param {string} uid
 * @param {number} steps
 * @param {string} regionId
 * @param {{ useProtectStone?: boolean }} [options]
 * @returns {{ ok: boolean, broken?: boolean, protected?: boolean, message: string, item?: object, gainedShards?: Array }}
 */
export function enhanceEquipment(state, uid, steps, regionId, options = {}) {
  const ref = findEquipmentRef(state, uid);
  if (!ref) return { ok: false, message: "対象の装備が見つかりません。" };
  if (ref.charId && isMemberOnExpedition(state, ref.charId)) {
    return { ok: false, message: "遠征中のメンバーが装備中のアイテムは強化できません。" };
  }

  const plan = getMultiEnhancePlan(state, uid, steps, regionId);
  if (!plan.possible) return { ok: false, message: plan.reason };
  if (!plan.canAfford) return { ok: false, message: plan.reason };

  const useProtectStone = Boolean(options?.useProtectStone);
  const protectMatId = ENHANCE_CONFIG.protectMaterialId;
  const ownedProtect = state.inventory?.materials?.[protectMatId] || 0;
  if (plan.isOvertune && useProtectStone && ownedProtect < 1) {
    return { ok: false, message: "星護の保護石が不足しています。" };
  }

  state.gold -= plan.totalGold;
  if (!state.inventory) {
    state.inventory = { equipment: [], materials: {}, affixShards: {}, keyItems: [] };
  }
  if (!state.inventory.affixShards) {
    state.inventory.affixShards = {};
  }
  for (const [matId, req] of Object.entries(plan.materialsNeeded)) {
    state.inventory.materials[matId] = Math.max(
      0,
      (state.inventory.materials[matId] || 0) - req
    );
  }

  const item = ref.item;

  // +11以降のオーバーチューン破損判定
  if (plan.isOvertune && Math.random() * 100 < plan.breakRatePct) {
    if (useProtectStone && ownedProtect >= 1) {
      state.inventory.materials[protectMatId] = Math.max(0, ownedProtect - 1);
      processPartyActionTags(state, state.party || [], ["adventure:smith"], 1);
      addRegionContrib(state, regionId, 1);
      const msg = `🛡 オーバーチューン失敗…しかし【星護の保護石】が砕けて『${formatEquipmentName(item)}』の破損を防いだ！（強化値維持）`;
      appendBattleLog(state, msg, "system");
      saveState(state);
      return { ok: true, broken: false, protected: true, item, message: msg };
    }

    // 破損：装備を削除し、付いていた接頭辞・接尾辞の両方の欠片を入手（案A）
    const origName = formatEquipmentName(item);
    if (ref.location === "equipped") {
      const owner = findMemberById(state, ref.charId)?.char;
      if (owner && owner.equipment) {
        owner.equipment[ref.slotId] = null;
      }
    } else if (ref.location === "inventory") {
      state.inventory.equipment.splice(ref.index, 1);
    }

    const shardYield = plan.targetLevel >= 15 ? 2 : 1;
    const gainedShards = [];
    if (item.prefixId) {
      state.inventory.affixShards[item.prefixId] =
        (state.inventory.affixShards[item.prefixId] || 0) + shardYield;
      const af = getAffixById(item.prefixId);
      gainedShards.push(`${af ? af.name : item.prefixId}の欠片×${shardYield}`);
    }
    if (item.suffixId) {
      state.inventory.affixShards[item.suffixId] =
        (state.inventory.affixShards[item.suffixId] || 0) + shardYield;
      const af = getAffixById(item.suffixId);
      gainedShards.push(`${af ? af.name : item.suffixId}の欠片×${shardYield}`);
    }

    let gainText = gainedShards.join(" / ");
    if (gainedShards.length === 0) {
      const fallbackMatId = getRegionPrimaryMaterialId(regionId);
      const fallbackCount = item.slot === "crest" ? 5 : 3;
      state.inventory.materials[fallbackMatId] =
        (state.inventory.materials[fallbackMatId] || 0) + fallbackCount;
      const matDef = getMaterialById(fallbackMatId);
      gainText = `${matDef ? matDef.name : fallbackMatId}×${fallbackCount}`;
    }

    processPartyActionTags(state, state.party || [], ["adventure:smith"], 1);
    addRegionContrib(state, regionId, 2);

    const msg = `💥 オーバーチューン失敗！『${origName}』は砕け散り、${gainText} を入手した！`;
    recordStatIncrement(state, "totalOvertuneBreaks", 1);
    appendBattleLog(state, msg, "warning");
    saveState(state);
    return { ok: true, broken: true, gainedShards, message: msg };
  }

  // 強化成功
  const baseDef = getItemById(item.baseId);
  item.enhanceLevel = plan.targetLevel;
  item.stats = plan.nextStats;
  item.sellPrice = computeEnhancedSellPrice(baseDef, item.rarity, item.enhanceLevel);
  recordStatIncrement(state, "totalEnhances", plan.actualSteps);
  recordMaxEnhance(state, item.enhanceLevel);
  if (plan.isOvertune) {
    recordStatIncrement(state, "totalOvertuneSuccess", 1);
  }

  processPartyActionTags(state, state.party || [], ["adventure:smith"], plan.actualSteps);
  addRegionContrib(state, regionId, plan.actualSteps);

  const msg = plan.isOvertune
    ? `⚡ オーバーチューン成功！『${formatEquipmentName(item)}』へ覚醒した！`
    : `🔨 『${formatEquipmentName(item)}』へ強化した！`;
  appendBattleLog(state, msg, plan.isOvertune ? "loot" : "system");
  saveState(state);

  return { ok: true, broken: false, message: msg, item };
}

/**
 * リフォージの実行可否とコストを返す
 * @param {object} item
 * @param {"full"|"polish"} mode
 * @param {string} regionId
 * @returns {{ allowed: boolean, gold: number, materialId: string, materialCount: number, reason?: string }}
 */
export function getReforgeCost(item, mode, regionId, state = null) {
  if (!item) {
    return { allowed: false, gold: 0, materialId: "", materialCount: 0, reason: "装備が未選択です。" };
  }
  const isCrest = item.slot === "crest";
  if (mode === "full" && isCrest) {
    return {
      allowed: false,
      gold: 0,
      materialId: "",
      materialCount: 0,
      reason: "クレストは接頭辞・接尾辞がないため「数値再研磨」のみ利用できます。"
    };
  }

  const table =
    mode === "full" ? REFORGE_CONFIG.fullGoldByRarity : REFORGE_CONFIG.polishGoldByRarity;
  let gold = table[item.rarity] || 100;
  const { discountPct } = getPartySmithingBonuses(state);
  if (discountPct > 0) {
    gold = Math.max(20, Math.round(gold * (1 - discountPct / 100)));
  }
  const materialId = getRegionPrimaryMaterialId(regionId);
  return {
    allowed: true,
    gold,
    materialId,
    materialCount: REFORGE_CONFIG.materialCount
  };
}

/**
 * リフォージを実行し、Before/After確認用のプレビューを生成する（この段階では元装備を上書きしない）
 * @param {object} state
 * @param {string} uid
 * @param {"full"|"polish"} mode
 * @param {string} regionId
 * @returns {{ ok: boolean, message: string, preview?: object }}
 */
export function rollReforgePreview(state, uid, mode, regionId) {
  const ref = findEquipmentRef(state, uid);
  if (!ref) return { ok: false, message: "装備が見つかりません。" };
  if (ref.charId && isMemberOnExpedition(state, ref.charId)) {
    return { ok: false, message: "遠征中のメンバーが装備中のアイテムはリフォージできません。" };
  }
  const item = ref.item;
  const cost = getReforgeCost(item, mode, regionId, state);
  if (!cost.allowed) return { ok: false, message: cost.reason || "実行できません。" };

  if ((state.gold || 0) < cost.gold) {
    return { ok: false, message: `ゴールドが不足しています（必要 ${cost.gold.toLocaleString()} G）。` };
  }
  const ownedMat = state.inventory?.materials?.[cost.materialId] || 0;
  if (ownedMat < cost.materialCount) {
    const mat = getMaterialById(cost.materialId);
    return {
      ok: false,
      message: `${mat ? mat.name : cost.materialId} が不足しています（必要 ${cost.materialCount}個）。`
    };
  }

  state.gold -= cost.gold;
  state.inventory.materials[cost.materialId] = Math.max(0, ownedMat - cost.materialCount);

  const enhanceLv = item.enhanceLevel || 0;
  const baseDef = getItemById(item.baseId);
  let preview = null;

  if (mode === "full") {
    const targetRarity = item.rarity === "common" ? "magic" : item.rarity;
    const { prefix, suffix, extraBonus } = rollAffixesForRegion(targetRarity, regionId, {
      guaranteeAtLeastOne: true
    });
    const rolled = createEquipmentInstance(item.baseId, {
      rarity: targetRarity,
      prefix,
      suffix,
      extraBonus
    });
    const finalStats = computeStatsForEnhanceLevel(rolled.baseRolledStats, enhanceLv, {
      isNonElementalWeapon: isNonElementalMainWeapon(rolled)
    });
    preview = {
      uid: item.uid,
      mode,
      name: rolled.name,
      rarity: rolled.rarity,
      prefixId: rolled.prefixId,
      suffixId: rolled.suffixId,
      element: rolled.element || "none",
      enhanceLevel: enhanceLv,
      baseRolledStats: rolled.baseRolledStats,
      statSources: rolled.statSources,
      stats: finalStats,
      modifiers: rolled.modifiers,
      sellPrice: computeEnhancedSellPrice(baseDef, rolled.rarity, enhanceLv)
    };
  } else {
    // 数値再研磨：レアリティ・接頭辞・接尾辞・付与済みOP種を維持し数値だけ再抽選
    const isCrest = item.slot === "crest";
    const rarityMeta = RARITY_META[item.rarity] || RARITY_META.common;
    const newBaseOnlyStats = {};
    const newBaseRolledStats = {};
    for (const [k, v] of Object.entries(baseDef?.base_stats || {})) {
      const scaled = v * (isCrest ? 1.0 : rarityMeta.statMult);
      const variance = 0.85 + Math.random() * 0.3;
      const val = Math.max(1, Math.round(scaled * variance));
      newBaseOnlyStats[k] = val;
      newBaseRolledStats[k] = val;
    }

    const newBaseOnlyMods = {};
    const newModifiers = {};
    for (const [k, v] of Object.entries(baseDef?.modifiers || {})) {
      const val = rollRangeOrVariance(v, false);
      newBaseOnlyMods[k] = val;
      newModifiers[k] = val;
    }

    let newPrefixSource = null;
    if (item.prefixId) {
      const pf = getAffixById(item.prefixId);
      if (pf) {
        const pStats = {};
        const pMods = {};
        for (const [k, range] of Object.entries(pf.flat_stats || {})) {
          const val = rollRangeOrVariance(range, false);
          pStats[k] = val;
          newBaseRolledStats[k] = (newBaseRolledStats[k] || 0) + val;
        }
        for (const [k, range] of Object.entries(pf.modifiers || {})) {
          const val = rollRangeOrVariance(range, false);
          pMods[k] = val;
          newModifiers[k] = (newModifiers[k] || 0) + val;
        }
        newPrefixSource = { id: pf.id, name: pf.name, stats: pStats, modifiers: pMods };
      }
    }

    let newSuffixSource = null;
    if (item.suffixId) {
      const sf = getAffixById(item.suffixId);
      if (sf) {
        const sStats = {};
        const sMods = {};
        for (const [k, range] of Object.entries(sf.flat_stats || {})) {
          const val = rollRangeOrVariance(range, false);
          sStats[k] = val;
          newBaseRolledStats[k] = (newBaseRolledStats[k] || 0) + val;
        }
        for (const [k, range] of Object.entries(sf.modifiers || {})) {
          const val = rollRangeOrVariance(range, false);
          sMods[k] = val;
          newModifiers[k] = (newModifiers[k] || 0) + val;
        }
        newSuffixSource = { id: sf.id, name: sf.name, stats: sStats, modifiers: sMods };
      }
    }

    // エピック以上の追加ランダムOPを再ロールしつつ statSources.extra を構築
    const newExtraOps = [];
    if (Array.isArray(item.statSources?.extra)) {
      for (const op of item.statSources.extra) {
        if (op.type === "stat") {
          const extraStat = EXTRA_OP_POOL.find((e) => e.type === "stat" && e.key === op.key);
          const val = extraStat
            ? rollRangeOrVariance(extraStat.range, false)
            : rollRangeOrVariance(op.value, false);
          newExtraOps.push({ type: "stat", key: op.key, value: val });
          newBaseRolledStats[op.key] = (newBaseRolledStats[op.key] || 0) + val;
        } else {
          const val = rollExtraOpValue(op.key, op.value);
          newExtraOps.push({ type: "mod", key: op.key, value: val });
          newModifiers[op.key] = (newModifiers[op.key] || 0) + val;
        }
      }
    } else {
      for (const k of Object.keys(item.baseRolledStats || {})) {
        if (newBaseRolledStats[k] === undefined) {
          const extraStat = EXTRA_OP_POOL.find((e) => e.type === "stat" && e.key === k);
          const val = extraStat
            ? rollRangeOrVariance(extraStat.range, false)
            : rollRangeOrVariance(item.baseRolledStats[k], false);
          newExtraOps.push({ type: "stat", key: k, value: val });
          newBaseRolledStats[k] = val;
        }
      }
      for (const [k, oldVal] of Object.entries(item.modifiers || {})) {
        if (newModifiers[k] === undefined) {
          const val = rollExtraOpValue(k, oldVal);
          newExtraOps.push({ type: "mod", key: k, value: val });
          newModifiers[k] = val;
        }
      }
    }

    const finalStats = computeStatsForEnhanceLevel(newBaseRolledStats, enhanceLv, {
      isNonElementalWeapon: isNonElementalMainWeapon(item)
    });
    preview = {
      uid: item.uid,
      mode,
      name: item.name,
      rarity: item.rarity,
      prefixId: item.prefixId,
      suffixId: item.suffixId,
      element:
        item.slot === "main_weapon"
          ? baseDef?.element || newPrefixSource?.grant_element || getAffixById(item.prefixId)?.grant_element || "none"
          : "none",
      enhanceLevel: enhanceLv,
      baseRolledStats: newBaseRolledStats,
      statSources: {
        base: { stats: newBaseOnlyStats, modifiers: newBaseOnlyMods },
        prefix: newPrefixSource,
        suffix: newSuffixSource,
        extra: newExtraOps
      },
      stats: finalStats,
      modifiers: newModifiers,
      sellPrice: computeEnhancedSellPrice(baseDef, item.rarity, enhanceLv)
    };
  }

  processPartyActionTags(state, state.party || [], ["adventure:smith"], 1);
  addRegionContrib(state, regionId, 2);
  saveState(state);

  return {
    ok: true,
    message:
      mode === "full"
        ? "✨ 新しい銘・オプション候補を抽選しました（採用するか選んでください）。"
        : "💎 数値を再研磨しました（採用するか選んでください）。",
    preview
  };
}

/**
 * リフォージのプレビュー結果を実装備へ反映する
 * @param {object} state
 * @param {object} preview
 * @returns {{ ok: boolean, message: string }}
 */
export function applyReforgePreview(state, preview) {
  if (!preview || !preview.uid) {
    return { ok: false, message: "反映するリフォージ結果がありません。" };
  }
  const ref = findEquipmentRef(state, preview.uid);
  if (!ref) {
    return { ok: false, message: "対象の装備が見つかりません。" };
  }

  const item = ref.item;
  item.name = preview.name;
  item.rarity = preview.rarity;
  item.prefixId = preview.prefixId;
  item.suffixId = preview.suffixId;
  if (preview.element !== undefined) {
    item.element = preview.element;
  }
  item.enhanceLevel = preview.enhanceLevel;
  item.baseRolledStats = { ...preview.baseRolledStats };
  if (preview.statSources) {
    item.statSources = JSON.parse(JSON.stringify(preview.statSources));
  }
  item.stats = { ...preview.stats };
  item.modifiers = { ...preview.modifiers };
  item.sellPrice = preview.sellPrice;

  const msg = `✨ リフォージ結果を『${formatEquipmentName(item)}』へ反映しました！`;
  appendBattleLog(state, msg, "loot");
  saveState(state);
  return { ok: true, message: msg };
}

/**
 * アフィックス欠片刻印（付け替え）の条件と結果を事前計算する
 * @param {object} state
 * @param {string} uid
 * @param {string} affixId
 * @returns {object}
 */
export function getShardImprintInfo(state, uid, affixId) {
  const ref = findEquipmentRef(state, uid);
  const affix = getAffixById(affixId);
  if (!ref || !affix) {
    return { allowed: false, canImprint: false, reason: "装備または欠片が見つかりません。" };
  }
  const item = ref.item;
  if (item.slot === "crest") {
    return {
      allowed: false,
      canImprint: false,
      reason: "クレストにはアフィックス欠片を刻印できません。"
    };
  }

  const requiredShards = SHARD_IMPRINT_CONFIG.requiredShards;
  const ownedShards = state.inventory?.affixShards?.[affixId] || 0;
  const goldCost = SHARD_IMPRINT_CONFIG.goldByRarity[item.rarity] || 200;
  const curLv = item.enhanceLevel || 0;
  const nextLevel = Math.max(0, curLv - SHARD_IMPRINT_CONFIG.enhanceLevelPenalty);

  const nextPrefixId = affix.type === "prefix" ? affix.id : item.prefixId;
  const nextSuffixId = affix.type === "suffix" ? affix.id : item.suffixId;
  let nextRarity = item.rarity;
  if (nextRarity === "common" && (nextPrefixId || nextSuffixId)) {
    nextRarity = "magic";
  }
  if (nextRarity === "magic" && nextPrefixId && nextSuffixId) {
    nextRarity = "rare";
  }

  const missing = [];
  if (ownedShards < requiredShards) {
    missing.push(`欠片×${requiredShards - ownedShards}`);
  }
  if ((state.gold || 0) < goldCost) {
    missing.push(`${goldCost.toLocaleString()} G`);
  }

  return {
    allowed: true,
    canImprint: missing.length === 0,
    affix,
    requiredShards,
    ownedShards,
    goldCost,
    currentLevel: curLv,
    nextLevel,
    nextPrefixId,
    nextSuffixId,
    nextRarity,
    reason: missing.length > 0 ? `不足：${missing.join(" / ")}` : ""
  };
}

/**
 * 同一アフィックス欠片を消費して対象装備の接頭辞または接尾辞を付け替える（強化値は数段階低下）
 * @param {object} state
 * @param {string} uid
 * @param {string} affixId
 * @returns {{ ok: boolean, message: string, item?: object }}
 */
export function imprintAffixShard(state, uid, affixId) {
  const ref = findEquipmentRef(state, uid);
  if (!ref) return { ok: false, message: "対象の装備が見つかりません。" };
  if (ref.charId && isMemberOnExpedition(state, ref.charId)) {
    return { ok: false, message: "遠征中のメンバーが装備中のアイテムは刻印できません。" };
  }
  const info = getShardImprintInfo(state, uid, affixId);
  if (!info.allowed || !info.canImprint) {
    return { ok: false, message: info.reason || "刻印を実行できません。" };
  }

  const item = ref.item;
  const baseDef = getItemById(item.baseId);
  if (!baseDef) return { ok: false, message: "ベース装備データが見つかりません。" };

  state.gold -= info.goldCost;
  state.inventory.affixShards[affixId] = Math.max(
    0,
    (state.inventory.affixShards[affixId] || 0) - info.requiredShards
  );

  // 旧ベース・旧アフィックスに含まれない追加ランダムOP（エピック/レジェンダリー枠）を把握して温存する
  const oldPrefix = item.prefixId ? getAffixById(item.prefixId) : null;
  const oldSuffix = item.suffixId ? getAffixById(item.suffixId) : null;
  const knownBaseAndOldAffixStats = new Set([
    ...Object.keys(baseDef.base_stats || {}),
    ...Object.keys(oldPrefix?.flat_stats || {}),
    ...Object.keys(oldSuffix?.flat_stats || {})
  ]);
  const knownBaseAndOldAffixMods = new Set([
    ...Object.keys(baseDef.modifiers || {}),
    ...Object.keys(oldPrefix?.modifiers || {}),
    ...Object.keys(oldSuffix?.modifiers || {})
  ]);

  const preservedExtraStats = {};
  for (const [k, v] of Object.entries(item.baseRolledStats || {})) {
    if (!knownBaseAndOldAffixStats.has(k)) {
      preservedExtraStats[k] = v;
    }
  }
  const preservedExtraMods = {};
  for (const [k, v] of Object.entries(item.modifiers || {})) {
    if (!knownBaseAndOldAffixMods.has(k)) {
      preservedExtraMods[k] = v;
    }
  }

  // 新しい基礎＋接頭辞＋接尾辞＋温存OPを再構築しつつ statSources も更新
  const nextRarityMeta = RARITY_META[info.nextRarity] || RARITY_META.common;
  const newBaseOnlyStats = {};
  const newBaseRolledStats = {};
  for (const [k, v] of Object.entries(baseDef.base_stats || {})) {
    const scaled = v * nextRarityMeta.statMult;
    const variance = 0.85 + Math.random() * 0.3;
    const val = Math.max(1, Math.round(scaled * variance));
    newBaseOnlyStats[k] = val;
    newBaseRolledStats[k] = val;
  }
  const newBaseOnlyMods = {};
  const newModifiers = {};
  for (const [k, v] of Object.entries(baseDef.modifiers || {})) {
    const val = rollRangeOrVariance(v, false);
    newBaseOnlyMods[k] = val;
    newModifiers[k] = val;
  }

  const nextPrefix = info.nextPrefixId ? getAffixById(info.nextPrefixId) : null;
  const nextSuffix = info.nextSuffixId ? getAffixById(info.nextSuffixId) : null;

  const buildOrPreserveAffixSource = (slotType, affixDef, existingSource) => {
    if (!affixDef) return null;
    const isUnchanged = info.affix.type !== slotType;
    if (isUnchanged && existingSource && existingSource.id === affixDef.id) {
      const pStats = { ...(existingSource.stats || {}) };
      const pMods = { ...(existingSource.modifiers || {}) };
      for (const [k, val] of Object.entries(pStats)) {
        newBaseRolledStats[k] = (newBaseRolledStats[k] || 0) + val;
      }
      for (const [k, val] of Object.entries(pMods)) {
        newModifiers[k] = (newModifiers[k] || 0) + val;
      }
      return { id: affixDef.id, name: affixDef.name, stats: pStats, modifiers: pMods };
    }
    const aStats = {};
    const aMods = {};
    for (const [k, range] of Object.entries(affixDef.flat_stats || {})) {
      const val = rollRangeOrVariance(range, false);
      aStats[k] = val;
      newBaseRolledStats[k] = (newBaseRolledStats[k] || 0) + val;
    }
    for (const [k, range] of Object.entries(affixDef.modifiers || {})) {
      const val = rollRangeOrVariance(range, false);
      aMods[k] = val;
      newModifiers[k] = (newModifiers[k] || 0) + val;
    }
    return { id: affixDef.id, name: affixDef.name, stats: aStats, modifiers: aMods };
  };

  const newPrefixSource = buildOrPreserveAffixSource("prefix", nextPrefix, item.statSources?.prefix);
  const newSuffixSource = buildOrPreserveAffixSource("suffix", nextSuffix, item.statSources?.suffix);

  const newExtraOps = [];
  if (Array.isArray(item.statSources?.extra)) {
    for (const op of item.statSources.extra) {
      newExtraOps.push({ ...op });
      if (op.type === "stat") {
        newBaseRolledStats[op.key] = (newBaseRolledStats[op.key] || 0) + op.value;
      } else {
        newModifiers[op.key] = (newModifiers[op.key] || 0) + op.value;
      }
    }
  } else {
    for (const [k, v] of Object.entries(preservedExtraStats)) {
      newBaseRolledStats[k] = (newBaseRolledStats[k] || 0) + v;
      newExtraOps.push({ type: "stat", key: k, value: v });
    }
    for (const [k, v] of Object.entries(preservedExtraMods)) {
      newModifiers[k] = (newModifiers[k] || 0) + v;
      newExtraOps.push({ type: "mod", key: k, value: v });
    }
  }

  item.name = `${nextPrefix ? nextPrefix.name : ""}${baseDef.name}${nextSuffix ? nextSuffix.name : ""}`;
  item.rarity = info.nextRarity;
  item.prefixId = info.nextPrefixId;
  item.suffixId = info.nextSuffixId;
  item.element =
    item.slot === "main_weapon"
      ? baseDef.element || nextPrefix?.grant_element || "none"
      : "none";
  item.enhanceLevel = info.nextLevel;
  item.baseRolledStats = newBaseRolledStats;
  item.statSources = {
    base: { stats: newBaseOnlyStats, modifiers: newBaseOnlyMods },
    prefix: newPrefixSource,
    suffix: newSuffixSource,
    extra: newExtraOps
  };
  item.stats = computeStatsForEnhanceLevel(newBaseRolledStats, item.enhanceLevel, {
    isNonElementalWeapon: isNonElementalMainWeapon(item)
  });
  item.modifiers = newModifiers;
  item.sellPrice = computeEnhancedSellPrice(baseDef, item.rarity, item.enhanceLevel);

  const regionId = state.currentRegionId || "arcadia";
  processPartyActionTags(state, state.party || [], ["adventure:smith"], 1);
  addRegionContrib(state, regionId, 3);

  const msg = `💠 欠片刻印完了！『${formatEquipmentName(item)}』へ「${info.affix.name}」を継承した！`;
  appendBattleLog(state, msg, "loot");
  saveState(state);
  return { ok: true, message: msg, item };
}

/**
 * クラフトレシピの実行可否・不足リソースを判定する
 * @param {object} state
 * @param {object} recipe
 * @returns {{ canCraft: boolean, rankMet: boolean, alreadyOwned: boolean, missing: Array<string> }}
 */
export function getCraftRecipeStatus(state, recipe) {
  const isCaravanRecipe = Boolean(recipe.requiredCaravanRank);
  const townRank = state.regionContrib?.[recipe.regionId]?.rank || 1;
  const caravanRank = state.caravan?.rank || 1;
  const rankMet = isCaravanRecipe
    ? caravanRank >= recipe.requiredCaravanRank
    : townRank >= (recipe.requiredTownRank || 1);
  const alreadyOwned =
    recipe.outputType === "keyItem" &&
    (state.inventory?.keyItems || []).some((k) => k.id === recipe.keyItem?.id);

  const missing = [];
  if (!rankMet) {
    missing.push(
      isCaravanRecipe
        ? `旅団Rank ${recipe.requiredCaravanRank}`
        : `街ランク Lv.${recipe.requiredTownRank}`
    );
  }
  if (alreadyOwned) {
    missing.push("獲得済み");
  }
  if ((state.gold || 0) < (recipe.goldCost || 0)) {
    missing.push(`${recipe.goldCost.toLocaleString()} G`);
  }
  for (const matReq of recipe.materials || []) {
    const owned = state.inventory?.materials?.[matReq.materialId] || 0;
    if (owned < matReq.count) {
      const mat = getMaterialById(matReq.materialId);
      missing.push(`${mat ? mat.name : matReq.materialId}×${matReq.count - owned}`);
    }
  }

  return {
    canCraft: rankMet && !alreadyOwned && missing.length === 0,
    rankMet,
    alreadyOwned,
    missing
  };
}

/**
 * ご当地クラフトを実行する
 * @param {object} state
 * @param {string} recipeId
 * @returns {{ ok: boolean, message: string, item?: object }}
 */
export function craftRecipe(state, recipeId) {
  const recipe = getCraftRecipeById(recipeId);
  if (!recipe) return { ok: false, message: "レシピが見つかりません。" };

  const status = getCraftRecipeStatus(state, recipe);
  if (!status.canCraft) {
    return {
      ok: false,
      message: status.alreadyOwned
        ? "この秘宝はすでに所持しています。"
        : `作成条件を満たしていません（${status.missing.join(" / ")}）。`
    };
  }

  state.gold -= status.effectiveGoldCost ?? (recipe.goldCost || 0);
  if (!state.inventory) {
    state.inventory = { equipment: [], materials: {}, keyItems: [] };
  }
  for (const matReq of recipe.materials || []) {
    state.inventory.materials[matReq.materialId] = Math.max(
      0,
      (state.inventory.materials[matReq.materialId] || 0) - matReq.count
    );
  }

  if (recipe.outputType === "keyItem" && recipe.keyItem) {
    state.inventory.keyItems.push({ ...recipe.keyItem });
    recordStatIncrement(state, "totalCrafts", 1);
    processPartyActionTags(state, state.party || [], ["adventure:craft", "adventure:trade"], 1);
    const contribRegionId =
      recipe.regionId === "caravan_routes" ? state.currentRegionId || "arcadia" : recipe.regionId;
    addRegionContrib(state, contribRegionId, 8);
    const msg = `🗝 秘宝『${recipe.keyItem.name}』をクラフトした！`;
    appendBattleLog(state, msg, "loot");
    saveState(state);
    return { ok: true, message: msg };
  }

  if (recipe.outputType === "material" && recipe.materialId) {
    const qty = recipe.quantity || 1;
    state.inventory.materials[recipe.materialId] =
      (state.inventory.materials[recipe.materialId] || 0) + qty;
    recordStatIncrement(state, "totalCrafts", 1);
    const mat = getMaterialById(recipe.materialId);
    processPartyActionTags(state, state.party || [], ["adventure:craft", "adventure:trade"], 1);
    const contribRegionId =
      recipe.regionId === "caravan_routes" ? state.currentRegionId || "arcadia" : recipe.regionId;
    addRegionContrib(state, contribRegionId, 4);
    const msg = `🛡 【${mat ? mat.name : recipe.materialId}】×${qty} を精製した！`;
    appendBattleLog(state, msg, "loot");
    saveState(state);
    return { ok: true, message: msg };
  }

  const baseDef = getItemById(recipe.baseItemId);
  const isCrest = baseDef?.slot === "crest";
  const targetRarity = recipe.rarity || baseDef?.rarity || "rare";
  const affixRoll = isCrest
    ? { prefix: null, suffix: null, extraBonus: false }
    : rollAffixesForRegion(targetRarity, recipe.regionId);

  const created = createEquipmentInstance(recipe.baseItemId, {
    rarity: targetRarity,
    prefix: affixRoll.prefix,
    suffix: affixRoll.suffix,
    extraBonus: affixRoll.extraBonus
  });
  if (!created) {
    return { ok: false, message: "装備データの生成に失敗しました。" };
  }

  state.inventory.equipment.push(created);
  recordItemDiscovered(state, created.baseId);
  recordStatIncrement(state, "totalCrafts", 1);
  state.unreadLootCount = (state.unreadLootCount || 0) + 1;
  processPartyActionTags(state, state.party || [], ["adventure:craft", "adventure:trade"], 1);
  addRegionContrib(state, recipe.regionId, 5);

  const rLabel = RARITY_META[created.rarity]?.label || created.rarity;
  const msg = `⚒️ クラフト完了！ ${rLabel}『${created.name}』を作成し所持品へ加えた！`;
  appendBattleLog(state, msg, "loot");
  saveState(state);
  return { ok: true, message: msg, item: created };
}

/**
 * 交易所・ショップの更新周期（戦闘回数）を返す（商隊の星辰羅針盤ON時は5戦、通常10戦）
 * @param {object} state
 * @returns {number}
 */
export function getTradeCycleSize(state) {
  return isRelicActive(state, "relic_caravan_compass") ? 5 : 10;
}

/**
 * 交易所・ショップの更新サイクル番号を返す
 * @param {object} state
 * @returns {number}
 */
export function getTradeCycle(state) {
  return Math.floor((state?.battleCount || 0) / getTradeCycleSize(state));
}

/**
 * 2リージョン間の距離ステップ数を返す
 * @param {string} originRegionId
 * @param {string} currentRegionId
 * @returns {number}
 */
function getRegionDistance(originRegionId, currentRegionId) {
  const i1 = REGION_ORDER.indexOf(originRegionId);
  const i2 = REGION_ORDER.indexOf(currentRegionId);
  if (i1 === -1 || i2 === -1) return 1;
  return Math.abs(i1 - i2);
}

/**
 * 決定論的な相場トレンド倍率（0.90 〜 1.25）を算出する
 * @param {number} cycle
 * @param {string} regionId
 * @param {string} materialId
 * @returns {number}
 */
function getMarketTrendMultiplier(cycle, regionId, materialId) {
  const seedStr = `${cycle}:${regionId}:${materialId}`;
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const norm = ((hash >>> 0) % 1000) / 1000;
  return Number((0.9 + norm * 0.35).toFixed(2));
}

/**
 * 指定素材の現在地域における交易相場情報を返す
 * @param {object} state
 * @param {string} materialId
 * @param {string} regionId
 * @returns {object|null}
 */
export function getMaterialMarketInfo(state, materialId, regionId) {
  const mat = getMaterialById(materialId);
  if (!mat) return null;

  const basePrice = mat.base_price || 20;
  const dist = getRegionDistance(mat.origin_region || "arcadia", regionId);

  let distMult = 1.0;
  if (dist === 1) {
    distMult = mat.is_specialty ? 1.4 : 1.2;
  } else if (dist === 2) {
    distMult = mat.is_specialty ? 1.7 : 1.4;
  } else if (dist >= 3) {
    distMult = mat.is_specialty ? 2.0 : 1.6;
  }

  const cycle = getTradeCycle(state);
  const trendMult = getMarketTrendMultiplier(cycle, regionId, materialId);
  const isBoom = trendMult >= 1.15;

  const maxTradeRank = getMasteryRank(state, null, "trade_negotiation");
  const skillMult = 1 + Math.min(0.3, maxTradeRank * 0.015);
  const townRank = state.regionContrib?.[regionId]?.rank || 1;
  const townMult = 1 + (townRank - 1) * 0.03;

  const totalMult = Number((distMult * trendMult * skillMult * townMult).toFixed(2));
  const unitPrice = Math.max(5, Math.round(basePrice * totalMult));

  // 最も遠く離れた解放済みまたは理想リージョンへの参考ヒント
  let bestHintRegion = null;
  let maxDist = -1;
  for (const rId of REGION_ORDER) {
    const d = getRegionDistance(mat.origin_region || "arcadia", rId);
    if (d > maxDist) {
      maxDist = d;
      bestHintRegion = getRegionById(rId);
    }
  }

  return {
    material: mat,
    basePrice,
    dist,
    distMult,
    trendMult,
    isBoom,
    skillMult,
    townMult,
    totalMult,
    unitPrice,
    isLocalOrigin: dist === 0,
    bestRegionName: bestHintRegion ? bestHintRegion.name : "遠方の国"
  };
}

/**
 * 交易所で素材を売却する
 * @param {object} state
 * @param {string} materialId
 * @param {number} quantity
 * @param {string} regionId
 * @returns {{ ok: boolean, message: string, earnedGold: number }}
 */
export function sellMaterialAtMarket(state, materialId, quantity, regionId) {
  const owned = state.inventory?.materials?.[materialId] || 0;
  const sellQty = Math.min(owned, Math.max(1, quantity || 1));
  if (owned <= 0 || sellQty <= 0) {
    return { ok: false, message: "売却できる素材がありません。", earnedGold: 0 };
  }

  const market = getMaterialMarketInfo(state, materialId, regionId);
  if (!market) {
    return { ok: false, message: "素材情報が見つかりません。", earnedGold: 0 };
  }

  const earnedGold = market.unitPrice * sellQty;
  state.inventory.materials[materialId] = Math.max(0, owned - sellQty);
  state.gold += earnedGold;
  recordStatIncrement(state, "totalGoldEarned", earnedGold);

  processPartyActionTags(state, state.party || [], ["adventure:trade"], 1);
  addRegionContrib(state, regionId, Math.min(5, Math.max(1, Math.ceil(sellQty / 2))));

  const msg = `⚖️ 【${market.material.name}】×${sellQty} を ${earnedGold.toLocaleString()} G で売却した（×${market.totalMult}）！`;
  appendBattleLog(state, msg, "system");
  saveState(state);

  return { ok: true, message: msg, earnedGold };
}

/**
 * ご当地ショップ商品の購入可否・残り在庫を返す
 * @param {object} state
 * @param {object} shopItem
 * @param {string} regionId
 * @returns {{ canBuy: boolean, rankMet: boolean, remaining: number|null, reason: string }}
 */
export function getTownShopStatus(state, shopItem, regionId) {
  const townRank = state.regionContrib?.[regionId]?.rank || 1;
  const rankMet = townRank >= (shopItem.requiredTownRank || 1);
  let remaining = null;
  if (shopItem.stockPerCycle) {
    const cycle = getTradeCycle(state);
    const key = `${shopItem.id}_${cycle}`;
    const bought = state.townShopPurchases?.[key] || 0;
    remaining = Math.max(0, shopItem.stockPerCycle - bought);
  }

  const enoughGold = (state.gold || 0) >= shopItem.price;
  let reason = "";
  if (!rankMet) reason = `街ランク Lv.${shopItem.requiredTownRank} で解放`;
  else if (remaining !== null && remaining <= 0) reason = "今サイクル売切（戦闘10回で補充）";
  else if (!enoughGold) reason = "ゴールド不足";

  return {
    canBuy: rankMet && (remaining === null || remaining > 0) && enoughGold,
    rankMet,
    remaining,
    reason
  };
}

/**
 * ご当地ショップで商品を購入する
 * @param {object} state
 * @param {string} shopItemId
 * @param {string} regionId
 * @returns {{ ok: boolean, message: string }}
 */
export function buyTownShopItem(state, shopItemId, regionId) {
  const shopItem = getTownShopItemById(shopItemId);
  if (!shopItem) return { ok: false, message: "商品が見つかりません。" };

  const status = getTownShopStatus(state, shopItem, regionId);
  if (!status.canBuy) {
    return { ok: false, message: status.reason || "購入できません。" };
  }

  state.gold -= shopItem.price;
  if (!state.inventory) {
    state.inventory = { equipment: [], materials: {}, keyItems: [] };
  }
  if (shopItem.stockPerCycle) {
    if (!state.townShopPurchases) state.townShopPurchases = {};
    const cycle = getTradeCycle(state);
    const key = `${shopItem.id}_${cycle}`;
    state.townShopPurchases[key] = (state.townShopPurchases[key] || 0) + 1;
  }

  let msg = "";
  if (shopItem.type === "material") {
    const qty = shopItem.quantity || 1;
    state.inventory.materials[shopItem.materialId] =
      (state.inventory.materials[shopItem.materialId] || 0) + qty;
    const mat = getMaterialById(shopItem.materialId);
    msg = `🛍 【${mat ? mat.name : shopItem.materialId}】×${qty} を ${shopItem.price.toLocaleString()} G で仕入れた！`;
  } else if (shopItem.type === "shard_pack") {
    if (!state.inventory.affixShards) state.inventory.affixShards = {};
    const count = shopItem.shardCount || 2;
    const gainedNames = [];
    for (let i = 0; i < count; i++) {
      if (!Array.isArray(AFFIXES) || AFFIXES.length === 0) break;
      const af = AFFIXES[Math.floor(Math.random() * AFFIXES.length)];
      state.inventory.affixShards[af.id] = (state.inventory.affixShards[af.id] || 0) + 1;
      gainedNames.push(`${af.name}の欠片`);
    }
    msg = `💠 『${shopItem.name}』から ${gainedNames.join("・")} を獲得した！`;
  } else if (shopItem.type === "mystery_box") {
    const townRank = state.regionContrib?.[regionId]?.rank || 1;
    const dropped = rollEquipmentDrop(regionId, shopItem.enemyLevel || 10, {
      rarityBonusPct: townRank * 20,
      guaranteeMinRarity: shopItem.minRarity || "rare"
    });
    if (!dropped) {
      state.gold += shopItem.price;
      return { ok: false, message: "開封に失敗しました。" };
    }
    state.inventory.equipment.push(dropped);
    recordItemDiscovered(state, dropped.baseId);
    state.unreadLootCount = (state.unreadLootCount || 0) + 1;
    const rLabel = RARITY_META[dropped.rarity]?.label || dropped.rarity;
    msg = `🎁 『${shopItem.name}』から ${rLabel}『${dropped.name}』が出た！`;
  } else {
    const townRank = state.regionContrib?.[regionId]?.rank || 1;
    const roll = Math.random() + townRank * 0.06;
    const rarity = roll > 1.0 ? "rare" : roll > 0.45 ? "magic" : "common";
    const affixRoll = rollAffixesForRegion(rarity, regionId);
    const created = createEquipmentInstance(shopItem.baseItemId, {
      rarity,
      prefix: affixRoll.prefix,
      suffix: affixRoll.suffix,
      extraBonus: affixRoll.extraBonus
    });
    if (!created) {
      state.gold += shopItem.price;
      return { ok: false, message: "装備生成に失敗しました。" };
    }
    state.inventory.equipment.push(created);
    recordItemDiscovered(state, created.baseId);
    state.unreadLootCount = (state.unreadLootCount || 0) + 1;
    const rLabel = RARITY_META[created.rarity]?.label || created.rarity;
    msg = `🛒 ${rLabel}『${created.name}』を購入した！`;
  }

  processPartyActionTags(state, state.party || [], ["adventure:trade"], 1);
  addRegionContrib(state, regionId, 2);
  appendBattleLog(state, msg, "loot");
  saveState(state);

  return { ok: true, message: msg };
}

/**
 * 指定素材を街へ寄付した際の1個あたり基礎貢献度を返す（地元産は1.5倍・保護石は寄付不可）
 * @param {object|null|undefined} materialDef
 * @param {string} regionId
 * @returns {number}
 */
export function getMaterialDonateContrib(materialDef, regionId) {
  if (!materialDef || materialDef.is_protect_item) return 0;
  const base = materialDef.is_dungeon_exclusive
    ? TOWN_DONATE_MATERIAL_CONFIG.dungeonContrib
    : materialDef.is_specialty
      ? TOWN_DONATE_MATERIAL_CONFIG.specialtyContrib
      : TOWN_DONATE_MATERIAL_CONFIG.normalContrib;
  return materialDef.origin_region === regionId
    ? Math.round(base * TOWN_DONATE_MATERIAL_CONFIG.localRegionMult)
    : base;
}

/**
 * 滞在国の街へゴールドを投資して地域貢献度を獲得する
 * @param {object} state
 * @param {string} regionId
 * @param {string} tierId
 * @returns {{ ok: boolean, message: string, gainedContrib?: number }}
 */
export function investTownGold(state, regionId, tierId) {
  const tier = TOWN_INVEST_GOLD_TIERS.find((t) => t.id === tierId);
  if (!tier) {
    return { ok: false, message: "投資プランが見つかりません。" };
  }
  const maxRank = TOWN_RANK_CONFIG.maxRank || 10;
  const curRank = state.regionContrib?.[regionId]?.rank || 1;
  if (curRank >= maxRank) {
    return { ok: false, message: `この街はすでに最大ランク（Lv.${maxRank}）に到達しています。` };
  }
  if ((state.gold || 0) < tier.goldCost) {
    return {
      ok: false,
      message: `ゴールドが不足しています（必要 ${tier.goldCost.toLocaleString()} G）。`
    };
  }

  state.gold -= tier.goldCost;
  const gained = addRegionContrib(state, regionId, tier.contribGain, { applyRelic: false });
  const region = getRegionById(regionId);
  const townName = region ? region.town_name : regionId;
  const msg = `🏛【街への投資】${townName}へ ${tier.goldCost.toLocaleString()} G を投資した！（地域貢献度 +${gained}）`;
  appendBattleLog(state, msg, "system");
  saveState(state);
  return { ok: true, message: msg, gainedContrib: gained };
}

/**
 * 所持素材を滞在国の街へ寄付して地域貢献度を獲得する（保護石は寄付不可）
 * @param {object} state
 * @param {string} regionId
 * @param {string} materialId
 * @param {number} [quantity=1]
 * @returns {{ ok: boolean, message: string, gainedContrib?: number }}
 */
export function donateMaterialToTown(state, regionId, materialId, quantity = 1) {
  const matDef = getMaterialById(materialId);
  if (!matDef) {
    return { ok: false, message: "素材が見つかりません。" };
  }
  if (matDef.is_protect_item) {
    return { ok: false, message: "希少保護アイテムは寄付できません。" };
  }
  const owned = state.inventory?.materials?.[materialId] || 0;
  if (owned <= 0) {
    return { ok: false, message: `${matDef.name} を所持していません。` };
  }
  const qty = Math.min(owned, Math.max(1, Math.floor(quantity)));
  const unitContrib = getMaterialDonateContrib(matDef, regionId);
  state.inventory.materials[materialId] -= qty;
  const summary = {};
  const gained = addRegionContrib(state, regionId, unitContrib * qty, {
    applyRelic: false,
    allowOverflow: true,
    summaryOut: summary
  });
  const region = getRegionById(regionId);
  const townName = region ? region.town_name : regionId;
  const milestoneSuffix =
    summary.milestonesGained > 0
      ? `（超過マイルストーン×${summary.milestonesGained}達成：💠欠片×${summary.shardsGained}${
          summary.protectStonesGained > 0 ? `・🛡保護石×${summary.protectStonesGained}` : ""
        }）`
      : "";
  const msg = `🏛【素材寄付】${townName}へ ${matDef.name}×${qty} を寄付した！（地域貢献度 +${gained.toLocaleString()}）${milestoneSuffix}`;
  appendBattleLog(state, msg, "system");
  saveState(state);
  return { ok: true, message: msg, gainedContrib: gained, summary };
}

/**
 * 魔導クレスト練成炉の触媒素材ボーナス情報を返す
 * @param {string} materialId
 * @returns {object|null}
 */
export function getCatalystMaterialInfo(materialId) {
  const matDef = getMaterialById(materialId);
  if (!matDef || matDef.is_protect_item || materialId === "mat_protect_stone") {
    return null;
  }
  const tierKey = matDef.is_dungeon_exclusive
    ? "dungeon"
    : matDef.is_specialty
      ? "specialty"
      : "normal";
  const tierCfg = CREST_GACHA_CONFIG.catalystTiers[tierKey];
  const aeternaBonus =
    matDef.origin_region === "aeterna" ? CREST_GACHA_CONFIG.aeternaFusionBonusPct || 0 : 0;
  return {
    materialId,
    name: matDef.name,
    tierKey,
    tierLabel: tierCfg.label,
    requiredCount: tierCfg.requiredCount,
    fusionBonusPct: tierCfg.fusionBonusPct + aeternaBonus,
    doubleOpBonusPct: tierCfg.doubleOpBonusPct,
    guaranteeDoubleOp: Boolean(tierCfg.guaranteeDoubleOp),
    regionId: matDef.origin_region || null,
    regionName: getRegionById(matDef.origin_region)?.name || null
  };
}

/**
 * 融合ガチャの予想確率・コスト・可否を算出する
 * @param {object} state
 * @param {Array<string>} crestUids
 * @param {string} catalystMaterialId
 * @returns {object}
 */
export function previewCrestGachaRates(state, crestUids, catalystMaterialId) {
  const uniqueUids = Array.from(new Set(Array.isArray(crestUids) ? crestUids : [])).filter(Boolean);
  const invEquip = state.inventory?.equipment || [];
  const selectedCrests = uniqueUids
    .map((uid) => invEquip.find((it) => it.uid === uid && it.slot === "crest" && !it.locked))
    .filter(Boolean);

  const count = selectedCrests.length;
  const validCount = count === 2 || count === 3;
  const baseGoldCost = CREST_GACHA_CONFIG.goldCostByCrestCount[validCount ? count : 2] || 600;
  const goldDiscountPct = Math.min(25, getPartyMasteryPassiveTotal(state, "smith_discount_pct", 35));
  const goldCost = Math.max(100, Math.round(baseGoldCost * (1 - goldDiscountPct / 100)));
  const alchemyRank = getMasteryRank(state, null, "crest_alchemy_arts");
  const appraiseRank = getMasteryRank(state, null, "appraisal_treasure");
  const alchemyFusionPct = getPartyMasteryPassiveTotal(state, "crest_fusion_rate_pct", 3);
  const appraiseFusionPct = Math.min(1, Math.round((appraiseRank || 0) * 0.05 * 10) / 10);
  const masteryFusionBonusPct = Math.round((alchemyFusionPct + appraiseFusionPct) * 10) / 10;
  const alchemyDoubleOpPct =
    getPartyMasteryPassiveTotal(state, "crest_double_op_pct", 12) +
    (getCaravanBonuses(state).crestDoubleOpPct || 0);
  const appraiseDoubleOpPct = Math.min(4, Math.floor((appraiseRank || 0) * 0.2));
  const masteryDoubleOpBonusPct = Math.round((alchemyDoubleOpPct + appraiseDoubleOpPct) * 10) / 10;
  const catalystInfo = getCatalystMaterialInfo(catalystMaterialId);
  const catalystOwned = catalystInfo
    ? state.inventory?.materials?.[catalystInfo.materialId] || 0
    : 0;

  const missing = [];
  if (count < 2) missing.push("未装備・未ロックの紋章を2〜3個選択");
  if (count > 3) missing.push("選択できる紋章は最大3個");
  if (uniqueUids.length !== count && uniqueUids.length > 0) {
    missing.push("無効または保護中の紋章が含まれています");
  }
  if ((state.gold || 0) < goldCost) {
    missing.push(`ゴールド不足（必要${goldCost.toLocaleString()}G）`);
  }
  if (!catalystInfo) {
    missing.push("触媒素材を選択");
  } else if (catalystOwned < catalystInfo.requiredCount) {
    missing.push(`${catalystInfo.name}×${catalystInfo.requiredCount - catalystOwned}不足`);
  }

  const scoreMap = { common: 1, magic: 1, rare: 2, epic: 3, legendary: 4 };
  const scoreSum = selectedCrests.reduce((acc, c) => acc + (scoreMap[c.rarity] || 1), 0);

  let rarePct = 0;
  let epicPct = 0;
  let legendaryPct = 0;
  let fusionPct = 0;

  if (count === 3) {
    if (scoreSum <= 5) {
      epicPct = 68;
      legendaryPct = 31;
      fusionPct = 1;
    } else if (scoreSum <= 8) {
      epicPct = 40;
      legendaryPct = 56;
      fusionPct = 4;
    } else if (scoreSum <= 10) {
      legendaryPct = 93;
      fusionPct = 7;
    } else if (scoreSum === 11) {
      legendaryPct = 88;
      fusionPct = 12;
    } else {
      legendaryPct = 82;
      fusionPct = 18;
    }
  } else {
    if (scoreSum <= 3) {
      rarePct = 50;
      epicPct = 40;
      legendaryPct = 10;
      fusionPct = 0;
    } else if (scoreSum <= 5) {
      rarePct = 15;
      epicPct = 57;
      legendaryPct = 27;
      fusionPct = 1;
    } else if (scoreSum <= 7) {
      epicPct = 32;
      legendaryPct = 64;
      fusionPct = 4;
    } else {
      legendaryPct = 92;
      fusionPct = 8;
    }
  }

  const applyFusionBonus = (bonusRaw) => {
    if (!(bonusRaw > 0)) return;
    let add = Math.min(
      bonusRaw,
      Math.max(0, (CREST_GACHA_CONFIG.maxFusionPct || 30) - fusionPct)
    );
    fusionPct = Math.round((fusionPct + add) * 10) / 10;
    for (const [k, setter] of [
      ["rare", (v) => (rarePct = Math.round((rarePct - v) * 10) / 10)],
      ["epic", (v) => (epicPct = Math.round((epicPct - v) * 10) / 10)],
      ["legendary", (v) => (legendaryPct = Math.round((legendaryPct - v) * 10) / 10)]
    ]) {
      if (add <= 0) break;
      const cur = k === "rare" ? rarePct : k === "epic" ? epicPct : legendaryPct;
      const take = Math.min(cur, add);
      setter(take);
      add = Math.round((add - take) * 10) / 10;
    }
  };

  if (catalystInfo && catalystInfo.fusionBonusPct > 0) {
    applyFusionBonus(catalystInfo.fusionBonusPct);
  }
  if (masteryFusionBonusPct > 0 && (fusionPct > 0 || scoreSum >= 4)) {
    applyFusionBonus(masteryFusionBonusPct);
  }

  const baseDoubleOp = count === 3 ? 45 : 20;
  const highScoreBonus = scoreSum >= 8 ? 15 : 0;
  const doubleOpPct = catalystInfo?.guaranteeDoubleOp
    ? 100
    : Math.min(
        100,
        Math.round(
          (baseDoubleOp +
            highScoreBonus +
            (catalystInfo?.doubleOpBonusPct || 0) +
            masteryDoubleOpBonusPct) *
            10
        ) / 10
      );

  return {
    canRun: validCount && uniqueUids.length === count && missing.length === 0,
    missing,
    selectedCount: count,
    scoreSum,
    baseGoldCost,
    goldCost,
    catalystInfo,
    catalystRequired: catalystInfo?.requiredCount || 0,
    catalystOwned,
    rates: { rarePct, epicPct, legendaryPct, fusionPct },
    doubleOpPct,
    biasRegionName: catalystInfo?.regionName || null,
    masteryBonus: {
      goldDiscountPct,
      fusionBonusPct: masteryFusionBonusPct,
      doubleOpBonusPct: masteryDoubleOpBonusPct,
      alchemyRank
    }
  };
}

/**
 * 魔導クレスト練成炉：融合ガチャを実行する
 * @param {object} state
 * @param {Array<string>} crestUids
 * @param {string} catalystMaterialId
 * @returns {{ ok: boolean, message: string, item?: object, isFusion?: boolean }}
 */
export function executeCrestGacha(state, crestUids, catalystMaterialId) {
  const uniqueUids = Array.from(new Set(Array.isArray(crestUids) ? crestUids : [])).filter(Boolean);
  const preview = previewCrestGachaRates(state, uniqueUids, catalystMaterialId);
  if (!preview.canRun || !preview.catalystInfo) {
    return {
      ok: false,
      message: `練成条件を満たしていません（${preview.missing.join(" / ")}）。`
    };
  }

  const invEquip = state.inventory.equipment;
  const removeSet = new Set(uniqueUids);
  for (const uid of uniqueUids) {
    const found = invEquip.find((it) => it.uid === uid);
    if (!found || found.slot !== "crest" || found.locked) {
      return { ok: false, message: "保護中または無効な紋章が含まれています。" };
    }
  }

  // 消費実行
  state.gold -= preview.goldCost;
  state.inventory.materials[catalystMaterialId] = Math.max(
    0,
    (state.inventory.materials[catalystMaterialId] || 0) - preview.catalystRequired
  );
  state.inventory.equipment = invEquip.filter((it) => !removeSet.has(it.uid));

  // レアリティカテゴリ抽選
  const roll = Math.random() * 100;
  let pickedBucket = "rare";
  const { fusionPct, legendaryPct, epicPct } = preview.rates;
  if (roll < fusionPct) {
    pickedBucket = "fusion";
  } else if (roll < fusionPct + legendaryPct) {
    pickedBucket = "legendary";
  } else if (roll < fusionPct + legendaryPct + epicPct) {
    pickedBucket = "epic";
  }

  const normalCrests = CRESTS.filter((c) => !c.craft_only && !c.fusion_only);
  let pool = [];
  if (pickedBucket === "fusion") {
    pool = CRESTS.filter((c) => c.fusion_only);
  } else if (pickedBucket === "legendary") {
    pool = normalCrests.filter((c) => c.rarity === "legendary");
  } else if (pickedBucket === "epic") {
    pool = normalCrests.filter((c) => c.rarity === "epic");
  } else {
    pool = normalCrests.filter((c) => c.rarity === "rare" || c.rarity === "magic");
  }
  if (pool.length === 0) pool = normalCrests;

  const biasRegionId = preview.catalystInfo.regionId;
  const biasMult = CREST_GACHA_CONFIG.regionBiasMult || 2.5;
  const weighted = pool.map((c) => ({
    crest: c,
    weight: biasRegionId && c.region_origin === biasRegionId ? biasMult : 1.0
  }));
  const totalWeight = weighted.reduce((acc, w) => acc + w.weight, 0);
  let wRoll = Math.random() * totalWeight;
  let picked = weighted[weighted.length - 1].crest;
  for (const w of weighted) {
    wRoll -= w.weight;
    if (wRoll <= 0) {
      picked = w.crest;
      break;
    }
  }

  const extraOpCount = Math.random() * 100 < preview.doubleOpPct ? 2 : 1;
  const created = createEquipmentInstance(picked.id, {
    rarity: picked.rarity,
    extraOpCount,
    isAlchemized: true
  });
  if (!created) {
    return { ok: false, message: "紋章の生成に失敗しました。" };
  }

  state.inventory.equipment.push(created);
  recordItemDiscovered(state, created.baseId);
  recordStatIncrement(state, "totalCrafts", 1);
  recordStatIncrement(state, "totalCrestAlchemies", 1);
  recordRecentDrop(state, {
    name: created.name,
    rarity: created.rarity,
    slot: created.slot,
    isUnique: Boolean(picked.fusion_only),
    isAlchemized: true,
    isCrest: true,
    sourceName: "紋章ガチャ",
    spotName: "魔導クレスト練成炉"
  });
  processPartyActionTags(state, state.party || [], ["adventure:craft", "adventure:crest_alchemy"], 1);
  const fusionTag = picked.fusion_only ? "✨融合限定！" : "";
  const msg = `⚗️【紋章ガチャ】${fusionTag}『${created.name}』（錬成OP×${extraOpCount}）を生み出した！`;
  appendBattleLog(state, msg, "loot");
  saveState(state);
  return { ok: true, message: msg, item: created, isFusion: Boolean(picked.fusion_only) };
}

/**
 * 確定融合レシピの達成状況と使用UID候補を返す
 * @param {object} state
 * @param {object} recipe
 * @returns {object}
 */
export function getCrestFusionRecipeStatus(state, recipe) {
  if (!recipe) {
    return { canFuse: false, missing: ["レシピ不明"], matchedUids: [], crestChecks: [] };
  }
  const invEquip = state.inventory?.equipment || [];
  const usedUids = new Set();
  const matchedUids = [];
  const crestChecks = [];
  const missing = [];

  for (const reqId of recipe.requiredCrestIds || []) {
    const def = getItemById(reqId);
    const match = invEquip.find(
      (it) => it.slot === "crest" && !it.locked && it.baseId === reqId && !usedUids.has(it.uid)
    );
    if (match) {
      usedUids.add(match.uid);
      matchedUids.push(match.uid);
      crestChecks.push({ id: reqId, name: def?.name || reqId, ok: true });
    } else {
      crestChecks.push({ id: reqId, name: def?.name || reqId, ok: false });
      missing.push(`${def ? def.name : reqId}（未装備・未保護）`);
    }
  }

  const goldDiscountPct = Math.min(25, getPartyMasteryPassiveTotal(state, "smith_discount_pct", 35));
  const baseGoldCost = recipe.goldCost || 0;
  const effectiveGoldCost =
    baseGoldCost > 0 ? Math.max(100, Math.round(baseGoldCost * (1 - goldDiscountPct / 100))) : 0;
  if ((state.gold || 0) < effectiveGoldCost) {
    missing.push(`${(effectiveGoldCost - (state.gold || 0)).toLocaleString()} G`);
  }
  for (const matReq of recipe.materials || []) {
    const owned = state.inventory?.materials?.[matReq.materialId] || 0;
    if (owned < matReq.count) {
      const mat = getMaterialById(matReq.materialId);
      missing.push(`${mat ? mat.name : matReq.materialId}×${matReq.count - owned}`);
    }
  }

  return {
    canFuse: missing.length === 0 && matchedUids.length === (recipe.requiredCrestIds || []).length,
    missing,
    matchedUids,
    crestChecks,
    effectiveGoldCost,
    goldDiscountPct
  };
}

/**
 * 魔導クレスト練成炉：確定融合レシピを実行する（錬成OP2枠確定）
 * @param {object} state
 * @param {string} recipeId
 * @returns {{ ok: boolean, message: string, item?: object }}
 */
export function executeCrestFusion(state, recipeId) {
  const recipe = getCrestFusionRecipeById(recipeId);
  if (!recipe) return { ok: false, message: "融合レシピが見つかりません。" };

  const status = getCrestFusionRecipeStatus(state, recipe);
  if (!status.canFuse) {
    return {
      ok: false,
      message: `融合条件を満たしていません（${status.missing.join(" / ")}）。`
    };
  }

  const removeSet = new Set(status.matchedUids);
  for (const uid of status.matchedUids) {
    const found = state.inventory.equipment.find((it) => it.uid === uid);
    if (!found || found.slot !== "crest" || found.locked) {
      return { ok: false, message: "保護中または無効な紋章が含まれています。" };
    }
  }

  state.gold -= status.effectiveGoldCost ?? (recipe.goldCost || 0);
  for (const matReq of recipe.materials || []) {
    state.inventory.materials[matReq.materialId] = Math.max(
      0,
      (state.inventory.materials[matReq.materialId] || 0) - matReq.count
    );
  }
  state.inventory.equipment = state.inventory.equipment.filter((it) => !removeSet.has(it.uid));

  const created = createEquipmentInstance(recipe.outputCrestId, {
    rarity: "legendary",
    extraOpCount: 2,
    isAlchemized: true
  });
  if (!created) {
    return { ok: false, message: "融合紋章の生成に失敗しました。" };
  }

  state.inventory.equipment.push(created);
  recordItemDiscovered(state, created.baseId);
  recordStatIncrement(state, "totalCrafts", 1);
  recordStatIncrement(state, "totalCrestAlchemies", 1);
  recordRecentDrop(state, {
    name: created.name,
    rarity: created.rarity,
    slot: created.slot,
    isUnique: true,
    isAlchemized: true,
    isCrest: true,
    sourceName: "紋章確定融合",
    spotName: "魔導クレスト練成炉"
  });
  processPartyActionTags(state, state.party || [], ["adventure:craft", "adventure:crest_alchemy"], 2);
  const msg = `✨【確定融合】至高の紋章『${created.name}』（錬成OP×2）を練成した！`;
  appendBattleLog(state, msg, "loot");
  saveState(state);
  return { ok: true, message: msg, item: created };
}
