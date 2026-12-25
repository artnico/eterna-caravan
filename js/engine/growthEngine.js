/**
 * 成長エンジン：行動タグ連動熟練度EXP加算・上位熟練度自動解放・ジョブレベル成長・転職処理
 */

import { MASTERIES, getMasteryById } from "../../data/masteries.js";
import {
  JOBS,
  getJobById,
  getJobLearnedSkillIds,
  getJobMasterLevel,
  getJobMasterBp,
  getJobMasterBoostById,
  getJobTierExpMult
} from "../../data/jobs.js";
import { SKILL_GROWTH_CONFIG, getSkillById } from "../../data/skills.js";
import { isSubWeaponCompatibleWithMain } from "../../data/items.js";
import {
  appendBattleLog,
  getCharacterJobSkillLoadout,
  getCharacterInheritedSkills,
  getCharacterInheritSlotCount,
  getCharacterInheritedGrowthScale,
  getCharacterJobExpMult,
  getCharacterSkillExpBonusPct,
  getCharacterMasteryExpBonusPct,
  getCharacterMasterBoostRank,
  getCharacterBpSummary,
  getAchievementBonuses,
  saveState
} from "../state.js";

/**
 * 熟練度ランクアップに必要な経験値
 * @param {number} rank
 * @returns {number}
 */
export function getRequiredMasteryExp(rank, masteryDef = null) {
  const mult = masteryDef?.exp_curve_mult || 1.0;
  return Math.floor((20 + Math.pow(rank, 1.55) * 18) * mult);
}

/**
 * ジョブレベルアップに必要な経験値（Tier別倍率を適用）
 * @param {number} jobLevel
 * @param {number} [tier=1]
 * @returns {number}
 */
export function getRequiredJobExp(jobLevel, tier = 1) {
  return Math.floor(120 * Math.pow(jobLevel, 1.65) * getJobTierExpMult(tier));
}

/**
 * スキルレベルアップに必要な熟練EXP
 * @param {number} level
 * @returns {number}
 */
export function getRequiredSkillExp(level) {
  return Math.floor(40 + Math.pow(level, 1.85) * 45);
}

/**
 * 戦闘での使い込み・装備勝利によりスキルEXPを加算し、レベルアップを判定する（ユニークスキルは成長不可）
 * @param {object} state
 * @param {object} character
 * @param {string} skillId
 * @param {number} [expGain=1]
 * @param {"job"|"inherited"|"unique"} [source="job"]
 */
export function grantSkillExp(state, character, skillId, expGain = 1, source = "job") {
  if (!character || !skillId || source === "unique") return;
  if (skillId === "skill_basic_attack" || skillId === "skill_defend") return;
  const skillDef = getSkillById(skillId);
  if (!skillDef) return;

  if (!character.skillProgress) {
    character.skillProgress = {};
  }
  if (!character.skillProgress[skillId]) {
    character.skillProgress[skillId] = { level: 1, exp: 0 };
  }
  const entry = character.skillProgress[skillId];
  if (entry.level >= SKILL_GROWTH_CONFIG.maxLevel) return;

  const bonusPct = getCharacterSkillExpBonusPct(character);
  const guaranteedBonus = Math.floor(bonusPct / 100);
  const extraRoll = Math.random() * 100 < bonusPct % 100 ? 1 : 0;
  entry.exp += Math.max(1, expGain) + guaranteedBonus + extraRoll;
  while (
    entry.level < SKILL_GROWTH_CONFIG.maxLevel &&
    entry.exp >= getRequiredSkillExp(entry.level)
  ) {
    entry.exp -= getRequiredSkillExp(entry.level);
    entry.level += 1;
    appendBattleLog(
      state,
      `★ ${character.name} のスキル【${skillDef.name}】が Lv.${entry.level} に成長した！`,
      "levelup"
    );
  }
  if (entry.level >= SKILL_GROWTH_CONFIG.maxLevel) {
    entry.exp = 0;
  }
}

/**
 * 他ジョブで継承条件（ジョブLv.5以上）を満たした習得済みスキル一覧を返す
 * @param {object} character
 * @returns {Array<{ skillId: string, skill: object, jobId: string, jobName: string, jobLevel: number }>}
 */
export function getInheritableSkills(character) {
  if (!character) return [];
  const minLv = SKILL_GROWTH_CONFIG.inheritMinJobLevel || 5;
  const bestBySkill = new Map();

  for (const job of JOBS) {
    if (job.id === character.jobId) continue;
    const jLv = character.jobLevels?.[job.id]?.level || 0;
    if (jLv < minLv) continue;
    for (const skillId of getJobLearnedSkillIds(job, jLv)) {
      const skill = getSkillById(skillId);
      if (!skill) continue;
      const prev = bestBySkill.get(skillId);
      if (!prev || jLv > prev.jobLevel) {
        bestBySkill.set(skillId, {
          skillId,
          skill,
          jobId: job.id,
          jobName: job.name,
          jobLevel: jLv
        });
      }
    }
  }
  return Array.from(bestBySkill.values());
}

/**
 * 現在ジョブの指定スロット（0〜3）へ習得済みスキルをセットする（同一スキルがあれば入れ替え）
 * @param {object} state
 * @param {object} character
 * @param {number} slotIndex
 * @param {string} skillId
 * @returns {{ ok: boolean, message: string }}
 */
export function setJobSkillSlot(state, character, slotIndex, skillId) {
  if (!character || slotIndex < 0 || slotIndex > 3) {
    return { ok: false, message: "スキル枠の指定が不正です。" };
  }
  const job = getJobById(character.jobId);
  const jobLv = character.jobLevels?.[character.jobId]?.level || 1;
  const learned = getJobLearnedSkillIds(job, jobLv);
  if (!learned.includes(skillId)) {
    return { ok: false, message: "まだ習得していないスキルです。" };
  }
  const skill = getSkillById(skillId);
  if (!skill) {
    return { ok: false, message: "スキルデータが見つかりません。" };
  }

  if (!character.jobSkillLoadouts) {
    character.jobSkillLoadouts = {};
  }
  const loadout = [...getCharacterJobSkillLoadout(character, character.jobId)];
  const existingIdx = loadout.indexOf(skillId);
  if (existingIdx !== -1 && existingIdx !== slotIndex) {
    loadout[existingIdx] = loadout[slotIndex];
  }
  loadout[slotIndex] = skillId;
  character.jobSkillLoadouts[character.jobId] = loadout;

  // 現在ジョブのスキルと重複した継承枠があれば整理
  const inherited = [...getCharacterInheritedSkills(character)];
  character.inheritedSkills = inherited.map((id) => (loadout.includes(id) ? null : id));

  saveState(state);
  return {
    ok: true,
    message: `${character.name} のジョブ枠${slotIndex + 1}に【${skill.name}】をセットしました。`
  };
}

/**
 * 継承スキル枠（0〜1）へ他職の習得済みスキルをセット（またはnullで解除）する
 * @param {object} state
 * @param {object} character
 * @param {number} slotIndex
 * @param {string|null} skillId
 * @returns {{ ok: boolean, message: string }}
 */
export function setInheritedSkillSlot(state, character, slotIndex, skillId) {
  const slotCount = getCharacterInheritSlotCount(character);
  if (!character || slotIndex < 0 || slotIndex >= slotCount) {
    return { ok: false, message: "継承スキル枠の指定が不正です。" };
  }
  const slots = [...getCharacterInheritedSkills(character)];
  if (!skillId) {
    slots[slotIndex] = null;
    character.inheritedSkills = slots;
    saveState(state);
    return {
      ok: true,
      message: `${character.name} の継承枠${slotIndex + 1}を外しました。`
    };
  }

  const currentLoadout = getCharacterJobSkillLoadout(character, character.jobId);
  if (currentLoadout.includes(skillId)) {
    return { ok: false, message: "現在のジョブ枠にセット中のスキルは継承できません。" };
  }
  const inheritable = getInheritableSkills(character);
  const found = inheritable.find((e) => e.skillId === skillId);
  if (!found) {
    return { ok: false, message: "まだ継承条件（他職JLv.5以上）を満たしていません。" };
  }

  const dupIdx = slots.findIndex((id, idx) => idx !== slotIndex && id === skillId);
  if (dupIdx !== -1) {
    slots[dupIdx] = slots[slotIndex] || null;
  }
  slots[slotIndex] = skillId;
  character.inheritedSkills = slots;

  const pct = Math.round(getCharacterInheritedGrowthScale(character) * 100);
  saveState(state);
  return {
    ok: true,
    message: `${character.name} の継承枠${slotIndex + 1}に【${found.skill.name}】をセットしました（成長反映${pct}%）。`
  };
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
 * @param {number} [expGain=1]
 * @param {{ silentGainLog?: boolean }} [options={}]
 * @returns {Array<{ id: string, name: string, exp: number, rank: number, rankedUp: boolean }>}
 */
export function processActionTags(state, character, tags, expGain = 1, options = {}) {
  if (!character || !Array.isArray(tags) || tags.length === 0) return [];
  if (!character.masteries) {
    character.masteries = {};
  }

  const tagSet = new Set(tags);
  const blessingMult =
    state?.exploreBlessing?.remainingBattles > 0 && state.exploreBlessing.effects?.masteryExpMult
      ? state.exploreBlessing.effects.masteryExpMult
      : 1;
  const masteryBonusPct =
    getCharacterMasteryExpBonusPct(character) + (getAchievementBonuses(state).masteryExpBonusPct || 0);
  const masteryExtra =
    Math.floor(masteryBonusPct / 100) + (Math.random() * 100 < masteryBonusPct % 100 ? 1 : 0);
  const effectiveExp = Math.max(1, Math.round(expGain * blessingMult)) + masteryExtra;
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
    while (entry.exp >= getRequiredMasteryExp(entry.rank, masteryDef)) {
      entry.exp -= getRequiredMasteryExp(entry.rank, masteryDef);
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
 * 指定した熟練度IDへ直接EXPを加算し、ランクアップ・上位派生を判定する（師弟イベント等で利用）
 * @param {object} state
 * @param {object} character
 * @param {string} masteryId
 * @param {number} [expGain=1]
 * @param {{ silentGainLog?: boolean }} [options={}]
 * @returns {{ id: string, name: string, exp: number, rank: number, rankedUp: boolean } | null}
 */
export function grantMasteryExpById(state, character, masteryId, expGain = 1, options = {}) {
  if (!character || !masteryId) return null;
  const masteryDef = getMasteryById(masteryId);
  if (!masteryDef) return null;
  if (!character.masteries) {
    character.masteries = {};
  }

  const isUnlocked =
    character.masteries[masteryDef.id]?.rank >= 1 || isMasteryUnlocked(character, masteryDef);
  if (!isUnlocked) return null;

  if (!character.masteries[masteryDef.id]) {
    character.masteries[masteryDef.id] = { rank: 1, exp: 0 };
  }

  const blessingMult =
    state?.exploreBlessing?.remainingBattles > 0 && state.exploreBlessing.effects?.masteryExpMult
      ? state.exploreBlessing.effects.masteryExpMult
      : 1;
  const masteryBonusPct =
    getCharacterMasteryExpBonusPct(character) + (getAchievementBonuses(state).masteryExpBonusPct || 0);
  const masteryExtra =
    Math.floor(masteryBonusPct / 100) + (Math.random() * 100 < masteryBonusPct % 100 ? 1 : 0);
  const effectiveExp = Math.max(1, Math.round(expGain * blessingMult)) + masteryExtra;

  const entry = character.masteries[masteryDef.id];
  entry.exp += effectiveExp;

  let rankedUp = false;
  while (entry.exp >= getRequiredMasteryExp(entry.rank, masteryDef)) {
    entry.exp -= getRequiredMasteryExp(entry.rank, masteryDef);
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

  const result = {
    id: masteryDef.id,
    name: masteryDef.name,
    exp: effectiveExp,
    rank: entry.rank,
    rankedUp
  };

  if (rankedUp) {
    checkAndUnlockMasteries(state, character);
  }

  if (state?.settings?.showMasteryGainLog !== false && !options?.silentGainLog) {
    appendBattleLog(
      state,
      `📘 熟練度：${character.name}［${result.name} +${result.exp}］`,
      "mastery"
    );
  }

  return result;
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
  const achJobExpPct = getAchievementBonuses(state).jobExpPct || 0;
  const boostedExp = Math.max(
    1,
    Math.round(expAmount * (getCharacterJobExpMult(character) + achJobExpPct / 100))
  );
  progress.exp += boostedExp;

  const jobDef = getJobById(jobId);
  const jobTier = jobDef?.tier || 1;
  const masterLv = jobDef ? getJobMasterLevel(jobTier) : 20;
  const masterBp = jobDef ? getJobMasterBp(jobTier) : 1;
  while (progress.exp >= getRequiredJobExp(progress.level, jobTier)) {
    progress.exp -= getRequiredJobExp(progress.level, jobTier);
    progress.level += 1;
    appendBattleLog(
      state,
      `✦ ${character.name} のジョブ【${jobDef ? jobDef.name : jobId}】が JLv.${progress.level} になった！`,
      "job-levelup"
    );
    if (jobDef && progress.level === masterLv) {
      appendBattleLog(
        state,
        `👑【ジョブMASTER達成！】${character.name} は【${jobDef.name}】を極めた！（永続：${jobDef.master_bonus?.summary || "能力強化"} ／ +${masterBp} BP獲得！）`,
        "special"
      );
    }
    for (const entry of jobDef?.learnable_skills || []) {
      if (entry.level === progress.level) {
        const learnedSkill = getSkillById(entry.skillId);
        if (learnedSkill) {
          appendBattleLog(
            state,
            `★ ${character.name} は新スキル【${learnedSkill.name}】を習得した！（JLv.${progress.level}）`,
            "job-levelup"
          );
        }
      }
    }
  }
}

/**
 * キャラ別マスターブーストポイント（BP）を1ランク振る／戻す（振り直し無料）
 * @param {object} state
 * @param {object} character
 * @param {string} boostId
 * @param {number} [delta=1]
 * @returns {{ ok: boolean, message: string }}
 */
export function investMasterBoost(state, character, boostId, delta = 1) {
  const def = getJobMasterBoostById(boostId);
  if (!character || !def) {
    return { ok: false, message: "ブースト項目が見つかりません。" };
  }
  if (!character.masterBoosts) {
    character.masterBoosts = {};
  }
  const curRank = getCharacterMasterBoostRank(character, boostId);
  const bpInfo = getCharacterBpSummary(character);
  const cost = def.costPerRank || 1;

  if (delta > 0) {
    if (curRank >= def.maxRank) {
      return { ok: false, message: `【${def.name}】はすでに最大ランクです。` };
    }
    if (bpInfo.availableBp < cost) {
      return { ok: false, message: `BPが不足しています（必要 ${cost} BP / 残り ${bpInfo.availableBp} BP）。` };
    }
    character.masterBoosts[boostId] = curRank + 1;
    saveState(state);
    return {
      ok: true,
      message: `${character.name} の【${def.name}】を Rank ${curRank + 1} に上げました（-${cost} BP）。`
    };
  }

  if (curRank <= 0) {
    return { ok: false, message: `【${def.name}】は未投資です。` };
  }
  character.masterBoosts[boostId] = curRank - 1;
  if (boostId === "boost_inherit_slot" && Array.isArray(character.inheritedSkills)) {
    character.inheritedSkills = character.inheritedSkills.slice(0, 2);
  }
  saveState(state);
  return {
    ok: true,
    message: `${character.name} の【${def.name}】を Rank ${curRank - 1} に戻しました（+${cost} BP返却）。`
  };
}

/**
 * キャラのBP振り分けをすべて無料でリセットする
 * @param {object} state
 * @param {object} character
 * @returns {{ ok: boolean, message: string }}
 */
export function resetMasterBoosts(state, character) {
  if (!character) return { ok: false, message: "キャラクターが見つかりません。" };
  character.masterBoosts = {};
  if (Array.isArray(character.inheritedSkills) && character.inheritedSkills.length > 2) {
    character.inheritedSkills = character.inheritedSkills.slice(0, 2);
  }
  saveState(state);
  return {
    ok: true,
    message: `${character.name} のBP振り分けをすべてリセットしました（全BP返却）。`
  };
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
      label: `${reqJob ? reqJob.name : reqJobId} JLv.${reqLv}`,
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
  const newLoadout = getCharacterJobSkillLoadout(character, newJobId);
  const prevInherited = getCharacterInheritedSkills(character);
  character.inheritedSkills = prevInherited.map((id) =>
    id && newLoadout.includes(id) ? null : id
  );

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
      if (
        character.equipment.sub_weapon &&
        !isSubWeaponCompatibleWithMain(null, character.equipment.sub_weapon)
      ) {
        state.inventory.equipment.push(character.equipment.sub_weapon);
        character.equipment.sub_weapon = null;
      }
    }
  }

  const msg = unequippedWeaponName
    ? `${character.name} は【${newJob.name}】へ転職した！（${unequippedWeaponName} を所持品へ戻しました）`
    : `${character.name} は【${newJob.name}】へ転職した！`;

  appendBattleLog(state, msg, "system");
  saveState(state);

  return { ok: true, message: msg };
}
