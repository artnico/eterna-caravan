/**
 * 成長エンジン：行動タグ連動熟練度EXP加算・上位熟練度自動解放・ジョブレベル成長・転職処理
 */

import { MASTERIES, getMasteryById } from "../../data/masteries.js";
import { getJobById } from "../../data/jobs.js";
import { appendBattleLog, saveState } from "../state.js";

/**
 * 熟練度ランクアップに必要な経験値
 * @param {number} rank
 * @returns {number}
 */
export function getRequiredMasteryExp(rank) {
  return Math.floor(45 + Math.pow(rank, 1.55) * 35);
}

/**
 * ジョブレベルアップに必要な経験値
 * @param {number} jobLevel
 * @returns {number}
 */
export function getRequiredJobExp(jobLevel) {
  return Math.floor(120 * Math.pow(jobLevel, 1.65));
}

/**
 * 指定キャラクターで熟練度が解放済みか判定する
 * @param {object} character
 * @param {object} masteryDef
 * @returns {boolean}
 */
export function isMasteryUnlocked(character, masteryDef) {
  if (!masteryDef) return false;
  if (!masteryDef.unlock_conditions) return true;
  if (character.masteries?.[masteryDef.id]?.rank >= 1) return true;

  const reqMasteries = masteryDef.unlock_conditions.masteries || {};
  for (const [reqId, reqRank] of Object.entries(reqMasteries)) {
    const currentRank = character.masteries?.[reqId]?.rank || 0;
    if (currentRank < reqRank) {
      return false;
    }
  }
  return true;
}

/**
 * 条件を満たした未解放の上位・複合熟練度を自動解放する
 * @param {object} state
 * @param {object} character
 * @returns {Array<object>} 今回新たに解放された熟練度定義の配列
 */
export function checkAndUnlockMasteries(state, character) {
  if (!character.masteries) {
    character.masteries = {};
  }
  const newlyUnlocked = [];
  for (const masteryDef of MASTERIES) {
    if (character.masteries[masteryDef.id]?.rank >= 1) continue;
    if (isMasteryUnlocked(character, masteryDef)) {
      character.masteries[masteryDef.id] = { rank: 1, exp: 0 };
      newlyUnlocked.push(masteryDef);
      appendBattleLog(
        state,
        `★ ${character.name} の上位熟練度【${masteryDef.name}】が解放された！（Rank 1）`,
        "levelup"
      );
    }
  }
  return newlyUnlocked;
}

/**
 * 行動タグリストに一致する熟練度すべてに経験値を加算し、ランクアップ・上位派生を判定する
 * @param {object} state
 * @param {object} character
 * @param {Array<string>} tags
 * @param {number} [expGain=5]
 * @param {{ silentGainLog?: boolean }} [options={}]
 * @returns {Array<{ id: string, name: string, exp: number, rank: number, rankedUp: boolean }>}
 */
export function processActionTags(state, character, tags, expGain = 5, options = {}) {
  if (!character || !Array.isArray(tags) || tags.length === 0) return [];
  if (!character.masteries) {
    character.masteries = {};
  }

  const tagSet = new Set(tags);
  const blessingMult =
    state?.exploreBlessing?.remainingBattles > 0 && state.exploreBlessing.effects?.masteryExpMult
      ? state.exploreBlessing.effects.masteryExpMult
      : 1;
  const effectiveExp = Math.max(1, Math.round(expGain * blessingMult));
  const gained = [];

  for (const masteryDef of MASTERIES) {
    const isUnlocked =
      character.masteries[masteryDef.id]?.rank >= 1 || isMasteryUnlocked(character, masteryDef);
    if (!isUnlocked) continue;

    // 初期未登録の解放済み熟練度は自動登録
    if (!character.masteries[masteryDef.id]) {
      character.masteries[masteryDef.id] = { rank: 1, exp: 0 };
    }

    const reqAll = masteryDef.trigger_tags_all || [];
    const reqAny = masteryDef.trigger_tags_any || [];

    const matchAll = reqAll.every((t) => tagSet.has(t));
    const matchAny = reqAny.length === 0 || reqAny.some((t) => tagSet.has(t));

    if (!matchAll || !matchAny) continue;

    const entry = character.masteries[masteryDef.id];
    entry.exp += effectiveExp;

    let rankedUp = false;
    while (entry.exp >= getRequiredMasteryExp(entry.rank)) {
      entry.exp -= getRequiredMasteryExp(entry.rank);
      entry.rank += 1;
      rankedUp = true;

      const bonusSummary = Object.entries(masteryDef.stat_per_rank || {})
        .map(([k, v]) => `${k}+${v}`)
        .join(", ");

      appendBattleLog(
        state,
        `★ ${character.name} の【${masteryDef.name}】が Rank ${entry.rank} に上がった！（${
          bonusSummary || (masteryDef.passive_bonus_per_rank ? "パッシブ効果強化" : "熟練度上昇")
        }）`,
        "levelup"
      );
    }

    gained.push({
      id: masteryDef.id,
      name: masteryDef.name,
      exp: effectiveExp,
      rank: entry.rank,
      rankedUp
    });

    if (rankedUp) {
      checkAndUnlockMasteries(state, character);
    }
  }

  if (
    gained.length > 0 &&
    state?.settings?.showMasteryGainLog !== false &&
    !options?.silentGainLog
  ) {
    const summary = gained.map((g) => `${g.name} +${g.exp}`).join(" / ");
    appendBattleLog(state, `📘 熟練度：${character.name}［${summary}］`, "mastery");
  }

  return gained;
}

/**
 * 現在のジョブ経験値を加算し、ジョブレベルアップを判定する
 * @param {object} state
 * @param {object} character
 * @param {number} expAmount
 */
export function grantJobExp(state, character, expAmount) {
  if (!character.jobLevels) {
    character.jobLevels = {};
  }
  const jobId = character.jobId;
  if (!character.jobLevels[jobId]) {
    character.jobLevels[jobId] = { level: 1, exp: 0 };
  }
  const progress = character.jobLevels[jobId];
  progress.exp += expAmount;

  const jobDef = getJobById(jobId);
  while (progress.exp >= getRequiredJobExp(progress.level)) {
    progress.exp -= getRequiredJobExp(progress.level);
    progress.level += 1;
    appendBattleLog(
      state,
      `✦ ${character.name} のジョブ【${jobDef ? jobDef.name : jobId}】が Lv.${progress.level} になった！`,
      "levelup"
    );
  }
}

/**
 * ジョブの解放可否と各条件の達成状況を返す
 * @param {object} character
 * @param {object} jobDef
 * @returns {{ unlocked: boolean, requirements: Array<{ label: string, current: number, target: number, met: boolean }> }}
 */
export function getJobUnlockStatus(character, jobDef) {
  if (!jobDef || !jobDef.unlock_conditions) {
    return { unlocked: true, requirements: [] };
  }

  const requirements = [];
  const condJobs = jobDef.unlock_conditions.jobs || {};
  for (const [reqJobId, reqLv] of Object.entries(condJobs)) {
    const reqJob = getJobById(reqJobId);
    const curLv = character.jobLevels?.[reqJobId]?.level || 0;
    requirements.push({
      label: `${reqJob ? reqJob.name : reqJobId} Lv.${reqLv}`,
      current: curLv,
      target: reqLv,
      met: curLv >= reqLv
    });
  }

  const condMasteries = jobDef.unlock_conditions.masteries || {};
  for (const [reqMasteryId, reqRank] of Object.entries(condMasteries)) {
    const reqMastery = getMasteryById(reqMasteryId);
    const curRank = character.masteries?.[reqMasteryId]?.rank || 0;
    requirements.push({
      label: `熟練度【${reqMastery ? reqMastery.name : reqMasteryId}】Rank ${reqRank}`,
      current: curRank,
      target: reqRank,
      met: curRank >= reqRank
    });
  }

  const unlocked = requirements.every((r) => r.met);
  return { unlocked, requirements };
}

/**
 * キャラクターを別のジョブへ転職させる（非対応のメイン武器は自動でインベントリに戻す）
 * @param {object} state
 * @param {object} character
 * @param {string} newJobId
 * @returns {{ ok: boolean, message: string }}
 */
export function changeCharacterJob(state, character, newJobId) {
  const newJob = getJobById(newJobId);
  if (!newJob) {
    return { ok: false, message: "指定されたジョブが見つかりません。" };
  }
  if (character.jobId === newJobId) {
    return { ok: false, message: "すでにそのジョブに就いています。" };
  }

  const status = getJobUnlockStatus(character, newJob);
  if (!status.unlocked) {
    return { ok: false, message: "転職条件をまだ満たしていません。" };
  }

  character.jobId = newJobId;
  if (!character.jobLevels) {
    character.jobLevels = {};
  }
  if (!character.jobLevels[newJobId]) {
    character.jobLevels[newJobId] = { level: 1, exp: 0 };
  }

  // 新ジョブが装備できないメイン武器は外してインベントリへ退避（ロストなし）
  const mainWeapon = character.equipment?.main_weapon;
  let unequippedWeaponName = null;
  if (mainWeapon && mainWeapon.weapon_type) {
    const allowed = newJob.equip_weapons || [];
    if (!allowed.includes(mainWeapon.weapon_type)) {
      character.equipment.main_weapon = null;
      if (!state.inventory) {
        state.inventory = { equipment: [], materials: {}, keyItems: [] };
      }
      state.inventory.equipment.push(mainWeapon);
      unequippedWeaponName = mainWeapon.name;
    }
  }

  const msg = unequippedWeaponName
    ? `${character.name} は【${newJob.name}】へ転職した！（${unequippedWeaponName} を所持品へ戻しました）`
    : `${character.name} は【${newJob.name}】へ転職した！`;

  appendBattleLog(state, msg, "system");
  saveState(state);

  return { ok: true, message: msg };
}
