/**
 * ギルド依頼・地域貢献度（街ランク）・仲間加入エンジン
 */

import {
  getQuestById,
  getRepeatableQuestById,
  getCompanionById,
  getRegionById
} from "../../data/regions.js";
import { getJobById } from "../../data/jobs.js";
import { AFFIXES } from "../../data/items.js";
import { TOWN_RANK_CONFIG, TOWN_DONATE_OVERFLOW_CONFIG } from "../../data/town.js";
import { PARTY_LIMITS } from "../../data/companions.js";
import {
  appendBattleLog,
  buildStarterEquipInstance,
  getAllMembers,
  isRelicActive,
  recordMaterialDiscovered,
  saveState
} from "../state.js";
import { getMasteryRank, isSharedMastery } from "../../data/masteries.js";
import { processPartyActionTags } from "./growthEngine.js";

/**
 * 街ランクアップに必要な地域貢献度EXP（緩やかやりこみカーブ）
 * @param {number} rank
 * @returns {number}
 */
export function getRequiredContribExp(rank) {
  return Math.floor(70 + Math.pow(rank, 1.6) * 55);
}

/**
 * 滞在国の街ランク（Lv.6〜10）に基づく共通発展ボーナスを返す
 * @param {object|null} state
 * @param {string} regionId
 * @returns {{ rank: number, bonusSteps: number, goldGainPct: number, expGainPct: number, dropRatePct: number, rarityUpPct: number, smithDiscountPct: number }}
 */
export function getTownRankBonuses(state, regionId) {
  const rank = state?.regionContrib?.[regionId]?.rank || 1;
  const maxBonusSteps = TOWN_RANK_CONFIG.maxRank - TOWN_RANK_CONFIG.featureUnlockMaxRank;
  const bonusSteps = Math.max(0, Math.min(maxBonusSteps, rank - TOWN_RANK_CONFIG.featureUnlockMaxRank));
  const per = TOWN_RANK_CONFIG.perRankBonusFromLv6;
  return {
    rank,
    bonusSteps,
    goldGainPct: bonusSteps * per.goldGainPct,
    expGainPct: bonusSteps * per.expGainPct,
    dropRatePct: bonusSteps * per.dropRatePct,
    rarityUpPct: bonusSteps * per.rarityUpPct,
    smithDiscountPct: bonusSteps * per.smithDiscountPct
  };
}

/**
 * 指定リージョンの地域貢献度を加算し、街ランク（最大Lv.10）の上昇・節目報酬・超過寄付マイルストーンを判定する
 * @param {object} state
 * @param {string} regionId
 * @param {number} expAmount
 * @param {{ applyRelic?: boolean, allowOverflow?: boolean, summaryOut?: object|null }} [options={}]
 * @returns {number}
 */
export function addRegionContrib(state, regionId, expAmount, options = {}) {
  if (!state.regionContrib) {
    state.regionContrib = {};
  }
  if (!state.regionContrib[regionId]) {
    state.regionContrib[regionId] = { rank: 1, exp: 0, overflowExp: 0, overflowMilestones: 0 };
  }

  const maxRank = TOWN_RANK_CONFIG.maxRank || 10;
  const allowOverflow = Boolean(options?.allowOverflow);
  const summaryOut = options?.summaryOut || null;
  const contrib = state.regionContrib[regionId];
  contrib.overflowExp = Math.max(0, Math.floor(Number(contrib.overflowExp) || 0));
  contrib.overflowMilestones = Math.max(0, Math.floor(Number(contrib.overflowMilestones) || 0));

  if (contrib.rank >= maxRank && !allowOverflow) return 0;

  const applyRelic = options?.applyRelic !== false;
  const mult = applyRelic && isRelicActive(state, "key_eternal_crown") ? 1.5 : 1;
  const actualGain = Math.max(1, Math.round(expAmount * mult));
  const region = getRegionById(regionId);
  const townName = region ? region.town_name : regionId;
  const secretReqRank = regionId === "aeterna" ? 8 : 7;

  let overflowGain = 0;
  if (contrib.rank >= maxRank) {
    overflowGain = actualGain;
  } else {
    contrib.exp += actualGain;
    while (contrib.rank < maxRank && contrib.exp >= getRequiredContribExp(contrib.rank)) {
      contrib.exp -= getRequiredContribExp(contrib.rank);
      contrib.rank += 1;
      appendBattleLog(
        state,
        `⚑ 【${townName}】の街ランクが Lv.${contrib.rank} に上がった！`,
        "levelup"
      );

      if (contrib.rank === 5) {
        if (!state.townMilestoneClaimed) state.townMilestoneClaimed = {};
        const mKey = `${regionId}_lv5`;
        if (!state.townMilestoneClaimed[mKey]) {
          state.townMilestoneClaimed[mKey] = true;
          if (!state.inventory) {
            state.inventory = { equipment: [], materials: {}, affixShards: {}, keyItems: [] };
          }
          if (!state.inventory.materials) state.inventory.materials = {};
          state.inventory.materials.mat_protect_stone =
            (state.inventory.materials.mat_protect_stone || 0) + 1;
          recordMaterialDiscovered(state, "mat_protect_stone");
          appendBattleLog(
            state,
            `🛡【${townName} Lv.5 記念】希少アイテム【星護の保護石】×1 を授与された！`,
            "loot"
          );
        }
      }

      if (contrib.rank === secretReqRank) {
        appendBattleLog(
          state,
          `✨【${townName}】街の発展により『秘境』の噂が立った！（探索中に超低確率で発見可能）`,
          "discovery"
        );
      }
    }

    // Lv.10到達時の余剰貢献度も超過マイルストーンへ無駄なく引き継ぐ
    if (contrib.rank >= maxRank && allowOverflow && contrib.exp > 0) {
      overflowGain = contrib.exp;
      contrib.exp = 0;
    }
  }

  let milestonesGained = 0;
  let shardsGained = 0;
  let protectStonesGained = 0;
  const shardNames = [];

  if (overflowGain > 0 && allowOverflow) {
    const step = TOWN_DONATE_OVERFLOW_CONFIG.stepContrib || 1000;
    const shardsPer = TOWN_DONATE_OVERFLOW_CONFIG.shardsPerMilestone || 3;
    const protectEvery = TOWN_DONATE_OVERFLOW_CONFIG.protectStoneEvery || 3;
    contrib.overflowExp += overflowGain;

    if (contrib.overflowExp >= step) {
      if (!state.inventory) {
        state.inventory = { equipment: [], materials: {}, affixShards: {}, keyItems: [] };
      }
      if (!state.inventory.affixShards) state.inventory.affixShards = {};
      if (!state.inventory.materials) state.inventory.materials = {};
    }

    while (contrib.overflowExp >= step) {
      contrib.overflowExp -= step;
      contrib.overflowMilestones += 1;
      milestonesGained += 1;

      if (AFFIXES.length > 0) {
        for (let i = 0; i < shardsPer; i++) {
          const af = AFFIXES[Math.floor(Math.random() * AFFIXES.length)];
          state.inventory.affixShards[af.id] = (state.inventory.affixShards[af.id] || 0) + 1;
          shardsGained += 1;
          shardNames.push(af.name);
        }
      }

      if (contrib.overflowMilestones % protectEvery === 0) {
        state.inventory.materials.mat_protect_stone =
          (state.inventory.materials.mat_protect_stone || 0) + 1;
        recordMaterialDiscovered(state, "mat_protect_stone");
        protectStonesGained += 1;
      }
    }

    if (milestonesGained > 0) {
      appendBattleLog(
        state,
        `🎁【${townName} 超過寄付マイルストーン×${milestonesGained}】💠銘の欠片×${shardsGained}${
          protectStonesGained > 0 ? ` ＋ 🛡星護の保護石×${protectStonesGained}` : ""
        } を獲得！`,
        "loot"
      );
    }
  }

  if (summaryOut && typeof summaryOut === "object") {
    summaryOut.gained = actualGain;
    summaryOut.overflowGained = overflowGain;
    summaryOut.milestonesGained = milestonesGained;
    summaryOut.shardsGained = shardsGained;
    summaryOut.protectStonesGained = protectStonesGained;
    summaryOut.shardNames = shardNames;
  }

  return actualGain;
}

/**
 * ギルド依頼の現在進捗を返す（街ランク解放条件・全6種達成条件に対応）
 * @param {object} state
 * @param {object} quest
 * @returns {{ current: number, target: number, completed: boolean, locked: boolean, requiredTownRank: number, claimable: boolean }}
 */
export function getQuestProgress(state, quest) {
  const completed = (state.completedQuests || []).includes(quest.id);
  const reqRank = quest.requiredTownRank || 1;
  const townRank = state.regionContrib?.[quest.regionId]?.rank || 1;
  const locked = !completed && townRank < reqRank;
  const cond = quest.condition || {};
  let current = 0;
  const target = cond.target || 1;

  if (cond.type === "total_kills") {
    current = state.totalKills || 0;
  } else if (cond.type === "material") {
    current = state.inventory?.materials?.[cond.materialId] || 0;
  } else if (cond.type === "clear_dungeon") {
    current = (state.clearedDungeons || []).includes(cond.spotId) ? 1 : 0;
  } else if (cond.type === "region_dungeon_clear") {
    const region = getRegionById(cond.regionId || quest.regionId);
    const cleared = state.clearedDungeons || [];
    current = (region?.spots || []).filter(
      (s) => s.type !== "field" && cleared.includes(s.id)
    ).length;
  } else if (cond.type === "mastery_rank") {
    current = Math.max(
      0,
      getMasteryRank(state, null, cond.masteryId),
      ...(state.party || []).map((c) => getMasteryRank(state, c, cond.masteryId))
    );
  } else if (cond.type === "party_level") {
    current = Math.max(1, ...(state.party || []).map((c) => c.level || 1));
  }

  return {
    current: completed ? target : Math.min(current, target),
    target,
    completed,
    locked,
    requiredTownRank: reqRank,
    claimable: !completed && !locked && current >= target
  };
}

/**
 * ネームド仲間データからパーティメンバーオブジェクトを生成する
 * @param {object} compDef
 * @param {number} targetLevel
 * @returns {object}
 */
function createCompanionMember(compDef, targetLevel, state = null) {
  const job = getJobById(compDef.jobId);
  const levelGrowth = {
    HP: 0,
    MP: 0,
    ATK: 0,
    DEF: 0,
    MATK: 0,
    MDEF: 0,
    SPD: 0,
    TEC: 0,
    LUK: 0
  };

  // 主人公のレベルに合わせてジョブの成長傾向を反映
  const growthSteps = Math.max(0, targetLevel - 1);
  if (growthSteps > 0 && job && job.level_up_growth) {
    for (const [k, v] of Object.entries(job.level_up_growth)) {
      levelGrowth[k] = (levelGrowth[k] || 0) + v * growthSteps;
    }
  }

  const equipment = {
    main_weapon: null,
    sub_weapon: null,
    head: null,
    body: null,
    arms: null,
    legs: null,
    accessory_a: null,
    accessory_b: null,
    crest: null
  };
  for (const [slotId, itemId] of Object.entries(compDef.starterEquipment || {})) {
    equipment[slotId] = buildStarterEquipInstance(itemId);
  }

  const personalMasteries = {};
  for (const [mId, raw] of Object.entries(compDef.masteries || {})) {
    const rank = Math.max(0, Math.floor(Number(raw?.rank) || 0));
    const exp = Math.max(0, Math.floor(Number(raw?.exp) || 0));
    if (isSharedMastery(mId)) {
      if (state) {
        if (!state.sharedMasteries) state.sharedMasteries = {};
        const cur = state.sharedMasteries[mId];
        if (!cur || rank > cur.rank || (rank === cur.rank && exp > cur.exp)) {
          state.sharedMasteries[mId] = { rank, exp };
        }
      }
      continue;
    }
    personalMasteries[mId] = { rank, exp };
  }

  return {
    id: compDef.id,
    name: compDef.name,
    isNamed: true,
    originRegionId: compDef.originRegionId || null,
    raceId: compDef.raceId || null,
    innatePassiveId: compDef.innatePassiveId || null,
    pinnedEquipSlots: {},
    row: compDef.row || "back",
    jobId: compDef.jobId,
    level: targetLevel,
    exp: 0,
    aiStrategy: compDef.aiStrategy || "combo",
    jobLevels: {
      [compDef.jobId]: { level: targetLevel, exp: 0 }
    },
    jobSkillLoadouts: {},
    inheritedSkills: [null, null],
    skillProgress: {},
    masterBoosts: {},
    baseStats: { ...compDef.baseStats },
    levelGrowth,
    masteries: personalMasteries,
    equipment
  };
}

/**
 * ギルド依頼の報酬を受け取る（仲間加入・貴重品・貢献度・ゴールド）
 * @param {object} state
 * @param {string} questId
 * @returns {{ ok: boolean, message: string, joinedCompanion?: object }}
 */
export function claimQuestReward(state, questId) {
  const quest = getQuestById(questId);
  if (!quest) {
    return { ok: false, message: "依頼が見つかりません。" };
  }

  const prog = getQuestProgress(state, quest);
  if (prog.completed) {
    return { ok: false, message: "すでに報告済みの依頼です。" };
  }
  if (prog.locked) {
    return {
      ok: false,
      message: `この依頼は街ランク Lv.${prog.requiredTownRank} で解放されます。`
    };
  }
  if (!prog.claimable) {
    return { ok: false, message: "まだ達成条件を満たしていません。" };
  }

  // 納品系依頼の場合は素材を消費
  if (quest.condition?.type === "material") {
    const matId = quest.condition.materialId;
    state.inventory.materials[matId] = Math.max(
      0,
      (state.inventory.materials?.[matId] || 0) - quest.condition.target
    );
  }

  if (!Array.isArray(state.completedQuests)) {
    state.completedQuests = [];
  }
  state.completedQuests.push(quest.id);

  const rewards = quest.rewards || {};
  if (rewards.gold) {
    state.gold += rewards.gold;
  }
  if (rewards.contribExp) {
    addRegionContrib(state, quest.regionId || state.currentRegionId, rewards.contribExp);
  }
  if (rewards.keyItem) {
    if (!state.inventory) {
      state.inventory = { equipment: [], materials: {}, keyItems: [] };
    }
    if (!state.inventory.keyItems.some((k) => k.id === rewards.keyItem.id)) {
      state.inventory.keyItems.push(rewards.keyItem);
    }
  }

  const bonusNotes = [];
  if (rewards.shardCount > 0 && AFFIXES.length > 0) {
    if (!state.inventory) {
      state.inventory = { equipment: [], materials: {}, affixShards: {}, keyItems: [] };
    }
    if (!state.inventory.affixShards) state.inventory.affixShards = {};
    const af = AFFIXES[Math.floor(Math.random() * AFFIXES.length)];
    state.inventory.affixShards[af.id] =
      (state.inventory.affixShards[af.id] || 0) + rewards.shardCount;
    bonusNotes.push(`💠${af.name}の欠片×${rewards.shardCount}`);
  }
  if (rewards.protectStone > 0) {
    if (!state.inventory) {
      state.inventory = { equipment: [], materials: {}, affixShards: {}, keyItems: [] };
    }
    if (!state.inventory.materials) state.inventory.materials = {};
    state.inventory.materials.mat_protect_stone =
      (state.inventory.materials.mat_protect_stone || 0) + rewards.protectStone;
    bonusNotes.push(`🛡星護の保護石×${rewards.protectStone}`);
  }

  let joinedCompanion = null;
  let joinedPlacement = "party";
  if (rewards.companionId) {
    const alreadyOwned = getAllMembers(state).some((m) => m.id === rewards.companionId);
    const compDef = getCompanionById(rewards.companionId);
    if (!alreadyOwned && compDef) {
      const heroLv = state.party[0]?.level || 1;
      const newMember = createCompanionMember(compDef, heroLv, state);
      if (!Array.isArray(state.reserveParty)) {
        state.reserveParty = [];
      }
      if ((state.party?.length || 0) < PARTY_LIMITS.maxActiveParty) {
        state.party.push(newMember);
        joinedPlacement = "party";
      } else {
        state.reserveParty.push(newMember);
        joinedPlacement = "reserve";
      }
      joinedCompanion = newMember;
      const destLabel = joinedPlacement === "party" ? "パーティ" : "控えメンバー";
      appendBattleLog(
        state,
        `★ ${compDef.title}『${compDef.name}』が${destLabel}に仲間入りした！（Lv.${heroLv}）`,
        "levelup"
      );
    }
  }

  const extraStr = bonusNotes.length > 0 ? ` / ${bonusNotes.join(" / ")}` : "";
  const summary = `ギルド依頼『${quest.title}』を達成！ +${rewards.gold || 0} G${extraStr}`;
  processPartyActionTags(state, state.party || [], ["adventure:trade"], 1);
  appendBattleLog(state, summary, "win");
  saveState(state);

  return {
    ok: true,
    message: joinedCompanion
      ? `${summary} ／ ${joinedCompanion.name}が${
          joinedPlacement === "party" ? "パーティ" : "控えメンバー"
        }に加わりました！`
      : summary,
    joinedCompanion
  };
}

/**
 * 交易サイクル（通常10戦／羅針盤5戦）情報を返す
 * @param {object} state
 * @returns {{ cycle: number, cycleSize: number, battlesToNext: number }}
 */
function getQuestCycleInfo(state) {
  const cycleSize = isRelicActive(state, "relic_caravan_compass") ? 5 : 10;
  const battles = state?.battleCount || 0;
  const cycle = Math.floor(battles / cycleSize);
  const battlesToNext = cycleSize - (battles % cycleSize);
  return { cycle, cycleSize, battlesToNext };
}

/**
 * 常設・繰り返し貢献依頼の現在進捗を返す
 * @param {object} state
 * @param {object} quest
 * @returns {{ current: number, target: number, claimable: boolean, claimableCount: number, cooldownLocked: boolean, cycle: number, battlesToNext: number }}
 */
export function getRepeatableQuestProgress(state, quest) {
  const cond = quest?.condition || {};
  const target = Math.max(1, cond.target || 1);
  let current = 0;
  if (cond.type === "region_kills") {
    const rId = cond.regionId || quest.regionId;
    current = state.repeatableQuestKills?.[rId] || 0;
  } else if (cond.type === "material") {
    current = state.inventory?.materials?.[cond.materialId] || 0;
  }
  const rawCount = Math.floor(current / target);
  const hasCycleLimit = Boolean(quest?.limitPerTradeCycle > 0);
  const cycleInfo = hasCycleLimit ? getQuestCycleInfo(state) : { cycle: 0, battlesToNext: 0 };
  const cooldownLocked =
    hasCycleLimit && state.repeatableQuestCycleClaims?.[quest.id] === cycleInfo.cycle;
  const claimable = !cooldownLocked && rawCount >= 1;
  const claimableCount = cooldownLocked
    ? 0
    : hasCycleLimit
      ? Math.min(1, rawCount)
      : rawCount;
  return {
    current,
    target,
    claimable,
    claimableCount,
    cooldownLocked,
    cycle: cycleInfo.cycle,
    battlesToNext: cycleInfo.battlesToNext
  };
}

/**
 * 常設・繰り返し貢献依頼の報酬を受け取る（定期納品は交易サイクルごと1回制限）
 * @param {object} state
 * @param {string} questId
 * @returns {{ ok: boolean, message: string, gainedContrib?: number }}
 */
export function claimRepeatableQuestReward(state, questId) {
  const quest = getRepeatableQuestById(questId);
  if (!quest) {
    return { ok: false, message: "常設依頼が見つかりません。" };
  }
  const prog = getRepeatableQuestProgress(state, quest);
  if (prog.cooldownLocked) {
    return {
      ok: false,
      message: `今サイクルは報告済みです（あと ${prog.battlesToNext} 戦で再受注可）。`
    };
  }
  if (!prog.claimable) {
    return { ok: false, message: "まだ報告条件を満たしていません。" };
  }

  const cond = quest.condition || {};
  if (cond.type === "region_kills") {
    const rId = cond.regionId || quest.regionId;
    if (!state.repeatableQuestKills) state.repeatableQuestKills = {};
    state.repeatableQuestKills[rId] = Math.max(0, (state.repeatableQuestKills[rId] || 0) - prog.target);
  } else if (cond.type === "material") {
    if (!state.inventory?.materials) {
      if (!state.inventory) {
        state.inventory = { equipment: [], materials: {}, affixShards: {}, keyItems: [] };
      } else {
        state.inventory.materials = {};
      }
    }
    state.inventory.materials[cond.materialId] = Math.max(
      0,
      (state.inventory.materials[cond.materialId] || 0) - prog.target
    );
  }

  if (quest.limitPerTradeCycle > 0) {
    if (!state.repeatableQuestCycleClaims) state.repeatableQuestCycleClaims = {};
    state.repeatableQuestCycleClaims[quest.id] = prog.cycle;
  }

  const rewards = quest.rewards || {};
  const goldGain = rewards.gold || 0;
  state.gold = (state.gold || 0) + goldGain;
  const gainedContrib = addRegionContrib(
    state,
    quest.regionId || state.currentRegionId,
    rewards.contribExp || 0
  );

  const bonusNotes = [];
  const shardChance = rewards.shardChance ?? 1.0;
  if (rewards.shardCount > 0 && AFFIXES.length > 0 && Math.random() < shardChance) {
    if (!state.inventory) {
      state.inventory = { equipment: [], materials: {}, affixShards: {}, keyItems: [] };
    }
    if (!state.inventory.affixShards) state.inventory.affixShards = {};
    const af = AFFIXES[Math.floor(Math.random() * AFFIXES.length)];
    state.inventory.affixShards[af.id] =
      (state.inventory.affixShards[af.id] || 0) + rewards.shardCount;
    bonusNotes.push(`💠${af.name}の欠片×${rewards.shardCount}`);
  }

  processPartyActionTags(state, state.party || [], ["adventure:trade"], 1);

  const contribText = gainedContrib > 0 ? ` / 貢献度+${gainedContrib}` : "";
  const extraText = bonusNotes.length > 0 ? ` / ${bonusNotes.join(" / ")}` : "";
  const summary = `🔁 ${quest.title} を報告！ +${goldGain} G${contribText}${extraText}`;
  appendBattleLog(state, summary, "win");
  saveState(state);

  return { ok: true, message: summary, gainedContrib };
}
