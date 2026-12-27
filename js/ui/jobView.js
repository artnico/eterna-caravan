/**
 * ジョブ・熟練度タブのUIビュー（メンバー切替・ジョブツリー・転職・熟練度3サブタブ）
 */

import {
  JOBS,
  JOB_MASTER_BOOSTS,
  getJobById,
  getJobLearnedSkillIds,
  getJobMasterLevel,
  getJobMasterBp
} from "../../data/jobs.js";
import {
  MASTERIES,
  MASTERY_PASSIVE_META,
  computeMasteryPassiveValue,
  getMasteryById,
  getMasteryEntry,
  getMasteryRank,
  isSharedMastery
} from "../../data/masteries.js";
import { getSkillById, REACTIONS, SKILL_GROWTH_CONFIG } from "../../data/skills.js";
import { resolveInnatePassive } from "../../data/companions.js";
import { getRaceById } from "../../data/races.js";
import {
  getAllMembers,
  getCharacterJobSkillLoadout,
  getCharacterInheritedSkills,
  getCharacterInheritSlotCount,
  getCharacterInheritedGrowthScale,
  getCharacterMasteredJobs,
  getCharacterMasterBoostRank,
  getCharacterBpSummary,
  isJobMastered,
  getEquippedSkillIds,
  getMemberExpedition,
  getSkillLevelInfo,
  getSkillMpReduction
} from "../state.js";
import {
  getRequiredJobExp,
  getRequiredMasteryExp,
  getRequiredSkillExp,
  getInheritableSkills,
  getJobUnlockStatus,
  isMasteryUnlocked
} from "../engine/growthEngine.js";

let activeMemberId = null;
let currentJobTierFilter = "1";
let currentMasteryCategory = "combat";
let masteryViewMode = "grid"; // grid | slim | detail
let masterySortMode = "default"; // default | rank | exp_pct
let masteryHideLocked = false;
let masterySummaryExpanded = false;
let selectedMasteryId = null;
let lastJobFeedback = "";
let currentJobDetailsExpanded = false;
let jobMasterExpanded = false;
let jobTreeExpanded = false;
let reactionsExpanded = false;

const JOB_TIER_TABS = [
  { id: "1", num: "Tier 1", name: "基本" },
  { id: "2", num: "Tier 2", name: "上位" },
  { id: "3", num: "Tier 3", name: "複合" },
  { id: "4", num: "Tier 4", name: "極致" },
  { id: "5", num: "Tier 5", name: "神話" }
];

const MASTERY_TABS = [
  { id: "combat", label: "戦闘" },
  { id: "hybrid", label: "上位複合" },
  { id: "adventure", label: "冒険生活" }
];

/**
 * ジョブ・熟練度画面を描画する
 * @param {HTMLElement} container
 * @param {object} state
 * @param {object} [handlers]
 */
export function renderJobView(container, state, handlers = {}) {
  const activeParty = state.party || [];
  const reserveParty = state.reserveParty || [];
  const allMembers = getAllMembers(state);
  let selectedChar = allMembers.find((c) => c.id === activeMemberId);
  if (!selectedChar) {
    selectedChar = activeParty[0] || allMembers[0];
    activeMemberId = selectedChar ? selectedChar.id : null;
  }
  const activeExpedition = selectedChar ? getMemberExpedition(state, selectedChar.id) : null;
  const isOnExpedition = Boolean(activeExpedition);
  const isReserveSelected = reserveParty.some((c) => c.id === selectedChar?.id);

  const activeTabsHtml =
    allMembers.length > 1
      ? `<div class="member-tabs">${activeParty
          .map((c) => {
            const j = getJobById(c.jobId);
            const jLv = c.jobLevels?.[c.jobId]?.level || 1;
            return `
              <button type="button" class="member-tab-btn ${
                c.id === selectedChar.id ? "active" : ""
              }" data-member-id="${c.id}">
                <span>${c.name} <span class="char-lv-inline">Lv.${c.level}</span></span>
                <span class="hint-text">${j ? j.name : ""} <span class="job-lv-inline">JLv.${jLv}</span></span>
              </button>
            `;
          })
          .join("")}</div>`
      : "";

  const reserveTabsHtml =
    reserveParty.length > 0
      ? `
        <div class="reserve-member-section">
          <div class="reserve-section-label">控えメンバー（${reserveParty.length}人）</div>
          <div class="member-tabs member-tabs-wrap">
            ${reserveParty
              .map((c) => {
                const j = getJobById(c.jobId);
                const jLv = c.jobLevels?.[c.jobId]?.level || 1;
                const exp = getMemberExpedition(state, c.id);
                const statusTag = exp ? (exp.completed ? "🎁帰還" : "🧭遠征") : "待機";
                return `
                  <button type="button" class="member-tab-btn member-tab-reserve ${
                    c.id === selectedChar.id ? "active" : ""
                  }" data-member-id="${c.id}">
                    <span>${c.name} <span class="char-lv-inline">Lv.${c.level}</span></span>
                    <span class="hint-text">${j ? j.name : ""} <span class="job-lv-inline">JLv.${jLv}</span>・${statusTag}</span>
                  </button>
                `;
              })
              .join("")}
          </div>
        </div>
      `
      : "";

  const memberTabsHtml = activeTabsHtml + reserveTabsHtml;

  const currentJob = getJobById(selectedChar.jobId) || JOBS[0];
  const currentJobProg = selectedChar.jobLevels?.[currentJob.id] || { level: 1, exp: 0 };
  const reqJobExp = getRequiredJobExp(currentJobProg.level, currentJob.tier || 1);
  const jobExpPct = Math.min(100, Math.floor((currentJobProg.exp / reqJobExp) * 100));

  const learnedSkillIds = getJobLearnedSkillIds(currentJob, currentJobProg.level);
  const jobLoadout = getCharacterJobSkillLoadout(selectedChar, currentJob.id);

  const buildSkillGrowthDetailsHtml = (skill, growthScale) => {
    if (!skill) return "";
    if (growthScale <= 0) {
      return `<p class="skill-desc">${skill.description || ""}</p>`;
    }
    const lvInfo = getSkillLevelInfo(selectedChar, skill.id);
    const maxLv = SKILL_GROWTH_CONFIG.maxLevel;
    const isMax = lvInfo.level >= maxLv;
    const reqSkillExp = isMax ? 1 : getRequiredSkillExp(lvInfo.level);
    const skillExpPct = isMax ? 100 : Math.min(100, Math.floor((lvInfo.exp / reqSkillExp) * 100));

    const bonusRate =
      skill.type === "passive"
        ? SKILL_GROWTH_CONFIG.passiveScalePerLv
        : SKILL_GROWTH_CONFIG.activePowerPctPerLv;
    const bonusPct = Math.round((lvInfo.level - 1) * bonusRate * growthScale * 100);
    const mpRed = skill.type === "passive" ? 0 : getSkillMpReduction(lvInfo.level, growthScale);
    const bonusParts = [];
    if (bonusPct > 0) {
      bonusParts.push(`${skill.type === "passive" ? "効果" : "威力"}+${bonusPct}%`);
    }
    if (mpRed > 0) {
      bonusParts.push(`MP-${mpRed}`);
    }
    const bonusLabel = bonusParts.length > 0 ? bonusParts.join("・") : "使い込みで成長";

    return `
      <p class="skill-desc">${skill.description || ""}</p>
      <div class="bar-wrap bar-compact" style="margin-top:4px;">
        <div class="bar-label">
          <span>成長補正：${bonusLabel}</span>
          <span>${isMax ? "MAX" : `${lvInfo.exp}/${reqSkillExp}`}</span>
        </div>
        <div class="bar-track bar-track-sm"><div class="bar-fill bar-exp" style="width:${skillExpPct}%"></div></div>
      </div>
    `;
  };

  const skillRows = jobLoadout
    .map((skillId, idx) => {
      const skill = getSkillById(skillId);
      if (!skill) return "";
      const lvInfo = getSkillLevelInfo(selectedChar, skillId);
      const mpRed = skill.type === "passive" ? 0 : getSkillMpReduction(lvInfo.level, 1.0);
      const effectiveCost =
        skill.type === "passive"
          ? "パッシブ"
          : skill.mp_cost > 0
          ? `MP:${Math.max(1, skill.mp_cost - mpRed)}`
          : "MP:0";
      const optionsHtml = learnedSkillIds
        .map((candId) => {
          const cand = getSkillById(candId);
          if (!cand) return "";
          const candLv = getSkillLevelInfo(selectedChar, candId).level;
          const tag = cand.type === "passive" ? "[P]" : "";
          return `<option value="${candId}" ${candId === skillId ? "selected" : ""}>${tag}${cand.name} (Lv.${candLv})</option>`;
        })
        .join("");

      return `
        <div class="skill-row">
          <div class="skill-row-top">
            <select class="skill-slot-select" data-slot-index="${idx}" aria-label="ジョブスキル枠${idx + 1}" ${
              isOnExpedition ? "disabled" : ""
            }>
              ${optionsHtml}
            </select>
            <span class="collapsible-header-meta">
              <span class="badge skill-lv-badge">Lv.${lvInfo.level}</span>
              <span class="badge badge-subtle">${effectiveCost}</span>
            </span>
          </div>
          ${buildSkillGrowthDetailsHtml(skill, 1.0)}
        </div>
      `;
    })
    .join("");

  const upcomingLearnable = (currentJob.learnable_skills || []).filter(
    (e) => e.level > currentJobProg.level
  );
  const learnablePreviewHtml =
    upcomingLearnable.length > 0
      ? `<div class="learnable-preview">今後の習得予定：${upcomingLearnable
          .map((e) => {
            const s = getSkillById(e.skillId);
            return `JLv.${e.level} ${s ? s.name : e.skillId}`;
          })
          .join(" / ")}</div>`
      : "";

  const inheritedSlots = getCharacterInheritedSkills(selectedChar);
  const inheritSlotCount = getCharacterInheritSlotCount(selectedChar);
  const inheritGrowthScale = getCharacterInheritedGrowthScale(selectedChar);
  const inheritGrowthPct = Math.round(inheritGrowthScale * 100);
  const inheritableList = getInheritableSkills(selectedChar).filter(
    (e) => !jobLoadout.includes(e.skillId)
  );
  const inheritRows = inheritedSlots
    .map((skillId, idx) => {
      const skill = skillId ? getSkillById(skillId) : null;
      const lvInfo = skill ? getSkillLevelInfo(selectedChar, skillId) : null;
      const growthScale = inheritGrowthScale;
      const mpRed =
        skill && skill.type !== "passive" ? getSkillMpReduction(lvInfo.level, growthScale) : 0;
      const typeLabel = !skill
        ? "未設定"
        : skill.type === "passive"
        ? "パッシブ"
        : skill.mp_cost > 0
        ? `MP:${Math.max(1, skill.mp_cost - mpRed)}`
        : "MP:0";

      const optionsHtml = [
        `<option value="">-- なし（継承しない） --</option>`,
        ...inheritableList.map((entry) => {
          const cLv = getSkillLevelInfo(selectedChar, entry.skillId).level;
          const tag = entry.skill.type === "passive" ? "[P]" : "";
          return `<option value="${entry.skillId}" ${
            entry.skillId === skillId ? "selected" : ""
          }>【${entry.jobName}】${tag}${entry.skill.name} (Lv.${cLv})</option>`;
        })
      ].join("");

      return `
        <div class="skill-row">
          <div class="skill-row-top">
            <select class="inherit-slot-select" data-slot-index="${idx}" aria-label="継承スキル枠${idx + 1}" ${
              isOnExpedition ? "disabled" : ""
            }>
              ${optionsHtml}
            </select>
            <span class="collapsible-header-meta">
              ${
                skill
                  ? `<span class="badge skill-inherit-badge">Lv.${lvInfo.level} 継承${inheritGrowthPct}%</span>`
                  : ""
              }
              <span class="badge badge-subtle">${typeLabel}</span>
            </span>
          </div>
          ${skill ? buildSkillGrowthDetailsHtml(skill, growthScale) : ""}
        </div>
      `;
    })
    .join("");

  const inheritHintHtml =
    inheritableList.length === 0 && inheritedSlots.every((id) => !id)
      ? `<p class="hint-text" style="margin:4px 0 0;">他ジョブを JLv.${SKILL_GROWTH_CONFIG.inheritMinJobLevel} 以上に育てると、習得済みスキルを継承できます（現在の枠数${inheritSlotCount}／成長効果${inheritGrowthPct}%反映）。</p>`
      : "";

  const uniqueSkillSourceMap = new Map();
  for (const eq of Object.values(selectedChar.equipment || {})) {
    if (eq?.grant_skill_id && !uniqueSkillSourceMap.has(eq.grant_skill_id)) {
      uniqueSkillSourceMap.set(eq.grant_skill_id, eq.name);
    }
  }
  const equippedUniqueIds = Array.from(new Set(getEquippedSkillIds(selectedChar)));
  const innateDef = resolveInnatePassive(selectedChar);
  const innateSkillId = innateDef?.grant_skill_id || null;
  const innateSkill = innateSkillId ? getSkillById(innateSkillId) : null;
  const innateSkillHtml = innateSkill
    ? `
      <h3 class="sub-heading">強化エピソード固有スキル（常時使用可）</h3>
      <div class="skills-list">
        <div class="skill-row">
          <div class="skill-row-top">
            <strong>${innateSkill.name}</strong>
            <span class="collapsible-header-meta">
              <span class="badge badge-master">✦ ${innateDef.name}</span>
              <span class="badge badge-subtle">CD:${innateSkill.cooldown_turns || 2}T</span>
              <span class="badge badge-subtle">MP:${innateSkill.mp_cost}</span>
            </span>
          </div>
          ${buildSkillGrowthDetailsHtml(innateSkill, 0)}
        </div>
      </div>
    `
    : "";

  const raceDef = getRaceById(selectedChar.raceId);
  const raceCapEntry = (raceDef?.skills || []).find((s) => Boolean(s.race_gimmick || s.cap_bonuses));
  const raceUnlocked = Boolean(raceCapEntry && (selectedChar.level || 1) >= raceCapEntry.unlockLevel);
  const raceAffinityHtml = raceDef?.masteryAffinity?.label
    ? `<div class="hint-text" style="margin:4px 0 2px;">📘 種族適性（${raceDef.icon} ${raceDef.name}）：<span class="chip">${raceDef.masteryAffinity.label}</span></div>`
    : "";
  const raceSkillHtml = raceDef && raceCapEntry
    ? raceUnlocked
      ? `
      <h3 class="sub-heading">🧬 種族極致ギミック＆上限突破（常時発動）</h3>
      <div class="skills-list">
        <div class="skill-row">
          <div class="skill-row-top">
            <strong>${raceCapEntry.name}</strong>
            <span class="collapsible-header-meta">
              <span class="badge badge-race">${raceDef.icon} ${raceDef.name}</span>
              <span class="badge badge-subtle">Lv.${raceCapEntry.unlockLevel}解放</span>
            </span>
          </div>
          <p class="skill-desc">${raceCapEntry.description}</p>
          ${raceAffinityHtml}
        </div>
      </div>
    `
      : `
      <div class="hint-text" style="margin:6px 0 2px;">🧬 種族極致【${raceDef.icon} ${raceDef.name}：${raceCapEntry.name}】は Lv.${raceCapEntry.unlockLevel} で解放されます。</div>
      ${raceAffinityHtml}
    `
    : raceAffinityHtml;

  const uniqueSkillHtml =
    equippedUniqueIds.length > 0 || innateSkillHtml || raceSkillHtml
      ? `${innateSkillHtml}${raceSkillHtml}${
          equippedUniqueIds.length > 0
            ? `
        <h3 class="sub-heading">装備固有スキル（一点物・成長不可）</h3>
        <div class="skills-list">
          ${equippedUniqueIds
            .map((skillId) => {
              const skill = getSkillById(skillId);
              if (!skill) return "";
              const typeLabel = skill.type === "passive" ? "パッシブ" : `MP:${skill.mp_cost}`;
              const sourceName = uniqueSkillSourceMap.get(skillId);
              return `
                <div class="skill-row">
                  <div class="skill-row-top">
                    <strong>${skill.name}</strong>
                    <span class="collapsible-header-meta">
                      ${sourceName ? `<span class="badge badge-eq-skill">${sourceName}</span>` : ""}
                      <span class="badge skill-unique-badge">固有・成長不可</span>
                      ${skill.type === "active" ? `<span class="badge badge-subtle">CD:${skill.cooldown_turns || 2}T</span>` : ""}
                      <span class="badge badge-subtle">${typeLabel}</span>
                    </span>
                  </div>
                  ${buildSkillGrowthDetailsHtml(skill, 0)}
                </div>
              `;
            })
            .join("")}
        </div>
      `
            : ""
        }`
      : "";

  const multEntries = Object.entries(currentJob.stat_multipliers || {})
    .map(([k, v]) => `<span class="chip">${k} ×${v.toFixed(2)}</span>`)
    .join("");

  const unlockedJobCount = JOBS.filter(
    (j) => selectedChar.jobId === j.id || getJobUnlockStatus(selectedChar, j, state).unlocked
  ).length;

  const filteredJobs = JOBS.filter((j) => String(j.tier) === currentJobTierFilter);

  const jobTierButtons = JOB_TIER_TABS.map(
    (tab) => `
      <button
        type="button"
        class="subtab-btn job-tier-btn ${tab.id === currentJobTierFilter ? "active" : ""}"
        data-tier="${tab.id}"
      >
        <span class="tier-tab-num">${tab.num}</span>
        <span class="tier-tab-name">${tab.name}</span>
      </button>
    `
  ).join("");

  const jobTreeCards =
    filteredJobs.length > 0
      ? filteredJobs
          .map((jobDef) => {
            const isCurrent = selectedChar.jobId === jobDef.id;
            const jobProg = selectedChar.jobLevels?.[jobDef.id] || { level: 0, exp: 0 };
            const status = getJobUnlockStatus(selectedChar, jobDef, state);

            const reqHtml =
              status.requirements.length > 0
                ? `<div class="req-list">${status.requirements
                    .map(
                      (r) =>
                        `<span class="req-chip ${r.met ? "req-met" : ""}">${r.label} (${r.current}/${r.target})</span>`
                    )
                    .join("")}</div>`
                : "";

            let actionHtml = "";
            if (isCurrent) {
              actionHtml = `<span class="badge">現在のジョブ</span>`;
            } else if (isOnExpedition) {
              actionHtml = `<span class="badge badge-paused">遠征中</span>`;
            } else if (status.unlocked) {
              actionHtml = `<button type="button" class="btn btn-small btn-primary btn-change-job" data-job-id="${jobDef.id}">転職する</button>`;
            } else {
              actionHtml = `<span class="badge badge-paused">未解放</span>`;
            }

            const isMaster = isJobMastered(selectedChar, jobDef);
            const masterLv = getJobMasterLevel(jobDef.tier);
            const masterBp = getJobMasterBp(jobDef.tier);
            return `
              <div class="job-tree-card ${isCurrent ? "job-tree-current" : ""} ${
                !status.unlocked ? "job-tree-locked" : ""
              }">
                <div class="job-tree-top">
                  <div>
                    <strong>${jobDef.name}</strong>
                    <span class="badge badge-subtle">Tier ${jobDef.tier}</span>
                    ${isMaster ? `<span class="badge badge-master">👑 MASTER</span>` : `<span class="badge badge-subtle">MASTER JLv.${masterLv} (+${masterBp}BP)</span>`}
                    ${status.alreadyLearned && !status.requirements.every((r) => r.met) ? `<span class="badge badge-subtle">習得済・再転職可</span>` : ""}
                    <span class="badge ${jobProg.level > 0 ? "badge-job-lv" : "badge-subtle"}">JLv.${jobProg.level}</span>
                  </div>
                  ${actionHtml}
                </div>
                <p class="skill-desc">${jobDef.role} — ${jobDef.description}</p>
                ${jobDef.master_bonus?.summary ? `<div class="master-bonus-line">👑 MASTER永続：${jobDef.master_bonus.summary}</div>` : ""}
                ${reqHtml}
              </div>
            `;
          })
          .join("")
      : `
        <div class="job-tree-card job-tree-locked">
          <div class="job-tree-top">
            <strong>🔒 Tier 5（神話職）— 今後追加予定</strong>
            <span class="badge badge-paused">Coming Soon</span>
          </div>
          <p class="skill-desc">極致職（Tier 4）・上位複合熟練度・さらなる秘境踏破の先に解放される伝説の神話ジョブ群です。今後のアップデートで追加予定です！</p>
        </div>
      `;

  const isCharMasteryUnlocked = (m) =>
    getMasteryRank(state, selectedChar, m) >= 1 || isMasteryUnlocked(selectedChar, m, state);

  // 熟練度全体の合計永続補正サマリー算出（A機能・個人＋キャラバン共有）
  const totalStatTotals = {};
  const totalPassiveTotals = {};
  let totalMasteryRanks = 0;
  let totalUnlockedMasteries = 0;
  for (const m of MASTERIES) {
    const rank = getMasteryRank(state, selectedChar, m);
    if (isCharMasteryUnlocked(m)) totalUnlockedMasteries += 1;
    if (rank <= 0) continue;
    totalMasteryRanks += rank;
    for (const [k, v] of Object.entries(m.stat_per_rank || {})) {
      totalStatTotals[k] = (totalStatTotals[k] || 0) + v * rank;
    }
    for (const pKey of Object.keys(m.passive_bonus_per_rank || {})) {
      const val = computeMasteryPassiveValue(m, pKey, rank);
      if (val > 0) {
        totalPassiveTotals[pKey] =
          Math.round(((totalPassiveTotals[pKey] || 0) + val) * 10) / 10;
      }
    }
  }
  const summaryStatChips = ["HP", "MP", "ATK", "DEF", "MATK", "MDEF", "SPD", "TEC", "LUK"]
    .filter((k) => (totalStatTotals[k] || 0) > 0)
    .map((k) => `<span class="chip">${k}+${totalStatTotals[k]}</span>`);
  const summaryPassiveChips = Object.entries(totalPassiveTotals)
    .filter(([, val]) => val > 0)
    .map(([pKey, val]) => {
      const meta = MASTERY_PASSIVE_META[pKey];
      const text = meta ? `${meta.label} ${meta.sign}${val}${meta.unit}` : `${pKey}+${val}`;
      return `<span class="chip mastery-summary-passive">${text}</span>`;
    });
  const allSummaryChips = [...summaryStatChips, ...summaryPassiveChips];
  const masterySummaryHtml = `
    <div class="mastery-summary-box">
      <button
        type="button"
        class="mastery-summary-toggle"
        id="btn-toggle-mastery-summary"
        aria-expanded="${masterySummaryExpanded}"
      >
        <strong style="font-size:11.5px;">📊 熟練度の合計永続補正</strong>
        <span class="collapsible-header-meta">
          <span class="hint-text" style="margin:0;">解放 ${totalUnlockedMasteries}/${MASTERIES.length} ／ 累計 Rank ${totalMasteryRanks}</span>
          <span class="collapsible-caret">${masterySummaryExpanded ? "▴ 閉じる" : "▾ 開く"}</span>
        </span>
      </button>
      <div class="breakdown-chips" style="margin-top:6px;" ${masterySummaryExpanded ? "" : "hidden"}>
        ${
          allSummaryChips.length > 0
            ? allSummaryChips.join("")
            : `<span class="hint-text" style="margin:0;">戦闘や冒険を重ねると熟練度ランクが上がり、ここに合計補正が集計されます。</span>`
        }
      </div>
    </div>
  `;

  // 表示項目構築＆ソート／絞り込み（B機能）
  const masteryItems = MASTERIES.filter((m) => m.category === currentMasteryCategory)
    .map((m) => {
      const unlocked = isCharMasteryUnlocked(m);
      const progress = getMasteryEntry(state, selectedChar, m) || { rank: 0, exp: 0 };
      const reqExp = getRequiredMasteryExp(Math.max(1, progress.rank), m);
      const expPct = unlocked ? Math.min(100, Math.floor((progress.exp / reqExp) * 100)) : 0;

      const statParts = Object.entries(m.stat_per_rank || {}).map(
        ([k, v]) => `${k}+${v * progress.rank}`
      );
      const passiveParts = Object.entries(m.passive_bonus_per_rank || {}).map(([pKey]) => {
        const meta = MASTERY_PASSIVE_META[pKey];
        const val = computeMasteryPassiveValue(m, pKey, progress.rank);
        if (!meta) return `${pKey}+${val}`;
        return `${meta.label} ${meta.sign}${val}${meta.unit}`;
      });
      const allParts = [...statParts, ...passiveParts];
      const bonusText = allParts.join(" / ");
      const shortBonusText = unlocked ? allParts[0] || "パッシブ効果" : "未解放";

      let unlockHtml = "";
      if (!unlocked && m.unlock_conditions?.masteries) {
        const condChips = Object.entries(m.unlock_conditions.masteries)
          .map(([reqId, reqRank]) => {
            const reqDef = getMasteryById(reqId);
            const cur = getMasteryRank(state, selectedChar, reqId);
            return `<span class="req-chip ${cur >= reqRank ? "req-met" : ""}">${
              reqDef ? reqDef.name : reqId
            } Rank ${cur}/${reqRank}</span>`;
          })
          .join("");
        unlockHtml = `<div class="req-list">${condChips}</div>`;
      }
      return { m, unlocked, progress, reqExp, expPct, bonusText, shortBonusText, unlockHtml };
    })
    .filter((entry) => (!masteryHideLocked ? true : entry.unlocked))
    .sort((a, b) => {
      const unlockDiff = Number(b.unlocked) - Number(a.unlocked);
      if (unlockDiff !== 0) return unlockDiff;
      if (masterySortMode === "rank") {
        if (b.progress.rank !== a.progress.rank) return b.progress.rank - a.progress.rank;
        return b.expPct - a.expPct;
      }
      if (masterySortMode === "exp_pct") {
        if (b.expPct !== a.expPct) return b.expPct - a.expPct;
        return b.progress.rank - a.progress.rank;
      }
      return 0;
    });

  const renderMasteryDetailCard = (entry, closable = false) => `
    <div class="mastery-row ${entry.unlocked ? "" : "job-tree-locked"} ${closable ? "mastery-detail-focus" : ""}">
      <div class="mastery-top">
        <span class="collapsible-header-meta">
          <strong>${entry.m.name}</strong>
          ${isSharedMastery(entry.m) ? `<span class="badge badge-shared">🌐 共有</span>` : ""}
        </span>
        <span class="collapsible-header-meta">
          <span class="badge ${entry.unlocked ? "" : "badge-subtle"}">${
            entry.unlocked ? `Rank ${entry.progress.rank}` : "未解放"
          }</span>
          ${closable ? `<button type="button" class="btn btn-mini" id="btn-close-mastery-detail">閉じる</button>` : ""}
        </span>
      </div>
      <p class="skill-desc">${entry.m.description}</p>
      ${
        entry.unlocked
          ? `
            <div class="bar-wrap bar-compact" style="margin-top:6px;">
              <div class="bar-label"><span>熟練度EXP</span><span>${entry.progress.exp} / ${entry.reqExp} (${entry.expPct}%)</span></div>
              <div class="bar-track bar-track-sm"><div class="bar-fill bar-exp" style="width:${entry.expPct}%"></div></div>
            </div>
            <div class="mastery-bonus">現在の永続補正：${entry.bonusText || "パッシブ効果"}</div>
          `
          : entry.unlockHtml
      }
    </div>
  `;

  const focusedEntry =
    masteryViewMode !== "detail" && selectedMasteryId
      ? masteryItems.find((e) => e.m.id === selectedMasteryId) || null
      : null;
  const focusedDetailHtml = focusedEntry ? renderMasteryDetailCard(focusedEntry, true) : "";

  let masteryBodyHtml = "";
  if (masteryItems.length === 0) {
    masteryBodyHtml = `<p class="hint-text" style="margin:8px 0 2px;">条件に一致する熟練度がありません（『未解放を隠す』を解除すると確認できます）。</p>`;
  } else if (masteryViewMode === "grid") {
    masteryBodyHtml = `
      ${focusedDetailHtml}
      <div class="mastery-grid">
        ${masteryItems
          .map((entry) => {
            const isSel = selectedMasteryId === entry.m.id;
            return `
              <button
                type="button"
                class="mastery-tile btn-mastery-select ${entry.unlocked ? "" : "job-tree-locked"} ${isSel ? "selected" : ""}"
                data-mastery-id="${entry.m.id}"
              >
                <div class="mastery-tile-top">
                  <span class="mastery-tile-name">${isSharedMastery(entry.m) ? "🌐 " : ""}${entry.m.name}</span>
                  <span class="mastery-tile-rank">${entry.unlocked ? `R.${entry.progress.rank}` : "🔒"}</span>
                </div>
                <div class="bar-track bar-track-xs"><div class="bar-fill bar-exp" style="width:${entry.expPct}%"></div></div>
                <div class="mastery-tile-bonus">${entry.shortBonusText}</div>
              </button>
            `;
          })
          .join("")}
      </div>
    `;
  } else if (masteryViewMode === "slim") {
    masteryBodyHtml = `
      ${focusedDetailHtml}
      <div class="mastery-slim-list">
        ${masteryItems
          .map((entry) => {
            const isSel = selectedMasteryId === entry.m.id;
            return `
              <button
                type="button"
                class="mastery-slim-row btn-mastery-select ${entry.unlocked ? "" : "job-tree-locked"} ${isSel ? "selected" : ""}"
                data-mastery-id="${entry.m.id}"
              >
                <span class="mastery-slim-name">${isSharedMastery(entry.m) ? "🌐 " : ""}${entry.m.name}</span>
                <span class="mastery-slim-mid">
                  <span class="mastery-slim-bonus">${entry.shortBonusText}</span>
                  <span class="bar-track bar-track-xs"><div class="bar-fill bar-exp" style="width:${entry.expPct}%"></div></span>
                </span>
                <span class="mastery-slim-rank">${entry.unlocked ? `R.${entry.progress.rank}` : "🔒"}</span>
              </button>
            `;
          })
          .join("")}
      </div>
    `;
  } else {
    masteryBodyHtml = `<div class="mastery-list">${masteryItems.map((entry) => renderMasteryDetailCard(entry, false)).join("")}</div>`;
  }

  const masteryToolbarHtml = `
    <div class="mastery-toolbar">
      <div class="mastery-mode-group">
        ${[
          { id: "grid", label: "⊞ グリッド" },
          { id: "slim", label: "≡ スリム" },
          { id: "detail", label: "📄 詳細" }
        ]
          .map(
            (m) =>
              `<button type="button" class="btn btn-mini btn-mastery-mode ${
                masteryViewMode === m.id ? "active" : ""
              }" data-mastery-mode="${m.id}">${m.label}</button>`
          )
          .join("")}
      </div>
      <div class="mastery-filter-group">
        <select id="select-mastery-sort" class="strategy-select mastery-sort-select" aria-label="熟練度並び替え">
          <option value="default" ${masterySortMode === "default" ? "selected" : ""}>標準順</option>
          <option value="rank" ${masterySortMode === "rank" ? "selected" : ""}>Rank高い順</option>
          <option value="exp_pct" ${masterySortMode === "exp_pct" ? "selected" : ""}>もうすぐUP順</option>
        </select>
        <button type="button" class="btn btn-mini ${masteryHideLocked ? "active" : ""}" id="btn-toggle-mastery-hide-locked">
          ${masteryHideLocked ? "✓ " : ""}未解放を隠す
        </button>
      </div>
    </div>
  `;

  const subTabButtons = MASTERY_TABS.map((tab) => {
    const catList = MASTERIES.filter((m) => m.category === tab.id);
    const unlockedCount = catList.filter((m) => isCharMasteryUnlocked(m)).length;
    return `
      <button
        type="button"
        class="subtab-btn ${tab.id === currentMasteryCategory ? "active" : ""}"
        data-category="${tab.id}"
      >
        ${tab.label} (${unlockedCount}/${catList.length})
      </button>
    `;
  }).join("");

  const currentMasterLv = getJobMasterLevel(currentJob.tier);
  const currentMasterBp = getJobMasterBp(currentJob.tier);
  const isCurrentMaster = isJobMastered(selectedChar, currentJob);
  const masteredJobs = getCharacterMasteredJobs(selectedChar);
  const bpInfo = getCharacterBpSummary(selectedChar);

  const bpBoostRowsHtml = JOB_MASTER_BOOSTS.map((def) => {
    const rank = getCharacterMasterBoostRank(selectedChar, def.id);
    const cost = def.costPerRank || 1;
    const canAdd = !isOnExpedition && rank < def.maxRank && bpInfo.availableBp >= cost;
    const canSub = !isOnExpedition && rank > 0;
    return `
      <div class="bp-boost-row">
        <div class="bp-boost-info">
          <div class="relic-title-line">
            <strong>${def.name}</strong>
            <span class="badge ${rank > 0 ? "badge-master" : "badge-subtle"}">R.${rank}/${def.maxRank}</span>
            <span class="hint-text" style="margin:0;">(${cost}BP)</span>
          </div>
          <div class="hint-text" style="margin:2px 0 0;">${def.description}</div>
        </div>
        <div class="bp-boost-controls">
          <button type="button" class="btn btn-mini btn-bp-adjust" data-boost-id="${def.id}" data-delta="-1" ${canSub ? "" : "disabled"}>−</button>
          <button type="button" class="btn btn-mini btn-primary btn-bp-adjust" data-boost-id="${def.id}" data-delta="1" ${canAdd ? "" : "disabled"}>＋</button>
        </div>
      </div>
    `;
  }).join("");

  const masteredChipsHtml =
    masteredJobs.length > 0
      ? masteredJobs
          .map(
            (mj) =>
              `<span class="chip">👑 ${mj.name}（${mj.master_bonus?.summary || ""}）</span>`
          )
          .join("")
      : `<p class="hint-text" style="margin:2px 0 0;">まだMASTER達成ジョブがありません（基本JLv.20 / 上位JLv.30 / 複合JLv.40 / 極致JLv.50で達成＆BP獲得！到達後もJLv上限なしで伸び続けます）。</p>`;

  container.innerHTML = `
    <div class="stack-layout">
      ${memberTabsHtml}
      ${
        isOnExpedition
          ? `<div class="expedition-lock-banner">🧭 ${selectedChar.name} は遠征中です（${activeExpedition.progressBattles}/${activeExpedition.requiredBattles}戦）。帰還まで転職・スキル変更はできません。</div>`
          : isReserveSelected
            ? `<div class="hint-text" style="margin:0 2px;">※ 控えメンバーを表示中（熟練度・スキル・転職の確認と準備ができます）</div>`
            : ""
      }
      ${lastJobFeedback ? `<div class="feedback-banner">${lastJobFeedback}</div>` : ""}

      <section class="card">
        <button
          type="button"
          class="collapsible-header-btn"
          id="btn-toggle-current-job"
          aria-expanded="${currentJobDetailsExpanded}"
        >
          <h2>${currentJob.name} <span class="badge badge-job-lv">JLv.${currentJobProg.level}</span> <span class="char-lv-inline" style="margin-left:2px;">(${selectedChar.name} Lv.${selectedChar.level})</span></h2>
          <span class="collapsible-header-meta">
            ${isCurrentMaster ? `<span class="badge badge-master">👑 MASTER</span>` : `<span class="badge">Tier ${currentJob.tier}</span>`}
            <span class="collapsible-caret">${currentJobDetailsExpanded ? "▴ 閉じる" : "▾ 詳細"}</span>
          </span>
        </button>
        <div class="bar-wrap" style="margin-top:8px;">
          <div class="bar-label">
            <span>ジョブEXP${isCurrentMaster ? "（MASTER後も成長継続）" : `（MASTERまで JLv.${currentJobProg.level}/${currentMasterLv}・+${currentMasterBp}BP）`}</span>
            <span>${currentJobProg.exp} / ${reqJobExp} (${jobExpPct}%)</span>
          </div>
          <div class="bar-track"><div class="bar-fill bar-jexp" style="width:${jobExpPct}%"></div></div>
        </div>
        <div class="collapsible-body" ${currentJobDetailsExpanded ? "" : "hidden"}>
          <p class="spot-desc">${currentJob.role} — ${currentJob.description}</p>
          <div class="chip-wrap">${multEntries}</div>

          <h3 class="sub-heading">ジョブスキル（4枠・付け替え可）</h3>
          <div class="skills-list">${skillRows}</div>
          ${learnablePreviewHtml}

          <h3 class="sub-heading">継承スキル（${inheritSlotCount}枠・成長反映${inheritGrowthPct}%）</h3>
          <div class="skills-list">${inheritRows}</div>
          ${inheritHintHtml}

          ${uniqueSkillHtml}
        </div>
      </section>

      <section class="card">
        <button
          type="button"
          class="collapsible-header-btn"
          id="btn-toggle-job-master"
          aria-expanded="${jobMasterExpanded}"
        >
          <h2>👑 ジョブMASTER＆BP振り分け（${selectedChar.name}）</h2>
          <span class="collapsible-header-meta">
            ${bpInfo.availableBp > 0 ? `<span class="badge badge-master">未振分 ${bpInfo.availableBp} BP!</span>` : `<span class="badge badge-subtle">MASTER ${bpInfo.masteredCount}/${JOBS.length}</span>`}
            <span class="collapsible-caret">${jobMasterExpanded ? "▴ 閉じる" : "▾ 開く"}</span>
          </span>
        </button>
        <div class="collapsible-body" ${jobMasterExpanded ? "" : "hidden"}>
          <div class="section-header-row" style="margin:6px 0;">
            <span class="hint-text" style="margin:0;">残りBP：<strong>${bpInfo.availableBp}</strong> / 累計獲得：<strong>${bpInfo.totalBp} BP</strong></span>
            <button type="button" class="btn btn-mini" id="btn-reset-bp" ${isOnExpedition || bpInfo.spentBp === 0 ? "disabled" : ""}>振り直し（無料）</button>
          </div>
          <div class="mastery-list">${bpBoostRowsHtml}</div>
          <h3 class="sub-heading" style="margin-top:10px;">達成済みジョブMASTER（${masteredJobs.length}/${JOBS.length}）</h3>
          <div class="chip-wrap">${masteredChipsHtml}</div>
        </div>
      </section>

      <section class="card">
        <button
          type="button"
          class="collapsible-header-btn"
          id="btn-toggle-job-tree"
          aria-expanded="${jobTreeExpanded}"
        >
          <h2>ジョブツリー＆転職（${selectedChar.name}）</h2>
          <span class="collapsible-header-meta">
            <span class="badge badge-subtle">解放 ${unlockedJobCount}/${JOBS.length}</span>
            <span class="collapsible-caret">${jobTreeExpanded ? "▴ 閉じる" : "▾ 開く"}</span>
          </span>
        </button>
        <div class="collapsible-body" ${jobTreeExpanded ? "" : "hidden"}>
          <p class="hint-text">転職しても各ジョブのレベルや熟練度ボーナスは引き継がれます。</p>
          <div class="subtabs job-tier-subtabs">${jobTierButtons}</div>
          <div class="mastery-list">${jobTreeCards}</div>
        </div>
      </section>

      <section class="card">
        <h2>行動タグ連動熟練度（${selectedChar.name}）</h2>
        ${masterySummaryHtml}
        <div class="subtabs">${subTabButtons}</div>
        ${
          currentMasteryCategory === "adventure"
            ? `<div class="mastery-shared-banner">🌐 <strong>冒険生活タブの全熟練度</strong>（＋上位複合の秘宝探索学・大工房秘伝・紋章練成学）は<strong>キャラバン共有</strong>です。全メンバー・控えメンバーでランクと恩恵を共有します。</div>`
            : ""
        }
        ${masteryToolbarHtml}
        ${masteryBodyHtml}
      </section>

      <section class="card">
        <button
          type="button"
          class="collapsible-header-btn"
          id="btn-toggle-reactions"
          aria-expanded="${reactionsExpanded}"
        >
          <h2>属性・状態異常連携一覧</h2>
          <span class="collapsible-header-meta">
            <span class="badge badge-subtle">全${REACTIONS.length}種</span>
            <span class="collapsible-caret">${reactionsExpanded ? "▴ 閉じる" : "▾ 開く"}</span>
          </span>
        </button>
        <div class="collapsible-body" ${reactionsExpanded ? "" : "hidden"}>
          <p class="hint-text">起点となる状態異常に、対応する属性・タグの攻撃を当てると連携が発動します。</p>
          <div class="mastery-list">
            ${REACTIONS.map(
              (r) => `
                <div class="reaction-row">
                  <div class="section-header-row">
                    <strong>${r.icon || "⚡"} ${r.name}</strong>
                    <span class="badge badge-subtle">${r.combo_label}</span>
                  </div>
                  <p class="skill-desc">${r.summary}</p>
                </div>
              `
            ).join("")}
          </div>
        </div>
      </section>
    </div>
  `;

  for (const btn of container.querySelectorAll(".member-tab-btn")) {
    btn.addEventListener("click", () => {
      activeMemberId = btn.dataset.memberId;
      selectedMasteryId = null;
      lastJobFeedback = "";
      renderJobView(container, state, handlers);
    });
  }

  for (const btn of container.querySelectorAll(".job-tier-btn")) {
    btn.addEventListener("click", () => {
      currentJobTierFilter = btn.dataset.tier;
      renderJobView(container, state, handlers);
    });
  }

  const toggleMasterySummaryBtn = container.querySelector("#btn-toggle-mastery-summary");
  if (toggleMasterySummaryBtn) {
    toggleMasterySummaryBtn.addEventListener("click", () => {
      masterySummaryExpanded = !masterySummaryExpanded;
      renderJobView(container, state, handlers);
    });
  }

  for (const btn of container.querySelectorAll(".subtab-btn[data-category]")) {
    btn.addEventListener("click", () => {
      currentMasteryCategory = btn.dataset.category;
      selectedMasteryId = null;
      renderJobView(container, state, handlers);
    });
  }

  for (const btn of container.querySelectorAll(".btn-mastery-mode")) {
    btn.addEventListener("click", () => {
      masteryViewMode = btn.dataset.masteryMode;
      renderJobView(container, state, handlers);
    });
  }

  const masterySortSel = container.querySelector("#select-mastery-sort");
  if (masterySortSel) {
    masterySortSel.addEventListener("change", (e) => {
      masterySortMode = e.target.value;
      renderJobView(container, state, handlers);
    });
  }

  const hideLockedBtn = container.querySelector("#btn-toggle-mastery-hide-locked");
  if (hideLockedBtn) {
    hideLockedBtn.addEventListener("click", () => {
      masteryHideLocked = !masteryHideLocked;
      renderJobView(container, state, handlers);
    });
  }

  for (const btn of container.querySelectorAll(".btn-mastery-select")) {
    btn.addEventListener("click", () => {
      const mId = btn.dataset.masteryId;
      selectedMasteryId = selectedMasteryId === mId ? null : mId;
      renderJobView(container, state, handlers);
    });
  }

  const closeMasteryDetailBtn = container.querySelector("#btn-close-mastery-detail");
  if (closeMasteryDetailBtn) {
    closeMasteryDetailBtn.addEventListener("click", () => {
      selectedMasteryId = null;
      renderJobView(container, state, handlers);
    });
  }

  for (const btn of container.querySelectorAll(".btn-change-job")) {
    btn.addEventListener("click", () => {
      if (handlers.onChangeJob) {
        const res = handlers.onChangeJob(selectedChar.id, btn.dataset.jobId);
        lastJobFeedback = res?.message || "";
      }
    });
  }

  const toggleCurrentJobBtn = container.querySelector("#btn-toggle-current-job");
  if (toggleCurrentJobBtn) {
    toggleCurrentJobBtn.addEventListener("click", () => {
      currentJobDetailsExpanded = !currentJobDetailsExpanded;
      renderJobView(container, state, handlers);
    });
  }

  const toggleJobMasterBtn = container.querySelector("#btn-toggle-job-master");
  if (toggleJobMasterBtn) {
    toggleJobMasterBtn.addEventListener("click", () => {
      jobMasterExpanded = !jobMasterExpanded;
      renderJobView(container, state, handlers);
    });
  }

  for (const btn of container.querySelectorAll(".btn-bp-adjust")) {
    btn.addEventListener("click", () => {
      if (handlers.onInvestMasterBoost) {
        const res = handlers.onInvestMasterBoost(
          selectedChar.id,
          btn.dataset.boostId,
          Number(btn.dataset.delta)
        );
        lastJobFeedback = res?.message || "";
      }
    });
  }

  const resetBpBtn = container.querySelector("#btn-reset-bp");
  if (resetBpBtn) {
    resetBpBtn.addEventListener("click", () => {
      if (handlers.onResetMasterBoosts) {
        const res = handlers.onResetMasterBoosts(selectedChar.id);
        lastJobFeedback = res?.message || "";
      }
    });
  }

  const toggleJobTreeBtn = container.querySelector("#btn-toggle-job-tree");
  if (toggleJobTreeBtn) {
    toggleJobTreeBtn.addEventListener("click", () => {
      jobTreeExpanded = !jobTreeExpanded;
      renderJobView(container, state, handlers);
    });
  }

  const toggleReactionsBtn = container.querySelector("#btn-toggle-reactions");
  if (toggleReactionsBtn) {
    toggleReactionsBtn.addEventListener("click", () => {
      reactionsExpanded = !reactionsExpanded;
      renderJobView(container, state, handlers);
    });
  }

  for (const sel of container.querySelectorAll(".skill-slot-select")) {
    sel.addEventListener("change", () => {
      if (handlers.onSetJobSkillSlot) {
        const res = handlers.onSetJobSkillSlot(
          selectedChar.id,
          Number(sel.dataset.slotIndex),
          sel.value
        );
        lastJobFeedback = res?.message || "";
        renderJobView(container, state, handlers);
      }
    });
  }

  for (const sel of container.querySelectorAll(".inherit-slot-select")) {
    sel.addEventListener("change", () => {
      if (handlers.onSetInheritedSkillSlot) {
        const res = handlers.onSetInheritedSkillSlot(
          selectedChar.id,
          Number(sel.dataset.slotIndex),
          sel.value || null
        );
        lastJobFeedback = res?.message || "";
        renderJobView(container, state, handlers);
      }
    });
  }
}
