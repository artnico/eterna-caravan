/**
 * キャラバン拠点強化エンジン：旅団ランク昇格・設備強化・稼働スロット切替・航路解放判定
 */

import {
  CARAVAN_RANKS,
  CARAVAN_FACILITIES,
  CARAVAN_FACILITY_NORMAL_MAX_LEVEL,
  CARAVAN_FACILITY_MAX_LEVEL,
  getCaravanRankDef,
  getCaravanFacilityById,
  getFacilityUpgradeCost
} from "../../data/caravan.js";
import { getMaterialById } from "../../data/items.js";
import { getRegionById } from "../../data/regions.js";
import { appendBattleLog, saveState } from "../state.js";
import { processActionTags } from "./growthEngine.js";

/**
 * キャラバン状態のオブジェクト参照を安全に保証する
 * @param {object} state
 * @returns {{ rank: number, facilities: object, activeSlots: Array<string> }}
 */
export function ensureCaravanState(state) {
  if (!state.caravan || typeof state.caravan !== "object") {
    state.caravan = { rank: 1, facilities: {}, activeSlots: [] };
  }
  state.caravan.rank = Math.max(
    1,
    Math.min(CARAVAN_RANKS.length, Math.floor(Number(state.caravan.rank) || 1))
  );
  if (!state.caravan.facilities || typeof state.caravan.facilities !== "object") {
    state.caravan.facilities = {};
  }
  if (!Array.isArray(state.caravan.activeSlots)) {
    state.caravan.activeSlots = [];
  }
  return state.caravan;
}

/**
 * 指定設備の現在レベルを返す
 * @param {object} state
 * @param {string} facilityId
 * @returns {number}
 */
export function getCaravanFacilityLevel(state, facilityId) {
  return Math.max(0, Math.floor(Number(state?.caravan?.facilities?.[facilityId]) || 0));
}

/**
 * 全設備レベルの合計値を返す
 * @param {object} state
 * @returns {number}
 */
export function getCaravanFacilityLevelSum(state) {
  let sum = 0;
  for (const fac of CARAVAN_FACILITIES) {
    sum += getCaravanFacilityLevel(state, fac.id);
  }
  return sum;
}

/**
 * 特別航路スポットが解放済みかどうかを判定する
 * @param {object} state
 * @param {object} spot
 * @returns {boolean}
 */
export function isCaravanSpotUnlocked(state, spot) {
  if (!spot?.is_caravan_route) return true;
  if (state?.settings?.debugMode) return true;
  const reqRank = spot.required_caravan_rank || 1;
  return (state?.caravan?.rank || 1) >= reqRank;
}

/**
 * 現在の旅団ランクと次ランク昇格の達成状況を返す
 * @param {object} state
 * @returns {{
 *   currentRankDef: object,
 *   nextRankDef: object|null,
 *   isMaxRank: boolean,
 *   conditions: Array<{ label: string, current: number, target: number, met: boolean, type: string }>,
 *   canUpgrade: boolean
 * }}
 */
export function getCaravanRankStatus(state) {
  const caravan = ensureCaravanState(state);
  const currentRankDef = getCaravanRankDef(caravan.rank);
  const nextRankDef =
    caravan.rank < CARAVAN_RANKS.length ? getCaravanRankDef(caravan.rank + 1) : null;

  if (!nextRankDef || !nextRankDef.requirements) {
    return {
      currentRankDef,
      nextRankDef: null,
      isMaxRank: true,
      conditions: [],
      canUpgrade: false
    };
  }

  const req = nextRankDef.requirements;
  const conditions = [];

  if (req.requiredRegionId) {
    const unlocked = (state.unlockedRegions || []).includes(req.requiredRegionId);
    const region = getRegionById(req.requiredRegionId);
    conditions.push({
      type: "region",
      label: req.requiredRegionLabel || `${region ? region.name : req.requiredRegionId}到達`,
      current: unlocked ? 1 : 0,
      target: 1,
      met: unlocked
    });
  }

  if (req.requiredClearedSpotId) {
    const cleared = (state.clearedDungeons || []).includes(req.requiredClearedSpotId);
    conditions.push({
      type: "clear_spot",
      label: req.requiredClearedSpotLabel || `${req.requiredClearedSpotId}踏破`,
      current: cleared ? 1 : 0,
      target: 1,
      met: cleared
    });
  }

  if (req.townRankCount) {
    const minRank = req.townRankCount.minRank || 1;
    const needCount = req.townRankCount.count || 1;
    const reachedCount = Object.values(state.regionContrib || {}).filter(
      (c) => (Number(c?.rank) || 1) >= minRank
    ).length;
    conditions.push({
      type: "town_rank",
      label: `街ランク Lv.${minRank} 以上の国`,
      current: reachedCount,
      target: needCount,
      met: reachedCount >= needCount
    });
  }

  if (req.gold > 0) {
    const curGold = Number(state.gold) || 0;
    conditions.push({
      type: "gold",
      label: "ゴールド",
      current: curGold,
      target: req.gold,
      met: curGold >= req.gold
    });
  }

  for (const mat of req.materials || []) {
    const matDef = getMaterialById(mat.id);
    const have = Number(state.inventory?.materials?.[mat.id]) || 0;
    conditions.push({
      type: "material",
      materialId: mat.id,
      label: matDef ? matDef.name : mat.id,
      current: have,
      target: mat.count,
      met: have >= mat.count
    });
  }

  return {
    currentRankDef,
    nextRankDef,
    isMaxRank: false,
    conditions,
    canUpgrade: conditions.every((c) => c.met)
  };
}

/**
 * 旅団ランクを1段階進化させる（G・素材消費）
 * @param {object} state
 * @returns {{ ok: boolean, message: string }}
 */
export function upgradeCaravanRank(state) {
  const status = getCaravanRankStatus(state);
  if (status.isMaxRank || !status.nextRankDef) {
    return { ok: false, message: "すでに最高ランク（星環の飛空艇）に到達しています。" };
  }
  if (!status.canUpgrade) {
    return { ok: false, message: "進化条件または必要素材・ゴールドが不足しています。" };
  }

  const req = status.nextRankDef.requirements;
  state.gold = Math.max(0, (Number(state.gold) || 0) - (req.gold || 0));
  if (!state.inventory) {
    state.inventory = { equipment: [], materials: {}, affixShards: {}, keyItems: [] };
  }
  if (!state.inventory.materials) {
    state.inventory.materials = {};
  }
  for (const mat of req.materials || []) {
    const have = Number(state.inventory.materials[mat.id]) || 0;
    state.inventory.materials[mat.id] = Math.max(0, have - mat.count);
  }

  const caravan = ensureCaravanState(state);
  caravan.rank = status.nextRankDef.rank;

  processActionTags(state, state.party?.[0] || null, ["adventure:craft", "adventure:trade"], 3, {
    onlyShared: true
  });

  const msg = `${status.nextRankDef.icon} 旅団ランクが『${status.nextRankDef.name}（Rank ${caravan.rank}）』へ進化した！（${status.nextRankDef.unlockSummary}）`;
  appendBattleLog(state, msg, "special");
  saveState(state);
  return { ok: true, message: msg };
}

/**
 * 指定設備を1レベル強化する（空き稼働スロットがあれば初回強化時に自動セット）
 * @param {object} state
 * @param {string} facilityId
 * @returns {{ ok: boolean, message: string }}
 */
export function upgradeCaravanFacility(state, facilityId) {
  const def = getCaravanFacilityById(facilityId);
  if (!def) {
    return { ok: false, message: "指定された設備が見つかりません。" };
  }
  const caravan = ensureCaravanState(state);
  const rankDef = getCaravanRankDef(caravan.rank);
  const curLv = getCaravanFacilityLevel(state, facilityId);

  if (curLv >= CARAVAN_FACILITY_MAX_LEVEL) {
    return {
      ok: false,
      message: `【${def.name}】は最大レベル（Lv.${CARAVAN_FACILITY_MAX_LEVEL}）です。`
    };
  }
  if (curLv >= rankDef.maxFacilityLevel) {
    return {
      ok: false,
      message: `【${def.name}】は現在の旅団ランク上限（Lv.${rankDef.maxFacilityLevel}）です。馬車を進化させましょう！`
    };
  }

  const nextLv = curLv + 1;
  const cost = getFacilityUpgradeCost(facilityId, nextLv);
  if ((Number(state.gold) || 0) < cost.gold) {
    return { ok: false, message: `ゴールドが不足しています（必要 ${cost.gold.toLocaleString()} G）。` };
  }
  const invMats = state.inventory?.materials || {};
  for (const mat of cost.materials) {
    if ((Number(invMats[mat.id]) || 0) < mat.count) {
      const mDef = getMaterialById(mat.id);
      return {
        ok: false,
        message: `素材【${mDef ? mDef.name : mat.id}】が不足しています（必要 ${mat.count.toLocaleString()}）。`
      };
    }
  }

  state.gold -= cost.gold;
  for (const mat of cost.materials) {
    state.inventory.materials[mat.id] = Math.max(0, (Number(invMats[mat.id]) || 0) - mat.count);
  }
  caravan.facilities[facilityId] = nextLv;

  let autoEquipped = false;
  if (
    !caravan.activeSlots.includes(facilityId) &&
    caravan.activeSlots.length < rankDef.activeSlots
  ) {
    caravan.activeSlots.push(facilityId);
    autoEquipped = true;
  }

  processActionTags(state, state.party?.[0] || null, ["adventure:craft"], 1, {
    onlyShared: true
  });

  const isLimitBreak = nextLv > CARAVAN_FACILITY_NORMAL_MAX_LEVEL;
  const msg = isLimitBreak
    ? `✨限界突破！ ${def.icon}【${def.name}】を Lv.${nextLv} に強化しました！${
        autoEquipped ? "（空き稼働スロットへ自動セット）" : ""
      }`
    : `${def.icon}【${def.name}】を Lv.${nextLv} に強化しました！${
        autoEquipped ? "（空き稼働スロットへ自動セット）" : ""
      }`;
  appendBattleLog(state, msg, isLimitBreak ? "special" : "system");
  saveState(state);
  return { ok: true, message: msg };
}

/**
 * 指定設備の稼働スロットON/OFFを切り替える
 * @param {object} state
 * @param {string} facilityId
 * @returns {{ ok: boolean, message: string }}
 */
export function toggleCaravanActiveSlot(state, facilityId) {
  const def = getCaravanFacilityById(facilityId);
  if (!def) {
    return { ok: false, message: "指定された設備が見つかりません。" };
  }
  const caravan = ensureCaravanState(state);
  const rankDef = getCaravanRankDef(caravan.rank);
  const lv = getCaravanFacilityLevel(state, facilityId);

  if (caravan.activeSlots.includes(facilityId)) {
    caravan.activeSlots = caravan.activeSlots.filter((id) => id !== facilityId);
    saveState(state);
    return { ok: true, message: `${def.icon}【${def.name}】を稼働スロットから外しました。` };
  }

  if (lv <= 0) {
    return { ok: false, message: `先に【${def.name}】を Lv.1 以上へ強化してください。` };
  }
  if (caravan.activeSlots.length >= rankDef.activeSlots) {
    return {
      ok: false,
      message: `稼働スロットが満杯です（${caravan.activeSlots.length}/${rankDef.activeSlots}枠）。他の設備を外すか馬車を進化させましょう。`
    };
  }

  caravan.activeSlots.push(facilityId);
  saveState(state);
  return { ok: true, message: `${def.icon}【${def.name}】を稼働スロットにセットしました！` };
}
