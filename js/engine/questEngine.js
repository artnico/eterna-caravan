/**
 * ギルド依頼・地域貢献度（街ランク）・仲間加入エンジン
 */

import { getQuestById, getCompanionById, getRegionById } from "../../data/regions.js";
import { getJobById } from "../../data/jobs.js";
import { appendBattleLog, buildStarterEquipInstance, saveState } from "../state.js";
import { processActionTags } from "./growthEngine.js";

/**
 * 街ランクアップに必要な地域貢献度EXP
 * @param {number} rank
 * @returns {number}
 */
export function getRequiredContribExp(rank) {
  return 50 * rank;
}

/**
 * 指定リージョンの地域貢献度を加算し、街ランク（最大Lv.5）の上昇を判定する
 * @param {object} state
 * @param {string} regionId
 * @param {number} expAmount
 */
export function addRegionContrib(state, regionId, expAmount) {
  if (!state.regionContrib) {
    state.regionContrib = {};
  }
  if (!state.regionContrib[regionId]) {
    state.regionContrib[regionId] = { rank: 1, exp: 0 };
  }

  const contrib = state.regionContrib[regionId];
  if (contrib.rank >= 5) return;

  contrib.exp += expAmount;
  const region = getRegionById(regionId);
  while (contrib.rank < 5 && contrib.exp >= getRequiredContribExp(contrib.rank)) {
    contrib.exp -= getRequiredContribExp(contrib.rank);
    contrib.rank += 1;
    appendBattleLog(
      state,
      `⚑ 【${region ? region.town_name : regionId}】の街ランクが Lv.${contrib.rank} に上がった！`,
      "levelup"
    );
  }
}

/**
 * ギルド依頼の現在進捗を返す
 * @param {object} state
 * @param {object} quest
 * @returns {{ current: number, target: number, completed: boolean, claimable: boolean }}
 */
export function getQuestProgress(state, quest) {
  const completed = (state.completedQuests || []).includes(quest.id);
  const cond = quest.condition || {};
  let current = 0;
  const target = cond.target || 1;

  if (cond.type === "total_kills") {
    current = state.totalKills || 0;
  } else if (cond.type === "material") {
    current = state.inventory?.materials?.[cond.materialId] || 0;
  }

  return {
    current: completed ? target : Math.min(current, target),
    target,
    completed,
    claimable: !completed && current >= target
  };
}

/**
 * ネームド仲間データからパーティメンバーオブジェクトを生成する
 * @param {object} compDef
 * @param {number} targetLevel
 * @returns {object}
 */
function createCompanionMember(compDef, targetLevel) {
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

  return {
    id: compDef.id,
    name: compDef.name,
    row: compDef.row || "back",
    jobId: compDef.jobId,
    level: targetLevel,
    exp: 0,
    aiStrategy: compDef.aiStrategy || "combo",
    jobLevels: {
      [compDef.jobId]: { level: targetLevel, exp: 0 }
    },
    baseStats: { ...compDef.baseStats },
    levelGrowth,
    masteries: JSON.parse(JSON.stringify(compDef.masteries || {})),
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

  let joinedCompanion = null;
  if (rewards.companionId) {
    const alreadyInParty = state.party.some((m) => m.id === rewards.companionId);
    const compDef = getCompanionById(rewards.companionId);
    if (!alreadyInParty && compDef) {
      const heroLv = state.party[0]?.level || 1;
      const newMember = createCompanionMember(compDef, heroLv);
      state.party.push(newMember);
      joinedCompanion = newMember;
      appendBattleLog(
        state,
        `★ ${compDef.title}『${compDef.name}』がパーティに仲間入りした！（Lv.${heroLv}）`,
        "levelup"
      );
    }
  }

  const summary = `ギルド依頼『${quest.title}』を達成！ +${rewards.gold || 0} G`;
  for (const char of state.party) {
    processActionTags(state, char, ["adventure:trade"], 1);
  }
  appendBattleLog(state, summary, "win");
  saveState(state);

  return {
    ok: true,
    message: joinedCompanion
      ? `${summary} ／ ${joinedCompanion.name}が仲間になりました！`
      : summary,
    joinedCompanion
  };
}
