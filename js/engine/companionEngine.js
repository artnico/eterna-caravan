/**
 * 仲間スカウト・控えメンバー編成・戦闘回数連動の遠征（ディスパッチ）エンジン
 */

import { REGIONS, getRegionById, getSpotById } from "../../data/regions.js";
import { getJobById } from "../../data/jobs.js";
import { getRaceById, pickRandomRace } from "../../data/races.js";
import { AFFIXES, RARITY_META, getMaterialById } from "../../data/items.js";
import {
  PARTY_LIMITS,
  MAX_PRESETS_PER_CHAR,
  SCOUT_JOB_STARTERS,
  SCOUT_TRAIT_PASSIVES,
  EXPEDITION_COURSES,
  getScoutOriginProfile,
  getExpeditionCourseById,
  getNamedEnhanceEpisode,
  pickRandomScoutTrait
} from "../../data/companions.js";
import {
  appendBattleLog,
  buildStarterEquipInstance,
  calculateCharacterStats,
  findMemberById,
  getAllMembers,
  getCharacterJobSkillLoadout,
  getCharacterInheritedSkills,
  getRequiredExp,
  getCaravanBonuses,
  isMemberOnExpedition,
  isTavernUnlocked,
  saveState,
  recordItemDiscovered,
  recordMaterialDiscovered,
  recordStatIncrement
} from "../state.js";
import {
  getMasteryRank,
  isSharedMastery,
  getPartyMasteryPassiveTotal
} from "../../data/masteries.js";
import {
  grantJobExp,
  processActionTags,
  processPartyActionTags,
  getJobUnlockStatus,
  changeCharacterJob
} from "./growthEngine.js";
import { isSubWeaponCompatibleWithMain } from "../../data/items.js";
import { rollEquipmentDrop } from "./lootEngine.js";
import { addRegionContrib } from "./questEngine.js";

/**
 * 現在の国のオリジナル仲間スカウト費用（G）を返す
 * @param {string} regionId
 * @returns {number}
 */
export function getScoutCost(regionId) {
  return getScoutOriginProfile(regionId).hireCost || 300;
}

/**
 * 滞在国の名前プールから既存メンバーと重複しにくいランダム名を選ぶ
 * @param {string} regionId
 * @param {object|null} [state=null]
 * @returns {string}
 */
export function pickRandomScoutName(regionId, state = null) {
  const profile = getScoutOriginProfile(regionId);
  const pool = profile.namePool || ["ルカ", "ミア", "テオ", "ノア"];
  const usedNames = new Set(getAllMembers(state).map((m) => m.name));
  const candidates = pool.filter((n) => !usedNames.has(n));
  const source = candidates.length > 0 ? candidates : pool;
  return source[Math.floor(Math.random() * source.length)];
}

/**
 * 滞在国の酒場でオリジナル仲間をスカウトする（ガチャなし・名前＆初期ジョブ指定可）
 * @param {object} state
 * @param {{ regionId?: string, name?: string, jobId?: string }} options
 * @returns {{ ok: boolean, message: string, member?: object, placement?: "party"|"reserve" }}
 */
export function scoutOriginalCompanion(state, options = {}) {
  if (!isTavernUnlocked(state)) {
    return {
      ok: false,
      message: "酒場スカウトは『砂塵の皇国ザハール』へ到達すると解放されます。"
    };
  }
  const regionId = options.regionId || state.currentRegionId || "arcadia";
  const profile = getScoutOriginProfile(regionId);
  const maxTotal = PARTY_LIMITS.maxActiveParty + PARTY_LIMITS.maxReserveParty;
  const totalCount = getAllMembers(state).length;

  if (totalCount >= maxTotal) {
    return {
      ok: false,
      message: `仲間枠がいっぱいです（最大 ${maxTotal} 人：一軍${PARTY_LIMITS.maxActiveParty}＋控え${PARTY_LIMITS.maxReserveParty}）。`
    };
  }

  const jobId = options.jobId || "warrior";
  const starter = SCOUT_JOB_STARTERS[jobId];
  const job = getJobById(jobId);
  if (!starter || !job) {
    return { ok: false, message: "選択した初期ジョブが見つかりません。" };
  }

  const cost = profile.hireCost || 300;
  if ((state.gold || 0) < cost) {
    return {
      ok: false,
      message: `ゴールドが不足しています（雇用費 ${cost.toLocaleString()} G）。`
    };
  }

  const trimmed = String(options.name || "").trim().slice(0, 10);
  const charName = trimmed || pickRandomScoutName(regionId, state);

  state.gold -= cost;

  const heroLv = state.party?.[0]?.level || 1;
  const targetLevel = Math.max(1, Math.ceil(heroLv * 0.75));
  const growthSteps = Math.max(0, targetLevel - 1);

  const baseStats = { ...starter.baseStats };
  for (const [k, v] of Object.entries(profile.statBonus || {})) {
    baseStats[k] = (baseStats[k] || 0) + v;
  }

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
  if (growthSteps > 0 && job.level_up_growth) {
    for (const [k, v] of Object.entries(job.level_up_growth)) {
      levelGrowth[k] = (levelGrowth[k] || 0) + v * growthSteps;
    }
  }

  const masteries = {};
  for (const [mId, rank] of Object.entries(starter.starterMasteries || {})) {
    if (isSharedMastery(mId)) continue;
    masteries[mId] = { rank, exp: 0 };
  }
  for (const [mId, rank] of Object.entries(profile.masteries || {})) {
    if (isSharedMastery(mId)) {
      if (state) {
        if (!state.sharedMasteries) state.sharedMasteries = {};
        const curShared = state.sharedMasteries[mId];
        if (!curShared || rank > curShared.rank) {
          state.sharedMasteries[mId] = { rank, exp: 0 };
        }
      }
      continue;
    }
    const cur = masteries[mId]?.rank || 0;
    masteries[mId] = { rank: Math.max(cur, rank), exp: 0 };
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
  for (const [slotId, itemId] of Object.entries(starter.starterEquipment || {})) {
    equipment[slotId] = buildStarterEquipInstance(itemId);
  }

  const chosenTrait =
    !options.traitId || options.traitId === "random"
      ? pickRandomScoutTrait()
      : SCOUT_TRAIT_PASSIVES.find((t) => t.id === options.traitId) || pickRandomScoutTrait();
  const chosenRace =
    !options.raceId || options.raceId === "random"
      ? pickRandomRace()
      : getRaceById(options.raceId) || pickRandomRace();

  const newMember = {
    id: `scout_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name: charName,
    isNamed: false,
    originRegionId: regionId,
    raceId: chosenRace.id,
    innatePassiveId: chosenTrait.id,
    pinnedEquipSlots: {},
    row: starter.row || "front",
    jobId,
    level: targetLevel,
    exp: 0,
    aiStrategy: starter.aiStrategy || "combo",
    jobLevels: {
      [jobId]: { level: targetLevel, exp: 0 }
    },
    jobSkillLoadouts: {},
    inheritedSkills: [null, null],
    skillProgress: {},
    masterBoosts: {},
    baseStats,
    levelGrowth,
    masteries,
    equipment
  };

  if (!Array.isArray(state.reserveParty)) {
    state.reserveParty = [];
  }

  let placement = "reserve";
  if ((state.party?.length || 0) < PARTY_LIMITS.maxActiveParty) {
    state.party.push(newMember);
    placement = "party";
  } else {
    state.reserveParty.push(newMember);
  }

  processPartyActionTags(state, state.party || [], ["adventure:trade"], 1);

  const placeLabel = placement === "party" ? "一軍パーティ" : "控えメンバー";
  const msg = `🍻 ${profile.label}の【${job.name}】『${charName}』（Lv.${targetLevel} / 種族：${chosenRace.icon}${chosenRace.name} / 素質：${chosenTrait.name}）を勧誘し、${placeLabel}へ加えた！`;
  appendBattleLog(state, msg, "levelup");
  saveState(state);

  return { ok: true, message: msg, member: newMember, placement };
}

/**
 * 一軍メンバーを控えへ移動する（主人公アレン・一軍1人以下の場合は不可）
 * @param {object} state
 * @param {string} charId
 * @returns {{ ok: boolean, message: string }}
 */
export function moveMemberToReserve(state, charId) {
  if (charId === "hero_allen") {
    return { ok: false, message: "旅団リーダー（アレン）は一軍から外せません。" };
  }
  const found = findMemberById(state, charId);
  if (!found || found.location !== "party") {
    return { ok: false, message: "一軍に該当メンバーが見つかりません。" };
  }
  if ((state.party?.length || 0) <= 1) {
    return { ok: false, message: "一軍は最低1人必要です。" };
  }
  if (!Array.isArray(state.reserveParty)) {
    state.reserveParty = [];
  }
  if (state.reserveParty.length >= PARTY_LIMITS.maxReserveParty) {
    return {
      ok: false,
      message: `控え枠がいっぱいです（最大 ${PARTY_LIMITS.maxReserveParty} 人）。`
    };
  }

  const [member] = state.party.splice(found.index, 1);
  state.reserveParty.push(member);
  const msg = `${member.name} を控えメンバーへ移動しました。`;
  appendBattleLog(state, msg, "system");
  saveState(state);
  return { ok: true, message: msg };
}

/**
 * 控えメンバーを一軍へ編成する（一軍満員時は swapWithCharId と入れ替え）
 * @param {object} state
 * @param {string} charId
 * @param {string|null} [swapWithCharId=null]
 * @returns {{ ok: boolean, message: string }}
 */
export function moveMemberToActiveParty(state, charId, swapWithCharId = null) {
  const found = findMemberById(state, charId);
  if (!found || found.location !== "reserve") {
    return { ok: false, message: "控えに該当メンバーが見つかりません。" };
  }
  if (isMemberOnExpedition(state, charId)) {
    return { ok: false, message: "遠征中のメンバーは編成変更できません。" };
  }

  if ((state.party?.length || 0) < PARTY_LIMITS.maxActiveParty) {
    const [member] = state.reserveParty.splice(found.index, 1);
    state.party.push(member);
    const msg = `${member.name} を一軍パーティへ編成しました！`;
    appendBattleLog(state, msg, "system");
    saveState(state);
    return { ok: true, message: msg };
  }

  if (!swapWithCharId) {
    return { ok: false, message: "入れ替える一軍メンバーを選択してください。" };
  }
  if (swapWithCharId === "hero_allen") {
    return { ok: false, message: "旅団リーダー（アレン）は入れ替えできません。" };
  }

  const swapIdx = (state.party || []).findIndex((c) => c.id === swapWithCharId);
  if (swapIdx === -1) {
    return { ok: false, message: "入れ替え対象の一軍メンバーが見つかりません。" };
  }

  const incoming = state.reserveParty[found.index];
  const outgoing = state.party[swapIdx];
  state.party[swapIdx] = incoming;
  state.reserveParty[found.index] = outgoing;

  const msg = `${incoming.name} と ${outgoing.name} を入れ替えました！`;
  appendBattleLog(state, msg, "system");
  saveState(state);
  return { ok: true, message: msg };
}

/**
 * 控えのオリジナル仲間とお別れする（装着中の全装備は所持品へ自動返却）
 * @param {object} state
 * @param {string} charId
 * @returns {{ ok: boolean, message: string, returnedEquipCount?: number }}
 */
export function dismissReserveCompanion(state, charId) {
  const found = findMemberById(state, charId);
  if (!found || found.location !== "reserve") {
    return { ok: false, message: "お別れできるのは控えメンバーのみです。" };
  }
  if (found.char.isNamed) {
    return { ok: false, message: "ストーリーの仲間とはお別れできません。" };
  }
  if (isMemberOnExpedition(state, charId)) {
    return { ok: false, message: "遠征中のメンバーとはお別れできません。" };
  }

  if (!state.inventory) {
    state.inventory = { equipment: [], materials: {}, affixShards: {}, keyItems: [] };
  }
  if (!Array.isArray(state.inventory.equipment)) {
    state.inventory.equipment = [];
  }

  let returnedEquipCount = 0;
  for (const [slotId, item] of Object.entries(found.char.equipment || {})) {
    if (item) {
      state.inventory.equipment.push(item);
      found.char.equipment[slotId] = null;
      returnedEquipCount += 1;
    }
  }

  const [removed] = state.reserveParty.splice(found.index, 1);
  const eqNote = returnedEquipCount > 0 ? `（装備${returnedEquipCount}点を所持品へ返却）` : "";
  const msg = `${removed.name} を見送った${eqNote}。`;
  appendBattleLog(state, msg, "system");
  saveState(state);
  return { ok: true, message: msg, returnedEquipCount };
}

/**
 * 指定リージョンで遠征先に選べる解放済みフィールドスポット一覧を返す
 * @param {object} state
 * @param {string} regionId
 * @returns {Array<object>}
 */
export function getAvailableExpeditionSpots(state, regionId) {
  const region = getRegionById(regionId);
  if (!region) return [];
  const unlocked = new Set(state.unlockedSpots || []);
  return (region.spots || []).filter((spot) => {
    if (!unlocked.has(spot.id)) return false;
    return spot.type === "field" || spot.type === "hidden_field" || spot.type === "checkpoint";
  });
}

/**
 * 遠征に出発できる控えメンバー（待機中）一覧を返す
 * @param {object} state
 * @returns {Array<object>}
 */
export function getIdleReserveMembers(state) {
  return (state.reserveParty || []).filter((char) => !isMemberOnExpedition(state, char.id));
}

/**
 * 新しい遠征（ディスパッチ）を開始する
 * @param {object} state
 * @param {{ regionId: string, spotId: string, courseId: string, memberIds: Array<string> }} options
 * @returns {{ ok: boolean, message: string, expedition?: object }}
 */
/**
 * キャラバン共有熟練度（踏破学・交易術）に応じた遠征補正を算出する
 * @param {object|null|undefined} state
 * @returns {{ timeCutPct: number, rewardBonusPct: number, calcRequiredBattles: (base: number) => number }}
 */
export function getExpeditionMasteryBonuses(state) {
  const caravanBonus = getCaravanBonuses(state);
  const timeCutPct = Math.min(
    30,
    getPartyMasteryPassiveTotal(state, "expedition_time_cut_pct", 15) +
      (caravanBonus.expeditionTimeCutPct || 0)
  );
  const rewardBonusPct = Math.min(
    40,
    getPartyMasteryPassiveTotal(state, "expedition_reward_pct", 20) +
      (caravanBonus.expeditionRewardPct || 0)
  );
  return {
    timeCutPct,
    rewardBonusPct,
    calcRequiredBattles(baseBattles) {
      const base = Math.max(1, Number(baseBattles) || 15);
      return Math.max(5, Math.round(base * (1 - timeCutPct / 100)));
    }
  };
}

export function startExpedition(state, options = {}) {
  if (!isTavernUnlocked(state)) {
    return {
      ok: false,
      message: "遠征ギルドは『砂塵の皇国ザハール』へ到達すると解放されます。"
    };
  }
  if (!Array.isArray(state.expeditions)) {
    state.expeditions = [];
  }
  if (state.expeditions.length >= PARTY_LIMITS.maxExpeditionTeams) {
    return {
      ok: false,
      message: `同時に派遣できる遠征隊は最大 ${PARTY_LIMITS.maxExpeditionTeams} 隊までです。`
    };
  }

  const { regionId, spotId, courseId } = options;
  const memberIds = Array.from(new Set(options.memberIds || []));

  if (!(state.unlockedRegions || []).includes(regionId)) {
    return { ok: false, message: "未到達の国には遠征できません。" };
  }
  const region = getRegionById(regionId);
  const availSpots = getAvailableExpeditionSpots(state, regionId);
  const spot = availSpots.find((s) => s.id === spotId);
  if (!region || !spot) {
    return { ok: false, message: "選択した遠征先は利用できません。" };
  }

  const course = EXPEDITION_COURSES.find((c) => c.id === courseId);
  if (!course) {
    return { ok: false, message: "遠征コースが不正です。" };
  }

  if (memberIds.length === 0) {
    return { ok: false, message: "遠征メンバーを1人以上選んでください。" };
  }
  if (memberIds.length > PARTY_LIMITS.maxMembersPerExpedition) {
    return {
      ok: false,
      message: `1隊に編成できるのは最大 ${PARTY_LIMITS.maxMembersPerExpedition} 人までです。`
    };
  }

  const selectedChars = [];
  for (const id of memberIds) {
    const found = findMemberById(state, id);
    if (!found || found.location !== "reserve") {
      return { ok: false, message: "遠征に派遣できるのは控えメンバーのみです。" };
    }
    if (isMemberOnExpedition(state, id)) {
      return { ok: false, message: `${found.char.name} はすでに別の遠征に参加中です。` };
    }
    selectedChars.push(found.char);
  }

  const expBonuses = getExpeditionMasteryBonuses(state);
  const requiredBattles = expBonuses.calcRequiredBattles(course.requiredBattles);
  const expedition = {
    id: `exp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    regionId,
    spotId,
    courseId: course.id,
    memberIds,
    progressBattles: 0,
    requiredBattles,
    completed: false,
    startedAt: Date.now()
  };

  state.expeditions.push(expedition);
  const names = selectedChars.map((c) => c.name).join("・");
  const cutNote =
    requiredBattles < course.requiredBattles
      ? `（踏破学で${course.requiredBattles}→${requiredBattles}戦）`
      : "";
  const msg = `🧭【遠征出発】${names} が『${spot.name}』の${course.name}（${requiredBattles}戦）${cutNote}へ出発した！`;
  appendBattleLog(state, msg, "system");
  saveState(state);

  return { ok: true, message: msg, expedition };
}

/**
 * メイン戦闘勝利時に、進行中の遠征進捗を+1進める
 * @param {object} state
 * @returns {Array<object>} 今回帰還完了した遠征の配列
 */
export function advanceExpeditionsOnBattleWin(state) {
  if (!Array.isArray(state?.expeditions) || state.expeditions.length === 0) {
    return [];
  }
  const newlyCompleted = [];
  for (const exp of state.expeditions) {
    if (exp.completed) continue;
    exp.progressBattles = (exp.progressBattles || 0) + 1;
    if (exp.progressBattles >= (exp.requiredBattles || 15)) {
      exp.progressBattles = exp.requiredBattles;
      exp.completed = true;
      newlyCompleted.push(exp);
      const spot = getSpotById(exp.spotId);
      const course = getExpeditionCourseById(exp.courseId);
      const names = exp.memberIds
        .map((id) => findMemberById(state, id)?.char?.name || id)
        .join("・");
      appendBattleLog(
        state,
        `🧭【遠征帰還！】${names} の『${spot ? spot.name : exp.spotId}』（${course.name}）が帰還した！街・ギルド＞酒場で報酬を受け取れます。`,
        "special"
      );
    }
  }
  return newlyCompleted;
}

/**
 * 武器種に応じた熟練度行動タグを返す
 * @param {object} char
 * @returns {Array<string>}
 */
function buildExpeditionTrainingTags(char) {
  const tags = ["adventure:gather", "adventure:explore"];
  const mainW = char.equipment?.main_weapon;
  const subW = char.equipment?.sub_weapon;
  if (mainW?.weapon_type) {
    tags.push(`weapon:${mainW.weapon_type}`);
  }
  if (subW?.sub_weapon_type) {
    tags.push(`sub:${subW.sub_weapon_type}`);
  }
  const job = getJobById(char.jobId);
  if (job?.role?.includes("魔法") || job?.role?.includes("聖")) {
    tags.push("action:magic");
  } else {
    tags.push("action:melee");
  }
  if (mainW?.element && mainW.element !== "none") {
    tags.push(`element:${mainW.element}`);
  }
  return Array.from(new Set(tags));
}

/**
 * 遠征メンバーへレベルEXPを付与し、レベルアップを処理する
 * @param {object} state
 * @param {object} char
 * @param {number} expGain
 * @returns {{ gained: number, levelUps: number }}
 */
function grantReserveLevelExp(state, char, expGain) {
  const job = getJobById(char.jobId);
  char.exp = (char.exp || 0) + expGain;
  let levelUps = 0;
  while (char.exp >= getRequiredExp(char.level || 1)) {
    char.exp -= getRequiredExp(char.level || 1);
    char.level = (char.level || 1) + 1;
    levelUps += 1;
    if (job?.level_up_growth) {
      if (!char.levelGrowth) char.levelGrowth = {};
      for (const [k, v] of Object.entries(job.level_up_growth)) {
        char.levelGrowth[k] = (char.levelGrowth[k] || 0) + v;
      }
    }
    appendBattleLog(
      state,
      `★ 遠征帰還：${char.name} のレベルが Lv.${char.level} に上がった！`,
      "levelup"
    );
  }
  return { gained: expGain, levelUps };
}

/**
 * 完了済み遠征の報酬を受け取り、参加メンバーを待機状態に戻す
 * @param {object} state
 * @param {string} expeditionId
 * @returns {{ ok: boolean, message: string, report?: object }}
 */
export function claimExpeditionReward(state, expeditionId) {
  const idx = (state.expeditions || []).findIndex((e) => e.id === expeditionId);
  if (idx === -1) {
    return { ok: false, message: "対象の遠征が見つかりません。" };
  }
  const exp = state.expeditions[idx];
  if (!exp.completed) {
    return {
      ok: false,
      message: `まだ遠征中です（${exp.progressBattles} / ${exp.requiredBattles}戦）。`
    };
  }

  const region = getRegionById(exp.regionId) || REGIONS[0];
  const spot = getSpotById(exp.spotId);
  const course = getExpeditionCourseById(exp.courseId);
  const recLv = Math.max(1, spot?.recommended_lv || 1);
  const members = exp.memberIds
    .map((id) => findMemberById(state, id)?.char)
    .filter(Boolean);

  if (!state.inventory) {
    state.inventory = { equipment: [], materials: {}, affixShards: {}, keyItems: [] };
  }
  if (!state.inventory.materials) state.inventory.materials = {};
  if (!state.inventory.affixShards) state.inventory.affixShards = {};
  if (!Array.isArray(state.inventory.equipment)) state.inventory.equipment = [];

  // 参加メンバーのLUK・キャラバン共有の冒険熟練度による報酬補正
  let totalLuk = 0;
  for (const char of members) {
    const st = calculateCharacterStats(char);
    totalLuk += st.LUK || 10;
  }
  const maxGather = getMasteryRank(state, null, "gathering_excavation");
  const maxLore = getMasteryRank(state, null, "expedition_lore");
  const maxAppraise = getMasteryRank(state, null, "appraisal_treasure");
  const maxTrade = getMasteryRank(state, null, "trade_negotiation");
  const expBonuses = getExpeditionMasteryBonuses(state);
  const expRewardMult = 1 + (expBonuses.rewardBonusPct || 0) / 100;

  const partySizeMult = 1 + Math.max(0, members.length - 1) * 0.45;
  const courseMult = course.rewardMult || 1.0;

  // 1. ゴールド
  const baseGold = (28 + recLv * 14) * courseMult * partySizeMult;
  const goldMult = (1 + Math.min(0.4, maxTrade * 0.015)) * expRewardMult;
  const gainedGold = Math.round(baseGold * goldMult * (0.9 + Math.random() * 0.25));
  state.gold += gainedGold;

  // 2. 採取素材＆特産品
  const matPool = Array.from(
    new Set([
      ...(region.gather_materials || []),
      ...(region.specialty_item_id ? [region.specialty_item_id] : [])
    ])
  );
  const matGains = {};
  const gatherBonus = (1 + Math.min(0.8, maxGather * 0.04 + maxLore * 0.02)) * expRewardMult;
  const matRolls = Math.max(2, Math.round((2 + members.length) * courseMult * 0.7));
  for (let i = 0; i < matRolls && matPool.length > 0; i++) {
    const mId = matPool[Math.floor(Math.random() * matPool.length)];
    const qty = Math.max(1, Math.round((1 + Math.random()) * gatherBonus));
    matGains[mId] = (matGains[mId] || 0) + qty;
  }
  if (region.specialty_item_id && Math.random() < Math.min(0.9, 0.25 * courseMult + maxGather * 0.02)) {
    matGains[region.specialty_item_id] = (matGains[region.specialty_item_id] || 0) + 1;
  }
  const gainedMaterialsList = [];
  for (const [mId, qty] of Object.entries(matGains)) {
    state.inventory.materials[mId] = (state.inventory.materials[mId] || 0) + qty;
    recordMaterialDiscovered(state, mId);
    const matDef = getMaterialById(mId);
    gainedMaterialsList.push(`${matDef ? matDef.name : mId}×${qty}`);
  }

  // 3. 希少副産物（銘の欠片・星護の保護石）
  const gainedBonusItems = [];
  if (AFFIXES.length > 0 && Math.random() < (course.rareBonusChance || 0) + maxAppraise * 0.01) {
    const af = AFFIXES[Math.floor(Math.random() * AFFIXES.length)];
    state.inventory.affixShards[af.id] = (state.inventory.affixShards[af.id] || 0) + 1;
    gainedBonusItems.push(`💠${af.name}の欠片×1`);
  }
  if (course.protectStoneChance > 0 && Math.random() < course.protectStoneChance + maxLore * 0.005) {
    state.inventory.materials.mat_protect_stone =
      (state.inventory.materials.mat_protect_stone || 0) + 1;
    recordMaterialDiscovered(state, "mat_protect_stone");
    gainedBonusItems.push("🛡星護の保護石×1");
  }

  // 4. 装備発掘（自動売却設定を適用しつつ高レア保持）
  const gainedEquips = [];
  let autoSoldGold = 0;
  let autoSoldCount = 0;
  const maxSellRarity = state.settings?.autoSellMaxRarity || "none";
  const maxSellOrder = maxSellRarity === "none" ? -1 : RARITY_META[maxSellRarity]?.order ?? -1;
  const rarityBonusPct = (course.rarityBonusPct || 0) + Math.floor(totalLuk * 0.8) + maxAppraise * 3;

  const tryRollEquip = (chance, minRarity) => {
    if (Math.random() >= chance) return;
    const item = rollEquipmentDrop(exp.regionId, recLv, {
      rarityBonusPct,
      guaranteeMinRarity: minRarity
    });
    if (!item) return;
    recordItemDiscovered(state, item.baseId);
    const order = RARITY_META[item.rarity]?.order ?? 0;
    if (maxSellOrder >= 0 && !item.isUniqueDrop && order <= maxSellOrder) {
      const price = item.sellPrice || 5;
      state.gold += price;
      autoSoldGold += price;
      autoSoldCount += 1;
    } else {
      state.inventory.equipment.push(item);
      state.unreadLootCount = (state.unreadLootCount || 0) + 1;
      const rLabel = RARITY_META[item.rarity]?.label || item.rarity;
      gainedEquips.push(`[${rLabel}] ${item.name}`);
    }
  };

  tryRollEquip(course.equipChance + maxAppraise * 0.015, course.minEquipRarity);
  if (course.bonusSecondEquipChance > 0) {
    tryRollEquip(course.bonusSecondEquipChance, "magic");
  }

  // 5. 参加メンバー全員のEXP・ジョブEXP・熟練度成長
  const expPerMember = Math.round((45 + recLv * 24) * courseMult);
  const jobExpPerMember = Math.round((32 + recLv * 16) * courseMult);
  const masteryTicks = Math.max(1, course.masteryTicks || 3);
  const memberGrowth = [];

  for (let mIdx = 0; mIdx < members.length; mIdx++) {
    const char = members[mIdx];
    const lvRes = grantReserveLevelExp(state, char, expPerMember);
    grantJobExp(state, char, jobExpPerMember);
    const tags = buildExpeditionTrainingTags(char);
    const gainedMasteries = processActionTags(state, char, tags, masteryTicks, {
      silentGainLog: true,
      skipShared: mIdx > 0
    });
    memberGrowth.push({
      name: char.name,
      exp: expPerMember,
      jobExp: jobExpPerMember,
      levelUps: lvRes.levelUps,
      masteriesUp: gainedMasteries.filter((m) => m.rankedUp).map((m) => m.name)
    });
  }

  state.expeditions.splice(idx, 1);
  const baseContrib = Math.round(
    (course.contribGain || 30) * (1 + Math.max(0, members.length - 1) * 0.25)
  );
  const gainedContrib = addRegionContrib(state, exp.regionId, baseContrib);
  recordStatIncrement(state, "totalExpeditionsClaimed", 1);
  recordStatIncrement(state, "totalGoldEarned", gainedGold + autoSoldGold);

  const report = {
    spotName: spot ? spot.name : exp.spotId,
    regionName: region.name,
    courseName: course.name,
    memberNames: members.map((m) => m.name),
    gainedGold,
    autoSoldGold,
    autoSoldCount,
    gainedContrib,
    materials: gainedMaterialsList,
    bonusItems: gainedBonusItems,
    equips: gainedEquips,
    expPerMember,
    jobExpPerMember,
    memberGrowth
  };

  const eqText =
    gainedEquips.length > 0
      ? ` / 装備:${gainedEquips.join(", ")}`
      : autoSoldCount > 0
        ? ` / 自動売却:${autoSoldCount}点(+${autoSoldGold}G)`
        : "";
  const bonusText = gainedBonusItems.length > 0 ? ` / ${gainedBonusItems.join(" ")}` : "";
  const contribText = gainedContrib > 0 ? ` / 貢献度+${gainedContrib}` : "";
  const summary = `🧭【遠征報酬受取：${report.spotName}】+${gainedGold} G / EXP+${expPerMember}${contribText}${eqText}${bonusText}`;
  appendBattleLog(state, summary, "loot");
  saveState(state);

  return { ok: true, message: summary, report };
}

/**
 * 進行中の遠征を途中帰還させる（ペナルティなし・30%以上進行時は少量の素材を持ち帰り）
 * @param {object} state
 * @param {string} expeditionId
 * @returns {{ ok: boolean, message: string }}
 */
export function cancelExpedition(state, expeditionId) {
  const idx = (state.expeditions || []).findIndex((e) => e.id === expeditionId);
  if (idx === -1) {
    return { ok: false, message: "対象の遠征が見つかりません。" };
  }
  const exp = state.expeditions[idx];
  if (exp.completed) {
    return claimExpeditionReward(state, expeditionId);
  }
  const ratio = (exp.progressBattles || 0) / Math.max(1, exp.requiredBattles || 1);
  const region = getRegionById(exp.regionId);
  const spot = getSpotById(exp.spotId);
  let bonusNote = "";
  if (ratio >= 0.3 && region?.gather_materials?.length > 0) {
    if (!state.inventory) {
      state.inventory = { equipment: [], materials: {}, affixShards: {}, keyItems: [] };
    }
    if (!state.inventory.materials) state.inventory.materials = {};
    const mId = region.gather_materials[0];
    state.inventory.materials[mId] = (state.inventory.materials[mId] || 0) + 1;
    const matDef = getMaterialById(mId);
    bonusNote = `（道中で ${matDef ? matDef.name : mId}×1 を回収）`;
  }
  state.expeditions.splice(idx, 1);
  const msg = `『${spot ? spot.name : exp.spotId}』の遠征隊を途中帰還させました${bonusNote}。`;
  appendBattleLog(state, msg, "system");
  saveState(state);
  return { ok: true, message: msg };
}

/**
 * キャラクターの名前を変更する（全メンバーいつでも改名可・1〜10文字）
 * @param {object} state
 * @param {string} charId
 * @param {string} newName
 * @returns {{ ok: boolean, message: string }}
 */
export function renameCharacter(state, charId, newName) {
  const found = findMemberById(state, charId);
  if (!found) {
    return { ok: false, message: "キャラクターが見つかりません。" };
  }
  const trimmed = String(newName || "").trim().slice(0, 10);
  if (!trimmed) {
    return { ok: false, message: "名前は1文字以上で入力してください。" };
  }
  const oldName = found.char.name;
  found.char.name = trimmed;
  const msg = `${oldName} の名前を『${trimmed}』に変更しました！`;
  appendBattleLog(state, msg, "system");
  saveState(state);
  return { ok: true, message: msg };
}

/**
 * 現在のジョブ・陣形・作戦AI・スキル・装備9スロットをマイセットへ保存する
 * @param {object} state
 * @param {string} charId
 * @param {number} slotIndex
 * @param {string} [customName=""]
 * @returns {{ ok: boolean, message: string }}
 */
export function saveCharacterPreset(state, charId, slotIndex, customName = "") {
  const found = findMemberById(state, charId);
  if (!found) {
    return { ok: false, message: "キャラクターが見つかりません。" };
  }
  if (slotIndex < 0 || slotIndex >= MAX_PRESETS_PER_CHAR) {
    return { ok: false, message: "マイセット枠の指定が不正です。" };
  }
  const char = found.char;
  if (!Array.isArray(char.presets)) char.presets = [];
  const job = getJobById(char.jobId);
  const existing = char.presets[slotIndex];
  const rawName = String(customName || existing?.name || "").trim().slice(0, 16);
  const presetName = rawName || `マイセット${slotIndex + 1}（${job ? job.name : "冒険者"}）`;

  const equipmentUids = {};
  for (const [slotId, eq] of Object.entries(char.equipment || {})) {
    equipmentUids[slotId] = eq?.uid || null;
  }

  char.presets[slotIndex] = {
    name: presetName,
    jobId: char.jobId,
    row: char.row,
    aiStrategy: char.aiStrategy,
    jobSkillLoadout: [...getCharacterJobSkillLoadout(char, char.jobId)],
    inheritedSkills: [...getCharacterInheritedSkills(char)],
    equipmentUids
  };
  saveState(state);
  return {
    ok: true,
    message: `💾 ${char.name} の『${presetName}』をマイセット枠${slotIndex + 1}に保存しました。`
  };
}

/**
 * マイセット枠の名前を変更する
 * @param {object} state
 * @param {string} charId
 * @param {number} slotIndex
 * @param {string} newName
 * @returns {{ ok: boolean, message: string }}
 */
export function renameCharacterPreset(state, charId, slotIndex, newName) {
  const found = findMemberById(state, charId);
  const preset = found?.char?.presets?.[slotIndex];
  if (!preset) {
    return { ok: false, message: "先にマイセットを保存してください。" };
  }
  const trimmed = String(newName || "").trim().slice(0, 16);
  if (!trimmed) {
    return { ok: false, message: "プリセット名を入力してください。" };
  }
  preset.name = trimmed;
  saveState(state);
  return { ok: true, message: `マイセット枠${slotIndex + 1}の名前を『${trimmed}』に変更しました。` };
}

/**
 * 保存したマイセットを1タップで復元する（他待機メンバーの装備自動付替・遠征中/喪失品は安全スキップ）
 * @param {object} state
 * @param {string} charId
 * @param {number} slotIndex
 * @returns {{ ok: boolean, message: string }}
 */
export function applyCharacterPreset(state, charId, slotIndex) {
  const found = findMemberById(state, charId);
  if (!found) {
    return { ok: false, message: "キャラクターが見つかりません。" };
  }
  if (isMemberOnExpedition(state, charId)) {
    return { ok: false, message: "遠征中のメンバーはマイセットを呼び出せません。" };
  }
  const char = found.char;
  const preset = char.presets?.[slotIndex];
  if (!preset) {
    return { ok: false, message: `マイセット枠${slotIndex + 1}はまだ空です。` };
  }

  if (!state.inventory) {
    state.inventory = { equipment: [], materials: {}, affixShards: {}, keyItems: [] };
  }
  if (!Array.isArray(state.inventory.equipment)) {
    state.inventory.equipment = [];
  }

  // 1. ジョブ切替（未解放ならスキップ）
  let jobSkipped = false;
  if (preset.jobId && preset.jobId !== char.jobId) {
    const jobDef = getJobById(preset.jobId);
    if (jobDef && getJobUnlockStatus(char, jobDef, state).unlocked) {
      changeCharacterJob(state, char, preset.jobId);
    } else {
      jobSkipped = true;
    }
  }

  // 2. 陣形・作戦・スキル復元
  if (preset.row === "front" || preset.row === "back") char.row = preset.row;
  if (preset.aiStrategy) char.aiStrategy = preset.aiStrategy;
  if (Array.isArray(preset.jobSkillLoadout) && !jobSkipped) {
    if (!char.jobSkillLoadouts) char.jobSkillLoadouts = {};
    char.jobSkillLoadouts[char.jobId] = [...preset.jobSkillLoadout];
  }
  if (Array.isArray(preset.inheritedSkills)) {
    char.inheritedSkills = [...preset.inheritedSkills];
  }

  // 3. 既存装備をすべて一度インベントリへ戻す（互換エラー・二重装備を防ぐため）
  if (!char.equipment) char.equipment = {};
  for (const slotId of Object.keys(char.equipment)) {
    if (char.equipment[slotId]) {
      state.inventory.equipment.push(char.equipment[slotId]);
      char.equipment[slotId] = null;
    }
  }

  // 4. main_weapon を先に装着してから残りのスロットを装着
  const savedUids = preset.equipmentUids || {};
  const slotOrder = [
    "main_weapon",
    ...Object.keys(savedUids).filter((k) => k !== "main_weapon")
  ];
  const curJob = getJobById(char.jobId);
  let equippedCount = 0;
  let skippedCount = 0;

  for (const slotId of slotOrder) {
    const uid = savedUids[slotId];
    if (!uid) continue;

    let item = null;
    const invIdx = state.inventory.equipment.findIndex((i) => i.uid === uid);
    if (invIdx !== -1) {
      item = state.inventory.equipment[invIdx];
      // 装備制限チェック
      if (
        slotId === "main_weapon" &&
        curJob?.equip_weapons &&
        item.weapon_type &&
        !curJob.equip_weapons.includes(item.weapon_type)
      ) {
        skippedCount += 1;
        continue;
      }
      if (
        slotId === "sub_weapon" &&
        !isSubWeaponCompatibleWithMain(char.equipment.main_weapon, item)
      ) {
        skippedCount += 1;
        continue;
      }
      state.inventory.equipment.splice(invIdx, 1);
      char.equipment[slotId] = item;
      equippedCount += 1;
      continue;
    }

    // 他の非遠征メンバーが装備中なら自動で付け替え
    let transferred = false;
    for (const other of getAllMembers(state)) {
      if (other.id === char.id || isMemberOnExpedition(state, other.id)) continue;
      for (const [oSlot, oEq] of Object.entries(other.equipment || {})) {
        if (!oEq || oEq.uid !== uid) continue;
        if (
          slotId === "main_weapon" &&
          curJob?.equip_weapons &&
          oEq.weapon_type &&
          !curJob.equip_weapons.includes(oEq.weapon_type)
        ) {
          break;
        }
        if (
          slotId === "sub_weapon" &&
          !isSubWeaponCompatibleWithMain(char.equipment.main_weapon, oEq)
        ) {
          break;
        }
        other.equipment[oSlot] = null;
        char.equipment[slotId] = oEq;
        equippedCount += 1;
        transferred = true;
        break;
      }
      if (transferred) break;
    }

    if (!transferred) {
      skippedCount += 1;
    }
  }

  const notes = [`装備${equippedCount}点反映`];
  if (jobSkipped) notes.push("未解放ジョブはスキップ");
  if (skippedCount > 0) notes.push(`${skippedCount}点は移動不可/喪失のためスキップ`);
  const msg = `🎒 ${char.name} に『${preset.name}』を適用しました（${notes.join(" / ")}）`;
  saveState(state);
  return { ok: true, message: msg };
}

/**
 * ネームドキャラの強化エピソード解放状況を返す
 * @param {object} state
 * @param {object} char
 * @returns {{ hasEpisode: boolean, episode: object|null, awakened: boolean, unlocked: boolean, requirements: Array<{ label: string, met: boolean }> }}
 */
export function getEnhanceEpisodeStatus(state, char) {
  const episode = char ? getNamedEnhanceEpisode(char.id) : null;
  if (!episode) {
    return { hasEpisode: false, episode: null, awakened: false, unlocked: false, requirements: [] };
  }
  const awakened = Boolean(char.innateAwakened);
  const cond = episode.conditions || {};
  const reqs = [];

  if (cond.minLevel) {
    const curLv = char.level || 1;
    reqs.push({
      label: `Lv.${cond.minLevel}以上 (${curLv}/${cond.minLevel})`,
      met: curLv >= cond.minLevel
    });
  }
  if (cond.minMembers) {
    const curMembers = getAllMembers(state).length;
    reqs.push({
      label: `仲間${cond.minMembers}人以上 (${curMembers}/${cond.minMembers})`,
      met: curMembers >= cond.minMembers
    });
  }
  if (Array.isArray(cond.requireAnySpotCleared) && cond.requireAnySpotCleared.length > 0) {
    const cleared = new Set(state.clearedDungeons || []);
    const met = cond.requireAnySpotCleared.some((sid) => cleared.has(sid));
    reqs.push({
      label: `${cond.spotHint || "対象迷宮"} 踏破`,
      met
    });
  }

  return {
    hasEpisode: true,
    episode,
    awakened,
    unlocked: reqs.every((r) => r.met),
    requirements: reqs
  };
}

/**
 * 強化エピソードを完了し、ネームドキャラの固有パッシブを覚醒・固有スキルを解放する
 * @param {object} state
 * @param {string} charId
 * @returns {{ ok: boolean, message: string }}
 */
export function completeEnhanceEpisode(state, charId) {
  const found = findMemberById(state, charId);
  if (!found) {
    return { ok: false, message: "キャラクターが見つかりません。" };
  }
  const status = getEnhanceEpisodeStatus(state, found.char);
  if (!status.hasEpisode) {
    return { ok: false, message: "対象キャラの強化エピソードがありません。" };
  }
  if (status.awakened) {
    return { ok: false, message: "すでに固有パッシブ強化済みです。" };
  }
  if (!status.unlocked) {
    return { ok: false, message: "まだ強化エピソードの解放条件を満たしていません。" };
  }
  found.char.innateAwakened = true;
  const msg = `✨ ${found.char.name} の強化エピソード『${status.episode.title}』完了！ 固有パッシブが強化され、専用固有スキルを習得した！`;
  appendBattleLog(state, msg, "levelup");
  saveState(state);
  return { ok: true, message: msg };
}
