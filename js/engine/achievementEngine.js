/**
 * 実績（アチーブメント）進捗判定・報酬受取・一括受取・称号装備エンジン
 */

import { ACHIEVEMENTS, getAchievementById } from "../../data/achievements.js";
import { CARAVAN_SPECIAL_SPOTS } from "../../data/caravan.js";
import { ENEMIES } from "../../data/enemies.js";
import { MASTERIES } from "../../data/masteries.js";
import { RELICS } from "../../data/relics.js";
import { AFFIXES } from "../../data/items.js";
import { SKILL_GROWTH_CONFIG } from "../../data/skills.js";
import {
  getAllMembers,
  getCharacterMasteredJobs,
  getMaxSecretDepthCleared,
  getBabelTowerState,
  hasKeyItem,
  appendBattleLog,
  saveState
} from "../state.js";

/**
 * 単一実績の進捗・達成可否・受取済状態を返す
 * @param {object} state
 * @param {object} def
 * @returns {{ current: number, target: number, reached: boolean, claimed: boolean, claimable: boolean }}
 */
export function getAchievementProgress(state, def) {
  const cond = def?.condition || {};
  const target = Math.max(1, Number(cond.target) || 1);
  const rec = state?.records || {};
  let current = 0;

  switch (cond.type) {
    case "total_kills":
      current = state?.totalKills || 0;
      break;
    case "boss_kills":
      current = rec.totalBossKills || 0;
      break;
    case "reactions":
      current = rec.totalReactions || 0;
      break;
    case "max_damage":
      current = rec.maxSingleDamage?.value || 0;
      break;
    case "unlocked_regions":
      current = (state?.unlockedRegions || ["arcadia"]).length;
      break;
    case "dungeons_cleared":
      current = rec.totalDungeonsCleared || 0;
      break;
    case "clear_spot":
      current = (state?.clearedDungeons || []).includes(cond.spotId) ? 1 : 0;
      break;
    case "kill_enemy":
      current = Number(rec.enemyKills?.[cond.enemyId]) || 0;
      break;
    case "towns_at_rank": {
      const reqRank = cond.rank || 7;
      current = Object.values(state?.regionContrib || {}).filter(
        (c) => (c?.rank || 1) >= reqRank
      ).length;
      break;
    }
    case "max_char_level":
      current = Math.max(1, ...getAllMembers(state).map((c) => c.level || 1));
      break;
    case "total_mastered_jobs":
      current = getAllMembers(state).reduce(
        (sum, c) => sum + getCharacterMasteredJobs(c).length,
        0
      );
      break;
    case "max_mastery_rank": {
      let best = 0;
      for (const m of Object.values(state?.sharedMasteries || {})) {
        if ((m?.rank || 0) > best) best = m.rank;
      }
      for (const c of getAllMembers(state)) {
        for (const m of Object.values(c.masteries || {})) {
          if ((m?.rank || 0) > best) best = m.rank;
        }
      }
      current = best;
      break;
    }
    case "total_max_skills": {
      const maxLv = SKILL_GROWTH_CONFIG.maxLevel || 10;
      let count = 0;
      for (const c of getAllMembers(state)) {
        for (const sp of Object.values(c.skillProgress || {})) {
          if ((sp?.level || 1) >= maxLv) count += 1;
        }
      }
      current = count;
      break;
    }
    case "unique_drops":
      current = (state?.discoveredUniqueDrops || []).length;
      break;
    case "relics_owned":
      current = RELICS.filter((r) => hasKeyItem(state, r.id)).length;
      break;
    case "total_enhances":
      current = rec.totalEnhances || 0;
      break;
    case "max_enhance":
      current = rec.maxEnhanceReached || 0;
      break;
    case "total_crafts":
      current = rec.totalCrafts || 0;
      break;
    case "max_secret_depth_cleared":
      current = getMaxSecretDepthCleared(state);
      break;
    case "babel_best_floor":
      current = getBabelTowerState(state).bestFloor;
      break;
    case "escort_kills":
      current = ENEMIES.filter((e) => e.is_boss_escort).reduce(
        (sum, e) => sum + (Number(rec.enemyKills?.[e.id]) || 0),
        0
      );
      break;
    case "total_crest_alchemies":
      current = rec.totalCrestAlchemies || 0;
      break;
    case "unlocked_masteries": {
      const members = getAllMembers(state);
      current = MASTERIES.filter((m) =>
        m.shared
          ? (state?.sharedMasteries?.[m.id]?.rank || 0) >= 1
          : members.some((c) => (c.masteries?.[m.id]?.rank || 0) >= 1)
      ).length;
      break;
    }
    case "shared_mastery_rank_sum":
      current = Object.values(state?.sharedMasteries || {}).reduce(
        (sum, m) => sum + (Number(m?.rank) || 0),
        0
      );
      break;
    case "caravan_rank":
      current = Number(state?.caravan?.rank) || 1;
      break;
    case "caravan_facility_lv_sum":
      current = Object.values(state?.caravan?.facilities || {}).reduce(
        (sum, lv) => sum + Math.max(0, Math.floor(Number(lv) || 0)),
        0
      );
      break;
    case "seen_monsters":
      current = Object.keys(rec.enemyKills || {}).filter(
        (id) => (Number(rec.enemyKills[id]) || 0) > 0
      ).length;
      break;
    case "kill_enemies_all":
      current = Array.isArray(cond.enemyIds)
        ? cond.enemyIds.filter((id) => (Number(rec.enemyKills?.[id]) || 0) > 0).length
        : 0;
      break;
    case "caravan_max_depth_cleared":
      current = CARAVAN_SPECIAL_SPOTS.reduce((maxD, sp) => {
        const cleared = state?.secretDepths?.[sp.id]?.clearedDepths || [];
        const localMax = cleared.length > 0 ? Math.max(...cleared) : 0;
        return Math.max(maxD, localMax);
      }, 0);
      break;
    default:
      current = 0;
  }

  const reached = current >= target;
  const claimed = Array.isArray(state?.claimedAchievements)
    ? state.claimedAchievements.includes(def.id)
    : false;
  return {
    current: Math.min(current, target),
    target,
    reached,
    claimed,
    claimable: reached && !claimed
  };
}

/**
 * 未受取の達成済み実績件数を返す
 * @param {object} state
 * @returns {number}
 */
export function getClaimableAchievementCount(state) {
  let count = 0;
  for (const def of ACHIEVEMENTS) {
    if (getAchievementProgress(state, def).claimable) {
      count += 1;
    }
  }
  return count;
}

/**
 * 実績報酬の付与内部ヘルパー（保存なし）
 * @param {object} state
 * @param {object} def
 * @returns {{ gold: number, shards: number, protectStones: number }}
 */
function applyAchievementRewards(state, def) {
  if (!Array.isArray(state.claimedAchievements)) {
    state.claimedAchievements = [];
  }
  state.claimedAchievements.push(def.id);

  const rw = def.rewards || {};
  const gold = rw.gold || 0;
  let shards = 0;
  let protectStones = 0;

  if (gold > 0) {
    state.gold = (state.gold || 0) + gold;
  }

  if (rw.shardCount > 0 && AFFIXES.length > 0) {
    if (!state.inventory) {
      state.inventory = { equipment: [], materials: {}, affixShards: {}, keyItems: [] };
    }
    if (!state.inventory.affixShards) state.inventory.affixShards = {};
    const af = AFFIXES[Math.floor(Math.random() * AFFIXES.length)];
    state.inventory.affixShards[af.id] =
      (state.inventory.affixShards[af.id] || 0) + rw.shardCount;
    shards = rw.shardCount;
  }

  if (rw.protectStone > 0) {
    if (!state.inventory) {
      state.inventory = { equipment: [], materials: {}, affixShards: {}, keyItems: [] };
    }
    if (!state.inventory.materials) state.inventory.materials = {};
    state.inventory.materials.mat_protect_stone =
      (state.inventory.materials.mat_protect_stone || 0) + rw.protectStone;
    protectStones = rw.protectStone;
  }

  if (!state.equippedTitleId && def.awardTitle) {
    state.equippedTitleId = def.id;
  }

  return { gold, shards, protectStones };
}

/**
 * 単一実績の報酬を受け取る
 * @param {object} state
 * @param {string} achievementId
 * @returns {{ ok: boolean, message: string }}
 */
export function claimAchievementReward(state, achievementId) {
  const def = getAchievementById(achievementId);
  if (!def) {
    return { ok: false, message: "実績が見つかりません。" };
  }
  const prog = getAchievementProgress(state, def);
  if (prog.claimed) {
    return { ok: false, message: "すでに受取済みの実績です。" };
  }
  if (!prog.reached) {
    return { ok: false, message: "まだ達成条件を満たしていません。" };
  }

  const gained = applyAchievementRewards(state, def);
  const parts = [];
  if (gained.gold > 0) parts.push(`+${gained.gold.toLocaleString()} G`);
  if (gained.shards > 0) parts.push(`💠銘の欠片×${gained.shards}`);
  if (gained.protectStones > 0) parts.push(`🛡星護の保護石×${gained.protectStones}`);
  if (def.awardTitle) parts.push(`称号《${def.awardTitle}》`);

  const msg = `🏆 実績『${def.name}』達成！ ${parts.join(" / ")}`;
  appendBattleLog(state, msg, "levelup");
  saveState(state);
  return { ok: true, message: msg };
}

/**
 * 達成済みの全実績を一括で受け取る
 * @param {object} state
 * @returns {{ ok: boolean, count: number, message: string }}
 */
export function claimAllAchievements(state) {
  let count = 0;
  let totalGold = 0;
  let totalShards = 0;
  let totalProtect = 0;

  for (const def of ACHIEVEMENTS) {
    const prog = getAchievementProgress(state, def);
    if (!prog.claimable) continue;
    const gained = applyAchievementRewards(state, def);
    count += 1;
    totalGold += gained.gold;
    totalShards += gained.shards;
    totalProtect += gained.protectStones;
  }

  if (count === 0) {
    return { ok: false, count: 0, message: "受け取れる達成済み実績はありません。" };
  }

  const parts = [];
  if (totalGold > 0) parts.push(`+${totalGold.toLocaleString()} G`);
  if (totalShards > 0) parts.push(`💠銘の欠片×${totalShards}`);
  if (totalProtect > 0) parts.push(`🛡星護の保護石×${totalProtect}`);
  const msg = `🏆 実績 ${count}件 を一括受取しました！（${parts.join(" / ")}）`;
  appendBattleLog(state, msg, "levelup");
  saveState(state);
  return { ok: true, count, message: msg };
}

/**
 * キャラバン称号を装着／解除する
 * @param {object} state
 * @param {string|null} achievementId
 * @returns {{ ok: boolean, message: string }}
 */
export function setEquippedTitle(state, achievementId) {
  if (!achievementId) {
    state.equippedTitleId = null;
    saveState(state);
    return { ok: true, message: "称号の表示を外しました。" };
  }
  const def = getAchievementById(achievementId);
  if (!def || !def.awardTitle) {
    return { ok: false, message: "指定された称号が見つかりません。" };
  }
  if (!(state.claimedAchievements || []).includes(achievementId)) {
    return { ok: false, message: "まだ解放されていない称号です。" };
  }
  state.equippedTitleId = achievementId;
  saveState(state);
  return { ok: true, message: `称号《${def.awardTitle}》を装備しました！` };
}
